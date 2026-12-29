import {isSessionId,isCommandId,isCommandResult,diagnosticLines} from "@/lib/robot-control";
import {controlClient,bridgeAuthorized,reply,parseBody,robotId} from "@/lib/robot-control-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function POST(req:Request){
 if(!bridgeAuthorized(req.headers.get("authorization")))return reply({error:"No autorizado"},401);
 const db=controlClient();if(!db)return reply({error:"Control desactivado"},503);
 const x=await parseBody(req);if(!x||!isSessionId(x.session_id))return reply({error:"Solicitud inválida"},422);
 const now=Date.now(),stamp=new Date(now).toISOString();
 if(x.op==="poll"){
  if(typeof x.expires_at!=="number"||!Number.isFinite(x.expires_at)||x.expires_at<=now||x.expires_at>now+901000)return reply({error:"Sesión inválida"},422);
  const expiry=new Date(x.expires_at).toISOString();
  const heartbeat=await db.from("dl_robot_control_session").upsert({robot_id:robotId,session_id:x.session_id,last_seen:stamp,expires_at:expiry});
  if(heartbeat.error)return reply({error:"Control no disponible"},503);
  if(x.busy!==false)return reply({command:null});
  const {data:pending,error}=await db.from("dl_robot_camera_commands").select("id,action,expires_at").eq("robot_id",robotId).eq("session_id",x.session_id).eq("state","queued").gt("expires_at",stamp).order("created_at").limit(1).maybeSingle();
  if(error)return reply({error:"Control no disponible"},503);if(!pending)return reply({command:null});
  // Conditional update: a command is handed out at most once. No automatic resend.
  const {data:claimed,error:claimError}=await db.from("dl_robot_camera_commands").update({state:"claimed",claimed_at:stamp}).eq("id",pending.id).eq("robot_id",robotId).eq("session_id",x.session_id).eq("state","queued").gt("expires_at",stamp).select("id,action,expires_at").maybeSingle();
  return claimError?reply({error:"Control no disponible"},503):reply({command:claimed});
 }
 if(x.op==="result"&&isCommandId(x.id)&&isCommandResult(x.state)){
  const {data,error}=await db.from("dl_robot_camera_commands").update({state:x.state,diagnostics:diagnosticLines(x.lines),completed_at:stamp}).eq("id",x.id).eq("robot_id",robotId).eq("session_id",x.session_id).eq("state","claimed").select("id").maybeSingle();
  return error?reply({error:"Registro no disponible"},503):reply({recorded:!!data});
 }
 return reply({error:"Operación no permitida"},422);
}
