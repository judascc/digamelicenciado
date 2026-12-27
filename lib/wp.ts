import snapshot from "./wp-snapshot.json";
export const WP="https://digamelicenciado2021.wordpress.com";
export type Article={id:number;title:string;link:string;excerpt:string;category:string;image?:string};
const decode=(s:string)=>s.replace(/<[^>]*>/g," ").replace(/&hellip;|&#8230;/g,"…").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#039;|&#8217;/g,"’").replace(/&#8211;/g,"–").replace(/&nbsp;/g," ").replace(/\s+/g," ").trim();
const safeLink=(s:string)=>{try{const u=new URL(s);return u.protocol==="https:"&&u.hostname==="digamelicenciado2021.wordpress.com"?u.href:"";}catch{return "";}};
export async function loadArticles():Promise<{articles:Article[];source:"live"|"snapshot"}>{
  try{
    const response=await fetch("https://public-api.wordpress.com/rest/v1.1/sites/digamelicenciado2021.wordpress.com/posts/?number=12&fields=ID,title,URL,excerpt,categories,featured_image",{next:{revalidate:3600},signal:AbortSignal.timeout(5000)});
    if(!response.ok)throw Error("WordPress unavailable");
    const payload=await response.json();
    if(!Array.isArray(payload.posts))throw Error("Invalid feed");
    const articles=payload.posts.flatMap((p:Record<string,unknown>)=>{
      const link=safeLink(String(p.URL??""));
      if(!link)return [];
      const cats=p.categories&&typeof p.categories==="object"?Object.keys(p.categories):[];
      // Only text is rendered, never WordPress HTML.
      return [{id:Number(p.ID),title:decode(String(p.title??"")),link,excerpt:decode(String(p.excerpt??"")),category:cats[0]??"Tecnología"}];
    });
    if(articles.length)return {articles,source:"live"};
  }catch{}
  return {articles:snapshot.articles,source:"snapshot"};
}
export const wpSnapshot=snapshot;
