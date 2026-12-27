import Link from "next/link";
import {ArrowRight,BookOpen,CheckCircle2,Clock,FolderOpen,LogOut,Mail,ShieldCheck,UserRound,Target,Trophy} from "lucide-react";
import {CampusShell,Icon,Stat} from "@/components/ui";
import {requireStudent,studentProgress} from "@/lib/student";
import {allLessons,courses,courseProgress} from "@/lib/curriculum";
import {signOut} from "@/app/acceso/actions";
export const dynamic="force-dynamic";
export const metadata={title:"Mi perfil",robots:{index:false,follow:false}};
export default async function Profile(){
 const session=await requireStudent(),progress=await studentProgress(session);
 const {user,name,isAdmin,joinedAt}=session;
 const total=courses.reduce((sum,c)=>sum+allLessons(c).length,0);
 const completed=progress?courses.reduce((sum,c)=>sum+allLessons(c).filter(l=>progress[c.slug]?.completed.includes(l.id)).length,0):null;
 const attempts=progress?Object.values(progress).reduce((sum,p)=>sum+Object.values(p.attempts).reduce((a,b)=>a+b,0),0):null;
 const finished=progress?courses.filter(c=>courseProgress(c,progress[c.slug])===100).length:null;
 const joined=joinedAt?new Intl.DateTimeFormat("es-CO",{day:"numeric",month:"long",year:"numeric",timeZone:"America/Bogota"}).format(new Date(joinedAt)):"No disponible";
 return <CampusShell active="perfil" isAdmin={isAdmin}><div className="dashboard-heading"><div><h1>Mi perfil</h1><p>Tu cuenta, tu aprendizaje y tu recorrido personal.</p></div></div>
 <div className="profile-grid"><section className="panel profile-identity"><span className="profile-avatar"><UserRound size={36}/></span><div><h2>{name||"Mi cuenta"}</h2><span className="pill light-pill">{isAdmin?"Propietario":"Estudiante"} · Cuenta activa</span></div><dl className="profile-details"><div><dt><Mail size={16}/> Correo de acceso</dt><dd>{user.email??"No disponible"}</dd></div><div><dt><Clock size={16}/> En el campus desde</dt><dd>{joined}</dd></div><div><dt><ShieldCheck size={16}/> Privacidad</dt><dd>Tu perfil y progreso son personales.</dd></div></dl><div className="profile-actions">{isAdmin&&<Link href="/admin" className="btn secondary"><ShieldCheck size={16}/> Super Admin</Link>}<form action={signOut}><button className="btn secondary"><LogOut size={17}/> Cerrar sesión</button></form></div></section>
 <section className="panel profile-summary"><h2>Mi progreso</h2>{progress&&completed!==null?<><div className="profile-progress-big"><strong>{Math.round(completed/total*100)}%</strong><span>{completed} de {total} lecciones del catálogo</span></div><div className="progress-track"><div style={{width:Math.round(completed/total*100)+"%"}}/></div><div className="profile-metrics"><Stat label="Confirmadas" value={completed} icon={<CheckCircle2 size={18}/>}/><Stat label="Intentos" value={attempts??0} icon={<Target size={18}/>}/><Stat label="Rutas finalizadas" value={finished??0} icon={<Trophy size={18}/>}/></div><Link href="/campus/rutas" className="btn primary">Continuar aprendiendo <ArrowRight size={17}/></Link></>:<div className="notice">No pudimos consultar tu progreso. <Link href="/campus/perfil">Reintentar</Link></div>}</section></div>
 {progress&&<><section className="dashboard-section"><h2>Progreso por ruta</h2><div className="route-list">{courses.map(c=>{const pct=courseProgress(c,progress[c.slug]),done=allLessons(c).filter(l=>progress[c.slug]?.completed.includes(l.id)).length;return <article key={c.slug} className="route-row"><span className={"icon-box "+c.color}><Icon name={c.icon}/></span><div className="route-info"><h3>{c.title}</h3><span>{done}/{allLessons(c).length} lecciones · {c.level}</span><div className="progress-track"><div style={{width:pct+"%"}}/></div></div><strong>{pct}%</strong><Link href={"/campus/cursos/"+c.slug} className="btn secondary sm">Ver ruta <ArrowRight size={15}/></Link></article>})}</div></section>
 <section className="dashboard-section panel"><h2><FolderOpen size={20}/> Mis evidencias de práctica</h2>{completed===0?<div className="empty"><BookOpen size={28}/><p>Tu portafolio comenzará cuando confirmes una lección.</p></div>:courses.flatMap(c=>allLessons(c).filter(l=>progress[c.slug]?.completed.includes(l.id)&&progress[c.slug]?.evidence[l.id]).map(l=><div key={c.slug+":"+l.id} className="evidence-row"><CheckCircle2 className="accent" size={18}/><div><b>{l.title}</b><p>{progress[c.slug].evidence[l.id]}</p></div></div>))}</section></>}
 </CampusShell>
}
