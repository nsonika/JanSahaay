import { cookies } from "next/headers";
import { getDb } from "../db";
import { citizens, sessions, authAttempts } from "../db/schema";
import { and, eq, gt, lt, sql } from "drizzle-orm";

const SESSION_COOKIE="jansahaay_session";
const ITERATIONS=100000;
const encoder=new TextEncoder();
const hex=(bytes:ArrayBuffer|Uint8Array)=>Array.from(bytes instanceof Uint8Array?bytes:new Uint8Array(bytes)).map(b=>b.toString(16).padStart(2,"0")).join("");
const unhex=(s:string)=>new Uint8Array(s.match(/.{2}/g)!.map(x=>parseInt(x,16)));
export const digest=async (s:string)=>hex(await crypto.subtle.digest("SHA-256",encoder.encode(s)));
export function normalizePhone(value:unknown){if(typeof value!=="string")return null;let s=value.replace(/[\s()+-]/g,"");if(s.startsWith("91")&&s.length===12)s=s.slice(2);return /^[6-9]\d{9}$/.test(s)?`+91${s}`:null;}
export async function hashPassword(password:string,salt=hex(crypto.getRandomValues(new Uint8Array(16)))){
 const key=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveBits"]);
 const value=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:unhex(salt),iterations:ITERATIONS},key,256);
 return `${salt}:${hex(value)}`;
}
export async function verifyPassword(password:string,stored:string){const salt=stored.split(":")[0];const computed=await hashPassword(password,salt);let diff=computed.length^stored.length;for(let i=0;i<computed.length;i++)diff|=computed.charCodeAt(i)^(stored.charCodeAt(i)||0);return diff===0;}
export async function getCitizenUser(){
 const token=(await cookies()).get(SESSION_COOKIE)?.value;
 if(!token||!/^[a-f0-9]{64}$/.test(token))return null;
 const rows=await getDb().select({userId:citizens.id,displayName:citizens.name,phone:citizens.phone}).from(sessions).innerJoin(citizens,eq(sessions.userId,citizens.id)).where(and(eq(sessions.tokenHash,await digest(token)),gt(sessions.expiresAt,Date.now()))).limit(1);
 return rows[0]||null;
}
export async function issueSession(userId:string,request:Request){const token=hex(crypto.getRandomValues(new Uint8Array(32)));await getDb().insert(sessions).values({tokenHash:await digest(token),userId,expiresAt:Date.now()+7*86400000});return `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800${new URL(request.url).protocol==="https:"?"; Secure":""}`;}
export async function revokeSession(request:Request){const token=(await cookies()).get(SESSION_COOKIE)?.value;if(token)await getDb().delete(sessions).where(eq(sessions.tokenHash,await digest(token)));return `${SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${new URL(request.url).protocol==="https:"?"; Secure":""}`;}
export function validOrigin(request:Request){const origin=request.headers.get("origin");return !origin||origin===new URL(request.url).origin;}
export async function allowAttempt(phone:string,request:Request,maxAttempts=15){
 const bucket=Math.floor(Date.now()/600000);const ip=request.headers.get("cf-connecting-ip");
 const keys=[`phone:${phone}:${bucket}`,...(ip?[`ip:${ip}:${bucket}`]:[])];
 for(const key of keys){const rows=await getDb().insert(authAttempts).values({key:await digest(key),count:1,expiresAt:Date.now()+1200000}).onConflictDoUpdate({target:authAttempts.key,set:{count:sql`${authAttempts.count}+1`}}).returning({count:authAttempts.count});if(rows[0].count>(key.startsWith("phone:")?maxAttempts:60))return false;}
 await getDb().delete(authAttempts).where(lt(authAttempts.expiresAt,Date.now()));
 await getDb().delete(sessions).where(lt(sessions.expiresAt,Date.now()));
 return true;
}
