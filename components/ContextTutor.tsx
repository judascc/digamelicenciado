"use client";
import {useState} from "react";
import {Sparkles,MessageCircle,Send,X} from "lucide-react";
import type {Lesson} from "@/lib/curriculum";
import {tutorReply} from "@/lib/tutor";
type Message={from:"user"|"tutor";text:string};
export default function ContextTutor({lesson,attempts}:{lesson:Lesson;attempts:number}){
 const [open,setOpen]=useState(false),[input,setInput]=useState(""),[messages,setMessages]=useState<Message[]>([]);
 function send(value:string){const query=value.trim().slice(0,400);if(!query)return;setMessages(m=>[...m.slice(-12),{from:"user",text:query},{from:"tutor",text:tutorReply(lesson,query,attempts)}]);setInput("");}
 return <section className="tutor-dock" aria-label="Tutor contextual">
 <button className="tutor-toggle" aria-expanded={open} onClick={()=>setOpen(!open)}><Sparkles size={19}/> Tutor LPX <span>{open?<X size={18}/>:<MessageCircle size={18}/>}</span></button>
 {open&&<div className="tutor-panel"><div className="tutor-title"><strong>{lesson.title}</strong><small>Guía contextual · respuestas de la lección</small></div><div className="tutor-messages" aria-live="polite"><p className="tutor-message">Estoy aquí para ayudarte a comprender esta lección. Pídeme una explicación, una pista o ayuda con la práctica.</p>{messages.map((m,i)=><p key={i} className={"tutor-message "+m.from}>{m.text}</p>)}</div><div className="tutor-suggestions">{["Explícame el concepto","Dame una pista","Ayúdame a practicar"].map(x=><button key={x} type="button" onClick={()=>send(x)}>{x}</button>)}</div><form className="tutor-input" onSubmit={e=>{e.preventDefault();send(input)}}><input maxLength={400} aria-label="Pregunta al tutor" value={input} onChange={e=>setInput(e.target.value)} placeholder="Escribe tu duda…"/><button type="submit" aria-label="Enviar pregunta" disabled={!input.trim()}><Send size={18}/></button></form><small className="muted">No es un modelo generativo. Las respuestas se basan en el material disponible y no se guardan. No incluyas datos personales.</small></div>}
 </section>
}
