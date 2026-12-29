"use client";
import {useState,useEffect,useRef} from "react";
import {Camera,RefreshCw} from "lucide-react";
import Image from "next/image";
export default function RobotCamera(){
 const [url,setUrl]=useState("");const [status,setStatus]=useState("Sin imagen consultada");
 const [loading,setLoading]=useState(false);const current=useRef("");const request=useRef<AbortController|null>(null);
 useEffect(()=>()=>{request.current?.abort();if(current.current)URL.revokeObjectURL(current.current)},[]);
 async function refresh(){
  if(loading)return;request.current?.abort();const controller=new AbortController();request.current=controller;
  setLoading(true);
  try{
   const response=await fetch("/api/robotica/camera",{cache:"no-store",signal:controller.signal});
   if(!response.ok){setStatus(response.status===404?"No se ha recibido ninguna imagen":response.status===503?"Recepción todavía desactivada":"Imagen no disponible");return}
   if(response.headers.get("content-type")!=="image/jpeg")throw Error();
   const stamp=response.headers.get("x-frame-received-at");
   const next=URL.createObjectURL(await response.blob());
   if(controller.signal.aborted){URL.revokeObjectURL(next);return}
   if(current.current)URL.revokeObjectURL(current.current);current.current=next;setUrl(next);
   setStatus(stamp?"Última imagen recibida: "+new Date(stamp).toLocaleString("es-CO"):"Última imagen recibida · hora no disponible");
  }catch{if(!controller.signal.aborted)setStatus("No se pudo consultar la imagen")}finally{if(!controller.signal.aborted)setLoading(false)}
 }
 return <div><div className="robo-real-camera">{url?<Image src={url} unoptimized width={320} height={240} alt="Última captura privada del ESP32-CAM" style={{width:"100%",height:"auto",maxWidth:480,objectFit:"contain"}}/>:<Camera size={36}/>}<strong>{status}</strong><span>Captura JPEG privada · no es vídeo en directo</span></div><button type="button" className="btn secondary" onClick={refresh} disabled={loading}><RefreshCw size={16}/>{loading?"Consultando…":"Consultar última imagen"}</button><p>Solicita una fotografía o una sesión de captura en el panel de control. La imagen solo estará disponible si MQTT y la recepción privada están conectados.</p></div>
}
