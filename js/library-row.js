// Both shelves show a short grade next to the translation. The full
// explanation belongs to the expanded card, including its evidence source.
export const filterIcon='<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h18v2l-7 8v5l-4 2v-7L3 6z"/></svg>';

export function showGrade(status,full,short){
  status.replaceChildren();
  if(!full)return;
  const brief=document.createElement('span');
  brief.className='grade-short';
  brief.textContent=short;
  const detail=document.createElement('span');
  detail.className='grade-long';
  detail.textContent=full;
  status.append(brief,detail);
  status.title=full;
}
