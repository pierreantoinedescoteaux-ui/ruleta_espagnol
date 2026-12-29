import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
export async function server(port=0,options={}){
  const {Miniflare}=await import('miniflare');
  const root=fileURLToPath(new URL('.',import.meta.url));
  // Only compiled in memory for loopback tests. Never imported by index.js.
  const harness=`import {service} from './service.js';
    const handler=service('http://127.0.0.1:8790', async credential=>{
      if(!/^test-(?:alice|bob|other|user[0-9]{1,5})$/.test(credential))throw Error();
      return {uid:credential.slice(5),email:credential.slice(5)+'@example.org'};
    });
    export default {fetch(req,env){
      env.LIMIT={limit:async()=>({success:!env.DENY})};
      return handler.fetch(req,env);
    }};`;
  const {outputFiles}=await build({stdin:{contents:harness,resolveDir:root},bundle:true,format:'esm',write:false});
  const mf=new Miniflare({cf:false,host:'127.0.0.1',port,modules:true,script:outputFiles[0].text,
    compatibilityDate:'2026-08-06',d1Databases:['DB'],bindings:{ENABLED:'yes',
    GOOGLE_CLIENT_ID:'123456-demo.apps.googleusercontent.com',ALLOWED_EMAILS:'alice@example.org,bob@example.org',...options}});
  const db=await mf.getD1Database('DB');
  for(const name of ['session','storage','signup']){
    const sql=await readFile(root+name+'.sql','utf8');
    for(const s of sql.replace(/--.*$/gm,'').split(';'))if(s.trim())await db.prepare(s).run();
  }
  return mf;
}
