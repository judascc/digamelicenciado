import {CampusShell} from "@/components/ui";
import StudentDashboard from "@/components/StudentDashboard";
import {identity,backendEnabled} from "@/lib/backend";
import {readProgress} from "@/lib/progress-server";
import Link from "next/link";
import {redirect} from "next/navigation";
export const dynamic="force-dynamic";
export const metadata={title:"Mi campus",robots:{index:false,follow:false}};
export default async function Campus(){const session=await identity();if(backendEnabled()&&!session)redirect("/acceso?modo=registro");let progress={};let failed=false;if(session){try{progress=await readProgress(session.supabase,session.user.id)}catch{failed=true;}}
return <CampusShell>{failed?<div className="panel"><h1>No pudimos cargar tu avance</h1><p>Reintenta cuando la conexión esté disponible. No se muestran valores cero falsos.</p><Link className="btn secondary" href="/campus">Reintentar</Link></div>:<StudentDashboard authenticated={!!session} initialProgress={progress} accountsEnabled={backendEnabled()} name={session?.name} isAdmin={session?.isAdmin}/>}</CampusShell>}
