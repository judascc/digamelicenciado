"use client";
import {useState,useEffect} from "react";
import {Activity,Camera,Cpu,Database,Plus,Radio,ShieldCheck,Wifi} from "lucide-react";
import {explorer,sensors,type Robot,type RealSample,type Component} from "@/lib/robotics";
import RobotSimulator from "@/components/RobotSimulator";
import RobotCamera from "@/components/RobotCamera";
import RobotControls from "@/components/RobotControls";
import MainRobotControls from "@/components/MainRobotControls";
const metrics=[{key:"distance_cm",label:"Distancia frontal",unit:"cm",max:400},{key:"temperature_c",label:"Temperatura",unit:"°C",max:85},{key:"humidity_pct",label:"Humedad",unit:"%",max:100},{key:"rssi_dbm",label:"Wi-Fi",unit:"dBm",max:120},{key:"soil_adc",label:"Suelo",unit:"ADC",max:4095}] as const;
export default function RobotLab(){
 const [mode,setMode]=useState<"real"|"sim">("sim");
 const [robots,setRobots]=useState<Robot[]>([{...explorer}]);
 const [selected,setSelected]=useState<string>(explorer.id);
 const [name,setName]=useState("");const [board,setBoard]=useState("ESP32");
 const [metric,setMetric]=useState<(typeof metrics)[number]>(metrics[0]);
 const [lastRefresh,setLastRefresh]=useState(0);const [source,setSource]=useState<Component>("main");
 const [real,setReal]=useState<{main:RealSample[];camera:RealSample[]}>({main:[],camera:[]});const [status,setStatus]=useState("Consultando estado de conexión…");
 const robot=robots.find(r=>r.id===selected)??robots[0];const isSim=mode==="sim";
 const series=real[source];const latest=series.at(-1);const cam=real.camera.at(-1);
 const cameraRecent=cam&&lastRefresh-Date.parse(cam.received_at)<30000;
 useEffect(()=>{let active=true;async function load(){try{const response=await fetch("/api/robotica/status",{cache:"no-store"});if(!response.ok)throw Error();const r=await response.json();if(!active)return;setLastRefresh(Date.now());setReal(r.samples??{main:[],camera:[]});setStatus(!r.storageReady?"Almacenamiento no disponible":r.telemetryIngestion?"Ingesta habilitada · verificando mediciones":"Base disponible · ingesta apagada")}catch{if(active){setStatus("No se pudo consultar la API");setReal({main:[],camera:[]})}}}void load();const timer=setInterval(load,15000);return()=>{active=false;clearInterval(timer)}},[]);
 function register(e:React.FormEvent){e.preventDefault();if(!isSim||!name.trim()||!board.trim())return;const id="demo-"+crypto.randomUUID();setRobots(old=>[...old,{id,name:name.trim(),board:board.trim(),firmware:"Sin firmware"}]);setSelected(id);setName("")}
 return <div className="robot-lab">
 <div className="dashboard-heading"><div><span className="eyebrow accent">Investigación y desarrollo</span><h1>Robótica IA</h1><p>Centro de operaciones · dispositivos, telemetría y pruebas.</p></div><span className="pill light-pill"><ShieldCheck size={15}/> Movimiento físico bloqueado</span></div>
 <div className="robot-mode"><div><strong>{isSim?"Simulación · entorno virtual":"Datos reales · control y telemetría"}</strong><p>{isSim?"Explora los sensores y controles del carrito sin enviar comandos ni escribir en la base.":"Las mediciones se consultan desde Supabase. La cámara real admite capturas JPEG privadas bajo demanda; no es vídeo continuo."}</p></div><div className="robot-tabs"><button className={!isSim?"btn primary":"btn secondary"} aria-pressed={!isSim} onClick={()=>{setMode("real");setSelected(explorer.id)}}>Real</button><button className={isSim?"btn primary":"btn secondary"} aria-pressed={isSim} onClick={()=>setMode("sim")}>Simulación</button></div></div>
 {isSim?<><RobotSimulator robot={robot} key={robot.id}/><details className="panel robot-registry"><summary><strong>Registro de prototipos virtuales</strong></summary><label htmlFor="sim-robot">Prototipo</label><select id="sim-robot" value={selected} onChange={e=>setSelected(e.target.value)}>{robots.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select><form onSubmit={register} className="robot-form"><label>Nombre<input maxLength={60} value={name} onChange={e=>setName(e.target.value)} required/></label><label>Placa<input maxLength={60} value={board} onChange={e=>setBoard(e.target.value)} required/></label><button className="btn secondary"><Plus size={16}/> Registrar en sesión</button></form><p>Los prototipos virtuales se conservan únicamente en esta sesión; no se crean registros reales.</p></details></>:<>
 <div className="robot-layout">
 <section className="panel robot-registry"><h2><Cpu size={20}/> Registro real</h2><h3>{explorer.name}</h3><p>{explorer.board}</p><div className="metric-line"><span>Firmware observado</span><b>{latest?.firmware_version??"Sin verificar"}</b></div><div className="metric-line"><span>Conexión</span><b>{latest?(lastRefresh-Date.parse(latest.received_at)<30000?"Lectura reciente":"Sin lecturas recientes"):"Sin verificar"}</b></div><p>{status}</p></section>
 <section className="panel"><h2><Camera size={20}/> ESP32-CAM real</h2><RobotCamera/><p>{cam?cameraRecent?cam.camera_ready===true?"Cámara inicializada":cam.camera_ready===false?"Fallo de inicialización":"Sin estado":"Estado histórico · sin lectura reciente":"Todavía no se ha recibido telemetría de cámara"}</p></section>
 </div>
 <MainRobotControls/>
 <RobotControls/>
 <section className="panel robot-telemetry"><div className="robot-row"><h2><Activity size={20}/> Telemetría real</h2><span className="pill light-pill">Lectura privada</span></div><div className="robot-metrics">{metrics.map(m=><div key={m.key}><small>{m.label}</small><strong>{latest?.[m.key]??"—"} <small>{m.unit}</small></strong></div>)}</div>
 <div className="robo-real-selects"><label>Componente<select value={source} onChange={e=>setSource(e.target.value as Component)}><option value="main">ESP32 principal</option><option value="camera">ESP32-CAM</option></select></label><label>Serie<select value={metric.key} onChange={e=>setMetric(metrics.find(m=>m.key===e.target.value)??metrics[0])}>{metrics.map(m=><option key={m.key} value={m.key}>{m.label}</option>)}</select></label></div>
 {latest&&<div className="metric-line"><span>Tiempo activo</span><b>{latest.uptime_seconds} s</b>{source==="camera"&&<span>Cámara: {latest.camera_ready===true?"Inicializada":latest.camera_ready===false?"Fallo de inicialización":"Sin verificar"}</span>}</div>}
 {series.length>0?<div className="robot-chart" aria-label={"Mediciones reales: "+metric.label}>{series.slice(-12).map((s,i)=><div className="robot-bar-cell" key={i}><small>{s[metric.key]??"—"}</small>{s[metric.key]!==null&&<div className="robot-bar" style={{height:Math.max(3,Math.abs(s[metric.key]??0)/metric.max*100)+"%"}}/>}<small>{new Date(s.observed_at).toLocaleTimeString("es-CO",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}</small></div>)}</div>:<div className="robot-empty">No hay muestras reales disponibles.</div>}
 <small>{latest?"Última lectura: "+new Date(latest.received_at).toLocaleString("es-CO"):"Sin datos medidos"} · actualización cada 15 segundos</small></section>
 </>}
 <div className="robot-layout"><section className="panel"><h2>Sensores y firmware</h2><div className="robot-sensors">{sensors.map(s=><div key={s.name}><b>{s.name}</b><small>{s.metric}{s.unit?" · "+s.unit:""}</small><span>{s.state}</span></div>)}</div><p>Firmware de cámara: la versión se obtiene de la telemetría real. Actualizaciones OTA y movimiento físico bloqueados.</p></section>
 <section className="panel"><h2>Integración y estado</h2><div className="robot-pipeline">{[{I:Cpu,t:"ESP32",d:real.main.length?"Lecturas registradas":"Pendiente"},{I:Radio,t:"MQTT / TLS",d:"Gateway externo"},{I:Wifi,t:"API",d:status},{I:Database,t:"Supabase",d:"Lecturas protegidas por RLS"},{I:ShieldCheck,t:"MCP",d:"Consulta vía Supabase"}].map(({I,t,d})=><div key={t}><I size={24}/><b>{t}</b><small>{d}</small></div>)}</div><p>La parada física debe ser local, independiente de IA y red. Sin endpoints de movimiento. Control de LED, sensor y cámara solo mediante sesiones USB locales autorizadas.</p></section></div>
 </div>
}
