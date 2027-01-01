// Evaluated only by the local Playwright gallery. Keep closed drawers,
// background dialogs and controls outside a scrolling viewport out of counts.
async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].filter(img => img.getClientRects().length)
    .map(img => img.decode().catch(() => {})));
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const root = [...document.querySelectorAll('dialog[open]')].find(d => d.matches(':modal') && d.contains(document.activeElement))
    || [...document.querySelectorAll('dialog[open]')].at(-1)
    || document.querySelector('section.view:not([hidden])') || document.body;
  const cut = s => s.trim().replace(/\s+/g,' ').slice(0,64);
  const name = el => cut(el.getAttribute('aria-label') || el.innerText || el.placeholder || el.id || el.tagName);
  function visible(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || !el.checkVisibility({opacityProperty:true,visibilityProperty:true})) return false;
    const x = r.left + r.width/2, y = r.top + r.height/2;
    return el.contains(document.elementFromPoint(x,y));
  }
  const actions = [...root.querySelectorAll('button, a[href], summary, input, textarea, select, [role="button"]')].filter(visible);
  const small = [], labels = [], primaries = [], clips = [];
  for (const el of actions) {
    const label = name(el);
    let r = el.getBoundingClientRect();
    const wrapper = el.labels?.[0];
    if (wrapper && wrapper.contains(el)) r = wrapper.getBoundingClientRect();
    if (r.width<43.9 || r.height<43.9) small.push(label);
    if (el.clientWidth && el.scrollWidth>el.clientWidth+2 && !el.matches('input,select,textarea')) clips.push(label);
    if (label.length>2 && !el.matches('input,textarea,select')) labels.push(label);
    const bg = getComputedStyle(el).backgroundColor;
    if (r.width>innerWidth*.32 && bg==='rgb(255, 203, 66)' && !el.disabled) primaries.push(label);
  }
  // Report a likely orientation problem even when the button works after scrolling.
  const orient = [];
  // A short status repeated on every card can dominate even a short page.
  // Inspect only drawn text, never the accessible descriptions of icons.
  const repetitions=new Map();
  for(const node of root.querySelectorAll('button small, a small, [role="button"] small, .path-progress, p')){
    const box=node.getBoundingClientRect();
    if(box.width<10 || box.height<10 || !visible(node))continue;
    const copy=node.innerText.trim().replace(/\s+/g,' ');
    if(node.matches('p') && copy.split(' ').length>=32){
      if(!orient.includes('Long visible paragraph · can the control explain itself?'))
        orient.push('Long visible paragraph · can the control explain itself?');
    }
    if(copy.split(' ').length<3)continue;
    const key=copy.toLowerCase().replace(/\d+/g,'#');
    repetitions.set(key,1+(repetitions.get(key)||0));
  }
  if([...repetitions.values()].some(count=>count>=3))
    orient.push('Repeated visible text · could one label, icon or progress cue replace it?');
  // overflow-wrap can break a word without increasing scrollWidth. Check
  // rendered lines of individual words, allowing normal multi-line labels.
  const split=new Set(), range=document.createRange();
  for(const action of actions){
    const walker=document.createTreeWalker(action,NodeFilter.SHOW_TEXT);
    for(let node=walker.nextNode();node;node=walker.nextNode()){
      if(!visible(node.parentElement))continue;
      for(const match of node.data.matchAll(/\p{L}{4,}/gu)){
        const word=match[0],i=match.index;
        range.setStart(node,i);
        range.setEnd(node,i+word.length);
        const lines=Array.from(range.getClientRects()).filter(r=>r.width>1 && r.height>1);
        if(lines.length>1 && lines.at(-1).top-lines[0].top>3)split.add(word);
      }
    }
  }
  if(split.size)orient.push('Split word in action · '+[...split].slice(0,3).join(', '));
  const ready=root.querySelector('.pass-preview .study-ready');
  if(ready && !visible(ready))orient.push('Study action outside view');
  for (const [selector,task] of [
    ['#cloud-login:not([hidden]) #cloud-google','Account'],
    ['.words-list details','First word'], ['#first-visit .welcome-open','Discovery'],
    ['#welcome .welcome-choice','Trial answer'], ['#welcome .welcome-go','Start practice'],
    ['#next-step','Continue'], ['#talk-search','Find a scene']]) {
    const el=root.querySelector(selector);
    if (!el || !el.checkVisibility({opacityProperty:true,visibilityProperty:true}) || !el.getClientRects().length) continue;
    const top=el.getBoundingClientRect().top;
    if (top>innerHeight*(task==='First word' ? .38 : .78)) orient.push(task+' starts at '+Math.round(100*top/innerHeight)+'% of screen height');
  }
  if (root.querySelector('.word-fast:disabled') && visible(root.querySelector('.word-fast')))
    orient.push('Disabled primary action · is there a clear next topic?');
  if (root.id==='v-home' && visible(root.querySelector('.welcome-open')) && visible(root.querySelector('#next-step')))
    orient.push('Two first steps visible');
  if (root.id==='v-settings' && document.querySelector('#cloud-panel[open]') &&
      document.querySelector('#cloud-practice:not([hidden])')) {
    if (![...root.querySelectorAll('h1,h2')].some(visible)) orient.push('Account entry lacks a visible page title');
    if (visible(root.querySelector('#cloud-google')) && [...root.querySelectorAll('.pref-toggle')].some(visible)) orient.push('Sign-in shares the viewport with preferences');
  }
  // Advisory evidence only. Similar visible labels can be legitimate.
  const shown = selector => visible(root.querySelector(selector));
  const choices = new Map();
  for(const el of actions){
    if(!el.matches('button,a[href]') || el.disabled) continue;
    const text=cut(el.innerText);
    if(!/^[\p{L} ’'-]+$/u.test(text)) continue;
    const key=text.toLowerCase().split(' ').filter(t=>!['le','la','les','un','une','des'].includes(t))
      .map(t=>t.replace(/([a-z]{3})s$/u,'$1')).join(' ');
    if(!key.includes(' ')) continue;
    const first=choices.get(key);
    if(first && first!==text) orient.push('Similar actions · '+first+' / '+text);
    else choices.set(key,text);
  }
  const target=root.querySelector('.correction .target mark'), tip=root.querySelector('.recall-tip');
  if(target && tip){
    const words=el=>el.innerText.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
    if(words(target).length && !words(target).some(t=>words(tip).includes(t)))
      orient.push('Tip does not mention the marked answer · '+cut(target.innerText));
  }
  if(shown('#goal-open.day-won') && shown('#next-step') && /^Commencer\b/i.test(root.querySelector('#next-step').innerText))
    orient.push('Start action after a completed day · is extra practice clear?');
  if(shown('.trip-date input') && shown('.goal-method button') && root.querySelector('.plan-day .plan-item'))
    orient.push('Goal editing and scheduled work share the same screen');
  if(shown('.lobby-all[aria-pressed=true]') && shown('.lobby-start') &&
      /\b(bronze|argent|or)\b/i.test(root.querySelector('.lobby-start').innerText))
    orient.push('All levels selected with a single-level start');
  if(shown('#session-start') && shown('#btn-course'))
    orient.push('Multiple practice starts in the activities menu');
  if(shown('.word-fast') && root.querySelector('.word-fast').innerText.trim()==='Continuer')
    orient.push('Generic continue action · can I predict the exercise format?');
  if(shown('.verb-continue') && shown('.play-regular') && /réguliers/.test(root.querySelector('.verb-continue').innerText))
    orient.push('Two regular verb starts · compare destinations');
  if(!navigator.onLine && shown('#cloud-google:enabled'))
    orient.push('Sign-in enabled offline · inspect the recovery action');
  const copy = root.innerText.trim();
  return {surface:root.id || root.className, controls:actions.length, orient, small, clips, primaries,
    duplicates:[...new Set(labels.filter((s,i)=>labels.indexOf(s)!==i))],
    words:copy ? copy.split(/\s+/).length : 0,
    overlay:document.querySelectorAll('dialog[open]').length,
    broken:[...root.querySelectorAll('img')].filter(i=>visible(i) && !i.naturalWidth).length,
    overflow:Math.max(0, document.documentElement.scrollWidth-innerWidth, root.scrollWidth-root.clientWidth)};
}
