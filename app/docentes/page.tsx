import {CampusShell} from "@/components/ui";
import TeacherStudio from "@/components/TeacherStudio";
import {identity} from "@/lib/backend";
export const dynamic="force-dynamic";
export const metadata={title:"Estudio docente",robots:{index:false,follow:false}};
export default async function Teachers(){const s=await identity();return <CampusShell role="teacher"><TeacherStudio authenticated={!!s} approved={s?.role==="teacher"||!!s?.isAdmin}/></CampusShell>}
