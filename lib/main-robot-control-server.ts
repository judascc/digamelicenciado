import "server-only";
import {createClient} from "@supabase/supabase-js";
import {timingSafeEqual} from "node:crypto";
export {reply,parseBody,robotId} from "@/lib/robot-control-server";
export function mainControlEnabled(){return process.env.DL_ROBOT_MAIN_CONTROL_ENABLED==="true"&&!!process.env.NEXT_PUBLIC_SUPABASE_URL&&!!process.env.DL_ROBOT_SUPABASE_SECRET&&/^[a-f0-9]{64}$/.test(process.env.DL_ROBOT_MAIN_CONTROL_TOKEN??"")}
export function mainControlClient(){return mainControlEnabled()?createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.DL_ROBOT_SUPABASE_SECRET!,{auth:{persistSession:false,autoRefreshToken:false}}):null}
export function mainBridgeAuthorized(auth:string|null){const expected=process.env.DL_ROBOT_MAIN_CONTROL_TOKEN??"";const match=auth?.match(/^Bearer ([a-f0-9]{64})$/);return !!match&&/^[a-f0-9]{64}$/.test(expected)&&timingSafeEqual(Buffer.from(match[1]),Buffer.from(expected))}
