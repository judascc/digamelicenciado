import {identity,sameOrigin} from "@/lib/backend";
import {isMainAction} from "@/lib/main-robot-control";
import {sessionActive} from "@/lib/robot-control";
import {mainControlClient,reply,parseBody,robotId} from "@/lib/main-robot-control-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const fields="id,action,state,created_at,expires_at,completed_at,diagnostic";
export async function GET(){
 const user=await identity();if(!user)return reply({error:"No autenticado"},401);if(!user.isAdmin)return reply({error:"No autorizado"},403);
 const db=mainControlClient();if(!db)return reply({enabled:false,active:false,commands:[]});
 const [session,history]=await Promise.all([db.from("dl_robot_main_session").select("last_seen,expires_at").eq("robot_id",robotId).maybeSingle(),db.from("dl_robot_main_commands").select(fields).eq("robot_id",robotId).order("created_at",{ascending:false}).limit(12)]);
 if(session.error||history.error)return reply({enabled:true,active:false,commands:[],error:"Control no disponible"},503);
 const now=Date.now();
 const commands=(history.data??[]).map(c=>({...c,state:["queued","claimed"].includes(c.state)&&Date.parse(c.expires_at)<=now?"expired":c.state}));
 return reply({enabled:true,active:sessionActive(session.data,now),commands});
}
export async function POST(req:Request){
 const user=await identity();if(!user)return reply({error:"No autenticado"},401);if(!user.isAdmin||!sameOrigin(req))return reply({error:"No autorizado"},403);
 const db=mainControlClient();if(!db)return reply({error:"Control desactivado"},503);
 const input=await parseBody(req);if(!input||Object.keys(input).length!==1||!isMainAction(input.action))return reply({error:"Acción no permitida"},422);
 const now=Date.now(),stamp=new Date(now).toISOString();
 const {data:session,error}=await db.from("dl_robot_main_session").select("session_id,last_seen,expires_at").eq("robot_id",robotId).maybeSingle();
 if(error||!session||!sessionActive(session,now))return reply({error:"No hay sesión USB principal vigente"},409);
 const expired=await db.from("dl_robot_main_commands").update({state:"expired"}).eq("robot_id",robotId).in("state",["queued","claimed"]).lte("expires_at",stamp);
 if(expired.error)return reply({error:"Control no disponible"},503);
 const {data,error:writeError}=await db.from("dl_robot_main_commands").insert({robot_id:robotId,session_id:session.session_id,action:input.action,expires_at:new Date(Math.min(now+20000,Date.parse(session.expires_at))).toISOString()}).select(fields).single();
 if(writeError?.code==="23505")return reply({error:"Otra orden pendiente"},409);
 return writeError?reply({error:"Control no disponible"},503):reply({command:data},202);
}
