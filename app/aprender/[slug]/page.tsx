import {notFound,redirect} from "next/navigation";
import {getCourse} from "@/lib/curriculum";
import LearningEngine from "@/components/LearningEngine";
import {CampusShell} from "@/components/ui";
import {identity,backendEnabled} from "@/lib/backend";
import {readProgress} from "@/lib/progress-server";
import Link from "next/link";
export const dynamic="force-dynamic";
export const metadata={title:"Motor de aprendizaje",robots:{index:false,follow:false}};
export default async function Learn({params}:{params:Promise<{slug:string}>}){const course=getCourse((await params).slug);if(!course)notFound();const session=await identity();if(backendEnabled()&&!session)redirect("/acceso?modo=registro");let progress={};if(session){try{progress=await readProgress(session.supabase,session.user.id)}catch{return <CampusShell><div className="panel"><h1>El progreso no está disponible</h1><p>Reintenta para no perder el avance de tu cuenta.</p><Link href="/campus" className="btn secondary">Volver</Link></div></CampusShell>}}
return <CampusShell><LearningEngine course={course} authenticated={!!session} initialProgress={progress}/></CampusShell>}
