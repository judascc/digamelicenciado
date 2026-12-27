export function knownCourse(value:unknown,slugs:readonly string[]):string|undefined{
 return typeof value==="string"&&slugs.includes(value)?value:undefined;
}
export function loginTarget({course,adminRequested,isAdmin,slugs}:{course?:unknown;adminRequested?:boolean;isAdmin:boolean;slugs:readonly string[]}){
 const slug=knownCourse(course,slugs);
 if(adminRequested)return "/admin"; // authorization enforced by the private page
 if(slug)return "/campus/cursos/"+slug;
 return isAdmin?"/admin":"/campus";
}
export function lessonState(id:string,orderedIds:readonly string[],completed:readonly string[]):"completed"|"available"|"locked"{
 if(!orderedIds.includes(id))return "locked";
 if(completed.includes(id))return "completed";
 return orderedIds.find(lesson=>!completed.includes(lesson))===id?"available":"locked";
}
