import {server} from './test-server.mjs';
const full=process.argv.includes('--full');
const mf=await server(8791,full || process.argv.includes('--beta') ?
  {REGISTRATION:'beta100',ALLOWED_EMAILS:'alice@example.org'}:{});
if(full){
  const db=await mf.getD1Database('DB');
  await db.prepare(`WITH RECURSIVE seats(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM seats WHERE i<99)
    INSERT INTO ruleta_signups(uid,kind) SELECT 'user'||i,'member' FROM seats`).run();
}
console.log('Ready',String(await mf.ready));
for(const event of ['SIGINT','SIGTERM'])process.once(event,async()=>{await mf.dispose();process.exit(0)});
