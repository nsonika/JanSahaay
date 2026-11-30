import {env} from 'cloudflare:workers';
import {allowAttempt,validOrigin} from '../citizen-auth';
export function setting(name:string){return String((env as unknown as Record<string,unknown>)[name]||process.env[name]||'');}
export const noStore={'Cache-Control':'no-store'};
export async function guard(request:Request){
  if(!validOrigin(request))return Response.json({error:'Invalid origin.'},{status:403,headers:noStore});
  const ip=request.headers.get('cf-connecting-ip')||'local';
  try{if(!await allowAttempt(`ai:${ip}`,request,60))return Response.json({error:'Please wait before trying again.'},{status:429,headers:noStore});}
  catch{return Response.json({error:'Service temporarily unavailable.'},{status:503,headers:noStore});}
  return null;
}
