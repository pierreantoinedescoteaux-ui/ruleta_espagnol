import test from 'node:test';
import assert from 'node:assert/strict';
import {load,exportData,importData} from '../js/store.js';
import {topics} from '../js/catalog.js';
import {facets,collections} from '../js/taxonomy.js';
import {topicEntry} from '../js/topics.js';
import {subjectId,collectionId} from '../js/goal-words.js';
import {allows} from '../js/group-practice.js';
import {progression} from '../js/levels.js';
import {dialogueList,dialogueSuggestion,topicGroups,sampleDialogue,openScenario} from '../js/topic-study.js';
import {scenarioStatus} from '../js/scenario-progress.js';

test('the book and player agree at every tier, including narrow categories and Bronze-only scenarios',()=>{
  const st=load();
  for(const id of [...topics.map(subjectId),...collections.map(collectionId),...facets.map(f=>'facet-'+f.id)]){
    const {topic,authored}=topicEntry(id,st);
    const progress=progression(topic,st);
    const list=dialogueList(topic,progress);
    const groups=topicGroups(topic,st,progress,list);
    assert.equal(!!dialogueSuggestion(st,list,0),list.length>0,'Libre · '+id);
    for(const level of [1,2,3]){
      progress.explore(level);
      const {cards}=progress.scope();
      const entries=list.filter(d=>d.level===level);
      assert.equal(!!entries.length,authored || allows(topic,cards,'talk',level),id+' · '+level);
      assert.deepEqual(entries.map(d=>d.id),groups[level-1].scenarios.map(d=>d.id));
      for(const def of entries){
        assert.ok(def.title && sampleDialogue(st,def).turn,id);
        if(def.role)assert.ok(def.scope.length>=2 && def.scope.every(c=>cards.includes(c)));
      }
    }
  }
  assert.deepEqual(st.settings.scenarioProgress,undefined);
});

test('shared exchanges launch, resume and save separate scores in the topic and its French-named lists',()=>{
  const st=load();
  for(const id of ['theme-26','facet-category-Durées','facet-family-Repères temporels','theme-27','theme-21','facet-category-Oiseaux']){
    const {topic}=topicEntry(id,st);
    const p=progression(topic,st);
    const list=dialogueList(topic,p).filter(d=>d.role);
    assert.deepEqual(list.map(d=>d.level),[1,2,3],id);
    const [def,other]=list;
    assert.equal(scenarioStatus(st,def).seen,false);
    const scene=openScenario(st,def,0,false,()=>{},true);
    assert.ok(scene.turn);
    const i=scene.turn.target??0;
    scene.choose(i);
    scene.checkpoint(i,{});
    const resumed=openScenario(st,def,1,true,()=>{},true);
    assert.equal(resumed.resume.index,1);
    assert.deepEqual(resumed.turn,scene.turn);
    while(resumed.turn)resumed.choose(resumed.turn.target??0);
    resumed.finish('right');
    const restored=importData(exportData(st));
    assert.equal(scenarioStatus(restored,def).score,33,id);
    assert.equal(scenarioStatus(restored,other).seen,false);
  }
});
