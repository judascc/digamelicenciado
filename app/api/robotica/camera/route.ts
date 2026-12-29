import {identity} from "@/lib/backend";
import {gatewayAuthorized,ingestClient} from "@/lib/robotics-server";
import {cameraBucket,cameraPath,maxFrameBytes,validFrame} from "@/lib/robot-camera";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"};
const reply=(body:object,status:number)=>Response.json(body,{status,headers});
export async function POST(req:Request){
 const db=ingestClient();
 if(!db)return reply({error:"Recepción desactivada"},503);
 if(!gatewayAuthorized(req.headers.get("authorization")))return reply({error:"No autorizado"},401);
 if(req.headers.get("content-type")!=="image/jpeg")return reply({error:"Formato inválido"},415);
 const len=Number(req.headers.get("content-length")??0);
 if(!Number.isInteger(len)||len<4||len>maxFrameBytes)return reply({error:"Tamaño inválido"},413);
 let data:Uint8Array;try{data=new Uint8Array(await req.arrayBuffer())}catch{return reply({error:"Solicitud inválida"},400)}
 if(data.length!==len||!validFrame(data,req.headers.get("x-captured-unix")))return reply({error:"Imagen inválida o caducada"},422);
 const store=db.storage.from(cameraBucket);
 const {data:files,error:listError}=await store.list("explorer-001",{limit:10,search:"latest.jpg"});
 if(listError)return reply({error:"No se pudo consultar la cámara"},503);
 const previous=files?.find(f=>f.name==="latest.jpg");
 if(previous?.updated_at&&Date.now()-Date.parse(previous.updated_at)<14000)return reply({stored:false,reason:"intervalo mínimo"},200);
 const {error}=await store.upload(cameraPath,data,{contentType:"image/jpeg",cacheControl:"0",upsert:true});
 return error?reply({error:"No se pudo guardar"},503):reply({stored:true},201);
}
export async function GET(){
 const s=await identity();
 if(!s)return reply({error:"No autenticado"},401);
 if(!s.isAdmin)return reply({error:"No autorizado"},403);
 const db=ingestClient();
 if(!db)return reply({error:"Recepción desactivada"},503);
 const store=db.storage.from(cameraBucket);
 const {data:files,error:listError}=await store.list("explorer-001",{limit:10,search:"latest.jpg"});
 if(listError)return reply({error:"Almacenamiento no disponible"},503);
 const last=files?.find(f=>f.name==="latest.jpg");
 if(!last)return reply({error:"No hay imágenes"},404);
 const {data,error}=await store.download(cameraPath);
 if(error||!data)return reply({error:"Imagen no disponible"},503);
 return new Response(data,{headers:{...headers,"Content-Type":"image/jpeg","X-Frame-Received-At":last.updated_at??""}});
}
