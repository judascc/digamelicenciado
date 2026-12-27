import Link from "next/link";
import {LockKeyhole} from "lucide-react";
import {CampusShell} from "@/components/ui";
import {identity} from "@/lib/backend";
import {redirect} from "next/navigation";
import {signOut} from "@/app/acceso/actions";
import {allLessons,courses} from "@/lib/curriculum";
import {readLpxAnalytics} from "@/lib/lpx-server";
import AdminDashboard from "@/components/AdminDashboard";
function sevenDaysAgo(){return new Date(Date.now()-7*86400000).toISOString();}
export const dynamic="force-dynamic";
export const metadata={title:"Super Admin",robots:{index:false,follow:false}};
export default async function Admin(){const s=await identity();if(!s)redirect("/acceso?destino=admin");if(!s.isAdmin)return <CampusShell active="perfil"><div className="panel access-card"><span className="icon-box mint"><LockKeyhole size={30}/></span><h1>Administración privada</h1><p>Tu sesión actual no corresponde al propietario autorizado. Los permisos del estudiante no permiten consultar estas estadísticas.</p><form action={signOut}><input type="hidden" name="destination" value="admin"/><button className="btn primary block">Cambiar a la cuenta propietaria</button></form><Link href="/campus" className="btn secondary block">Volver a mi campus</Link></div></CampusShell>;
 const c=s.supabase;
 const count=async(q:PromiseLike<{error:unknown;count:number|null}>)=>{const r=await q;return r.error?null:r.count};
 const since=sevenDaysAgo();
 const [users,attempted,completed,first,reinforced,recent,rows,lpx]=await Promise.all([
 count(c.from("dl_profiles").select("user_id",{count:"exact",head:true})),
 count(c.from("dl_progress").select("lesson_id",{count:"exact",head:true}).gt("attempts",0)),
 count(c.from("dl_progress").select("lesson_id",{count:"exact",head:true}).eq("completed",true)),
 count(c.from("dl_progress").select("lesson_id",{count:"exact",head:true}).eq("completed",true).eq("attempts",1)),
 count(c.from("dl_progress").select("lesson_id",{count:"exact",head:true}).eq("completed",true).gt("attempts",1)),
 count(c.from("dl_progress").select("lesson_id",{count:"exact",head:true}).gte("updated_at",since)),
 Promise.all(courses.map(async course=>{const [attempted,done]=await Promise.all([count(c.from("dl_progress").select("lesson_id",{count:"exact",head:true}).eq("course_slug",course.slug).gt("attempts",0)),count(c.from("dl_progress").select("lesson_id",{count:"exact",head:true}).eq("course_slug",course.slug).eq("completed",true))]);return {title:course.title,area:course.area,level:course.level,lessons:allLessons(course).length,attempted,done}}))
 ,readLpxAnalytics(c)
 ]);
 return <CampusShell role="admin"><AdminDashboard data={{users,attempted,completed,first,reinforced,recent,rows}} lpx={lpx}/></CampusShell>;
}
