const order=['funding','stage','purpose','state','district'];
const questions={
 en:{funding:'How much funding do you need?',stage:'Is this a new business or an existing business?',purpose:'What will you use the funding for—for example, equipment, ingredients, packaging, or working capital?',state:'Which state are you in?',district:'Which district are you in?'},
 kn:{funding:'ನಿಮಗೆ ಎಷ್ಟು ಹಣದ ನೆರವು ಬೇಕು?',stage:'ಇದು ಹೊಸ ಉದ್ಯಮವೇ ಅಥವಾ ಈಗಿರುವ ಉದ್ಯಮವೇ?',purpose:'ಈ ಹಣವನ್ನು ಯಾವುದಕ್ಕೆ ಬಳಸುತ್ತೀರಿ? ಉದಾಹರಣೆಗೆ ಯಂತ್ರೋಪಕರಣ, ಪದಾರ್ಥಗಳು, ಪ್ಯಾಕಿಂಗ್ ಅಥವಾ ದಿನನಿತ್ಯದ ವೆಚ್ಚಗಳಿಗೆ?',state:'ನೀವು ಯಾವ ರಾಜ್ಯದಲ್ಲಿ ಇದ್ದೀರಿ?',district:'ನೀವು ಯಾವ ಜಿಲ್ಲೆಯಲ್ಲಿ ಇದ್ದೀರಿ?'},
 hi:{funding:'आपको कितनी आर्थिक सहायता चाहिए?',stage:'यह नया व्यवसाय है या पहले से चल रहा है?',purpose:'इस पैसे का इस्तेमाल किसलिए करेंगे—जैसे उपकरण, सामग्री, पैकिंग या रोज़मर्रा के कारोबार के लिए?',state:'आप किस राज्य में हैं?',district:'आप किस जिले में हैं?'}
};
export function newJourney(business,profile={}){return {business:business.trim().slice(0,180),funding:'',stage:'',purpose:'',state:String(profile.state||'').trim().slice(0,180),district:String(profile.district||'').trim().slice(0,180)};}
export function nextStep(data){return order.find(k=>!data[k]);}
export function journeyQuestion(data,lang='en'){return questions[lang]?.[nextStep(data)]||'';}
export function journeySample(data,lang='en'){
 const examples={en:{funding:'one lakh',stage:'New business',purpose:'Equipment, ingredients and packaging',state:'Karnataka',district:'Uttara Kannada'},kn:{funding:'ಒಂದು ಲಕ್ಷ',stage:'ಹೊಸ ಉದ್ಯಮ',purpose:'ಯಂತ್ರೋಪಕರಣ, ಪದಾರ್ಥಗಳು ಮತ್ತು ಪ್ಯಾಕಿಂಗ್',state:'ಕರ್ನಾಟಕ',district:'ಉತ್ತರ ಕನ್ನಡ'},hi:{funding:'एक लाख',stage:'नया व्यवसाय',purpose:'उपकरण, सामग्री और पैकिंग',state:'कर्नाटक',district:'उत्तर कन्नड़'}};
 return examples[lang]?.[nextStep(data)]||'';
}
export function advanceJourney(data,raw,parseAmount){
 const step=nextStep(data);const value=raw.trim();if(!step)return {data};
 if(!value||value.length>180)return {data,error:'short'};
 if(step==='funding'){const amount=parseAmount(value);if(!amount||!Number.isFinite(Number(amount))||Number(amount)<=0||Number(amount)>1000000000)return {data,error:'funding'};return {data:{...data,funding:amount}};}
 if(step==='stage'){const stage=/existing|already|running|ಈಗಿರುವ|ಈಗಾಗಲೇ|पहले|चल रहा|पुराना/i.test(value)?'existing':/new|start|ಹೊಸ|ಪ್ರಾರಂಭ|नया|नई|शुरू/i.test(value)?'new':'';if(!stage)return {data,error:'stage'};return {data:{...data,stage}};}
 if((step==='state'||step==='district')&&!/\p{L}/u.test(value))return {data,error:'location'};
 return {data:{...data,[step]:value}};
}
export function isBusinessRequest(text){return !/^\s*(what is|what are|explain|define|what documents)/i.test(text)&&/business|achar|achara|papad|pickle|tailor|funding|investment|need.*loan|ಉದ್ಯಮ|ವ್ಯಾಪಾರ|ಹಪ್ಪಳ|ಸಾಲ|व्यवसाय|अचार|पापड़|निवेश|ऋण/i.test(text);}
export function validBusinessContext(value){
 if(!value||typeof value!=='object')return null;
 if(!['business','funding','stage','purpose','state','district'].every(k=>typeof value[k]==='string'&&value[k].trim()&&value[k].length<=180))return null;
 if(!/^\d+(\.\d+)?$/.test(value.funding)||Number(value.funding)<=0||Number(value.funding)>1000000000||!['new','existing'].includes(value.stage))return null;
 return Object.fromEntries(['business','funding','stage','purpose','state','district'].map(k=>[k,value[k].trim()]));
}
