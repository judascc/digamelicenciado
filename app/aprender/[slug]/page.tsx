import {getCourse} from "@/lib/curriculum";
import {notFound,redirect} from "next/navigation";
export const metadata={title:"Motor de aprendizaje",robots:{index:false,follow:false}};
export default async function LegacyLearn({params}:{params:Promise<{slug:string}>}){
 const course=getCourse((await params).slug);if(!course)notFound();redirect("/campus/aprender/"+course.slug);
}
