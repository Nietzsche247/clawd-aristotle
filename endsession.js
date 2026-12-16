#!/usr/bin/env node
'use strict';
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const crypto = require('crypto');
const http = require('http');
const { ulid } = require('ulid');

const LEDGER_BASE = process.env.LEDGER_BASE || 'http://localhost:3003';
const LOCAL_ROOT = 'C:\\clawd';
const CONFIG_PATH = 'C:\\clawd\\config.json';

const agent = (process.argv.find(a => a.startsWith('--agent=')) || '').split('=')[1] || 'unknown';
const now = () => new Date().toISOString();
const slug = (a,t)=>`${a}.${t}.${now().replace(/[-:]/g,'').replace('.','')}`;

function req(method, url, body, headers={}) { return new Promise((resolve,reject)=>{ const u=new URL(url); const p=body?JSON.stringify(body):null; const r=http.request({method,hostname:u.hostname,port:u.port,path:u.pathname+u.search,headers:{...(p?{'Content-Type':'application/json','Content-Length':Buffer.byteLength(p)}:{}),...headers}},res=>{let raw='';res.on('data',d=>raw+=d);res.on('end',()=>{let j=null; try{j=raw?JSON.parse(raw):null;}catch{} if(res.statusCode>=200&&res.statusCode<300) resolve(j); else reject(new Error(`HTTP ${res.statusCode}: ${raw}`));});}); r.on('error',reject); if(p) r.write(p); r.end();});}

async function exists(p){ try{ await fsp.access(p); return true;}catch{return false;} }
async function hashFile(p){ const b=await fsp.readFile(p); return crypto.createHash('sha256').update(b).digest('hex'); }

async function copyDir(src,dst){ await fsp.mkdir(dst,{recursive:true}); for(const e of await fsp.readdir(src,{withFileTypes:true})){ const s=path.join(src,e.name), d=path.join(dst,e.name); if(e.isDirectory()) await copyDir(s,d); else await fsp.copyFile(s,d);} }

async function verifyManifest(dir){ const m=JSON.parse(await fsp.readFile(path.join(dir,'manifest.json'),'utf8')); for(const [rel,meta] of Object.entries(m.files||{})){ const h=await hashFile(path.join(dir,rel)); if(h!==meta.sha256) throw new Error(`Hash mismatch ${rel}`);} return m; }

async function main(){
  if(agent==='unknown') throw new Error('pass --agent');
  await fsp.mkdir(LOCAL_ROOT,{recursive:true});
  if(!(await exists(CONFIG_PATH))) await fsp.writeFile(CONFIG_PATH, JSON.stringify({shared_root:'\\\\nietzsche-i9\\clawd'},null,2));
  const config=JSON.parse(await fsp.readFile(CONFIG_PATH,'utf8'));
  const sharedRoot=config.shared_root;

  const lease = await req('POST', `${LEDGER_BASE}/leases`, { agent, holder: `endsession-${process.pid}`, holder_instance_id: `endsession-${process.pid}`, ttl_seconds: 120 });
  if(!lease.lease_active) throw new Error('lease not active');

  const eventId = ulid();
  const handoffId = `${agent}-${eventId}`;
  const dir=path.join(LOCAL_ROOT,agent,handoffId);
  await fsp.mkdir(dir,{recursive:true});
  const marker=path.join(LOCAL_ROOT,agent,'handoff_in_progress.marker');
  await fsp.writeFile(marker, JSON.stringify({handoff_id:handoffId,started_at_utc:now()},null,2));

  const state = {handoff_id:handoffId, agent, finalized_at_utc: now(), next_actions: []};
  await fsp.writeFile(path.join(dir,'state.json'), JSON.stringify(state,null,2));
  await fsp.writeFile(path.join(dir,'diary_excerpt.md'),'');
  await fsp.writeFile(path.join(dir,'context_bundle.json'), JSON.stringify({agent,captured_at_utc:now()},null,2));

  const files={};
  for(const rel of ['state.json','diary_excerpt.md','context_bundle.json']){ const h=await hashFile(path.join(dir,rel)); files[rel]={sha256:h}; }
  const manifest={schema_version:'1.0',handoff_id:handoffId,agent,created_at_utc:now(),files};
  await fsp.writeFile(path.join(dir,'manifest.json'), JSON.stringify(manifest,null,2));
  const manifestHash=await hashFile(path.join(dir,'manifest.json'));
  const pointer={handoff_id:handoffId,agent,artifact_path:dir,manifest_hash:manifestHash,finalized_at_utc:now()};
  await fsp.writeFile(path.join(dir,'pointer.json'), JSON.stringify(pointer,null,2));
  await verifyManifest(dir);
  await fsp.writeFile(path.join(dir,'spool.marker'), JSON.stringify({spooled_at_utc:now()},null,2));

  let replication_status='local_only';
  try{
    // Spec: copy→stage→verify→promote→mark  (staging is a sibling of the final dir)
    const sharedAgentDir=path.join(sharedRoot,agent);
    await fsp.mkdir(sharedAgentDir,{recursive:true});
    const finalShared=path.join(sharedAgentDir,handoffId);
    const staging=path.join(sharedAgentDir,`_staging_${eventId}`);
    await copyDir(dir, staging);
    await verifyManifest(staging);
    await fsp.writeFile(path.join(staging,'PROMOTE_READY.marker'), JSON.stringify({at_utc:now()},null,2));
    await fsp.rename(staging, finalShared);  // atomic promotion
    await fsp.writeFile(path.join(finalShared,'REPLICATED.marker'), JSON.stringify({at_utc:now()},null,2));
    replication_status='replicated';
  }catch{}

  const event = await req('POST', `${LEDGER_BASE}/events`, {
    event_id:eventId, event_slug: slug(agent,'handoff_finalized'), event_type:'handoff_finalized',
    agent, handoff_id:handoffId, finalized_at_utc:now(), pointer_path:dir, replication_status,
    metadata:{manifest_hash:manifestHash,pointer_hash:await hashFile(path.join(dir,'pointer.json'))}
  });
  await fsp.writeFile(path.join(dir,'finalize.marker'), JSON.stringify({handoff_id:handoffId,event_id:event.event_id||eventId,manifest_hash:manifestHash,finalized_at_utc:now()},null,2));
  await fsp.unlink(marker).catch(()=>{});
  process.stdout.write(JSON.stringify({ok:true,handoff_id:handoffId,event_id:event.event_id||eventId,replication_status},null,2)+'\n');
}
main().catch(async e=>{process.stdout.write(JSON.stringify({ok:false,error:e.message},null,2)+'\n');process.exitCode=1;});
