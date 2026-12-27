import Link from "next/link";
import {ArrowRight,GraduationCap,LockKeyhole} from "lucide-react";
import {PublicShell} from "@/components/ui";
import {backendEnabled,identity} from "@/lib/backend";
import AuthForm from "@/components/AuthForm";
import {signOut} from "./actions";
export const dynamic="force-dynamic";
export const metadata={title:"Acceso"};
export default async function Access({searchParams}:{searchParams:Promise<{modo?:string}>}){const mode=(await searchParams).modo;const session=await identity();return <PublicShell><section className="wrap section access-wrap"><div className="panel access-card"><span className="icon-box mint"><GraduationCap size={29}/></span><h1>Tu espacio de aprendizaje</h1>{session?<><p>Sesión activa. Selecciona tu espacio.</p><Link className="btn primary block" href="/campus">Campus estudiante <ArrowRight size={17}/></Link>{session.isAdmin&&<Link className="btn secondary block" href="/admin">Super Admin</Link>}<form action={signOut}><button className="btn secondary block">Cerrar sesión</button></form></>:backendEnabled()?<AuthForm initialMode={mode==="registro"?"signup":"login"}/>:<><div className="notice"><LockKeyhole size={21}/><span>El registro seguro todavía está en preparación. No se solicitan contraseñas ni datos personales en el piloto.</span></div><Link className="btn primary block" href="/campus">Explorar sin cuenta <ArrowRight size={17}/></Link></>}<p className="muted small">{backendEnabled()?"Los avances se guardan en tu cuenta.":"El progreso sin cuenta se guarda solo en el dispositivo."} <Link href="/legal">Privacidad y uso</Link>.</p></div></section></PublicShell>}
