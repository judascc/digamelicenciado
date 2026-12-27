import type {MetadataRoute} from "next";
export default function robots():MetadataRoute.Robots{return {rules:{userAgent:"*",allow:"/",disallow:["/admin","/demo/","/api/","/campus","/aprender/","/acceso","/docentes"]},...(process.env.DL_SITE_URL?{sitemap:new URL("/sitemap.xml",process.env.DL_SITE_URL).href}:{})}}
