import {setting,guard,noStore} from '../ai-config';
import {searchAnswer,failureInfo} from '../../../lib/ai-providers.mjs';
import {cookies} from 'next/headers';
import {and,eq,gt,lt} from 'drizzle-orm';
import {getDb} from '../../../db';
import {answerCache} from '../../../db/schema';
import {getCitizenUser} from '../../citizen-auth';
import {answerKey,recentAnswer,ANSWER_TTL} from '../../../lib/answer-cache.mjs';
import {validBusinessContext} from '../../../lib/business-journey.mjs';
export async function GET(){return Response.json({openai:!!setting('OPENAI_API_KEY'),sarvam:!!setting('SARVAM_API_KEY')},{headers:noStore});}
export async function POST(request:Request){
  if(!request.headers.get('content-type')?.includes('application/json'))return Response.json({error:'Use JSON.'},{status:415,headers:noStore});
  const raw=await request.text();if(raw.length>3000)return Response.json({error:'Question too long.'},{status:413,headers:noStore});
  let input;try{input=JSON.parse(raw);}catch{return Response.json({error:'Invalid request.'},{status:400,headers:noStore});}
  if(typeof input.text!=='string'||!input.text.trim()||input.text.length>700||!['en','kn','hi'].includes(input.lang)||input.consent!==true)return Response.json({error:'A question, language and permission are required.'},{status:400,headers:noStore});
  const businessContext=input.businessContext===undefined?undefined:validBusinessContext(input.businessContext);
  if(input.businessContext!==undefined&&!businessContext)return Response.json({error:'Complete the funding amount, business stage, purpose and location first.'},{status:400,headers:noStore});
  const blocked=await guard(request);if(blocked)return blocked;
  const cookie=(await cookies()).get('jansahaay_answer_scope')?.value;
  const guestScope=cookie&&/^[a-f0-9]{32}$/.test(cookie)?cookie:crypto.randomUUID().replaceAll('-','');
  const headers:Record<string,string>={...noStore};
  if(guestScope!==cookie)headers['Set-Cookie']=`jansahaay_answer_scope=${guestScope}; HttpOnly; SameSite=Strict; Path=/; Max-Age=21600${new URL(request.url).protocol==='https:'?'; Secure':''}`;
  const user=await getCitizenUser();
  const key=await answerKey(user?`user:${user.userId}`:`guest:${guestScope}`,input.lang,businessContext?JSON.stringify({question:input.text,details:businessContext}):input.text);
  try{const rows=await getDb().select().from(answerCache).where(and(eq(answerCache.key,key),gt(answerCache.expiresAt,Date.now()))).limit(1);const saved=recentAnswer(rows[0]);if(saved)return Response.json(saved,{headers});}catch{console.warn('Answer cache read unavailable');}
  if(!setting('OPENAI_API_KEY'))return Response.json({fallback:true,error:'Live search is unavailable. The demo and default schemes are ready.'},{headers});
  try{
    const answer=await searchAnswer({key:setting('OPENAI_API_KEY'),model:setting('OPENAI_MODEL')||'gpt-6.2-sol',text:input.text.trim(),lang:input.lang,businessContext});
    const now=Date.now();const record={data:JSON.stringify(answer),createdAt:now,expiresAt:now+ANSWER_TTL};
    try{await getDb().insert(answerCache).values({key,...record}).onConflictDoUpdate({target:answerCache.key,set:record});await getDb().delete(answerCache).where(lt(answerCache.expiresAt,now));}catch{console.warn('Answer cache write unavailable');}
    return Response.json({...answer,cached:false,generatedAt:new Date(now).toISOString()},{headers});
  }
  catch(error){const info=failureInfo(error);console.warn('OpenAI live guidance unavailable',info);return Response.json({fallback:true,error:'Live search could not finish. You can use the demo and default schemes.',reason:info.code,providerStatus:info.status,parameter:info.param},{headers:noStore});}
}
