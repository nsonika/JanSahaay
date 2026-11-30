import {getDb} from "../../../../db";
import {citizens,profiles} from "../../../../db/schema";
import {allowAttempt,hashPassword,issueSession,normalizePhone,validOrigin} from "../../../citizen-auth";
import {eq} from "drizzle-orm";
export async function POST(request:Request){
 if(!validOrigin(request))return Response.json({error:"Invalid origin."},{status:403});
 if(!request.headers.get("content-type")?.includes("application/json"))return Response.json({error:"Use JSON."},{status:415});
 const raw=await request.text();if(raw.length>4096)return Response.json({error:"Request too large."},{status:413});
 let input:any;try{input=JSON.parse(raw)}catch{return Response.json({error:"Invalid request."},{status:400})}
 const phone=normalizePhone(input.phone);
 if(!phone||typeof input.name!=="string"||!input.name.trim()||input.name.trim().length>100||typeof input.password!=="string"||input.password.length<8||input.password.length>128||input.consent!==true||!["en","kn","hi"].includes(input.lang))return Response.json({error:"Enter a name, valid Indian mobile number, password of 8–128 characters, and agree to create your account."},{status:400});
 try{
  if(!await allowAttempt(phone,request))return Response.json({error:"Too many attempts. Please try again in 10 minutes."},{status:429,headers:{"Retry-After":"600"}});
  const id=`citizen_${crypto.randomUUID()}`;const name=input.name.trim();const now=new Date().toISOString();const passwordHash=await hashPassword(input.password);
  const existing=await getDb().select({id:citizens.id}).from(citizens).where(eq(citizens.phone,phone)).limit(1);
  if(existing.length)return Response.json({error:"Unable to create an account with these details. Try signing in instead."},{status:409});
  try{await getDb().batch([getDb().insert(citizens).values({id,name,phone,passwordHash,createdAt:now}),getDb().insert(profiles).values({owner:id,data:JSON.stringify({name,state:"",district:"",business:"",lang:input.lang}),updatedAt:now})]);}catch(error){if(String(error).includes("UNIQUE"))return Response.json({error:"Unable to create an account with these details. Try signing in instead."},{status:409});throw error;}
  const cookie=await issueSession(id,request);
  return Response.json({ok:true,accountKey:id,displayName:name},{status:201,headers:{"Set-Cookie":cookie,"Cache-Control":"no-store"}});
 }catch{return Response.json({error:"Account creation is temporarily unavailable. Please retry."},{status:503})}
}
