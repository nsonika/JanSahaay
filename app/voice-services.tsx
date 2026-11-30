"use client";
import {useEffect,useRef,useState} from 'react';
type Lang='en'|'kn'|'hi';
const ignore=()=>{};
export function useReadAloud(onUnavailable:()=>void=ignore){
 const voice=useVoiceServices(ignore,ignore,ignore);
 function speak(text:string,lang:Lang){
  void voice.speak(text,lang,()=>{
   if(!window.speechSynthesis){onUnavailable();return;}
   const utterance=new SpeechSynthesisUtterance(text);utterance.lang={en:'en-IN',kn:'kn-IN',hi:'hi-IN'}[lang];utterance.rate=.85;
   const voices=window.speechSynthesis.getVoices();const match=voices.find(v=>v.lang.toLowerCase().startsWith(lang));if(match)utterance.voice=match;else if(lang!=='en'&&voices.length)onUnavailable();
   window.speechSynthesis.speak(utterance);
  },ignore);
 }
 return {speak,stop:voice.stopAudio};
}
export function useVoiceServices(onListening:(v:boolean)=>void,onNotice:(v:string)=>void,onTranscript:(v:string)=>void){
 const [config,setConfig]=useState({openai:false,sarvam:false});const [ready,setReady]=useState(false);const [mode,setMode]=useState<'browser'|'sarvam'>('sarvam');
 const recording=useRef<{recorder:MediaRecorder;stream:MediaStream;timer:ReturnType<typeof setTimeout>}|null>(null);const epoch=useRef(0);const playback=useRef<HTMLAudioElement|null>(null);const speechEpoch=useRef(0);const activeFetch=useRef<AbortController|null>(null);
 useEffect(()=>{let active=true;fetch('/api/assistant').then(r=>{if(!r.ok)throw Error();return r.json();}).then((d:any)=>{if(!active)return;setConfig({openai:d.openai===true,sarvam:d.sarvam===true});setMode(d.sarvam===true?'sarvam':'browser');}).catch(()=>{if(active)setMode('browser');}).finally(()=>{if(active)setReady(true);});return()=>{active=false;cancel();};},[]);
 function stopAudio(){speechEpoch.current++;activeFetch.current?.abort();activeFetch.current=null;playback.current?.pause();playback.current=null;window.speechSynthesis?.cancel();}
 function cancel(){epoch.current++;if(recording.current){clearTimeout(recording.current.timer);if(recording.current.recorder.state!=='inactive')recording.current.recorder.stop();recording.current.stream.getTracks().forEach(t=>t.stop());recording.current=null;}onListening(false);stopAudio();}
 async function speak(text:string,lang:Lang,fallback:()=>void,onSpeaking:(v:boolean)=>void){
   stopAudio();const id=speechEpoch.current;if(mode!=='sarvam'||!config.sarvam){fallback();return;}
   const ctrl=new AbortController();activeFetch.current=ctrl;onSpeaking(true);
   try{const r=await fetch('/api/speech',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctrl.signal,body:JSON.stringify({text:text.slice(0,2400),lang,consent:true})});const d:any=await r.json();if(!r.ok||d.fallback||!d.audio)throw Error();if(id!==speechEpoch.current)return;const audio=new Audio(`data:audio/wav;base64,${d.audio}`);playback.current=audio;audio.onended=()=>onSpeaking(false);audio.onerror=()=>{onSpeaking(false);if(id===speechEpoch.current)fallback();};await audio.play();}
   catch{if(id===speechEpoch.current){onSpeaking(false);fallback();}}
 }
 async function listen(lang:Lang){
   if(recording.current){recording.current.recorder.stop();return;}
   stopAudio();if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){setMode('browser');onNotice('Recording is unavailable. Tap the microphone again for browser speech, or type.');return;}
   const id=++epoch.current;let stream:MediaStream|undefined;
   try{stream=await navigator.mediaDevices.getUserMedia({audio:true});if(id!==epoch.current){stream.getTracks().forEach(t=>t.stop());return;}const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t));const recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);const chunks:BlobPart[]=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
     recorder.onstop=async()=>{if(recording.current)clearTimeout(recording.current.timer);recording.current=null;stream?.getTracks().forEach(t=>t.stop());onListening(false);if(id!==epoch.current)return;const audio=new Blob(chunks,{type:recorder.mimeType});if(!audio.size||audio.size>2000000){onNotice('Please record a shorter answer, or type it.');return;}const form=new FormData();form.set('audio',audio,'answer.webm');form.set('lang',lang);form.set('consent','true');
       try{onNotice('Transcribing your answer…');const r=await fetch('/api/speech',{method:'POST',body:form,signal:AbortSignal.timeout(22000)});const d:any=await r.json();if(id!==epoch.current)return;if(!r.ok||!d.transcript)throw Error();onNotice('');onTranscript(d.transcript);}
       catch{if(id===epoch.current){setMode('browser');onNotice('Sarvam could not transcribe. Tap again to use browser speech, or type.');}}
     };
     recorder.onerror=()=>{cancel();setMode('browser');onNotice('Recording stopped. Use browser speech or typing.');};recorder.start();recording.current={recorder,stream,timer:setTimeout(()=>{if(recorder.state==='recording')recorder.stop();},25000)};onListening(true);onNotice('Recording with Sarvam. Tap again to finish (maximum 25 seconds).');
   }catch{stream?.getTracks().forEach(t=>t.stop());onListening(false);setMode('browser');onNotice('Microphone unavailable. Use browser speech or typing.');}
 }
 return {config,ready,mode,speak,listen,cancel,stopAudio};
}
export function VoiceOptions({available,mode}:{available:boolean;mode:'browser'|'sarvam'}){
 return <div className="voice-options"><small>{available&&mode==='sarvam'?'Voice uses Sarvam, with browser speech as a backup. Tapping the microphone sends your recording to Sarvam. Don’t speak passwords or OTPs.':'Browser speech is available as a backup. Don’t speak passwords or OTPs.'}</small></div>;
}
