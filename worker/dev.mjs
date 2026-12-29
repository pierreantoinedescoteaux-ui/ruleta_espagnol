import {server} from './test-server.mjs';
const mf=await server(8791);
console.log('Ready',String(await mf.ready));
for(const event of ['SIGINT','SIGTERM'])process.once(event,async()=>{await mf.dispose();process.exit(0)});
