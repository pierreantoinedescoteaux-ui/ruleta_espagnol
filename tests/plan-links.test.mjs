import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { sections, companionTopic } from '../js/trip-sections.js';
import { taskById } from '../js/goal-calendar.js';
import { mapTopics, topicEntry } from '../js/topics.js';
import { topicArt } from '../js/topic-art.js';
import { load } from '../js/store.js';

test('Every planned situation has a real, illustrated map destination separate from task credit',()=>{
  const st=load(),before=JSON.stringify(st);
  const topics=new Map(mapTopics(st).map(row=>[row.id,row.title]));
  for(const pair of sections.flatMap(s=>s.goals)){
    for(const task of [pair.first,pair.other]){
      const id=companionTopic(task), title=topics.get(id);
      assert.ok(title,task.id);
      assert.equal(topicEntry(id,st,()=>assert.fail('lookup saved progress')).topic.title,title);
      assert.ok(topicArt(id) && existsSync(new URL('../'+topicArt(id),import.meta.url)),id);
    }
  }
  assert.equal(JSON.stringify(st),before);
});

test('A repeated title or another setting cannot redirect an assigned situation',()=>{
  const topic=id=>companionTopic(taskById(id));
  assert.equal(topic('a1-origine'),'theme-42');
  assert.equal(topic('a2-pharmacie'),'theme-32');
  assert.equal(topic('a2-pharmacie-bis'),'theme-37');
  assert.equal(topic('a2-entrainement'),'run');
  assert.equal(topic('a2-entrainement-bis'),'theme-27');
  assert.equal(companionTopic({title:'À la pharmacie',id:'unassigned'}),undefined);
  assert.equal(companionTopic(null),undefined);
});
