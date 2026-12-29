import {identity} from "@/lib/backend";
import {explorer} from "@/lib/robotics";
import {ingestEnabled} from "@/lib/robotics-server";
export const dynamic="force-dynamic";
export async function GET(){
 const s=await identity();
 const headers={"Cache-Control":"private, no-store"};
 if(!s)return Response.json({error:"No autenticado"},{status:401,headers});
 if(!s.isAdmin)return Response.json({error:"No autorizado"},{status:403,headers});
 const fields="component,observed_at,received_at,firmware_version,uptime_seconds,camera_ready,distance_cm,temperature_c,humidity_pct,rssi_dbm,soil_adc,motion";
 const [main,camera]=await Promise.all(["main","camera"].map(component=>s.supabase.from("dl_robot_telemetry").select(fields).eq("robot_id",explorer.id).eq("component",component).order("received_at",{ascending:false}).limit(60)));
 return Response.json({robot:explorer,mode:"read-only",physicalCommands:false,firmwareUpdates:false,telemetryIngestion:ingestEnabled(),storageReady:!main.error&&!camera.error,samples:{main:main.error?[]:[...(main.data??[])].reverse(),camera:camera.error?[]:[...(camera.data??[])].reverse()}},{headers});
}
