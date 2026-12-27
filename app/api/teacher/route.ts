import {identity,sameOrigin} from "@/lib/backend";
export async function POST(req:Request){
 if(!sameOrigin(req))return Response.json({error:"Origen inválido"},{status:403});
 const s=await identity();if(!s)return Response.json({error:"Inicia sesión"}, {status:401});
 let body;try{const text=await req.text();if(text.length>150000)return Response.json({error:"Solicitud demasiado grande"},{status:413});body=JSON.parse(text)}catch{return Response.json({error:"Solicitud inválida"},{status:400})}
 if(body.action==="application"){
 const {area,bio}=body;if(typeof area!=="string"||area.trim().length<3||area.length>100||typeof bio!=="string"||bio.trim().length<30||bio.length>2000)return Response.json({error:"Completa la información del área y tu experiencia"},{status:400});
 const {error}=await s.supabase.from("dl_teacher_applications").insert({user_id:s.user.id,area:area.trim(),bio:bio.trim()});return error?Response.json({error:"No se pudo registrar o ya tienes una solicitud"},{status:409}):Response.json({ok:true});}
 if(body.action==="draft"){
 if(s.role!=="teacher"&&!s.isAdmin)return Response.json({error:"Requiere aprobación docente"},{status:403});
 const d=body.draft;
 const str=(v:unknown,min:number,max:number)=>typeof v==="string"&&v.trim().length>=min&&v.length<=max;
 if(!d||!str(d.title,5,140)||!str(d.area,2,100)||!str(d.outcome,15,1000)||!["Principiante","Intermedio","Avanzado"].includes(d.level)||!Array.isArray(d.modules)||d.modules.length<1||d.modules.length>12||!d.modules.every((m:{title:unknown;lessons:unknown[]})=>str(m.title,1,120)&&Array.isArray(m.lessons)&&m.lessons.length>=1&&m.lessons.length<=20&&m.lessons.every((l:unknown)=>{if(!l||typeof l!=="object")return false;const v=l as Record<string,unknown>;return str(v.title,1,140)&&str(v.concept,1,2000)&&str(v.practice,1,1000)&&str(v.question,1,500)&&str(v.feedback,1,1000)&&Array.isArray(v.options)&&v.options.length===3&&v.options.every(o=>str(o,1,300))&&Number.isInteger(v.correct)&&Number(v.correct)>=0&&Number(v.correct)<=2})))return Response.json({error:"El curso está incompleto o no cumple el formato"},{status:400});
 const {error}=await s.supabase.from("dl_course_drafts").insert({owner_id:s.user.id,title:d.title,area:d.area,content:d});return error?Response.json({error:"No se pudo guardar el curso"},{status:503}):Response.json({ok:true});}
 return Response.json({error:"Acción no válida"},{status:400});
}
