// Exact, finite recognition. Preserve lexical accents (gustó/gusto).
export const norm=s=>s.normalize('NFC').toLowerCase().trim().replace(/[.,!¡]/g,' ').replace(/\s+/g,' ').trim();
const has=(list,s)=>list.some(form=>norm(form)===s);

export function assess(task,input,help=false) {
  const s=norm(input);
  const answer=(message,grammar,target,next)=>({
    message,grammar,target,independent:target==='y'&&!help,next
  });
  if(has(task.models,s))return answer('y','y','y',help?'revoir sans aide':'changer de situation');
  if(has(task.bypass,s))return answer('y','y','n','réessayer la tournure ailleurs');
  if(has(task.clarify,s))return answer('?','?','?','vérifier le sens et le pronom');
  if(has(task.badAgreement,s))return answer('?','n','n','comparer singulier et pluriel');
  if(has(task.changed,s))return answer('n','y','n','vérifier qui agit');
  return answer('?','?','?','demander une précision');
}
