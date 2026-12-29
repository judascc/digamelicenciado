import "server-only";
import {createClient} from "@supabase/supabase-js";
import {timingSafeEqual} from "node:crypto";
export function ingestEnabled(){return process.env.DL_ROBOT_INGEST_ENABLED==="true"&&!!process.env.NEXT_PUBLIC_SUPABASE_URL&&!!process.env.DL_ROBOT_SUPABASE_SECRET&&/^[a-f0-9]{64}$/i.test(process.env.DL_ROBOT_GATEWAY_TOKEN??"")}
export function gatewayAuthorized(authorization:string|null){const expected=process.env.DL_ROBOT_GATEWAY_TOKEN??"";const match=authorization?.match(/^Bearer ([a-f0-9]{64})$/i);return !!match&&expected.length===64&&timingSafeEqual(Buffer.from(match[1]),Buffer.from(expected))}
export function ingestClient(){if(!ingestEnabled())return null;return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.DL_ROBOT_SUPABASE_SECRET!,{auth:{persistSession:false,autoRefreshToken:false}})}
