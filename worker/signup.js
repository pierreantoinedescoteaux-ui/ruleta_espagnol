// A D1 batch is a single transaction. Queue and promotion order belongs to
// Google subjects, independent of session expiry, reinstall or logout.
// Waiting identities get no token, email record or access to personal data.
export const beta=env=>env.REGISTRATION==='beta100';
const claimed='EXISTS (SELECT 1 FROM ruleta_nonce_claims WHERE nonce=? AND claim=?)';
export async function signup(db,user,owner,now,digest,nonce,expiresAt,withdraw){
  const {uid,email}=user;
  const claim=crypto.randomUUID();
  // Retain an unlinked replay marker beyond the maximum Google token age
  // even when the user is waiting and there is no session nonce.
  const guard=[
    db.prepare('DELETE FROM ruleta_sessions WHERE expires<=?').bind(now),
    db.prepare('DELETE FROM ruleta_nonce_claims WHERE expires<=?').bind(now),
    db.prepare(`INSERT OR IGNORE INTO ruleta_nonce_claims(nonce,claim,expires)
      SELECT ?,?,? WHERE NOT EXISTS (SELECT 1 FROM ruleta_sessions WHERE nonce=?)`)
      .bind(nonce,claim,now+600000,nonce)
  ];
  if(withdraw){
    const [,,taken,deleted]=await db.batch([...guard,
      db.prepare(`DELETE FROM ruleta_signups WHERE uid=? AND kind='waiting' AND ${claimed}`)
        .bind(uid,nonce,claim)
    ]);
    if(taken.meta.changes!==1)return {code:'permission-denied'};
    return {withdrawn:deleted.meta.changes===1};
  }
  const [,,taken,,,issued,queue]=await db.batch([...guard,
    db.prepare(`INSERT OR IGNORE INTO ruleta_signups(uid,kind) SELECT ?,? WHERE ${claimed}`)
      .bind(uid,owner?'owner':'waiting',nonce,claim),
    // The reserved place counts towards the 100 even before its first use.
    // Do not bypass an earlier ticket when a member has left.
    db.prepare(`UPDATE ruleta_signups SET kind='member' WHERE ticket IN (
      SELECT ticket FROM ruleta_signups WHERE kind='waiting' ORDER BY ticket
      LIMIT max(0,99-(SELECT COUNT(*) FROM ruleta_signups WHERE kind='member'))
    ) AND ${claimed}`).bind(nonce,claim),
    db.prepare(`INSERT OR IGNORE INTO ruleta_sessions(digest,uid,email,nonce,expires)
      SELECT ?,?,?,?,? WHERE ${claimed}
      AND EXISTS (SELECT 1 FROM ruleta_signups WHERE uid=? AND kind=?)`)
      .bind(digest,uid,email,nonce,expiresAt,nonce,claim,uid,owner?'owner':'member'),
    db.prepare(`SELECT (SELECT COUNT(*) FROM ruleta_signups
      WHERE kind='waiting' AND ticket<=me.ticket) AS position
      FROM ruleta_signups AS me WHERE me.uid=? AND me.kind='waiting'`).bind(uid)
  ]);
  if(taken.meta.changes!==1)return {code:'permission-denied'};
  if(issued.meta.changes===1)return;
  const position=queue.results[0]?.position;
  if(!owner && position>0)return {code:'waitlisted',position};
  return {code:'permission-denied'};
}

// On a rollback to private mode the original email gate applies instantly.
// The reserved owner may continue with an existing pre-beta session.
export async function betaSession(db,digest,now){
  return db.prepare(`SELECT s.uid,s.email,s.expires,r.kind,
      (SELECT uid FROM ruleta_signups WHERE kind='owner') AS owner
    FROM ruleta_sessions s LEFT JOIN ruleta_signups r ON r.uid=s.uid
    WHERE s.digest=? AND s.revoked=0 AND s.expires>?`).bind(digest,now).first();
}
