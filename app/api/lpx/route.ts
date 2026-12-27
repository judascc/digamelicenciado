import {identity,sameOrigin} from "@/lib/backend";
import {getCourse,allLessons} from "@/lib/curriculum";
import {readProgress} from "@/lib/progress-server";
import type {LpxAction,TutorIntent} from "@/lib/lpx";
const actions=new Set<LpxAction>(["start","read","draft","practice","attempt","help","review"]);
const intents=new Set<TutorIntent>(["explanation","example","practice","hint","reflection","reinforcement","other"]);
const invalid=(message:string,status=400)=>Response.json({error:message},{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(req:Request){
 if(!sameOrigin(req))return invalid("Origen inválido",403);
 const session=await identity();if(!session)return invalid("Inicia sesión para guardar tus avances.",401);
 let body:Record<string,unknown>;
 try{const raw=await req.text();if(raw.length>12000)return invalid("Solicitud demasiado grande",413);const value=JSON.parse(raw);if(!value||typeof value!=="object"||Array.isArray(value))return invalid("Solicitud inválida");body=value;}catch{return invalid("Solicitud inválida")}
 const course=typeof body.course==="string"?getCourse(body.course):undefined,lesson=course&&allLessons(course).find(l=>l.id===body.lesson);
 const action=body.action as LpxAction,requestId=body.requestId,ficha=body.ficha as number;
 if(!course||!lesson||!actions.has(action)||typeof requestId!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requestId)||!Number.isInteger(ficha)||ficha<0||ficha>2)return invalid("Ficha o acción inválida");
 const practice=["draft","practice","attempt"].includes(action);
 const evidence=practice&&typeof body.evidence==="string"?body.evidence:null;
 const criteria=practice&&Array.isArray(body.criteria)&&body.criteria.every(v=>typeof v==="boolean")?body.criteria as boolean[]:null;
 if(practice&&(evidence===null||evidence.length>2000||criteria===null||criteria.length!==lesson.criteria.length))return invalid("Completa la evidencia y sus criterios");
 if((action==="practice"||action==="attempt")&&(evidence!.trim().length<30||!criteria!.every(Boolean)))return invalid("Revisa tu práctica antes de continuar");
 const answer=action==="attempt"&&Number.isInteger(body.answer)?body.answer as number:null;
 if(action==="attempt"&&(answer===null||answer<0||answer>=lesson.options.length))return invalid("Elige una respuesta");
 const intent=action==="help"&&intents.has(body.intent as TutorIntent)?body.intent as TutorIntent:null;
 if(action==="help"&&!intent)return invalid("Selecciona una ayuda válida");
 try{
  const {data,error}=await session.supabase.rpc("dl_lpx_action",{p_course:course.slug,p_lesson:lesson.id,p_action:action,p_request_id:requestId,p_ficha:ficha,p_evidence:evidence,p_checks:criteria,p_answer:answer,p_intent:intent});
  if(error||!data){const msg=error?.message??"";if(/locked|prerequisite|first/i.test(msg))return invalid("Completa primero la ficha o lección anterior.",409);return invalid("No pudimos guardar el proceso. Reintenta.",503);}
  const progress=action==="attempt"?await readProgress(session.supabase,session.user.id):undefined;
  return Response.json({journey:data.journey,correct:data.correct,progress},{headers:{"Cache-Control":"private, no-store"}});
 }catch{return invalid("No pudimos guardar el proceso. Reintenta.",503)}
}
