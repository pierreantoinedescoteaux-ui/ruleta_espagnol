// The caller supplies a verified account. Never derive an owner, list of
// deletions, or visibility from untrusted request fields.
const fail=code=>{throw Object.assign(new Error(code),{code})};
const validId=id=>typeof id==='string' && /^[A-Za-z0-9]{20}$/.test(id);
const record=x=>!!x && typeof x==='object' && !Array.isArray(x);
const natural=n=>Number.isSafeInteger(n) && n>=0;
const stageLife=24*60*60*1000;
const maxOwnerBytes=950000,maxMemberBytes=160000;

function validateBody(format,body,maxBytes){
  if(!['json','gzip'].includes(format) || typeof body!=='string' || !body.length)fail('invalid');
  if(body.length>Math.ceil(maxBytes/3)*4)fail('large');
  if(body.length%4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(body))fail('invalid');
  const pad=body.endsWith('==')?2:body.endsWith('=')?1:0;
  if(body.length/4*3-pad>maxBytes)fail('large');
  // Check unused final bits without decoding a megabyte into the isolate.
  const bits='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.indexOf(body.at(-1-pad));
  if((pad===2 && bits%16) || (pad===1 && bits%4))fail('invalid');
}

function canonical(rows){
  if(!Array.isArray(rows) || rows.length>12)fail('invalid');
  const seen=new Set();
  return rows.map(row=>{
    if(!record(row) || Object.keys(row).length!==5)fail('invalid');
    const {id,hash,day,at,xp}=row;
    if(!validId(id) || seen.has(id) || typeof hash!=='string' || !/^[0-9a-f]{64}$/.test(hash)
       || typeof day!=='string' || !/^\d{4}-\d\d-\d\d$/.test(day) || !Number.isFinite(Date.parse(day))
       || new Date(day).toISOString().slice(0,10)!==day || !natural(at) || at>8640000000000000 || !natural(xp))fail('invalid');
    seen.add(id);
    return {id,hash,day,at,xp};
  });
}

// Keep this small Worker independent of the browser's profile importer.
// storage.test.mjs compares the result with backup-data.js on every commit.
function retain(rows){
  const days=new Set(),weeks=new Set();
  return rows.filter(({day},i)=>{
    if(!days.has(day) && days.size<7){days.add(day);return true}
    if(i===1)return true;
    const week=Math.floor((Date.parse(day)/86400000+3)/7);
    if(days.has(day) || weeks.has(week) || weeks.size>=4)return false;
    weeks.add(week);
    return true;
  });
}

async function current(db,uid){
  const row=await db.prepare('SELECT entries,revision FROM ruleta_state WHERE uid=?').bind(uid).first();
  if(!row)return {entries:[],revision:''};
  return {entries:canonical(JSON.parse(row.entries)),revision:row.revision};
}

async function commit(db,uid,{expected,entries},cutoff){
  if(expected!==null && !validId(expected))fail('invalid');
  const requested=canonical(entries);
  if(!requested.length)fail('invalid');
  const [head]=requested,{entries:old,revision}=await current(db,uid);
  if((old[0]?.id??null)!==expected || old.some(row=>row.id===head.id))fail('conflict');
  const next=JSON.stringify(retain([head,...old]));
  if(next!==JSON.stringify(requested))fail('invalid');

  // A D1 batch is transactional. A failed CAS alone would NOT stop the
  // remaining SQL statements. Guard every write with the winning nonce.
  const token=crypto.randomUUID();
  const won='EXISTS (SELECT 1 FROM ruleta_state WHERE uid=? AND revision=?)';
  const [write]=await db.batch([
    db.prepare(`UPDATE ruleta_state SET revision=?, entries=?
      WHERE uid=? AND revision=? AND EXISTS (
        SELECT 1 FROM ruleta_snapshots WHERE uid=? AND id=? AND revision=?
        AND published=0 AND readback=1 AND created>?)`)
      .bind(token,next,uid,revision,uid,head.id,revision,cutoff),
    db.prepare(`UPDATE ruleta_snapshots SET published=1 WHERE uid=? AND id=? AND ${won}`)
      .bind(uid,head.id,uid,token),
    // Keep only an ID after pruning so an old expected revision can never
    // become current again through reuse of a previously committed ID.
    db.prepare(`INSERT INTO ruleta_commit_ids(uid,id) SELECT ?,? WHERE ${won}`)
      .bind(uid,head.id,uid,token),
    db.prepare(`DELETE FROM ruleta_snapshots WHERE uid=? AND published=1 AND ${won}
      AND id NOT IN (SELECT json_extract(value,'$.id') FROM json_each(?))`)
      .bind(uid,uid,token,next)
  ]);
  if(!write.meta.changes)fail('conflict');
  return {ok:true};
}

export async function storage(db,uid,action,data,member=false){
  if(typeof uid!=='string' || !uid.length || uid.length>255 || !record(data))fail('invalid');
  const now=Date.now(),cutoff=now-stageLife;
  if(action==='list')return {entries:(await current(db,uid)).entries};
  if(action==='commit')return commit(db,uid,data,cutoff);
  const {id,format,body}=data;
  if(!validId(id))fail('invalid');
  if(action==='put'){
    validateBody(format,body,member?maxMemberBytes:maxOwnerBytes);
    const [,,,put]=await db.batch([
      db.prepare('INSERT INTO ruleta_state(uid) VALUES (?) ON CONFLICT(uid) DO NOTHING').bind(uid),
      db.prepare('DELETE FROM ruleta_snapshots WHERE uid=? AND published=0 AND created<=?').bind(uid,cutoff),
      // Bounded garbage collection includes abandoned accounts.
      db.prepare(`DELETE FROM ruleta_snapshots WHERE rowid IN (
          SELECT rowid FROM ruleta_snapshots WHERE published=0 AND created<=? ORDER BY created LIMIT 8)`).bind(cutoff),
      db.prepare(`INSERT INTO ruleta_snapshots(uid,id,revision,created,format,body)
          SELECT uid,?,revision,?,?,? FROM ruleta_state WHERE uid=?
          AND (SELECT COUNT(*) FROM ruleta_snapshots WHERE uid=? AND published=0)<4
          AND NOT EXISTS (SELECT 1 FROM ruleta_commit_ids WHERE uid=? AND id=?)
          ON CONFLICT(uid,id) DO NOTHING`).bind(id,now,format,body,uid,uid,uid,id)
    ]);
    if(!put.meta.changes){
      const duplicate=await db.prepare(`SELECT 1 FROM ruleta_snapshots WHERE uid=? AND id=?
        UNION ALL SELECT 1 FROM ruleta_commit_ids WHERE uid=? AND id=?`).bind(uid,id,uid,id).first();
      fail(duplicate?'conflict':'quota');
    }
    return {ok:true};
  }
  if(action==='get'){
    // Reading a staged copy records delivery. The client verifies the full
    // decoded file and its digest before requesting publication.
    const [,read]=await db.batch([
      db.prepare(`UPDATE ruleta_snapshots SET readback=1
        WHERE uid=? AND id=? AND published=0 AND readback=0 AND created>?`).bind(uid,id,cutoff),
      db.prepare(`SELECT format,body FROM ruleta_snapshots WHERE uid=? AND id=? AND (published=1 OR created>?)`)
        .bind(uid,id,cutoff)
    ]);
    if(!read.results.length)fail('missing');
    return read.results[0];
  }
  if(action==='drop'){
    const deletion=await db.prepare('DELETE FROM ruleta_snapshots WHERE uid=? AND id=? AND published=0')
      .bind(uid,id).run();
    if(!deletion.meta.changes)fail('missing');
    return {ok:true};
  }
  fail('invalid');
}
