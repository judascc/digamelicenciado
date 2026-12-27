import {createServerClient} from "@supabase/ssr";
import {NextResponse,type NextRequest} from "next/server";

export async function proxy(request:NextRequest){
  let response=NextResponse.next({request});
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(process.env.DL_BACKEND_ENABLED!=="true"||!url||!key)return response;
  const supabase=createServerClient(url,key,{cookies:{
    getAll(){return request.cookies.getAll()},
    setAll(values){
      values.forEach(({name,value})=>request.cookies.set(name,value));
      response=NextResponse.next({request});
      values.forEach(({name,value,options})=>response.cookies.set(name,value,options));
    }
  }});
  // Refresh the session when necessary; access decisions remain in server pages and RLS.
  await supabase.auth.getUser();
  response.headers.set("Cache-Control","private, no-store");
  return response;
}
export const config={matcher:["/campus/:path*","/aprender/:path*","/acceso/:path*","/admin/:path*","/api/progress/:path*","/api/lpx/:path*"]};
