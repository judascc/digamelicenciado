import "server-only";
import type {SupabaseClient} from "@supabase/supabase-js";
import type {Journey,JourneyMap,LpxAnalytics} from "./lpx";
export async function readJourney(client:SupabaseClient,uid:string,course?:string):Promise<JourneyMap>{
 let query=client.from("dl_learning_journey").select("course_slug,lesson_id,stage,draft_evidence,criteria,started_at,read_at,practice_at,updated_at").eq("user_id",uid);
 if(course)query=query.eq("course_slug",course);
 const {data,error}=await query;if(error)throw new Error("No se pudo cargar el proceso por ficha");
 return Object.fromEntries((data??[]).map(r=>[r.course_slug+":"+r.lesson_id,r as Journey]));
}
export async function readLpxAnalytics(client:SupabaseClient):Promise<LpxAnalytics|null>{
 const {data,error}=await client.rpc("dl_lpx_analytics");
 return error||!data?null:data as LpxAnalytics;
}
