import {drillGroup,familyNames,scores} from './grammar-drills.js';
import {labels} from './grammar-context.js';
import {useRecords,useScore} from './grammar-memory.js';

const fold=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
function el(host,tag,text,cls){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  node.textContent=text;
  host.append(node);
  return node;
}
function progress(host,stats){
  const meter=el(host,'progress','','decision-progress');
  meter.max=100;
  meter.value=stats.score;
  meter.setAttribute('aria-label','Progression de la famille · '+stats.score+' %');
  el(host,'small',stats.score+' %'+(stats.weak?' · '+stats.weak+' à revoir':''));
}
export function grammarMenu(st,body,start,pending){
  const box=el(body,'section','','decision-menu');
  const summary=scores(st),uses=useRecords(st);
  function launch(host,id,title,cls){
    const b=el(host,'button',title,cls);
    b.type='button';
    const group=drillGroup('uses-'+id);
    b.dataset.drill=id;
    b.onclick=()=>start(group);
    if(group===pending?.group)b.prepend('Reprendre · ');
    return b;
  }
  const pair=el(box,'div','','decision-pair');
  for(const key of ['det','prep']){
    const b=launch(pair,key,'','decision-card');
    el(b,'b',familyNames[key]);
    progress(b,summary[key]);
  }
  const mix=launch(box,'duo','Mélanger les deux · 8 défis','quiz-next grammar-mix');
  const all=launch(box,'all','Mélanger toute la grammaire','quiz-back decision-all');
  const detail=el(box,'details','','rule-more decision-detail');
  const heading=el(detail,'summary','Mes acquis par usage');
  const note=el(detail,'p','Chaque usage compte autant. Les choix guidés ne donnent pas de points de maîtrise. Objectif par usage · au moins trois réussites sans aide sur deux jours, sans erreur récente. ↻ À revoir.','rule-caption');
  const list=[];
  for(const [id,stats] of Object.entries(summary)){
    const row=el(detail,'div','','decision-section');
    const b=launch(row,id,familyNames[id]+' · '+stats.score+' %  ›','decision-title');
    b.setAttribute('aria-label','Pratiquer · '+familyNames[id]+' · '+stats.score+' %');
    for(const k of stats.keys.sort((a,b)=>Number(!!uses[b]?.weak)-Number(!!uses[a]?.weak))){
      const item=launch(row,k,'','decision-line');
      el(item,'span',labels[k]);
      el(item,'b',uses[k]?.tries?useScore(uses[k])+' %':'—');
      if(uses[k]?.weak)item.classList.add('is-weak');
      list.push({row,item,text:fold(familyNames[id]+' '+labels[k])});
    }
  }
  let opened;
  return (query,hasLessons)=>{
    const q=fold(query.trim());
    const visible=new Set();
    for(const {row,item,text} of list){
      item.hidden=!text.includes(q);
      if(!item.hidden)visible.add(row);
    }
    for(const {row} of list)row.hidden=!visible.has(row);
    if(q && opened===undefined)opened=detail.open;
    detail.hidden=!visible.size;
    note.hidden=pair.hidden=mix.hidden=all.hidden=!!q;
    heading.textContent=q?'Exercices ciblés':'Mes acquis par usage';
    // Keep the lesson in view when the same word matches many drill prompts.
    if(q)detail.open=!hasLessons;
    else if(opened!==undefined){detail.open=opened;opened=undefined}
    return q && visible.size;
  };
}
