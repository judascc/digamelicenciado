import {db} from "@/lib/backend";
import {NextResponse} from "next/server";
export async function GET(request:Request){const url=new URL(request.url);const code=url.searchParams.get("code");const client=await db();if(code&&client){const {error}=await client.auth.exchangeCodeForSession(code);if(!error){const {error:profileError}=await client.rpc("dl_ensure_profile");if(!profileError)return NextResponse.redirect(new URL("/campus",url.origin));await client.auth.signOut();}}return NextResponse.redirect(new URL("/acceso",url.origin));}
