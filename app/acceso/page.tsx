import Link from "next/link";
import {ArrowRight,GraduationCap,LockKeyhole} from "lucide-react";
import {PublicShell} from "@/components/ui";
import {backendEnabled,identity} from "@/lib/backend";
import {courses} from "@/lib/curriculum";
import {knownCourse,loginTarget} from "@/lib/navigation";
import {redirect} from "next/navigation";
import AuthForm from "@/components/AuthForm";
import {signOut} from "./actions";
export const dynamic="force-dynamic";
export const metadata={title:"Acceso",robots:{index:false,follow:false}};
export default async function Access({searchParams}:{searchParams:Promise<{modo?:string;destino?:string;curso?:string}>}){
 const p=await searchParams,adminRequested=p.destino==="admin",slugs=courses.map(c=>c.slug),course=knownCourse(p.curso,slugs),session=await identity();
 if(session&&(!adminRequested||session.isAdmin))redirect(loginTarget({course,isAdmin:session.isAdmin,adminRequested,slugs}));
 return <PublicShell><section className="wrap section access-wrap"><div className="panel access-card"><span className="icon-box mint">{adminRequested?<LockKeyhole size={29}/>:<GraduationCap size={29}/>}</span><h1>{adminRequested?"Acceso del propietario":"Tu espacio de aprendizaje"}</h1>
 {session?<><div className="notice"><LockKeyhole size={20}/><span>La sesión abierta pertenece a una cuenta sin permisos de administración. Cierra sesión e ingresa con la cuenta propietaria.</span></div><form action={signOut}><input type="hidden" name="destination" value="admin"/><button className="btn primary block">Cambiar de cuenta <ArrowRight size={17}/></button></form><Link className="btn secondary block" href="/campus">Volver a mi campus</Link></>:backendEnabled()?<><p className="muted">{adminRequested?"Usa la cuenta de propietario creada en el sistema de autenticación.":course?"Ingresa o crea tu cuenta para abrir esta ruta y guardar el progreso.":"Ingresa para continuar con tu aprendizaje."}</p><AuthForm initialMode={!adminRequested&&p.modo==="registro"?"signup":"login"} adminOnly={adminRequested} course={course}/></>:<div className="notice"><LockKeyhole size={21}/><span>El acceso a cuentas no está disponible en este entorno.</span></div>}
 <p className="muted small">Los avances se guardan en tu cuenta. <Link href="/legal">Privacidad y uso</Link>.</p></div></section></PublicShell>
}
