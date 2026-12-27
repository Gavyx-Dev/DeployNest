import { Miniflare, Response as R } from "miniflare"; import assert from "assert";
const P="11111111-1111-1111-1111-111111111111", D="22222222-2222-2222-2222-222222222222";
let dep=null; const project={id:P,slug:"demo",live_deployment_id:null};
const mf=new Miniflare({modules:true,scriptPath:"worker/index.js",compatibilityDate:"2025-09-01",r2Buckets:["BUCKET"],
 bindings:{SUPABASE_URL:"http://sb.test",SUPABASE_PUBLISHABLE_KEY:"pub",SUPABASE_SECRET_KEY:"secret",DASHBOARD_ORIGIN:"http://dash.test",ROOT_DOMAIN:"example.test"},
 outboundService:async req=>{const isDep=new URL(req.url).pathname.endsWith("deployments");
  if(req.method==="POST"){dep={id:D,status:"building"};return R.json([dep]);}
  if(req.method==="PATCH"){Object.assign(isDep?dep:project,await req.json());return R.json([]);}
  if(isDep)return R.json(dep?[dep]:[]);
  const a=req.headers.get("authorization");return R.json(a&&a!=="Bearer owner"?[]:[project]);}});
const call=(path,method="POST",body,token="owner")=>mf.dispatchFetch(`http://sites.test/_api/${P}/${path}`,{method,body,headers:{authorization:"Bearer "+token}});
assert.equal((await call("start","POST",undefined,"intruder")).status,403);
await call("start");
for(const bad of ["..%2Fx",".env"]) assert.equal((await call(`${D}/file?path=${bad}`,"PUT","x")).status,400);
assert.equal((await call(`${D}/file?path=index.html`,"PUT","<h1>hi</h1>")).status,200);
assert.equal((await call(`${D}/publish`)).status,200);
assert.equal(project.status,"building");
assert.equal((await call(`${D}/confirm`)).status,200);
assert.equal(dep.status,"ready");
for(const u of ["http://sites.test/demo/","http://demo.example.test/"]) assert.equal(await (await mf.dispatchFetch(u)).text(),"<h1>hi</h1>");
assert.equal((await call(`${D}/file?path=a.js`,"PUT","x")).status,409);
console.log("Worker tests passed"); await mf.dispose();
