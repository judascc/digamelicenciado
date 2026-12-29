"use client";
import {useEffect,useReducer,useRef,useState} from "react";
import {ArrowDown,ArrowLeft,ArrowRight,ArrowUp,Camera,ChevronDown,Cpu,Download,Flashlight,Map,RotateCcw,ShieldCheck,Square,Video} from "lucide-react";
import {dimensions,rayDistance,sensing,simulator,startSimulation,worlds,type SimState,type Scenario,type SimReading} from "@/lib/robot-simulator";
import type {Robot,SimulationCommand} from "@/lib/robotics";

const {width:W,height:H}=dimensions;
function MapCanvas({s}:{s:SimState}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const c=ref.current?.getContext("2d");if(!c)return;
  c.clearRect(0,0,W,H);c.fillStyle="#101e28";c.fillRect(0,0,W,H);
  c.strokeStyle="#263945";c.lineWidth=1;
  for(let x=0;x<=W;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}
  for(let y=0;y<=H;y+=40){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
  c.strokeStyle="#42535d";c.lineWidth=5;c.strokeRect(2.5,2.5,W-5,H-5);
  for(const o of worlds[s.scenario]){c.fillStyle=o.color;c.globalAlpha=.72;c.fillRect(o.x,o.y,o.w,o.h);c.globalAlpha=1;c.strokeStyle="#a1b4b4";c.lineWidth=1;c.strokeRect(o.x,o.y,o.w,o.h);c.font="600 13px Arial";c.fillStyle="#e5f0f1";c.fillText(o.label,o.x+8,o.y+19)}
  if(s.trail.length>1){c.beginPath();s.trail.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.strokeStyle="#38e1b7";c.globalAlpha=.55;c.setLineDash([5,5]);c.lineWidth=2;c.stroke();c.setLineDash([]);c.globalAlpha=1}
  const cone=Math.PI/5;
  c.beginPath();c.moveTo(s.x,s.y);
  for(let i=0;i<=18;i++){const a=s.heading-cone/2+cone*i/18,d=rayDistance(s,a,s.scenario,220).distance;c.lineTo(s.x+Math.cos(a)*d,s.y+Math.sin(a)*d)}
  c.closePath();c.fillStyle=s.flash?"#feeaa236":"#44edba25";c.fill();
  const hit=rayDistance(s,s.heading,s.scenario);c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x+Math.cos(s.heading)*hit.distance,s.y+Math.sin(s.heading)*hit.distance);c.strokeStyle="#8ce7dc";c.setLineDash([5,4]);c.lineWidth=1.5;c.stroke();c.setLineDash([]);
  c.save();c.translate(s.x,s.y);c.rotate(s.heading);c.shadowColor="#04eab2";c.shadowBlur=12;c.fillStyle="#15bc9b";c.beginPath();c.roundRect(-14,-11,28,22,6);c.fill();c.shadowBlur=0;c.fillStyle="#08131a";c.fillRect(-9,-16,18,6);c.fillRect(-9,10,18,6);c.fillStyle="#c1ffed";c.fillRect(9,-5,7,10);c.fillStyle="#f0bd58";c.fillRect(-11,-7,4,14);c.restore();
  c.font="600 12px Arial";c.fillStyle="#e1f7f3";c.fillText("Explorer 001",Math.min(W-98,s.x+23),Math.max(16,s.y-20));
 },[s]);
 return <canvas ref={ref} width={W} height={H} aria-label="Mapa virtual de Explorer 001, obstáculos y trayectoria" className="robo-canvas"/>;
}
function CameraCanvas({s}:{s:SimState}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
 const c=ref.current?.getContext("2d");if(!c)return;const w=720,h=440;
 const ceiling=c.createLinearGradient(0,0,0,h/2);ceiling.addColorStop(0,s.flash?"#4b6570":"#142832");ceiling.addColorStop(1,"#283b44");c.fillStyle=ceiling;c.fillRect(0,0,w,h/2);
 const floor=c.createLinearGradient(0,h/2,0,h);floor.addColorStop(0,"#243941");floor.addColorStop(1,s.flash?"#65776f":"#101b22");c.fillStyle=floor;c.fillRect(0,h/2,w,h/2);
 c.strokeStyle="#ffffff14";for(let i=0;i<11;i++){const y=h/2+Math.pow(i/10,2)*h/2;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
 for(let i=-6;i<=6;i++){c.beginPath();c.moveTo(w/2+i*16,h/2);c.lineTo(w/2+i*115,h);c.stroke()}
 const rays=144,fov=Math.PI/2.7;
 for(let i=0;i<rays;i++){
  const angle=s.heading-fov/2+(i+.5)*fov/rays;const hit=rayDistance(s,angle,s.scenario,700);const corrected=Math.max(8,hit.distance*Math.cos(angle-s.heading));const wallH=Math.min(h*2,21000/corrected);const x=i*w/rays;const y=h/2-wallH/2;
  c.fillStyle=hit.color;c.fillRect(x,y,w/rays+1,wallH);
  c.fillStyle="rgba(0,0,0,"+Math.min(.88,(s.flash ? 0.12 : 0.38)+corrected/1100)+")";c.fillRect(x,y,w/rays+1,wallH);
  if(i%12===0){c.fillStyle="#00000012";c.fillRect(x,y,1,wallH)}
 }
 // Simple virtual camera reticle and vehicle edge, not a physical image.
 c.strokeStyle="#83e8c9aa";c.lineWidth=1.5;c.beginPath();c.moveTo(w/2-12,h/2);c.lineTo(w/2+12,h/2);c.moveTo(w/2,h/2-12);c.lineTo(w/2,h/2+12);c.stroke();
 c.fillStyle="#101c26";c.beginPath();c.moveTo(w*.23,h);c.lineTo(w*.36,h-26);c.lineTo(w*.64,h-26);c.lineTo(w*.77,h);c.closePath();c.fill();c.strokeStyle="#5ab4a7";c.stroke();
 },[s]);
 return <canvas ref={ref} width={720} height={440} aria-label="Vista de cámara generada por el entorno virtual, no es una transmisión real" className="robo-canvas"/>;
}
type MetricKey="distance_cm"|"temperature_c"|"humidity_pct"|"rssi_dbm"|"soil_adc"|"speed_cm_s";
const metrics:{key:MetricKey;name:string;unit:string;color:string}[]=[
 {key:"distance_cm",name:"Distancia frontal",unit:"cm",color:"#22c4b0"},
 {key:"speed_cm_s",name:"Velocidad",unit:"cm/s",color:"#5d9ce7"},
 {key:"temperature_c",name:"Temperatura",unit:"°C",color:"#dca55d"},
 {key:"humidity_pct",name:"Humedad",unit:"%",color:"#79b7ee"},
 {key:"rssi_dbm",name:"Wi-Fi",unit:"dBm",color:"#a698d8"},
 {key:"soil_adc",name:"Suelo",unit:"ADC",color:"#92b07b"}];
function HistoryPlot({rows,m}:{rows:SimReading[];m:typeof metrics[number]}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{const c=ref.current?.getContext("2d");if(!c)return;const w=720,h=196,pad=42;
 c.clearRect(0,0,w,h);c.fillStyle="#f7fafb";c.fillRect(0,0,w,h);
 const vals=rows.map(r=>r[m.key]).filter((n):n is number=>n!==null);
 if(!vals.length){c.fillStyle="#627584";c.font="15px Arial";c.fillText("Sin mediciones simuladas para este sensor.",pad,90);return;}
 const lo=Math.min(...vals),hi=Math.max(...vals),margin=Math.max((hi-lo)*.15,m.key==="soil_adc"?50:1);const min=lo-margin,max=hi+margin;
 c.font="11px Arial";for(let i=0;i<5;i++){const y=12+i*(h-39)/4;c.strokeStyle="#dce6ea";c.beginPath();c.moveTo(pad,y);c.lineTo(w-12,y);c.stroke();c.fillStyle="#627584";c.fillText((max-(max-min)*i/4).toFixed(m.key==="temperature_c"||m.key==="humidity_pct"?1:0),4,y+4)}
 const x=(i:number)=>pad+i*(w-pad-18)/Math.max(1,rows.length-1),y=(v:number)=>12+(max-v)/(max-min)*(h-39);
 let pen=false;c.beginPath();rows.forEach((r,i)=>{const n=r[m.key];if(n===null){pen=false;return}if(pen)c.lineTo(x(i),y(n));else c.moveTo(x(i),y(n));pen=true});c.strokeStyle=m.color;c.lineWidth=2.5;c.stroke();
 rows.forEach((r,i)=>{const n=r[m.key];if(n!==null&&(rows.length<=15||i===rows.length-1)){c.fillStyle=m.color;c.beginPath();c.arc(x(i),y(n),3,0,Math.PI*2);c.fill()}});
 c.fillStyle="#627584";c.fillText(rows[0].t+" s",pad,h-8);const last=rows.at(-1)!;c.fillText(last.t+" s",w-65,h-8);
 },[rows,m]);
 return <canvas ref={ref} width={720} height={196} className="robo-chart-canvas" aria-label={"Historial simulado de "+m.name}/>;
}
export default function RobotSimulator({robot}:{robot:Robot}){
 const [s,dispatch]=useReducer(simulator,undefined,()=>startSimulation());const [metric,setMetric]=useState<MetricKey>("distance_cm");
 useEffect(()=>{const timer=setInterval(()=>dispatch({type:"tick"}),100);return()=>clearInterval(timer)},[]);
 useEffect(()=>{const safety=()=>{if(document.hidden)dispatch({type:"move",command:"stop"})};document.addEventListener("visibilitychange",safety);return()=>document.removeEventListener("visibilitychange",safety)},[]);
 const sample=sensing(s);const activeMetric=metrics.find(m=>m.key===metric)!;
 const move=(command:SimulationCommand)=>dispatch({type:"move",command});
 const motionLabel={avanzar:"Avanzando",retroceder:"Retrocediendo",izquierda:"Girando izquierda",derecha:"Girando derecha",stop:"Detenido"}[s.motion];
 const exportRun=()=>{const data={source:"SIMULACIÓN",robot_id:robot.id,scenario:s.scenario,elapsed_seconds:s.time,travel_cm:Math.round(s.travel),blocked:s.blocked,telemetry:s.history,events:s.events};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="explorer-001-simulacion.json";a.click();URL.revokeObjectURL(url)};
 return <div className="robo-console">
 <section className="robo-console-head"><div><small>EXPLORER 001 / BANCO DIGITAL</small><h2>{robot.name}</h2><p>Entorno, cámara, controles y sensores sincronizados.</p></div><div className="robo-head-status"><span className="robo-tag"><span/> SIMULACIÓN</span><b>{s.auto?"AUTO":s.armed?"MANUAL":"DESARMADO"}</b><small>{motionLabel}</small></div></section>
 <div className="robo-kpis">{[{label:"Distancia",value:sample.distance_cm,unit:"cm",sub:"HC-SR04 virtual"},{label:"Velocidad",value:sample.speed_cm_s,unit:"cm/s",sub:"Velocidad virtual"},{label:"Recorrido",value:(s.travel/100).toFixed(2),unit:"m",sub:"Distancia acumulada"},{label:"Tiempo",value:s.time.toFixed(1),unit:"s",sub:"Sesión virtual"}].map(x=><article key={x.label}><small>{x.label}</small><strong>{x.value} <span>{x.unit}</span></strong><span>{x.sub}</span></article>)}</div>
 <div className="robo-views">
  <section className="robo-view"><div className="robo-view-title"><h3><Map size={18}/> Campo de pruebas</h3><label className="robo-scene">Escenario <select value={s.scenario} onChange={e=>dispatch({type:"reset",scenario:e.target.value as Scenario})}><option value="laboratorio">Laboratorio</option><option value="huerta">Huerta</option></select><ChevronDown size={13}/></label></div><MapCanvas s={s}/><footer><span><i className="robo-key mint"/> Robot / trayectoria</span><span><i className="robo-key cone"/> Alcance de visión</span><span>{sample.heading_deg}°</span></footer></section>
  <section className="robo-view"><div className="robo-view-title"><h3><Camera size={18}/> ESP32-CAM virtual</h3><span className="robo-tag"><Video size={13}/> GENERADA</span></div><CameraCanvas s={s}/><footer><span>Vista en primera persona · no es vídeo real</span><button className={s.flash?"robo-flash on":"robo-flash"} aria-pressed={s.flash} onClick={()=>dispatch({type:"flash",value:!s.flash})}><Flashlight size={15}/> Flash {s.flash?"ON":"OFF"}</button></footer></section>
 </div>
 <div className="robo-controls-row">
 <section className="robo-view robo-control"><div className="robo-view-title"><h3>Control del carrito</h3><span className="robo-tag"><ShieldCheck size={13}/> Solo virtual</span></div>
 <div className="robo-control-body"><div className="robo-control-options"><label className="robo-switch"><input type="checkbox" checked={s.armed} onChange={e=>dispatch({type:"arm",value:e.target.checked})}/> Habilitar simulación</label><div className="robo-choice"><button aria-pressed={!s.auto} className={!s.auto?"active":""} onClick={()=>dispatch({type:"auto",value:false})}>Manual</button><button aria-pressed={s.auto} className={s.auto?"active":""} disabled={!s.armed} onClick={()=>dispatch({type:"auto",value:true})}>Auto</button></div><label className="robo-speed">Velocidad objetivo <b>{s.speed} cm/s</b><input type="range" min={15} max={90} step={5} value={s.speed} onChange={e=>dispatch({type:"speed",value:Number(e.target.value)})}/></label><button className="robo-reset" onClick={()=>dispatch({type:"reset"})}><RotateCcw size={15}/> Reiniciar escenario</button></div>
 <div className="robo-pad"><button className="robo-up" disabled={!s.armed} onClick={()=>move("avanzar")} aria-label="Avanzar"><ArrowUp/></button><button className="robo-left" disabled={!s.armed} onClick={()=>move("izquierda")} aria-label="Girar izquierda"><ArrowLeft/></button><button className="robo-stop" onClick={()=>move("stop")} aria-label="STOP virtual"><Square size={17}/> STOP</button><button className="robo-right" disabled={!s.armed} onClick={()=>move("derecha")} aria-label="Girar derecha"><ArrowRight/></button><button className="robo-down" disabled={!s.armed} onClick={()=>move("retroceder")} aria-label="Retroceder"><ArrowDown/></button></div></div>
 <div className="robo-command-status" role="status"><span className={s.armed?"robo-led armed":"robo-led"}/>{s.notice}</div></section>
 <section className="robo-view"><div className="robo-view-title"><h3><Cpu size={18}/> Sensores virtuales</h3><span className="robo-tag">SINTÉTICOS</span></div><div className="robo-sensor-grid">{metrics.filter(m=>m.key!=="speed_cm_s"&&m.key!=="distance_cm").map(m=><div key={m.key}><small>{m.name}</small><strong>{sample[m.key]??"—"} <span>{m.unit}</span></strong></div>)}<div><small>PIR / movimiento</small><strong>{sample.motion?"Detectado":"En reposo"}</strong></div><div><small>Bloqueos virtuales</small><strong>{s.blocked}</strong></div></div><p className="robo-note">DHT11, PIR y suelo son modelos virtuales. El suelo solo genera datos en la huerta; no corresponde a humedad calibrada.</p></section>
 </div>
 <div className="robo-bottom"><section className="panel"><div className="robot-row"><h2>Historial de telemetría simulada</h2><select aria-label="Métrica del gráfico" value={metric} onChange={e=>setMetric(e.target.value as MetricKey)}>{metrics.map(m=><option key={m.key} value={m.key}>{m.name}</option>)}</select></div><HistoryPlot rows={s.history} m={activeMetric}/><div className="robot-row"><small>Últimas {s.history.length} muestras · 1 s · memoria de la sesión</small><button className="btn secondary sm" onClick={exportRun}><Download size={15}/> Exportar JSON</button></div></section>
 <section className="panel"><h2>Bitácora de pruebas</h2><div className="robo-event-list">{s.events.length?s.events.map((e,i)=><div key={e.t+"-"+i}><small>{e.t.toFixed(1)} s</small><span>{e.message}</span></div>):<p>Todavía no hay eventos.</p>}</div></section></div>
 </div>;
}
