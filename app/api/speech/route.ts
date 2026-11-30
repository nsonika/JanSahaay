import {setting,guard,noStore} from '../ai-config';
import {transcribeAudio,synthesizeSpeech,failureInfo} from '../../../lib/ai-providers.mjs';
export async function POST(request:Request){
  if(!setting('SARVAM_API_KEY'))return Response.json({fallback:true,error:'Use browser speech or typing.'},{headers:noStore});
  const blocked=await guard(request);if(blocked)return blocked;
  try{
    const type=request.headers.get('content-type')||'';
    if(Number(request.headers.get('content-length')||0)>2200000)return Response.json({error:'Recording too large.'},{status:413,headers:noStore});
    if(type.includes('multipart/form-data')){
      const form=await request.formData();const file=form.get('audio');const lang=String(form.get('lang'));if(!(file instanceof File)||file.size===0||file.size>2000000||!['en','kn','hi'].includes(lang)||form.get('consent')!=='true')return Response.json({error:'A short recording and permission are required.'},{status:400,headers:noStore});
      return Response.json(await transcribeAudio({key:setting('SARVAM_API_KEY'),file,lang,model:setting('SARVAM_STT_MODEL')||'saaras:v4'}),{headers:noStore});
    }
    const raw=await request.text();if(raw.length>12000)return Response.json({error:'Text too long.'},{status:413,headers:noStore});const input=JSON.parse(raw);
    if(typeof input.text!=='string'||!input.text.trim()||input.text.length>2400||!['en','kn','hi'].includes(input.lang)||input.consent!==true)return Response.json({error:'Text and permission are required.'},{status:400,headers:noStore});
    return Response.json(await synthesizeSpeech({key:setting('SARVAM_API_KEY'),text:input.text,lang:input.lang,model:setting('SARVAM_TTS_MODEL')||'bulbul:v4-flash',speaker:setting('SARVAM_SPEAKER')||'shubh_enhi_ads'}),{headers:noStore});
  }catch(error){const failure=failureInfo(error);console.warn('Speech provider unavailable',JSON.stringify(failure));return Response.json({fallback:true,error:'Speech service unavailable. Use browser speech or typing.',reason:failure.code},{status:502,headers:noStore});}
}
