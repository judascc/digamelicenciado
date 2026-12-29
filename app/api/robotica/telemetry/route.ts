// Physical ingestion is deliberately locked until authorization, credentials and DB policies are verified.
export async function POST(){
 return Response.json({error:"Recepción física desactivada. No se almacenó ningún dato."},{status:503,headers:{"Cache-Control":"no-store"}});
}
