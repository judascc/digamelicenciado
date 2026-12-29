import type {Sample,SimulationCommand} from "./robotics.ts";
export type Point={x:number;y:number};
export type Obstacle={x:number;y:number;w:number;h:number;color:string;label:string};
export type Scenario="laboratorio"|"huerta";
const W=720,H=440,R=16;
export const dimensions={width:W,height:H,radius:R};
export const worlds:Record<Scenario,Obstacle[]>={
 laboratorio:[
 {x:222,y:80,w:96,h:115,color:"#659aab",label:"Banco"},
 {x:425,y:214,w:108,h:112,color:"#b39164",label:"Caja"},
 {x:556,y:65,w:92,h:74,color:"#8a88ac",label:"Equipo"},
 {x:110,y:320,w:112,h:60,color:"#548f85",label:"Mesa"}],
 huerta:[
 {x:185,y:52,w:72,h:246,color:"#6f9963",label:"Cultivo A"},
 {x:350,y:142,w:72,h:246,color:"#729d69",label:"Cultivo B"},
 {x:514,y:52,w:72,h:246,color:"#6f9963",label:"Cultivo C"}]
};
export type Motion=SimulationCommand|"stop";
export type SimReading=Sample&{t:number;speed_cm_s:number;heading_deg:number};
export type SimLog={t:number;message:string};
export type SimState={scenario:Scenario;x:number;y:number;heading:number;speed:number;armed:boolean;auto:boolean;flash:boolean;motion:Motion;remaining:number;time:number;travel:number;blocked:number;trail:Point[];history:SimReading[];events:SimLog[];notice:string};
export type SimAction={type:"tick"}|{type:"arm";value:boolean}|{type:"move";command:SimulationCommand}|{type:"auto";value:boolean}|{type:"flash";value:boolean}|{type:"speed";value:number}|{type:"reset";scenario?:Scenario};
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const round=(x:number)=>Math.round(x*10)/10;
const normalized=(r:number)=>(r+Math.PI*2)%(Math.PI*2);
export function rayDistance(p:Point,angle:number,scenario:Scenario,max=400):{distance:number;color:string}{
 const dx=Math.cos(angle),dy=Math.sin(angle);
 const wall=Math.min(dx>1e-9?(W-p.x)/dx:dx< -1e-9?-p.x/dx:Infinity,dy>1e-9?(H-p.y)/dy:dy< -1e-9?-p.y/dy:Infinity);
 let distance=Math.min(max,wall),color=wall<=max?"#405766":"#243c49";
 for(const o of worlds[scenario]){
  const axis=(origin:number,d:number,min:number,max:number):[number,number]=>Math.abs(d)<1e-9?(origin>=min&&origin<=max?[-Infinity,Infinity]:[Infinity,-Infinity]):[Math.min((min-origin)/d,(max-origin)/d),Math.max((min-origin)/d,(max-origin)/d)];
  const [tx0,tx1]=axis(p.x,dx,o.x,o.x+o.w),[ty0,ty1]=axis(p.y,dy,o.y,o.y+o.h);
  const near=Math.max(tx0,ty0,0),far=Math.min(tx1,ty1);
  if(near<=far&&near<distance){distance=near;color=o.color}
 }
 return {distance:Math.max(0,distance),color};
}
export function canOccupy(p:Point,scenario:Scenario){
 if(p.x<R||p.x>W-R||p.y<R||p.y>H-R)return false;
 return worlds[scenario].every(o=>Math.hypot(p.x-clamp(p.x,o.x,o.x+o.w),p.y-clamp(p.y,o.y,o.y+o.h))>=R);
}
export function sensing(s:SimState):SimReading{
 const distance=Math.max(2,Math.min(400,Math.round(rayDistance(s,s.heading,s.scenario).distance-R)));
 return {t:round(s.time),distance_cm:distance,temperature_c:round((s.scenario==="huerta"?23:24)+1.8*Math.sin(s.x/170)+.5*Math.cos(s.time/10)),humidity_pct:round((s.scenario==="huerta"?68:51)+6*Math.sin(s.y/110)),rssi_dbm:Math.max(-95,Math.round(-38-Math.hypot(s.x-50,s.y-40)/16)),soil_adc:s.scenario==="huerta"?Math.round(1900+600*Math.sin(s.x/126)*Math.cos(s.y/100)):null,motion:s.motion!=="stop",speed_cm_s:s.motion==="avanzar"||s.motion==="retroceder"?s.speed:0,heading_deg:Math.round(normalized(s.heading)*180/Math.PI)};
}
export function startSimulation(scenario:Scenario="laboratorio"):SimState{
 const s:SimState={scenario,x:75,y:210,heading:0,speed:45,armed:false,auto:false,flash:false,motion:"stop",remaining:0,time:0,travel:0,blocked:0,trail:[{x:75,y:210}],history:[],events:[],notice:"Simulación lista. Habilita el banco para iniciar."};
 return {...s,history:[sensing(s)]};
}
function event(s:SimState,message:string):SimState{return {...s,notice:message,events:[{t:round(s.time),message},...s.events].slice(0,40)}}
export function simulator(s:SimState,a:SimAction):SimState{
 if(a.type==="reset")return startSimulation(a.scenario??s.scenario);
 if(a.type==="arm")return event({...s,armed:a.value,auto:false,motion:"stop",remaining:0},a.value?"Banco virtual habilitado.":"Banco virtual deshabilitado.");
 if(a.type==="speed")return {...s,speed:clamp(Number.isFinite(a.value)?a.value:45,15,90)};
 if(a.type==="flash")return event({...s,flash:a.value},a.value?"Flash virtual encendido.":"Flash virtual apagado.");
 if(a.type==="auto"){if(!s.armed&&a.value)return event(s,"Habilita primero el banco virtual.");return event({...s,auto:a.value,motion:"stop",remaining:0},a.value?"Navegación automática simulada.":"Modo manual; detenido.")}
 if(a.type==="move"){
  if(a.command==="stop")return event({...s,armed:false,auto:false,motion:"stop",remaining:0},"STOP · simulación detenida y desarmada.");
  if(!s.armed)return event(s,"Banco deshabilitado.");
  return event({...s,auto:false,motion:a.command,remaining:1.2},"Orden virtual: "+a.command+".");
 }
 // Fixed 100 ms step. No timers, external calls or hardware integration inside the reducer.
 let next={...s,time:round(s.time+.1)};
 let motion=next.armed?next.motion:"stop";
 if(next.armed&&next.auto){
  const distance=rayDistance(next,next.heading,next.scenario).distance-R;
  if(distance<45){
   const left=rayDistance(next,next.heading-Math.PI/3,next.scenario).distance;
   const right=rayDistance(next,next.heading+Math.PI/3,next.scenario).distance;
   motion=next.motion==="izquierda"||next.motion==="derecha"?next.motion:right>=left?"derecha":"izquierda";
  }else motion="avanzar";
 }else if(next.remaining<=0)motion="stop";
 if(motion==="izquierda"||motion==="derecha"){next.heading=normalized(next.heading+(motion==="derecha"?1:-1)*.125)}
 if(motion==="avanzar"||motion==="retroceder"){
  const direction=next.heading+(motion==="retroceder"?Math.PI:0);
  const dx=Math.cos(direction)*next.speed*.1,dy=Math.sin(direction)*next.speed*.1;
  const clearance=rayDistance(next,direction,next.scenario).distance-R;
  const point={x:next.x+dx,y:next.y+dy};
  if(clearance<=Math.hypot(dx,dy)+4||!canOccupy(point,next.scenario)){
   next=event({...next,blocked:next.blocked+1,remaining:0},"Obstáculo virtual: desplazamiento bloqueado.");
   motion=next.auto?"derecha":"stop";
  }else{
   next.x=point.x;next.y=point.y;next.travel+=Math.hypot(dx,dy);
   if(Math.round(next.time*10)%3===0)next.trail=[...next.trail,point].slice(-220);
  }
 }
 next.motion=motion;
 if(!next.auto)next.remaining=Math.max(0,round(next.remaining-.1));
 if(Math.round(next.time*10)%10===0)next.history=[...next.history,sensing(next)].slice(-90);
 return next;
}
