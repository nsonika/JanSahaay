import { getCitizenUser } from "../../citizen-auth";
import { getDb } from "../../../db";
import { profiles } from "../../../db/schema";
import { eq } from "drizzle-orm";
export async function GET() {
  const user = await getCitizenUser();
  if (!user) return Response.json({ signedIn: false }, { headers: { "Cache-Control": "no-store" } });
  try {
    const rows = await getDb().select().from(profiles).where(eq(profiles.owner,user.userId)).limit(1);
    return Response.json({ signedIn: true, accountKey: user.userId, displayName: user.displayName, phone: user.phone, profile: rows[0] ? JSON.parse(rows[0].data) : null }, { headers: { "Cache-Control": "no-store" } });
  } catch { return Response.json({ signedIn: true, accountKey: user.userId, displayName: user.displayName, error: "Profile storage is temporarily unavailable. Please retry." }, { status: 503 }); }
}
export async function PUT(request: Request) {
  const raw=await request.text();if(raw.length>4000)return Response.json({error:"Profile is too large."},{status:413});
  const origin=request.headers.get("origin");
  if(origin&&origin!==new URL(request.url).origin)return Response.json({error:"Invalid origin."},{status:403});
  const user=await getCitizenUser();
  if(!user)return Response.json({error:"Sign in before saving your profile."},{status:401});
  let input:any;try{input=JSON.parse(raw)}catch{return Response.json({error:"Invalid profile."},{status:400})}
  if((input.state!==undefined&&(typeof input.state!=="string"||input.state.length>180))||input.consent!==true||!["name","district","business"].every(k=>typeof input[k]==="string"&&input[k].length<=180)||!["en","kn","hi"].includes(input.lang))return Response.json({error:"Check your details and give consent to save."},{status:400});
  const data=JSON.stringify({name:input.name.trim(),state:(input.state||"").trim(),district:input.district.trim(),business:input.business.trim(),lang:input.lang});
  const updatedAt=new Date().toISOString();
  try{await getDb().insert(profiles).values({owner:user.userId,data,updatedAt}).onConflictDoUpdate({target:profiles.owner,set:{data,updatedAt}});return Response.json({ok:true})}catch{return Response.json({error:"Could not save your profile. Please retry."},{status:503})}
}
export async function DELETE(request: Request) {
  const origin=request.headers.get("origin");if(origin&&origin!==new URL(request.url).origin)return Response.json({error:"Invalid origin."},{status:403});
  const user=await getCitizenUser();if(!user)return Response.json({error:"Sign in first."},{status:401});
  try{await getDb().delete(profiles).where(eq(profiles.owner,user.userId));return Response.json({ok:true})}catch{return Response.json({error:"Could not delete your profile. Please retry."},{status:503})}
}

