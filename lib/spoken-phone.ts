// Turn spoken digits into a phone number; never infer or invent missing digits.
export function spokenPhone(text:string):string|null {
 const digitWords:Record<string,string>={zero:"0",oh:"0",one:"1",two:"2",three:"3",four:"4",five:"5",six:"6",seven:"7",eight:"8",nine:"9","शून्य":"0","जीरो":"0","एक":"1","दो":"2","तीन":"3","चार":"4","पांच":"5","पाँच":"5","छह":"6","छः":"6","सात":"7","आठ":"8","नौ":"9","ಸೊನ್ನೆ":"0","ಶೂನ್ಯ":"0","ಒಂದು":"1","ಎರಡು":"2","ಮೂರು":"3","ನಾಲ್ಕು":"4","ಐದು":"5","ಆರು":"6","ಏಳು":"7","ಎಂಟು":"8","ಒಂಬತ್ತು":"9"};
 const normalized=text.toLowerCase().replace(/[೦-೯]/g,x=>String(x.charCodeAt(0)-0xce6)).replace(/[०-९]/g,x=>String(x.charCodeAt(0)-0x966));
 const parts=normalized.match(/\d+|[\p{L}\p{M}]+/gu)||[];let result="";
 for(let i=0;i<parts.length;i++){const p=parts[i];if(p==="double"||p==="triple"||p==="डबल"||p==="ಡಬಲ್"){const next=parts[++i];const d=digitWords[next]||(/^\d$/.test(next||"")?next:"");if(!d)return null;result+=d.repeat(p==="triple"?3:2);}else if(/^\d+$/.test(p))result+=p;else if(p in digitWords)result+=digitWords[p];}
 if(result.length===12&&result.startsWith("91"))result=result.slice(2);
 return /^[6-9]\d{9}$/.test(result)?result:null;
}
