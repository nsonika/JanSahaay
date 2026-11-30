export const ANSWER_TTL=6*60*60*1000;
export function normalizedQuestion(text){return text.normalize('NFKC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('en-IN');}
export async function answerKey(scope,lang,text){
 const bytes=new TextEncoder().encode(JSON.stringify(['v3-business-context',scope,lang,normalizedQuestion(text)]));
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
}
export function recentAnswer(row,now=Date.now()){
 if(!row||row.expiresAt<=now||row.createdAt>now||row.createdAt<now-ANSWER_TTL)return null;
 try{const answer=JSON.parse(row.data);if(!answer.text||!Array.isArray(answer.sources)||!answer.sources.length)return null;return {...answer,cached:true,generatedAt:new Date(row.createdAt).toISOString()};}catch{return null;}
}
