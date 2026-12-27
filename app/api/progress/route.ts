import {identity,sameOrigin} from "@/lib/backend";
import {allLessons,getCourse} from "@/lib/curriculum";
import {readProgress} from "@/lib/progress-server";
export async function GET(){const session=await identity();if(!session)return Response.json({error:"Sin sesión"},{status:401});try{return Response.json({progress:await readProgress(session.supabase,session.user.id)});}catch{return Response.json({error:"Progreso no disponible"},{status:503});}}
export async function POST(req:Request){
 if(!sameOrigin(req))return Response.json({error:"Origen inválido"},{status:403});
 const session=await identity();if(!session)return Response.json({error:"Sin sesión"},{status:401});
 let body;try{body=await req.json()}catch{return Response.json({error:"Solicitud inválida"},{status:400})}
 const course=getCourse(String(body.course??""));const lesson=course&&allLessons(course).find(l=>l.id===body.lesson);
 if(!course||!lesson||!Number.isInteger(body.answer)||body.answer<0||body.answer>=lesson.options.length)return Response.json({error:"Lección o respuesta inválida"},{status:400});
 const evidence=typeof body.evidence==="string"?body.evidence.trim():"";if(evidence.length<30||evidence.length>2000||body.criteria!==true)return Response.json({error:"Completa la práctica y sus criterios"},{status:400});
 try{const p=await readProgress(session.supabase,session.user.id);const e=p[course.slug];const list=allLessons(course);if(list.slice(0,list.indexOf(lesson)).some(l=>!e?.completed.includes(l.id)))return Response.json({error:"Completa primero las lecciones anteriores"},{status:409});
 const correct=lesson.correct===body.answer;
 const {error}=await session.supabase.rpc("dl_save_attempt",{p_course:course.slug,p_lesson:lesson.id,p_answer:body.answer,p_evidence:evidence});
 if(error)return Response.json({error:"No pudimos guardar tu intento"},{status:503});
 return Response.json({correct,progress:await readProgress(session.supabase,session.user.id)});
 }catch{return Response.json({error:"No pudimos guardar tu intento"},{status:503});}
}
