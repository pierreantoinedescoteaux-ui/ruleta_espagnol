// Synthetic localhost tests only. Observe existing actions, never activate a control.
(() => {
  if (window.top !== window || location.hostname !== '127.0.0.1') return;
  const controls = 'button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab],[role=switch],[role=checkbox],[role=link],[contenteditable=true],[tabindex="0"],[onclick]';
  const clean = s => String(s || '').trim().replace(/\s+/g,' ').slice(0,70);
  const root = () => [...document.querySelectorAll('dialog[open]')].reverse().find(d=>d.matches(':modal')) ||
    document.body;
  function name(el) {
    if(el.id)return '#'+el.id;
    // Keep variant controls distinct, collapse generated vocabulary, answer and day rows.
    const cls = [...el.classList].filter(c=>!['on','active','open','current','selected','done','is-on','disabled','wrong','right','won','new','due'].includes(c)).slice(0,2);
    return el.localName+(cls.length?'.'+cls.join('.'):'');
  }
  function identity(el, surface) {
    if(surface===document.body)surface=el.closest('section.view,nav,header') || surface;
    let key=name(el);
    const label=clean(el.getAttribute('aria-label') || el.title || (el.matches('button,summary,a')?el.textContent:''));
    if (!el.id) {
      const attrs=['aria-controls','data-v','data-mode','data-k','data-drill','data-group','data-outcome','data-section','data-action','data-filter','data-route','data-level','name'];
      const attr=attrs.find(x=>el.getAttribute(x));
      if(attr)key+='['+attr+'='+clean(el.getAttribute(attr))+']';
      if(el.matches('input[type]'))key+='['+el.type+']';
      if(el.matches('button[value]'))key+='='+clean(el.getAttribute('value'));
      const parent=el.parentElement?.closest('[id],section,header,footer,details,form,nav,ul,ol,[class]');
      if(parent && parent!==surface)key=name(parent)+' '+key;
      if(!attr && !el.classList.length && !el.hasAttribute('value') && !el.closest('[data-path],[data-day],.quiz-choices,.plan-item,.plan-list,.word-list,.word-rows,.weak,.filter-items,.calendar-grid,.verb-tile,.word-item,.choices') && label)
        key+=' '+label.replace(/[0-9]+/g,'#').split(' · ')[0].slice(0,38);
    }
    return [name(surface),key,label];
  }
  function shown(el) {
    return !el.closest('[hidden],[inert]') && el.getClientRects().length &&
      el.checkVisibility({visibilityProperty:true,opacityProperty:true});
  }
  function inventory() {
    const surface=root();
    if(!surface)return [];
    const list=new Map();
    for(const el of surface.querySelectorAll(controls)){
      if(!shown(el))continue;
      const row=identity(el,surface);
      const key=row[1];
      const disabled=el.matches(':disabled,[aria-disabled=true]');
      if(!list.has(key)||!disabled)list.set(key,[...row,disabled]);
    }
    return [...list.values()];
  }
  window.__ruletaActions=inventory;
  const seen=new Set();
  function trace(e){
    const el=e.target.closest?.(controls);
    if(!el || !e.isTrusted)return;
    const scope=root();
    if(!scope?.contains(el))return;
    const hit=identity(el,scope);
    // Avoid inventory scans per keystroke or repeated answer.
    const fresh=inventory().filter(([a,b,,d])=>{
      const k=JSON.stringify([a,b,d]); if(seen.has(k))return false;
      seen.add(k);return true;
    });
    window.__recordRuletaAction(hit,fresh).catch(()=>{});
  }
  for (const event of ['click','change'])document.addEventListener(event,trace,true);
})();
