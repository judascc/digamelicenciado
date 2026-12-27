import "server-only";
import {redirect} from "next/navigation";
import {identity} from "./backend";
import {readProgress} from "./progress-server";
export async function requireStudent(course?:string){
 const session=await identity();
 if(!session)redirect(course?"/acceso?curso="+encodeURIComponent(course):"/acceso");
 return session;
}
export async function studentProgress(session:Awaited<ReturnType<typeof requireStudent>>){
 try{return await readProgress(session.supabase,session.user.id)}catch{return null}
}
