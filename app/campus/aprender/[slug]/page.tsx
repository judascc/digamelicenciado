import {notFound} from "next/navigation";
import {getCourse,allLessons} from "@/lib/curriculum";
import LearningEngine from "@/components/LearningEngine";
import {CampusShell} from "@/components/ui";
import {requireStudent,studentProgress} from "@/lib/student";
import {lessonState} from "@/lib/navigation";
import Link from "next/link";
export const dynamic="force-dynamic";
export const metadata={title:"Motor de aprendizaje",robots:{index:false,follow:false}};
export default async function Learn({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{leccion?:string}>}){
 const course=getCourse((await params).slug);if(!course)notFound();
 const session=await requireStudent(course.slug),progress=await studentProgress(session);
 if(progress===null)return <CampusShell active="rutas" isAdmin={session.isAdmin}><div className="panel"><h1>El progreso no está disponible</h1><p>Reintenta para no perder el avance de tu cuenta.</p><Link href={"/campus/cursos/"+course.slug} className="btn secondary">Volver al cronograma</Link></div></CampusShell>;
 const requested=(await searchParams).leccion,lessons=allLessons(course),completed=progress[course.slug]?.completed??[];
 const initialLesson=typeof requested==="string"&&lessonState(requested,lessons.map(l=>l.id),completed)!=="locked"?requested:undefined;
 return <CampusShell active="rutas" isAdmin={session.isAdmin}><LearningEngine key={course.slug+":"+(initialLesson??"next")} course={course} authenticated initialProgress={progress} initialLesson={initialLesson}/></CampusShell>
}
