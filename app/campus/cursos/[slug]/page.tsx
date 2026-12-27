import Link from "next/link";
import {notFound} from "next/navigation";
import {ArrowLeft,ArrowRight,BookOpen,CheckCircle2,Clock,LockKeyhole,PlayCircle,Target} from "lucide-react";
import {CampusShell,Icon} from "@/components/ui";
import {allLessons,courseProgress,emptyEntry,getCourse} from "@/lib/curriculum";
import {requireStudent,studentProgress,studentJourney} from "@/lib/student";
import {resumeFicha} from "@/lib/lpx";
import {lessonState} from "@/lib/navigation";
export const dynamic="force-dynamic";
export const metadata={title:"Cronograma de aprendizaje",robots:{index:false,follow:false}};
export default async function CourseSchedule({params}:{params:Promise<{slug:string}>}){
 const course=getCourse((await params).slug);if(!course)notFound();
 const session=await requireStudent(course.slug),[progress,journey]=await Promise.all([studentProgress(session),studentJourney(session,course.slug)]);
 if(progress===null||journey===null)return <CampusShell active="rutas" isAdmin={session.isAdmin}><div className="panel"><h1>No pudimos consultar tu avance</h1><Link className="btn secondary" href={"/campus/cursos/"+course.slug}>Reintentar</Link></div></CampusShell>
 const entry=progress[course.slug]??emptyEntry(),lessons=allLessons(course),next=lessons.findIndex(l=>!entry.completed.includes(l.id)),complete=next===-1,pct=courseProgress(course,entry);
 return <CampusShell active="rutas" isAdmin={session.isAdmin}><Link href="/campus/rutas" className="back-link"><ArrowLeft size={16}/> Explorar rutas</Link>
 <div className="panel schedule-head"><span className={"icon-box "+course.color}><Icon name={course.icon} size={32}/></span><div><span className="eyebrow accent">{course.area} · {course.level}</span><h1>{course.title}</h1><p>{course.description}</p><div className="course-meta"><span><BookOpen size={16}/>{lessons.length} lecciones</span><span><Clock size={16}/>{lessons.reduce((s,l)=>s+l.minutes,0)} min estimados</span></div><div className="progress-track"><div style={{width:pct+"%"}}/></div><small>{entry.completed.length}/{lessons.length} lecciones confirmadas · {pct}%</small></div><Link className="btn primary" href={"/campus/aprender/"+course.slug}>{complete?"Repasar":Object.keys(journey).length||entry.completed.length||Object.keys(entry.attempts).length?"Continuar":"Empezar"} <ArrowRight size={17}/></Link></div>
 <div className="schedule-grid"><section><div className="section-head"><h2>Cronograma</h2><p>Avanza en orden. Puedes repasar las lecciones confirmadas.</p></div>{course.modules.map(m=><div className="module schedule-module" key={m.title}><h3>{m.title}</h3>{m.lessons.map(l=>{const i=lessons.indexOf(l),state=lessonState(l.id,lessons.map(x=>x.id),entry.completed),finished=state==="completed",locked=state==="locked",checkpoint=journey[course.slug+":"+l.id];return <div key={l.id} className={"module-row schedule-row "+(locked?"locked":"")}>
 <span className="lesson-number">{String(i+1).padStart(2,"0")}</span><div className="schedule-lesson"><b>{l.title}</b><small>{l.minutes} min · {finished?"Confirmada":locked?"Pendiente de la anterior":checkpoint?"Ficha "+(resumeFicha(checkpoint)+1)+"/3 · Guardada":"Disponible"}</small></div>{locked?<span className="schedule-status"><LockKeyhole size={17}/></span>:<Link className={"btn sm "+(finished?"secondary":"primary")} href={"/campus/aprender/"+course.slug+"?leccion="+l.id}>{finished?<CheckCircle2 size={16}/>:<PlayCircle size={16}/>} {finished?"Repasar":"Abrir"}</Link>}</div>})}</div>)}</section><aside><div className="panel"><Target size={24} className="accent"/><h3>Resultado esperado</h3><p>{course.outcome}</p><div className="notice"><BookOpen size={18}/><span>Comprende, experimenta y confirma cada lección para avanzar.</span></div></div></aside></div></CampusShell>
}
