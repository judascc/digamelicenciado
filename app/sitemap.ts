import type {MetadataRoute} from "next";
import {courses} from "@/lib/curriculum";
export default function sitemap():MetadataRoute.Sitemap{const base=process.env.DL_SITE_URL;if(!base)return [];return ["/","/legal","/robotica-ia",...courses.map(c=>"/cursos/"+c.slug)].map(p=>({url:new URL(p,base).href,changeFrequency:"weekly",priority:p==="/"?1:0.7}))}
