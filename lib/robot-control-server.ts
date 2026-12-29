import "server-only";
import {createClient} from "@supabase/supabase-js";
import {timingSafeEqual} from "node:crypto";
export function controlEnabled(){return process.env.DL_ROBOT_CONTROL_ENABLED==="true"&&!!process.env.NEXT_PUBLIC_SUPABASE_URL&&!!process.env.DL_ROBOT_SUPABASE_SECRET&&/^[a-f0-9]{64}$/.test(process.env.DL_ROBOT_CONTROL_TOKEN??"")}
export function controlClient(){return controlEnabled()?createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.DL_ROBOT_SUPABASE_SECRET!,{auth:{persistSession:false,autoRefreshToken:false}}):null}
export function bridgeAuthorized(authorization:string|null){const expected=process.env.DL_ROBOT_CONTROL_TOKEN??"";const match=authorization?.match(/^Bearer ([a-f0-9]{64})$/);return !!match&&/^[a-f0-9]{64}$/.test(expected)&&timingSafeEqual(Buffer.from(match[1]),Buffer.from(expected))}
export const robotId="explorer-001";
export const reply=(body:object,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
export async function parseBody(req:Request):Promise<Record<string,unknown>|null>{
 if(!req.headers.get("content-type")?.startsWith("application/json"))return null;
 const length=Number(req.headers.get("content-length")??0);if(!Number.isInteger(length)||length<0||length>4096)return null;
 try{const raw=await req.text();if(Buffer.byteLength(raw)>4096)return null;const input=JSON.parse(raw);return input&&typeof input==="object"&&!Array.isArray(input)?input:null}catch{return null}
}
