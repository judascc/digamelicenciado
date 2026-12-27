import Link from "next/link";
import {CampusShell} from "@/components/ui";
import StudentDashboard from "@/components/StudentDashboard";
import {requireStudent,studentProgress,studentJourney} from "@/lib/student";
export const dynamic="force-dynamic";
export const metadata={title:"Explorar rutas",robots:{index:false,follow:false}};
export default async function Routes(){
 const session=await requireStudent(),[progress,journey]=await Promise.all([studentProgress(session),studentJourney(session)]);
 return <CampusShell active="rutas" isAdmin={session.isAdmin}>{progress===null||journey===null?<div className="panel"><h1>No pudimos cargar tu avance</h1><p>Reintenta para consultar el catálogo junto a tu progreso real.</p><Link className="btn secondary" href="/campus/rutas">Reintentar</Link></div>:<StudentDashboard authenticated initialProgress={progress} checkpoints={Object.values(journey).map(j=>({course_slug:j.course_slug,lesson_id:j.lesson_id,read_at:j.read_at,practice_at:j.practice_at,updated_at:j.updated_at}))} accountsEnabled name={session.name} isAdmin={session.isAdmin} view="routes"/>}</CampusShell>
}
