// Extra answers for turns and variants. One reply per line.
//   plain line   good Spanish, same message
//   ~ line       good Spanish, leaves something out        (partial)
//   ! line       good Spanish, says something else         (changed)
//   #-skill      this reply does not show the skill        (only where the detector below cannot tell)
//   #+skill      it does
import run from './answers-run.mjs';
import transport from './answers-transport.mjs';
import market from './answers-market.mjs';
export const more={};
for(const [id,text] of Object.entries({...run,...transport,...market}))
  more[id]=text.trim().split('\n').filter(l=>!/#(skip|x)\b/.test(l)).map(l=>{
    const kind=l[0]==='~'?'partial':l[0]==='!'?'changed':'same';
    const [es,...marks]=l.replace(/^[~!]/,'').split(/ #(?=[+-])/).map(x=>x.trim());
    return {es,kind,force:Object.fromEntries(marks.map(m=>[m.slice(1),m[0]==='+']))};
  });
