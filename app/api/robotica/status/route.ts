import {identity} from "@/lib/backend";
import {labStatus,explorer} from "@/lib/robotics";
export const dynamic="force-dynamic";
export async function GET(){
 const s=await identity();
 const headers={"Cache-Control":"private, no-store"};
 if(!s)return Response.json({error:"No autenticado"},{status:401,headers});
 if(!s.isAdmin)return Response.json({error:"No autorizado"},{status:403,headers});
 return Response.json({robot:explorer,...labStatus},{headers});
}
