"use client";
import Markdown from 'react-markdown';
export function speechText(text:string){return text.replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/https?:\/\/\S+/g,'').replace(/[*_`#]/g,'').replace(/^\s*[-+]\s+/gm,'').trim();}
export default function AssistantMessage({text}:{text:string}){
 return <div className="assistant-markdown"><Markdown skipHtml disallowedElements={['img','input','iframe','script','style']} components={{a:({node,...props})=><a {...props} target="_blank" rel="noopener noreferrer"/>}}>{text}</Markdown></div>;
}
