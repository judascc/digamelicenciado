import {isSessionId,isCommandId,isCommandResult} from "@/lib/robot-control";
import {mainDiagnostic,isMainAction} from "@/lib/main-robot-control";
import {mainBridgeAuthorized,mainControlClient,parseBody,reply,robotId} from "@/lib/main-robot-control-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function POST(req:Request){
 if(!mainBridgeAuthorized(req.headers.get("authorization")))return reply({error:"No autorizado"},401);
 const db=mainControlClient();if(!db)return reply({error:"Control desactivado"},503);
 const x=await parseBody(req);if(!x||!isSessionId(x.session_id))return reply({error:"Solicitud inválida"},422);
 const now=Date.now(),stamp=new Date(now).toISOString();
 if(x.op==="end"){
  const {error}=await db.from("dl_robot_main_session").update({expires_at:stamp,last_seen:stamp}).eq("robot_id",robotId).eq("session_id",x.session_id);
  return error?reply({error:"Control no disponible"},503):reply({ended:true});
 }
 if(x.op==="poll"){
  if(typeof x.expires_at!=="number"||!Number.isFinite(x.expires_at)||x.expires_at<=now||x.expires_at>now+901000||typeof x.busy!=="boolean")return reply({error:"Sesión inválida"},422);
  const expiry=new Date(x.expires_at).toISOString();
  const heartbeat=await db.from("dl_robot_main_session").upsert({robot_id:robotId,session_id:x.session_id,last_seen:stamp,expires_at:expiry});
  if(heartbeat.error)return reply({error:"Control no disponible"},503);
  if(x.busy)return reply({command:null});
  const {data:pending,error}=await db.from("dl_robot_main_commands").select("id,action,expires_at").eq("robot_id",robotId).eq("session_id",x.session_id).eq("state","queued").gt("expires_at",stamp).order("created_at").limit(1).maybeSingle();
  if(error)return reply({error:"Control no disponible"},503);if(!pending||!isMainAction(pending.action))return reply({command:null});
  const {data:claimed,error:claimError}=await db.from("dl_robot_main_commands").update({state:"claimed",claimed_at:stamp}).eq("id",pending.id).eq("robot_id",robotId).eq("session_id",x.session_id).eq("state","queued").gt("expires_at",stamp).select("id,action,expires_at").maybeSingle();
  return claimError?reply({error:"Control no disponible"},503):reply({command:claimed});
 }
 if(x.op==="result"&&isCommandId(x.id)&&isCommandResult(x.state)){
  const diagnostic=x.state==="confirmed"?mainDiagnostic(x.diagnostic):null;
  if(x.state==="confirmed"&&!diagnostic)return reply({error:"Diagnóstico inválido"},422);
  const {data,error}=await db.from("dl_robot_main_commands").update({state:x.state,diagnostic,completed_at:stamp}).eq("id",x.id).eq("robot_id",robotId).eq("session_id",x.session_id).eq("state","claimed").gt("expires_at",stamp).select("id").maybeSingle();
  return error?reply({error:"Registro no disponible"},503):reply({recorded:!!data});
 }
 return reply({error:"Operación no permitida"},422);
}
