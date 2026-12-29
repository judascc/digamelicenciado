import {validateEnvelope} from "@/lib/robotics";
import {gatewayAuthorized,ingestClient} from "@/lib/robotics-server";
export const runtime="nodejs";
const headers={"Cache-Control":"no-store"};
const reply=(body:object,status:number)=>Response.json(body,{status,headers});
export async function POST(req:Request){
 const db=ingestClient();
 if(!db)return reply({error:"Recepción desactivada; no se almacenó ningún dato."},503);
 if(!gatewayAuthorized(req.headers.get("authorization")))return reply({error:"No autorizado"},401);
 if(!req.headers.get("content-type")?.startsWith("application/json"))return reply({error:"Formato inválido"},415);
 let raw:string;
 try{raw=await req.text();if(Buffer.byteLength(raw)>2048)return reply({error:"Mensaje demasiado grande"},413)}catch{return reply({error:"Solicitud inválida"},400)}
 let input:unknown;try{input=JSON.parse(raw)}catch{return reply({error:"JSON inválido"},400)}
 if(!validateEnvelope(input))return reply({error:"Telemetría inválida o caducada"},422);
 const {robot_id,component,boot_id,seq,observed_at,firmware_version,uptime_seconds,camera_ready,metrics}=input;
 const {error}=await db.from("dl_robot_telemetry").insert({robot_id,component,boot_id,seq,observed_at,firmware_version,uptime_seconds,camera_ready,...metrics});
 if(error?.code==="23505")return reply({stored:false,reason:"duplicado o intervalo mínimo"},200);
 if(error)return reply({error:"No se pudo almacenar"},503);
 return reply({stored:true},201);
}
