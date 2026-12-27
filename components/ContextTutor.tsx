"use client";
import {useState} from "react";
import {Sparkles,MessageCircle,Send,X} from "lucide-react";
import type {Lesson} from "@/lib/curriculum";
import type {Ficha,TutorIntent} from "@/lib/lpx";
import {tutorIntent,tutorReply,tutorSuggestions} from "@/lib/tutor";
type Message={from:"user"|"tutor";text:string};
export default function ContextTutor({lesson,attempts,ficha,onHelp}:{lesson:Lesson;attempts:number;ficha:Ficha;onHelp:(intent:TutorIntent)=>Promise<boolean>}){
 const [open,setOpen]=useState(true),[input,setInput]=useState(""),[messages,setMessages]=useState<Message[]>([]),[saved,setSaved]=useState<"idle"|"saving"|"saved"|"error">("idle");
 async function send(value:string){
  const query=value.trim().slice(0,400);if(!query||saved==="saving")return;
  const intent=tutorIntent(query);setMessages(m=>[...m.slice(-10),{from:"user",text:query},{from:"tutor",text:tutorReply(lesson,query,attempts,ficha)}]);setInput("");setSaved("saving");
  setSaved(await onHelp(intent)?"saved":"error");
 }
 return <section className="tutor-dock lpx-tutor" aria-label="Tutor contextual">
 <button className="tutor-toggle" aria-expanded={open} onClick={()=>setOpen(!open)}><Sparkles size={19}/> Tutor LPX <span>{open?<X size={18}/>:<MessageCircle size={18}/>}</span></button>
 {open&&<div className="tutor-panel"><div className="tutor-title"><strong>{["Comprensión","Práctica guiada","Confirmación y refuerzo"][ficha]}</strong><small>Guía contextual de la lección</small></div><div className="tutor-messages" aria-live="polite"><p className="tutor-message">{ficha===0?"Leamos la idea y relacionémosla con algo que conozcas.":ficha===1?"Trabajemos el reto. Puedes pedirme pasos o ayuda para explicar tu razonamiento.":attempts>0?"Un intento es información para aprender. Si algo no encaja, lo reforzamos juntos.":"Antes de confirmar, puedo ayudarte a razonar sin darte directamente la respuesta."}</p>{messages.map((m,i)=><p key={i} className={"tutor-message "+m.from}>{m.text}</p>)}</div><div className="tutor-suggestions">{tutorSuggestions(ficha,attempts).map(x=><button key={x} type="button" disabled={saved==="saving"} onClick={()=>void send(x)}>{x}</button>)}</div><form className="tutor-input" onSubmit={e=>{e.preventDefault();void send(input)}}><input maxLength={400} aria-label="Pregunta al tutor" value={input} onChange={e=>setInput(e.target.value)} placeholder="Escribe tu duda…"/><button type="submit" aria-label="Enviar pregunta" disabled={!input.trim()||saved==="saving"}><Send size={18}/></button></form><small className="muted">Tutor contextual, no IA generativa. Se guarda el tipo de ayuda, no el texto de la conversación. {saved==="error"?"No se registró esta ayuda.":saved==="saved"?"Ayuda registrada.":""}</small></div>}
 </section>
}
