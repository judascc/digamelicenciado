import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import {emptyEntry,type Progress} from "./curriculum";
export async function readProgress(supabase:SupabaseClient,userId:string):Promise<Progress>{
 const {data,error}=await supabase.from("dl_progress").select("course_slug,lesson_id,attempts,completed,evidence").eq("user_id",userId);
 if(error)throw new Error("No se pudo cargar el progreso");
 const p:Progress={};
 for(const item of data??[]){const e=p[item.course_slug]??(p[item.course_slug]=emptyEntry());e.attempts[item.lesson_id]=item.attempts;if(item.completed){e.completed.push(item.lesson_id);e.evidence[item.lesson_id]=item.evidence??"";}}
 return p;
}
