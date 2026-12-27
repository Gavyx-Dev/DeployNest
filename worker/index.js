const MAX_FILE=10e6, MAX_TOTAL=25e6, MAX_FILES=200;
const TYPES={html:"text/html; charset=utf-8",css:"text/css",js:"text/javascript",mjs:"text/javascript",json:"application/json",svg:"image/svg+xml",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",webp:"image/webp",ico:"image/x-icon",txt:"text/plain; charset=utf-8",xml:"application/xml",pdf:"application/pdf",woff:"font/woff",woff2:"font/woff2",mp4:"video/mp4",webmanifest:"application/manifest+json",wasm:"application/wasm"};
const fail=(status,message)=>Object.assign(new Error(message),{status});
const safe=p=>p&&p.length<=300&&!/[\\\x00-\x1f]/.test(p)&&p.split("/").every(s=>s&&(s===".well-known"||!s.startsWith(".")));
const missing=()=>new Response("Not found",{status:404});
async function db(env,path,{token,...init}={}){
  const key=token?env.SUPABASE_PUBLISHABLE_KEY:env.SUPABASE_SECRET_KEY, bearer=token||(key.startsWith("eyJ")&&key);
  const r=await fetch(env.SUPABASE_URL+"/rest/v1/"+path,{...init,headers:{apikey:key,...(bearer&&{authorization:"Bearer "+bearer}),"content-type":"application/json",prefer:"return=representation"}});
  if(!r.ok) throw fail(r.status===401?401:502,"Database request failed: "+r.status);
  return r.json();
}
const patch=(env,path,data)=>db(env,path,{method:"PATCH",body:JSON.stringify(data)});
async function serve(env,url){
  const root=env.ROOT_DOMAIN; let slug, path=url.pathname;
  if(root&&url.hostname.endsWith("."+root)) slug=url.hostname.slice(0,-root.length-1);
  else{
    const m=path.match(/^\/([a-z0-9-]+)(\/.*)?$/); if(!m) return missing();
    if(!m[2]) return Response.redirect(url.origin+path+"/"+url.search,302);
    [,slug,path]=m;
  }
  if(!/^[a-z0-9-]{1,63}$/.test(slug)) return missing();
  let file; try{file=decodeURIComponent(path.slice(1))}catch{return missing()}
  if(!file||file.endsWith("/")) file+="index.html";
  const [p]=await db(env,`projects?slug=eq.${slug}&select=id,live_deployment_id`);
  const obj=p?.live_deployment_id&&await env.BUCKET.get(`sites/${p.id}/${p.live_deployment_id}/${file}`);
  if(!obj) return missing();
  return new Response(obj.body,{headers:{"content-type":TYPES[file.split(".").pop().toLowerCase()]||"application/octet-stream","x-deploynest-deployment":p.live_deployment_id,"access-control-allow-origin":"*","access-control-expose-headers":"x-deploynest-deployment","x-content-type-options":"nosniff","cache-control":"no-cache"}});
}
async function api(req,env,url){
  const m=url.pathname.match(/^\/_api\/([0-9a-f-]{36})\/(?:start|([0-9a-f-]{36})\/(file|publish|confirm))$/);
  if(!m||req.method!==(m[3]==="file"?"PUT":"POST")) throw fail(404,"Unknown request");
  const [,pid,did,action]=m, token=req.headers.get("authorization")?.replace(/^Bearer /,"");
  if(!token) throw fail(401,"Log in again");
  const [project]=await db(env,`projects?id=eq.${pid}&select=id,slug`,{token}); // RLS: owner only
  if(!project) throw fail(403,"Not your project");
  if(!did){const [d]=await db(env,"deployments",{method:"POST",body:JSON.stringify({project_id:pid,status:"building"})}); return {id:d.id};}
  const [dep]=await db(env,`deployments?id=eq.${did}&project_id=eq.${pid}&select=status`);
  if(dep?.status!=="building") throw fail(409,"Deployment is closed");
  const prefix=`sites/${pid}/${did}/`;
  if(action==="confirm"){
    const res=await serve(env,new URL(`http://check/${project.slug}/`));
    if(res.headers.get("x-deploynest-deployment")!==did) throw fail(409,"Site is not being served");
    await patch(env,`deployments?id=eq.${did}`,{status:"ready"});
    await patch(env,`projects?id=eq.${pid}`,{status:"ready"});
    return {ok:true};
  }
  const files=(await env.BUCKET.list({prefix,limit:1000})).objects;
  const total=files.reduce((n,f)=>n+f.size,0);
  if(action==="file"){
    const path=url.searchParams.get("path");
    if(!safe(path)) throw fail(400,"Unsafe or hidden file path: "+path);
    if(+req.headers.get("content-length")>MAX_FILE) throw fail(413,"File over 10 MB");
    const body=await req.arrayBuffer();
    if(body.byteLength>MAX_FILE||total+body.byteLength>MAX_TOTAL||files.length>=MAX_FILES) throw fail(413,"Size or file limit reached");
    await env.BUCKET.put(prefix+path,body); return {ok:true};
  }
  if(!await env.BUCKET.get(prefix+"index.html")){await patch(env,`deployments?id=eq.${did}`,{status:"failed"}); throw fail(400,"index.html not found");}
  await patch(env,`projects?id=eq.${pid}`,{live_deployment_id:did,status:"building"});
  return {slug:project.slug};
}
const kvStore=kv=>({
  get:async k=>{const body=await kv.get(k,"stream");return body&&{body}},
  put:(k,v)=>kv.put(k,v,{metadata:{size:v.byteLength}}),
  list:async({prefix})=>({objects:(await kv.list({prefix,limit:1000})).keys.map(x=>({key:x.name,size:x.metadata?.size||0}))})
});
export default {async fetch(req,bindings){
  const env={...bindings,BUCKET:kvStore(bindings.SITES)};
  const url=new URL(req.url), isApi=url.pathname.startsWith("/_api/");
  const cors=isApi?{"access-control-allow-origin":env.DASHBOARD_ORIGIN,"access-control-allow-headers":"authorization,content-type","access-control-allow-methods":"POST,PUT",vary:"origin"}:{};
  try{
    if(!isApi) return await serve(env,url);
    if(req.method==="OPTIONS") return new Response(null,{status:204,headers:cors});
    return Response.json(await api(req,env,url),{headers:cors});
  }catch(e){return Response.json({error:e.status?e.message:"Server error"},{status:e.status||500,headers:cors});}
}};
