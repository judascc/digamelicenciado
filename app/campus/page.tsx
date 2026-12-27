import {CampusShell} from "@/components/ui";
import StudentDashboard from "@/components/StudentDashboard";
import {requireStudent,studentProgress,studentJourney} from "@/lib/student";
import Link from "next/link";
export const dynamic="force-dynamic";
export const metadata={title:"Mi campus",robots:{index:false,follow:false}};
export default async function Campus(){
 const session=await requireStudent(),[progress,journey]=await Promise.all([studentProgress(session),studentJourney(session)]);
 return <CampusShell isAdmin={session.isAdmin}>{progress===null||journey===null?<div className="panel"><h1>No pudimos cargar tu avance</h1><p>Reintenta cuando la conexión esté disponible. No se muestran valores cero falsos.</p><Link className="btn secondary" href="/campus">Reintentar</Link></div>:<StudentDashboard authenticated initialProgress={progress} checkpoints={Object.values(journey).map(j=>({course_slug:j.course_slug,lesson_id:j.lesson_id,read_at:j.read_at,practice_at:j.practice_at,updated_at:j.updated_at}))} accountsEnabled name={session.name} isAdmin={session.isAdmin}/>}</CampusShell>
}
