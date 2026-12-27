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
  if(error||!user||user.is_anonymous||!user.email_confirmed_at)return null;
  // The database binds the sole owner to the exact authenticated UUID, email and grant.
  // Do not derive authorization from a submitted email or mutable user metadata.
  const [{data:admin,error:adminError},{data:profile}]=await Promise.all([
    supabase.rpc("dl_is_admin"),
    supabase.from("dl_profiles").select("display_name,role,created_at").eq("user_id",user.id).maybeSingle()
  ]);
  const isAdmin=!adminError&&admin===true;
  return {supabase,user,isAdmin,role:"student" as const,name:profile?.display_name??"",joinedAt:profile?.created_at??user.created_at};
}
export function sameOrigin(req:Request){const origin=req.headers.get("origin");if(!origin)return false;try{return new URL(origin).origin===new URL(req.url).origin;}catch{return false;}}
