/* AZRA offline adapter: IndexedDB cache + outbox. */
(function(){
"use strict";
const DB="azra-offline-v2"; let dbp;
function open(){return dbp||(dbp=new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{r.result.createObjectStore("cache");r.result.createObjectStore("outbox",{keyPath:"id",autoIncrement:true});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)}))}
async function tx(store,mode,fn){const d=await open();return new Promise((resolve,reject)=>{const t=d.transaction(store,mode),s=t.objectStore(store);let req;try{req=fn(s)}catch(e){reject(e);return} if(req){req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)}else{t.oncomplete=()=>resolve();t.onerror=()=>reject(t.error)}})}
const get=(s,k)=>tx(s,"readonly",o=>o.get(k)), put=(s,v,k)=>tx(s,"readwrite",o=>o.put(v,k)), all=()=>tx("outbox","readonly",o=>o.getAll()), del=id=>tx("outbox","readwrite",o=>o.delete(id));
const net=e=>!navigator.onLine||e&&(e.status===0||/fetch|network|load failed/i.test(e.message||""));
function notify(){window.dispatchEvent(new Event("azra-offline-change"))}
async function flush(raw){
 if(!navigator.onLine||!raw||!raw.auth)return;
 const session=await raw.auth.getSession().catch(()=>null);if(!session?.data?.session)return;
 for(const item of await all()){
  try{
   if(item.kind==="insert"){const r=await raw.from(item.table).insert(item.payload);if(r.error)throw r.error;}
   else if(item.kind==="delete"){let q=raw.from(item.table).delete();for(const [k,v] of Object.entries(item.filters||{}))q=q.eq(k,v);const r=await q;if(r.error)throw r.error;}
   else if(item.kind==="upload"){const r=await raw.storage.from(item.bucket).upload(item.path,item.file,{upsert:true,contentType:item.contentType});if(r.error)throw r.error;}
   await del(item.id);
  }catch(e){if(net(e))break; /* Keep non-network failures visible for retry/manual review. */ }
 }
 notify();
}
function wrapClient(raw){
 const wrapped=Object.create(raw); let onlineTimer;
 wrapped.from=function(table){
  const builder=raw.from(table);let action="select", payload=null, filters={};
  const proxy=new Proxy(builder,{get(target,prop){
   if(prop==="then")return (resolve,reject)=>Promise.resolve(target).then(async result=>{
    if(!result.error){
      if(action==="select")await put("cache",result.data||[],table);
      return result;
    }
    if(!net(result.error))return result;
    if(action==="select"){const cached=await get("cache",table);return {data:cached||[],error:null,count:null,status:200,statusText:"OK"};}
    if(action==="insert"){await tx("outbox","readwrite",s=>s.add({kind:"insert",table,payload,created:Date.now()}));const rows=(await get("cache",table))||[];rows.unshift(Object.assign({id:-Date.now(),created_at:new Date().toISOString(),_offlinePending:true},Array.isArray(payload)?payload[0]:payload));await put("cache",rows,table);notify();return {data:null,error:null};}
    if(action==="delete"){await tx("outbox","readwrite",s=>s.add({kind:"delete",table,filters,created:Date.now()}));let rows=(await get("cache",table))||[];rows=rows.filter(row=>!Object.entries(filters).every(([k,v])=>String(row[k])===String(v)));await put("cache",rows,table);notify();return {data:null,error:null};}
    return result;
   }).then(resolve,reject);
   const value=target[prop];
   if(typeof value==="function")return (...args)=>{
    if(prop==="insert"){action="insert";payload=args[0];}
    if(prop==="delete")action="delete";
    if(prop==="select")action="select";
    if(prop==="eq")filters[args[0]]=args[1];
    const next=value.apply(target,args);
    return next===target?proxy:next;
   };
   return value;
  }});
  return proxy;
 };
 const storage=raw.storage;
 wrapped.storage=new Proxy(storage,{get(t,p){if(p!=="from")return typeof t[p]==="function"?t[p].bind(t):t[p];return bucket=>{const b=t.from(bucket);return new Proxy(b,{get(target,prop){const v=target[prop];if(prop==="upload")return async(path,file,opts={})=>{try{const r=await v.call(target,path,file,opts);if(r.error&&net(r.error)){await tx("outbox","readwrite",s=>s.add({kind:"upload",bucket,path,file,contentType:opts.contentType||file.type,created:Date.now()}));notify();return {data:{path},error:null}}return r}catch(e){if(!net(e))throw e;await tx("outbox","readwrite",s=>s.add({kind:"upload",bucket,path,file,contentType:opts.contentType||file.type,created:Date.now()}));notify();return {data:{path},error:null}}};return typeof v==="function"?v.bind(target):v}})}}});
 wrapped.__azraRaw=raw;
 window.addEventListener("online",()=>flush(raw));
 setTimeout(()=>flush(raw),1500);
 return wrapped;
}
window.AzraOffline={wrapClient,flush:()=>flush(window.__azraRaw)};
window.addEventListener("online",()=>{if(window.__azraRaw)flush(window.__azraRaw)});
})();
