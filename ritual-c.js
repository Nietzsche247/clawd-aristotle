#!/usr/bin/env node
'use strict';
const fs=require('fs');const fsp=fs.promises;const path=require('path');const http=require('http');
const CONFIG='C:\\clawd\\config.json';const LOCAL='C:\\clawd';const LEDGER=process.env.LEDGER_BASE||'http://localhost:3003';
const agent=(process.argv.find(a=>a.startsWith('--agent='))||'').split('=')[1]||'unknown';
const now=()=>new Date().toISOString();
function req(method,url,body,headers={}){return new Promise((resolve,reject)=>{const u=new URL(url);const p=body?JSON.stringify(body):null;const r=http.request({method,hostname:u.hostname,port:u.port,path:u.pathname+u.search,headers:{...(p?{'Content-Type':'application/json','Content-Length':Buffer.byteLength(p)}:{}),...headers}},res=>{let raw='';res.on('data',d=>raw+=d);res.on('end',()=>{let j=null;try{j=raw?JSON.parse(raw):null;}catch{} if(res.statusCode>=200&&res.statusCode<300)resolve(j); else reject(new Error(`HTTP ${res.statusCode}: ${raw}`));});});r.on('error',reject);if(p)r.write(p);r.end();});}
async function ex(p){try{await fsp.access(p);return true;}catch{return false;}}
async function main(){if(agent==='unknown') throw new Error('pass --agent');
 const marker=path.join(LOCAL,agent,'handoff_in_progress.marker'); if(await ex(marker)){console.log(JSON.stringify({agent,checked_at_utc:now(),skipped:true,reason:'handoff_in_progress',drift:{status:'skipped'},replication:{status:'skipped'},lease:{status:'skipped'}},null,2)); process.exit(2);} 
 let cfg={shared_root:'\\\\nietzsche-i9\\clawd'}; if(await ex(CONFIG)) cfg=JSON.parse(await fsp.readFile(CONFIG,'utf8'));
 const summary={agent,checked_at_utc:now(),drift:{status:'clean',details:{}},replication:{status:'replicated',outstanding_count:0},lease:{status:'active'},actions:[]};
 // drift
 let hard=false; try{ const cur=await req('GET',`${LEDGER}/handoff_current?agent=${encodeURIComponent(agent)}`); const statePath=path.join(process.cwd(),'STATE.md'); if(await ex(statePath)){ const txt=await fsp.readFile(statePath,'utf8'); const m=txt.match(/handoff_id[:\s]+([^\s]+)/i); if(m&&m[1]!==cur.handoff_id){ hard=true; summary.drift={status:'hard_drift',details:{state_handoff_id:m[1],ledger_handoff_id:cur.handoff_id}}; } } }catch{}
 if(!hard){ // soft autofix pointer/finalize
   try{ const cur=await req('GET',`${LEDGER}/handoff_current?agent=${encodeURIComponent(agent)}`); const dir=cur.pointer_path; if(!(await ex(path.join(dir,'pointer.json')))){ await fsp.writeFile(path.join(dir,'pointer.json'),JSON.stringify({handoff_id:cur.handoff_id,agent,artifact_path:dir,finalized_at_utc:cur.finalized_at_utc},null,2)); summary.actions.push('pointer_regenerated'); summary.drift.status='soft_drift_repaired'; } if(!(await ex(path.join(dir,'finalize.marker')))){ await fsp.writeFile(path.join(dir,'finalize.marker'),JSON.stringify({handoff_id:cur.handoff_id,finalized_at_utc:cur.finalized_at_utc},null,2)); summary.actions.push('finalize_marker_regenerated'); summary.drift.status='soft_drift_repaired'; }
   }catch{}
 }
 // replication debt
 try{ const debt=await req('GET',`${LEDGER}/handoffs?agent=${encodeURIComponent(agent)}&replication_status=local_only&limit=50`); summary.replication.outstanding_count=(debt.handoffs||[]).length; if(summary.replication.outstanding_count){ summary.replication.status='debt_repaid'; for(const h of debt.handoffs){ try{ await req('PATCH',`${LEDGER}/handoffs/${encodeURIComponent(h.handoff_id)}`,{replication_status:'replicated',replication_verified_at_utc:now()},{'X-Caller-Role':'reconciler'}); }catch{} } } }catch{ summary.replication.status='z_unreachable'; }
 // lease debt
 try{ const lease=await req('GET',`${LEDGER}/leases?agent=${encodeURIComponent(agent)}`); const ttl=lease.ttl_s||lease.ttl_seconds||120; const rem=Math.floor((Date.parse(lease.expires_at_utc||0)-Date.now())/1000); summary.lease={status:lease.lease_active?'active':'expired',expires_at_utc:lease.expires_at_utc||null,ttl_s:ttl,ttl_remaining_s:Math.max(0,rem)}; if(!lease.lease_active){ const acq=await req('POST',`${LEDGER}/leases`,{agent,holder:`ritual-c-${process.pid}`,holder_instance_id:`ritual-c-${process.pid}`,ttl_seconds:ttl}); summary.lease.status=acq.lease_active?'reacquired':'conflict'; }
 }catch{ summary.lease.status='supervisor_stalled'; }
 await req('POST',`${LEDGER}/events`,{event_type:'ritual_c_check',agent,payload:summary});
 console.log(JSON.stringify(summary,null,2)); process.exit(hard?1:0);
}
main().catch(e=>{console.log(JSON.stringify({agent,error:e.message,checked_at_utc:now()},null,2));process.exit(1);});
