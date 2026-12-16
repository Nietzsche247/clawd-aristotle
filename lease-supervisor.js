#!/usr/bin/env node
'use strict';
const fs=require('fs');const fsp=fs.promises;const path=require('path');const http=require('http');
const LEDGER=process.env.LEDGER_BASE||'http://localhost:3003';const LOCAL='C:\\clawd';const agent=(process.argv.find(a=>a.startsWith('--agent='))||'').split('=')[1]||'unknown';
const holder=`lease-supervisor-${process.pid}`;const now=()=>new Date().toISOString();
function req(method,url,body){return new Promise((resolve,reject)=>{const u=new URL(url);const p=body?JSON.stringify(body):null;const r=http.request({method,hostname:u.hostname,port:u.port,path:u.pathname+u.search,headers:p?{'Content-Type':'application/json','Content-Length':Buffer.byteLength(p)}:{}},res=>{let raw='';res.on('data',d=>raw+=d);res.on('end',()=>{let j=null;try{j=raw?JSON.parse(raw):null;}catch{} if(res.statusCode>=200&&res.statusCode<300)resolve(j); else reject(new Error(`HTTP ${res.statusCode}: ${raw}`));});});r.on('error',reject);if(p)r.write(p);r.end();});}
async function fail(reason){ const p=path.join(LOCAL,agent,'lease_renewal_failed.json'); await fsp.mkdir(path.dirname(p),{recursive:true}); await fsp.writeFile(p,JSON.stringify({agent,reason,at_utc:now(),degraded:true,force_spool_complete:true},null,2)); }
async function loop(){ if(agent==='unknown') throw new Error('pass --agent');
 let lease=await req('POST',`${LEDGER}/leases`,{agent,holder,holder_instance_id:holder,ttl_seconds:120});
 if(lease.holder_instance_id && lease.holder_instance_id!==holder) throw new Error('holder_instance_id mismatch startup');
 while(true){ const ttl=lease.ttl_s||lease.ttl_seconds||120; const base=ttl/3; const jitter=base*((Math.random()*0.2)-0.1); const wait=Math.max(5,base+jitter);
   await new Promise(r=>setTimeout(r,wait*1000));
   try{ const current=await req('GET',`${LEDGER}/leases?agent=${encodeURIComponent(agent)}`); if(current.holder_instance_id && current.holder_instance_id!==holder) throw new Error('holder_instance_id mismatch resume'); lease=await req('POST',`${LEDGER}/leases`,{agent,holder,holder_instance_id:holder,ttl_seconds:ttl,lease_token:current.lease_token}); }
   catch(e){ await fail(e.message); try{ await req('POST',`${LEDGER}/events`,{event_type:'lease_renewal_failed',agent,reason:e.message,created_at_utc:now()}); }catch{} }
 }
}
loop().catch(async e=>{await fail(e.message);process.stderr.write(e.message+'\n');process.exit(1);});
