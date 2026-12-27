"use server";
import {db} from "@/lib/backend";
import {courses} from "@/lib/curriculum";
import {loginTarget} from "@/lib/navigation";
import {redirect} from "next/navigation";
export type AuthState={message:string;ok?:boolean};
export async function authenticate(_:AuthState,form:FormData):Promise<AuthState>{
  const client=await db();if(!client)return {message:"El registro se habilitará al activar la base educativa. El campus requiere una cuenta."};
  const email=String(form.get("email")??"").trim().toLowerCase();
  const password=String(form.get("password")??"");
  const mode=String(form.get("mode")??"login");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<(mode==="signup"?8:1)||password.length>128)return {message:mode==="signup"?"Verifica el correo y usa una contraseña de al menos 8 caracteres.":"Verifica el correo y contraseña."};
  const adminRequested=form.get("destination")==="admin",course=form.get("course"),slugs=courses.map(c=>c.slug);
  if(mode==="signup"){
    if(adminRequested)return {message:"El acceso administrativo no admite registros."};
    if(email===process.env.DL_ADMIN_EMAIL?.toLowerCase())return {message:"No es posible crear esta cuenta desde el registro público."};
    if(form.get("consent")!=="yes")return {message:"Confirma las condiciones de participación en el piloto para crear una cuenta."};
    // Redirect origin comes from server configuration, never user input.
    const base=process.env.DL_SITE_URL;
    if(!base)return {message:"El registro aún no está configurado."};
    const {data,error}=await client.auth.signUp({email,password,options:{emailRedirectTo:new URL("/auth/callback",base).href}});
    if(error)return {message:"No fue posible completar el registro. Inténtalo más tarde."};
    if(data.session&&data.user?.email_confirmed_at){const {error:profileError}=await client.rpc("dl_ensure_profile");if(!profileError)redirect(loginTarget({course,isAdmin:false,slugs}));await client.auth.signOut();}
    return {message:"Si no ingresaste automáticamente, la cuenta requiere confirmación o ya existe. Intenta iniciar sesión; si el problema continúa, contacta soporte."};
  }
  const {data,error}=await client.auth.signInWithPassword({email,password});
  if(error||!data.user?.email_confirmed_at){if(data.session)await client.auth.signOut();return {message:"No fue posible iniciar sesión. Verifica tu correo y contraseña."};}
  const {error:profileError}=await client.rpc("dl_ensure_profile");
  if(profileError){await client.auth.signOut();return {message:"La cuenta educativa no pudo habilitarse. Contacta a soporte."};}
  const {data:admin,error:adminError}=await client.rpc("dl_is_admin");
  redirect(loginTarget({course,adminRequested,isAdmin:!adminError&&admin===true,slugs}));
}
export async function signOut(form?:FormData){const client=await db();if(client)await client.auth.signOut();redirect(form?.get("destination")==="admin"?"/acceso?destino=admin":"/acceso");}
