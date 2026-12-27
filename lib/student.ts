import "server-only";
import {redirect} from "next/navigation";
import {identity} from "./backend";
import {readJourney} from "./lpx-server";
import {readProgress} from "./progress-server";
export async function requireStudent(course?:string){
 const session=await identity();
 if(!session)redirect(course?"/acceso?curso="+encodeURIComponent(course):"/acceso");
 return session;
}
export async function studentProgress(session:Awaited<ReturnType<typeof requireStudent>>){
 try{return await readProgress(session.supabase,session.user.id)}catch{return null}
}

export async function studentJourney(session:Awaited<ReturnType<typeof requireStudent>>,course?:string){
 try{return await readJourney(session.supabase,session.user.id,course)}catch{return null}
}
