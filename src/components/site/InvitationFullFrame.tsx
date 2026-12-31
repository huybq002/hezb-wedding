'use client';
import { useEffect,useRef } from 'react';
export function InvitationFullFrame({slug,name,srcDoc}:{slug:string;name:string;srcDoc:string}){
  const frame=useRef<HTMLIFrameElement>(null);
  useEffect(()=>{
    let active=true;let submitting=false;let lastReady=0;
    const send=(type:string,payload:object)=>{if(active)frame.current?.contentWindow?.postMessage({channel:'hezb-invitation',type,...payload},'*')};
    async function load(){
      try{const response=await fetch('/api/wishes?slug='+encodeURIComponent(slug),{cache:'no-store'});const result=await response.json();send('wishes',{available:result.available===true,rows:result.rows??[]})}
      catch{send('wishes',{available:false,rows:[]})}
    }
    async function message(event:MessageEvent){
      if(event.source!==frame.current?.contentWindow||event.origin!=='null'||event.data?.channel!=='hezb-invitation')return;
      const data=event.data;
      if(data.type==='ready'&&Date.now()-lastReady>1000){lastReady=Date.now();await load()}
      if(data.type==='map'&&typeof data.query==='string'&&data.query.length<=400){window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(data.query),'_blank','noopener,noreferrer')}
      if(data.type==='submit'&&!submitting&&typeof data.name==='string'&&typeof data.message==='string'&&data.consent===true){
        submitting=true;
        try{const response=await fetch('/api/wishes',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({slug,name:data.name,message:data.message,consent:true})});const result=await response.json();send('result',{ok:result.ok===true,message:result.message})}
        catch{send('result',{ok:false,message:'Không thể kết nối. Vui lòng thử lại.'})}
        finally{submitting=false}
      }
    }
    window.addEventListener('message',message);
    const element=frame.current;const onLoad=()=>void load();element?.addEventListener('load',onLoad);
    void load();
    return()=>{active=false;window.removeEventListener('message',message);element?.removeEventListener('load',onLoad)};
  },[slug,srcDoc]);
  return <iframe ref={frame} title={name} sandbox="allow-scripts" srcDoc={srcDoc}/>;
}
