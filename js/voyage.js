import { tourTicket } from './chiva.js';
import { today } from './goal-calendar.js';
import { backdrop, pin, stamp } from './souvenirs.js';
import { campaign, places, stops, remaining, detailCount, metrics } from './postcards.js';
import { tagFeedback } from './feedback.js';
import { hasVoice, speak } from './audio.js';
import { unitSwipe } from './topic-view.js';
import { eligibleWord } from './guided-pass.js';
import { openExpress, openWordReview } from './free.js';

const photo=id=>'assets/'+places[id].picture+'.webp';
const byId=id=>document.getElementById(id);
const scenes=campaign.filter(r=>r.scene);
const countMarks=book=>scenes.filter(s=>book.marks[s.id]).length;
const lock='<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="12" rx="3" fill="currentColor"/><path d="M7 11V8a5 5 0 1 1 10 0v3" fill="none" stroke="currentColor" stroke-width="3"/></svg>';

function add(root,tag,cls,text){
  const el=document.createElement(tag);
  el.className=cls;
  if(text)el.textContent=text;
  root.append(el);
  return el;
}
function button(root,cls,text,run,label){
  const el=add(root,'button',cls,text);
  el.type='button';
  if(label)el.setAttribute('aria-label',label);
  el.onclick=run;
  return el;
}

// Only the home dock gets scenery. The same world header also moves to
// the results screen and the old interactive plaza.
export function mountVoyage(st,save,lesson){
  const entry=byId('voyage-open'),art=byId('voyage-art'),dock=byId('home-world');
  function refresh(){
    const book=st.album,scene=backdrop(book,scenes);
    if(dock.dataset.scene!==scene.id){
      dock.dataset.scene=scene.id;
      dock.style.setProperty('--landscape','url("'+new URL(photo(scene.id),document.baseURI).href+'")');
    }
    const n=countMarks(book);
    const fresh=book.fresh.filter(id=>scenes.some(s=>s.id===id)).length;
    entry.querySelector('span').textContent=fresh?(fresh>1?fresh+' escales':'Nouvelle escale'):'Mes décors';
    entry.classList.toggle('discovery',fresh>0);
    entry.setAttribute('aria-label','Mes décors · '+places[scene.id].title+' · '+n+' / '+scenes.length+
      ' tampons'+(fresh?' · Nouvelle escale':''));
    const size=book.earned.includes('mariposa') ? (n===scenes.length?3:n>=2?2:1) : 0;
    const light=book.earned.includes('luciernagas');
    if(art.dataset.lights!==String(light) || art.dataset.size!==String(size)){
      art.dataset.size=size;
      art.dataset.lights=light;
      art.replaceChildren();
      if(light){
        for(const [x,y] of [[9,54],[18,76],[28,39],[34,53],[37,66],[43,84],[48,70],[54,56],[65,38],[68,65],[74,81],[85,43],[91,56],[93,74]]){
          const glow=add(art,'i','luz');
          Object.assign(glow.style,{left:x+'%',top:y+'%',animationDelay:(x%15)*.1+'s'});
        }
      }
      for(let i=0;i<size;i++){
        const insect=add(art,'span','mariposa');
        insect.innerHTML='<i></i><i></i>';
      }
    }
  }
  function open(wanted){
    const book=st.album;
    const panel=add(document.body,'dialog','voyage');
    panel.setAttribute('aria-label','Mes décors');
    const top=add(panel,'div','voyage-top');
    add(top,'h2','','Mes décors');
    const score=add(top,'span','voyage-total');
    button(top,'voyage-close','×',()=>{window.speechSynthesis?.cancel();panel.close()},'Fermer');
    panel.addEventListener('cancel',()=>window.speechSynthesis?.cancel());
    const content=add(panel,'div','voyage-body');
    const nav=add(content,'nav','voyage-route');
    nav.setAttribute('aria-label','Escales');
    const sheet=add(content,'section','postcard');
    sheet.setAttribute('aria-live','polite');
    const tools=add(content,'div','voyage-tools');
    tourTicket(content);
    const notice=add(content,'div','voyage-notice');
    notice.setAttribute('role','status');
    let failed=false;
    const warning='Espace insuffisant. Exporte ta progression avant de quitter.';
    const report=()=>{
      failed=!save();
      if(failed)notice.textContent=warning;
      refresh();
    };
    let current;
    const tabs=scenes.map(({id})=>{
      const b=button(nav,'voyage-stop','',()=>show(id));
      b.dataset.id=id;
      const img=add(b,'img','');
      img.alt='';
      img.src='assets/cities/'+places[id].icon+'.webp';
      add(b,'span','');
      return b;
    });
    function show(id,index,celebrate=false){
      window.speechSynthesis?.cancel();
      const repeat=id && current===id;
      notice.textContent='';
      const route=stops(st);
      const focus=route.find(r=>r.id===id) || route.find(r=>r.fresh) ||
        route.find(r=>r.open && !r.marked) || route.find(r=>!r.open) ||
        route.find(r=>r.marked.length<places[r.id].clues.length) || backdrop(book,route);
      const place=places[focus.id];
      current=focus.id;
      tagFeedback(panel,{section:'voyage',topic:current});
      if(focus.fresh){
        book.fresh=book.fresh.filter(k=>k!==current);
        report();
      }
      const n=countMarks(book);
      score.textContent=n+' / '+route.length;
      score.setAttribute('aria-label',n+' tampons sur '+route.length);
      panel.dataset.place=current;
      for(const [i,row] of route.entries()){
        const b=tabs[i];
        b.setAttribute('aria-current',String(row===focus));
        b.setAttribute('aria-label',places[row.id].title+(row.marked?' · Tampon obtenu':!row.open?' · À débloquer':' · À explorer'));
        b.classList.toggle('locked',!row.open);
        b.querySelector('span').innerHTML=row.marked?'✓':row.open?(row.fresh && row!==focus?'!':''):lock;
      }
      sheet.replaceChildren();
      tools.replaceChildren();
      const title=add(sheet,'div','postcard-title');
      add(title,'small','',place.area);
      add(title,'h3','',place.title).lang='es';
      if(focus.open){
        const pinned=book.pin===current;
        const b=button(title,'voyage-pin','',()=>{
          pin(book,pinned?'':current);
          show(current,index);
          notice.textContent=pinned?'L’accueil suivra tes nouvelles escales.':place.title+' reste à l’accueil.';
          report();
          sheet.querySelector('.voyage-pin').focus({preventScroll:true});
        },'Épingler à l’accueil');
        b.setAttribute('aria-pressed',String(pinned));
        b.title=pinned?'Suivre les nouvelles escales':'Épingler à l’accueil';
        b.innerHTML='<svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true"><path d="M12 21 3 12C-2 5 6 0 12 6 18 0 26 5 21 12Z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>';
      }
      const frame=add(sheet,'div','postcard-frame');
      const image=add(frame,'img','');
      image.src=photo(current);
      image.alt='';
      image.draggable=false;
      const copy=add(sheet,'div','postcard-copy');
      const next=route.find(r=>r.id!==current && r.open && !r.marked) || route.find(r=>r.id!==current && !r.open);
      const navigate=(text,target)=>button(tools,'voyage-play',text,()=>show(target.id));
      if(!focus.open){
        frame.classList.add('sealed');
        const badge=add(frame,'strong','postcard-lock');
        badge.innerHTML=lock;
        add(badge,'span','',focus.count+' / '+focus.total+(focus.metric==='xp'?' XP':''));
        const message=focus.requires?'Trouve le premier détail de chaque autre carte pour illuminer le village.':
          place.task?'Trouve la traduction de '+focus.total+' '+place.unit+'.':
          'Cumule '+focus.total+' XP en pratiquant pour rejoindre la côte.';
        add(copy,'p','voyage-task',message);
        if(focus.requires)navigate('Continuer · '+places[next.id].title,next);
        else if(place.task)button(tools,'voyage-play','Pratiquer · '+place.task,()=>{
          const cards=remaining(st,focus.metric);
          // A small, coherent lesson from the real catalogue. Never ask the
          // learner to repeat a success just to fill out the session length.
          const back=()=>open(focus.id);
          panel.close();
          const eligible=cards.filter(c=>eligibleWord(st,c,'words'));
          if(!eligible.length)return openWordReview(st,save,cards.slice(0,4),place.task,null,back);
          openExpress(eligible.slice(0,Math.max(4,focus.total-focus.count)),'learn',st,save,
            {title:place.task,back,finish:{label:'Mes décors',run:back}});
        });
        else button(tools,'voyage-play','Continuer ma leçon',()=>{panel.close();lesson()});
      }else{
        const found=focus.marked?.length || 0;
        const k=index ?? Math.max(0,Math.min(found,place.clues.length)-1);
        const [es,fr,...areas]=place.clues[k];
        const solved=found>k;
        if(solved){
          const seal=add(frame,'div','postmark'+(celebrate?' landed':''));
          seal.setAttribute('aria-hidden','true');
          add(seal,'span','','COLOMBIA');
          add(seal,'b','','✓');
          add(seal,'span','',focus.marked[0].split('-').reverse().join('.'));
        }
        const clue=add(copy,'div','voyage-clue');
        if(hasVoice()){
          const speaker=button(clue,'voyage-say','',()=>speak(es,st.settings.rate),'Écouter l’indice');
          speaker.innerHTML='<svg width="23" height="23" aria-hidden="true"><use href="assets/symbols.svg#speaker-high"/></svg>';
        }
        const text=add(clue,'div','');
        add(text,'strong','',es).lang='es';
        const wording=add(text,'div','clue-help',solved?fr:'Touche le détail dans l’image.');
        const hits=areas.map(([x,y,w,h])=>{
          const target=button(frame,'voyage-hit','',()=>{
            if(!stamp(book,focus.id,k,today()))return;
            report();
            show(focus.id,k,true);
            tools.querySelector('button')?.focus({preventScroll:true});
          },fr);
          Object.assign(target.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
          target.disabled=solved;
          return target;
        });
        if(!solved){
          let hints=0;
          function help(){
            hints++;
            wording.textContent=fr;
            if(hints>1){
              hits.forEach(el=>el.classList.add('revealed'));
              hint.textContent='Dans le cercle';
              hint.disabled=true;
            }else hint.textContent='Montrer où';
          }
          frame.onclick=e=>{if(!e.target.closest('button'))help()};
          const hint=button(tools,'voyage-help','Un indice',help);
          add(tools,'span','voyage-count','Détail '+(k+1)+' / '+place.clues.length);
        }else{
          if(celebrate && k===0)notice.textContent=n===scenes.length?'Les cinq tampons sont à toi !':
            book.fresh.includes('velitas')?'La fête des lumières commence au village.':'Tampon obtenu · '+place.title;
          add(copy,'p','voyage-note',place.note);
          if(next)navigate('Cap sur '+places[next.id].title,next);
          if(found<place.clues.length)button(tools,next?'voyage-help':'voyage-play','Chercher encore · '+found+'/'+place.clues.length,
            ()=>show(current,found));
          else if(!next){
            const more=route.find(r=>r.marked.length<places[r.id].clues.length);
            if(more)navigate('Explorer · '+places[more.id].title,more);
            else button(tools,'voyage-play','Retour à l’accueil',()=>panel.close());
          }
        }
      }
      if(failed)notice.textContent=warning;
      if(!failed && n===scenes.length && !notice.textContent){
        const found=metrics(st).details;
        notice.textContent=found===detailCount ? found+' détails trouvés · Les lucioles éclairent ton accueil.' :
          found+' / '+detailCount+' détails · Trouve-les tous pour voir les lucioles.';
      }
      if(!notice.textContent)notice.textContent=focus.open && book.pin===current?'Épinglée à l’accueil':
        !book.earned.includes('mariposa')?'À 5 XP, un papillon arrive au village.':
        st.xp+' XP · '+(book.pin?'Accueil · '+places[backdrop(book,route).id].title:'L’accueil suit ton voyage.');
      if(!repeat)content.scrollTop=0;
    }
    unitSwipe(panel,direction=>{
      const i=scenes.findIndex(s=>s.id===current)+direction;
      if(scenes[i])show(scenes[i].id);
    });
    panel.onclose=()=>panel.remove();
    show(wanted);
    panel.showModal();
    return panel;
  }
  entry.onclick=()=>open();
  return {refresh};
}
