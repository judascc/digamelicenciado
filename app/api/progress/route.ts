import {identity,sameOrigin} from "@/lib/backend";
import {readProgress} from "@/lib/progress-server";
export async function GET(){const session=await identity();if(!session)return Response.json({error:"Sin sesión"},{status:401});try{return Response.json({progress:await readProgress(session.supabase,session.user.id)});}catch{return Response.json({error:"Progreso no disponible"},{status:503});}}
export async function POST(req:Request){
 if(!sameOrigin(req))return Response.json({error:"Origen inválido"},{status:403});
 const session=await identity();if(!session)return Response.json({error:"Sin sesión"},{status:401});
 return Response.json({error:"Actualiza la pestaña para continuar con el nuevo motor LPX."},{status:409});
}
