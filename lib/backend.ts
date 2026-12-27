import "server-only";
import {createServerClient} from "@supabase/ssr";
import {cookies} from "next/headers";
export const backendEnabled=()=>process.env.DL_BACKEND_ENABLED==="true"&&!!process.env.NEXT_PUBLIC_SUPABASE_URL&&!!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export async function db(){
  if(!backendEnabled())return null;
  const store=await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{cookies:{
    getAll(){return store.getAll()},
    setAll(values){try{values.forEach(({name,value,options})=>store.set(name,value,options));}catch{/* Server component; server actions/route handlers set cookies. */}}
  }});
}
export async function identity(){
  const supabase=await db();if(!supabase)return null;
  const {data:{user},error}=await supabase.auth.getUser();
  if(error||!user||!user.email_confirmed_at)return null;
  const {data:admin}=await supabase.from("dl_admins").select("user_id").eq("user_id",user.id).maybeSingle();
  const isAdmin=!!(admin&&process.env.DL_ADMIN_USER_ID===user.id&&process.env.DL_ADMIN_EMAIL?.toLowerCase()===user.email?.toLowerCase());
  const {data:profile}=await supabase.from("dl_profiles").select("display_name,role").eq("user_id",user.id).maybeSingle();
  return {supabase,user,isAdmin,role:profile?.role==="teacher"?"teacher":"student",name:profile?.display_name??""};
}
export function sameOrigin(req:Request){const origin=req.headers.get("origin");if(!origin)return false;try{return new URL(origin).origin===new URL(req.url).origin;}catch{return false;}}
