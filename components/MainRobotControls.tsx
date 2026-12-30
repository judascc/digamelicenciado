"use client";
import {useEffect,useRef,useState} from "react";
import {Activity,Lightbulb,LightbulbOff,ShieldCheck,Radio} from "lucide-react";
import {mainActions,mainLabels,type MainAction} from "@/lib/main-robot-control";
type Command={id:string;action:MainAction;state:string;created_at:string;diagnostic:string|null};
type Status={enabled:boolean;active:boolean;commands:Command[]};
const labels:Record<string,string>={queued:"En espera",claimed:"Enviada al puente",confirmed:"Confirmada por firmware",rejected:"Rechazada",unconfirmed:"Sin confirmación",expired:"Caducada"};
export default function MainRobotControls(){
 const [status,setStatus]=useState<Status>({enabled:false,active:false,commands:[]});const [error,setError]=useState("");const [sending,setSending]=useState(false);const busy=useRef(false);
 useEffect(()=>{let mounted=true;const controller=new AbortController();async function load(){try{const r=await fetch("/api/robotica/main-control",{cache:"no-store",signal:controller.signal});if(!r.ok)throw Error();const data=await r.json();if(mounted)setStatus(data)}catch{if(mounted)setStatus({enabled:false,active:false,commands:[]})}}void load();const interval=setInterval(load,2000);return()=>{mounted=false;controller.abort();clearInterval(interval)}},[]);
 const pending=status.commands.some(c=>c.state==="queued"||c.state==="claimed");
 async function send(action:MainAction){if(busy.current||!status.active||pending)return;busy.current=true;setSending(true);setError("");
 try{const r=await fetch("/api/robotica/main-control",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action})});const x=await r.json();if(!r.ok){setError(x.error??"No se pudo solicitar la acción");return}setStatus(s=>({...s,commands:[x.command,...s.commands].slice(0,12)}))}catch{setError("No se pudo consultar el servidor")}finally{busy.current=false;setSending(false)}}
 const latest=status.commands[0];const lights=(a:MainAction)=>a==="LED_OFF"?LightbulbOff:a.startsWith("LED")?Lightbulb:a==="SENSOR_READ"?Radio:Activity;
 return <section className="panel"><div className="robot-row"><h2><ShieldCheck size={20}/> Control ESP32 principal</h2><span className="pill light-pill">{status.active?"Sesión USB vigente":status.enabled?"Puente local desconectado":"Control desactivado"}</span></div>
 <p>LED rojo y verde · consulta del HC-SR04. Los LED manuales vuelven al modo automático tras 3 segundos. Los motores permanecen bloqueados.</p>
 <div className="robot-form" style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:8}}>{mainActions.map(action=>{const Icon=lights(action);return <button key={action} type="button" className="btn secondary" disabled={!status.active||sending||pending} onClick={()=>void send(action)}><Icon size={17}/>{mainLabels[action]}</button>})}</div>
 {error&&<p role="alert">{error}</p>}
 {latest&&<div aria-live="polite"><div className="metric-line"><span>{mainLabels[latest.action]}</span><b>{labels[latest.state]??"Sin verificar"}</b></div>{latest.diagnostic&&<small>{latest.diagnostic} · estado al confirmar, no lectura continua</small>}</div>}
 {status.commands.length>1&&<details><summary>Historial de acciones principal</summary>{status.commands.slice(1).map(c=><div className="metric-line" key={c.id}><span>{mainLabels[c.action]} · {new Date(c.created_at).toLocaleTimeString("es-CO")}</span><b>{labels[c.state]??"Sin verificar"}</b></div>)}</details>}
 </section>
}
