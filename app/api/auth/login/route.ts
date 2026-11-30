import {getDb} from "../../../../db";
import {citizens} from "../../../../db/schema";
import {allowAttempt,hashPassword,issueSession,normalizePhone,validOrigin,verifyPassword} from "../../../citizen-auth";
import {eq} from "drizzle-orm";
export async function POST(request:Request){
 const raw=await request.text();if(raw.length>4096)return Response.json({error:"Request too large."},{status:413});
 if(!validOrigin(request))return Response.json({error:"Invalid origin."},{status:403});
 if(!request.headers.get("content-type")?.includes("application/json"))return Response.json({error:"Use JSON."},{status:415});
 let input:any;try{input=JSON.parse(raw)}catch{return Response.json({error:"Invalid request."},{status:400})}
 const phone=normalizePhone(input.phone);
 if(!phone||typeof input.password!=="string"||input.password.length>128||!input.password)return Response.json({error:"Enter a valid phone number and password."},{status:400});
 try{
  if(!await allowAttempt(phone,request))return Response.json({error:"Too many attempts. Please try again in 10 minutes."},{status:429,headers:{"Retry-After":"600"}});
  const users=await getDb().select().from(citizens).where(eq(citizens.phone,phone)).limit(1);
  const user=users[0];
  if(!user){await hashPassword(input.password,"00000000000000000000000000000000");return Response.json({error:"Phone number or password is incorrect."},{status:401});}
  if(!await verifyPassword(input.password,user.passwordHash))return Response.json({error:"Phone number or password is incorrect."},{status:401});
  return Response.json({ok:true,accountKey:user.id,displayName:user.name},{headers:{"Set-Cookie":await issueSession(user.id,request),"Cache-Control":"no-store"}});
 }catch{return Response.json({error:"Sign-in is temporarily unavailable. Please retry."},{status:503})}
}
