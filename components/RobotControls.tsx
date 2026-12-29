"use client";
import {useEffect,useRef,useState} from "react";
import {Camera,VideoOff,Lightbulb,LightbulbOff,Activity,ShieldCheck} from "lucide-react";
import {cameraActionLabels,type CameraAction} from "@/lib/robot-control";
type Command={id:string;action:CameraAction;state:string;created_at:string;diagnostics:string[]};
type ControlStatus={enabled:boolean;active:boolean;commands:Command[]};
const options=[{action:"CAM_STATUS",icon:Activity},{action:"LED_ON",icon:Lightbulb},{action:"LED_OFF",icon:LightbulbOff},{action:"PHOTO",icon:Camera},{action:"CAM_ON",icon:Camera},{action:"CAM_OFF",icon:VideoOff}] as const;
const labels:Record<string,string>={queued:"En espera",claimed:"Enviada al puente",confirmed:"Confirmada por firmware",rejected:"Rechazada",unconfirmed:"Sin confirmación",expired:"Caducada"};
export default function RobotControls(){
 const [status,setStatus]=useState<ControlStatus>({enabled:false,active:false,commands:[]});
 const [error,setError]=useState("");const [sending,setSending]=useState(false);
 const busy=useRef(false);
 useEffect(()=>{let mounted=true;const controller=new AbortController();async function load(){try{const r=await fetch("/api/robotica/control",{cache:"no-store",signal:controller.signal});if(!r.ok)throw Error();const data=await r.json();if(mounted)setStatus(data)}catch{if(mounted)setStatus({enabled:false,active:false,commands:[]})}}
 void load();const interval=setInterval(load,3000);return()=>{mounted=false;controller.abort();clearInterval(interval)}},[]);
 const pending=status.commands.some(c=>c.state==="queued"||c.state==="claimed");
 async function send(action:CameraAction){
  if(busy.current||!status.active||pending)return;
  if((action==="CAM_ON"||action==="PHOTO")&&!window.confirm("¿Autorizas capturar imágenes de la cámara en este momento? Se enviarán al almacenamiento privado cuando MQTT esté disponible."))return;
  busy.current=true;setSending(true);setError("");
  try{const r=await fetch("/api/robotica/control",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action})});const x=await r.json();if(!r.ok){setError(x.error??"No se pudo solicitar la acción");return}setStatus(s=>({...s,commands:[x.command,...s.commands].slice(0,12)}))}catch{setError("No se pudo consultar el servidor")}finally{busy.current=false;setSending(false)}
 }
 const latest=status.commands[0];
 return <section className="panel"><div className="robot-row"><h2><ShieldCheck size={20}/> Control de cámara</h2><span className="pill light-pill">{status.active?"Sesión USB vigente":status.enabled?"Puente local desconectado":"Control desactivado"}</span></div>
 <p>Explorer 001 · solo cámara y LED. No se habilita movimiento. Las órdenes requieren una sesión local vigente y confirmación del firmware.</p>
 <div className="robot-form" style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:8}}>{options.map(({action,icon:Icon})=><button key={action} type="button" className="btn secondary" disabled={!status.active||sending||pending} onClick={()=>void send(action)}><Icon size={17}/>{cameraActionLabels[action]}</button>)}</div>
 {error&&<p role="alert">{error}</p>}
 {latest&&<div aria-live="polite"><div className="metric-line"><span>{cameraActionLabels[latest.action]}</span><b>{labels[latest.state]??"Sin verificar"}</b></div>{latest.diagnostics?.map((line,i)=><div key={i}><small>{line}</small></div>)}{latest.action==="PHOTO"&&latest.state==="confirmed"&&<p>Envío MQTT confirmado por el firmware; consulta la imagen para verificar recepción.</p>}</div>}
 {status.commands.length>1&&<details><summary>Historial de acciones web</summary>{status.commands.slice(1).map(c=><div className="metric-line" key={c.id}><span>{cameraActionLabels[c.action]} · {new Date(c.created_at).toLocaleTimeString("es-CO")}</span><b>{labels[c.state]??"Sin verificar"}</b></div>)}</details>}
 </section>
}
