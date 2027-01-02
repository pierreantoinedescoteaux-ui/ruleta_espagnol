// In-memory gallery fixtures only. No production imports or event handlers.
({manifest, allowed}) => {
  const check = (ok, message) => { if (!ok) throw Error(message) }
  const baseline = Object.freeze({version:1, packId:'baseline', entries:Object.freeze([])})
  const positive = n => Number.isInteger(n) && n > 0
  const vector = (v,n) => Array.isArray(v) && v.length === n &&
    v.every(x => Number.isFinite(x) && x >= 0 && x <= 1)
  function valid(e) {
    const {kind,role,variant,width:w,height:h,src,fit='contain',
      anchor=[.5,.5],safeInset:s=[0,0,0,0],slicePx:b} = e
    if (!allowed.includes(src) || !positive(w) || !positive(h) ||
        !['light','dark','any'].includes(e.theme) || !variant ||
        !vector(anchor,2) || !vector(s,4) || s[0]+s[2]>=1 || s[1]+s[3]>=1) return false
    if (kind === 'image') {
      if (role === 'sprint.stage') return ['contain','cover'].includes(fit)
      return role === 'roulette.frame' && ['one','two','three','four'].includes(variant)
        && fit === 'contain' && Array.isArray(b) && b.length===4 && b.every(positive)
        && b[0]+b[2]<h && b[1]+b[3]<w
    }
    if (kind !== 'sheet' || !['sprint.pair','sprint.band'].includes(role)) return false
    const {cellWidth,cellHeight,columns,rows,clips} = e
    const cell = f => Array.isArray(f) && f.length===2 && f.every(Number.isInteger) &&
      f[0]>=0 && f[0]<columns && f[1]>=0 && f[1]<rows
    return [cellWidth,cellHeight,columns,rows].every(positive) &&
      w===cellWidth*columns && h===cellHeight*rows && clips && Object.keys(clips).length>0 &&
      Object.values(clips).every(c => Array.isArray(c.frames) && c.frames.length &&
        c.frames.every(cell) && Number.isFinite(c.frameMs) && c.frameMs>0 &&
        typeof c.loop==='boolean' && cell(c.still))
  }
  function pick(pack,role,variant,theme,seen=new Set()) {
    if (!pack || seen.has(pack) || pack.version!==1 || !pack.packId ||
        !Array.isArray(pack.entries)) return null
    seen.add(pack)
    for (const t of [theme,'any']) {
      const hits=pack.entries.filter(e=>e && e.role===role && e.variant===variant && e.theme===t)
      if (hits.length) return hits.length===1 && valid(hits[0]) ? hits[0] : null
    }
    return pick(pack.parent,role,variant,theme,seen)
  }
  const versions = new WeakMap()
  async function apply(host,pack,role,variant,theme,delay) {
    const id = (versions.get(host)||0)+1
    versions.set(host,id)
    host.classList.remove('framed')
    for (const k of ['--art','--cuts','background-image','background-position','background-size'])
      host.style.removeProperty(k)
    const entry = pick(pack,role,variant,theme)
    if (!entry || entry.kind!=='image') return false
    const img = new Image()
    img.src = '/pack/'+entry.src
    try { await img.decode() } catch { return false }
    await delay
    if (versions.get(host)!==id || img.naturalWidth!==entry.width ||
        img.naturalHeight!==entry.height) return false
    const url = 'url("'+img.src+'")'
    if (role==='roulette.frame') {
      host.style.setProperty('--art',url)
      host.style.setProperty('--cuts',entry.slicePx.join(' '))
      host.classList.add('framed')
    } else {
      host.style.backgroundImage=url
      host.style.backgroundSize=entry.fit || 'contain'
      host.style.backgroundPosition=(entry.anchor||[.5,.5]).map(x=>100*x+'%').join(' ')
    }
    return true
  }
  const imagePack = entries => ({packId:'fixture',version:1,entries})
  const variant = el => ['','one','two','three','four'][el.querySelectorAll('.uReel').length]
  window.swap = async (mode,theme) => {
    const entries = manifest.entries.map(e=>({...e,src:mode==='roof'?'roof.webp':'missing.webp'}))
    const pack = mode==='baseline'?baseline:mode==='candidate'?manifest:imagePack(entries)
    return Promise.all([...document.querySelectorAll('.uMachine,.uStage')].map(el=>
      el.matches('.uStage') ? apply(el,pack,'sprint.stage','terrace',theme) :
        apply(el,pack,'roulette.frame',variant(el),theme)))
  }
  window.exercise = async theme => {
    const host=document.querySelector('.uStage'), role='sprint.stage', v='terrace'
    const stage=manifest.entries.find(e=>e.role===role)
    const local={...stage,src:'rumbo.webp',width:1100,height:640,anchor:[.4,.6]}
    const alt={...local,theme,src:'cali.webp',width:320,height:320,anchor:[.2,.8]}
    const other=imagePack([local,alt])
    check(await apply(host,other,role,v,theme) && host.style.backgroundPosition==='20% 80%' &&
      host.style.backgroundImage.includes('cali.webp'),'exact theme or crop')
    check(await apply(host,other,role,v,theme==='light'?'dark':'light') &&
      host.style.backgroundImage.includes('rumbo.webp'),'any theme')
    const cycle=imagePack([])
    cycle.parent=cycle
    for (const p of [cycle,{...other,version:2},imagePack([stage,stage]),
      ...[{src:'../stage.webp'},{src:'https://invalid/'},{src:'data:text/html,x'},
          {kind:'video'},{anchor:[2,.2]},{width:0},{width:42},{safeInset:[0,.9,0,.2]}]
          .map(fields=>imagePack([{...stage,...fields}]))]) {
      check(!await apply(host,p,role,v,theme) && !host.style.backgroundImage,'invalid fallback')
    }
    let release
    const delayed=apply(host,other,role,v,theme,new Promise(r=>release=r))
    check(await apply(host,manifest,role,v,theme),'candidate load')
    release()
    check(!await delayed && host.style.backgroundImage.includes('stage.webp'),'late replacement')
    for (const [src,columns,rows,cellWidth,cellHeight,frameMs] of [
      ['pair.webp',3,16,240,160,62.5],['band.png',4,8,96,96,75]]) {
      const clip={frames:Array.from({length:rows},(_,i)=>[columns-1,i]),
        frameMs,loop:columns===4,still:[columns-1,columns===3?15:0]}
      const e={kind:'sheet',role:columns===3?'sprint.pair':'sprint.band',variant:'finale',
        theme:'any',src,columns,rows,cellWidth,cellHeight,width:columns*cellWidth,
        height:rows*cellHeight,clips:{finale:clip}}
      const at=(ms,reduced)=>reduced?clip.still:clip.frames[clip.loop?
        Math.floor(ms/frameMs)%rows:Math.min(rows-1,Math.floor(ms/frameMs))]
      const img=new Image()
      img.src='/pack/'+src
      await img.decode()
      check(valid(e) && img.naturalWidth===e.width && img.naturalHeight===e.height &&
        at(3000,false)[1]===clip.still[1] && at(10,true)===clip.still,'sheet and hold')
      check(!valid({...e,rows:2}) && !valid({...e,clips:{x:{...clip,still:[columns,0]}}}),
        'bad sheet')
    }
  }
}
