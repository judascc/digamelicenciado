import {CampusShell} from "@/components/ui";
import StudentDashboard from "@/components/StudentDashboard";
import {requireStudent,studentProgress} from "@/lib/student";
import Link from "next/link";
export const dynamic="force-dynamic";
export const metadata={title:"Mi campus",robots:{index:false,follow:false}};
export default async function Campus(){
 const session=await requireStudent(),progress=await studentProgress(session);
 return <CampusShell isAdmin={session.isAdmin}>{progress===null?<div className="panel"><h1>No pudimos cargar tu avance</h1><p>Reintenta cuando la conexión esté disponible. No se muestran valores cero falsos.</p><Link className="btn secondary" href="/campus">Reintentar</Link></div>:<StudentDashboard authenticated initialProgress={progress} accountsEnabled name={session.name} isAdmin={session.isAdmin}/>}</CampusShell>
}
