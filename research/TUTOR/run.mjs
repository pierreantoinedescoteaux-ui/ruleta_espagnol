import {replay,profiles,variants} from './replay.mjs'
const rows=[]
for(const profile of profiles)for(const [name,policy] of Object.entries(variants)){
  const {metrics,trace,daily}=replay(profile,policy)
  rows.push({name,...metrics})
  if(process.argv[2]===profile && process.argv[3]===name)console.log(JSON.stringify({metrics,daily,trace},null,2))
}
if(!process.argv[2])console.table(rows)
