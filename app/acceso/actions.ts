"use server";
import {db} from "@/lib/backend";
import {redirect} from "next/navigation";
export type AuthState={message:string;ok?:boolean};
export async function authenticate(_:AuthState,form:FormData):Promise<AuthState>{
  const client=await db();if(!client)return {message:"El registro se habilitará al activar la base educativa. Puedes utilizar el piloto sin cuenta."};
  const email=String(form.get("email")??"").trim().toLowerCase();
  const password=String(form.get("password")??"");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<8||password.length>128)return {message:"Verifica tu correo y utiliza una contraseña de al menos 8 caracteres."};
  const mode=String(form.get("mode")??"login");
  if(mode==="signup"){
    if(email===process.env.DL_ADMIN_EMAIL?.toLowerCase())return {message:"No es posible crear esta cuenta desde el registro público."};
    if(form.get("consent")!=="yes")return {message:"Confirma las condiciones de participación en el piloto para crear una cuenta."};
    // Redirect origin comes from server configuration, never user input.
    const base=process.env.DL_SITE_URL;
    if(!base)return {message:"El registro aún no está configurado."};
    const {data,error}=await client.auth.signUp({email,password,options:{emailRedirectTo:new URL("/auth/callback",base).href}});
    if(error)return {message:"No fue posible completar el registro. Inténtalo más tarde."};
    if(data.session&&data.user?.email_confirmed_at){const {error:profileError}=await client.rpc("dl_ensure_profile");if(!profileError)redirect("/campus");await client.auth.signOut();}
    return {message:"Si no ingresaste automáticamente, la cuenta requiere confirmación o ya existe. Intenta iniciar sesión; si el problema continúa, contacta soporte."};
  }
  const {data,error}=await client.auth.signInWithPassword({email,password});
  if(error||!data.user?.email_confirmed_at){if(data.session)await client.auth.signOut();return {message:"No fue posible iniciar sesión. Verifica tu correo y contraseña."};}
  const {error:profileError}=await client.rpc("dl_ensure_profile");
  if(profileError){await client.auth.signOut();return {message:"La cuenta educativa no pudo habilitarse. Contacta a soporte."};}
  redirect("/campus");
}
export async function signOut(){const client=await db();if(client)await client.auth.signOut();redirect("/acceso");}
