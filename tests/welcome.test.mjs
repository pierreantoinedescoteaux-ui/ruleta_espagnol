import test from 'node:test';
import assert from 'node:assert/strict';
import { startingPoint } from '../js/welcome.js';
import { stops } from '../js/path.js';

test('Only explicit yes skips a skill. Both introduction skills matter.',()=>{
  const ids=['meet','meet','invite','time','cafe'];
  for(let n=0;n<3**5;n++){
    const values=Object.freeze(ids.map((_,i)=>Math.floor(n/3**i)%3));
    const expected=ids[values.findIndex(a=>a!==1)] || 'meeting';
    assert.equal(startingPoint(values),expected);
    assert.ok(expected==='meeting'||stops.some(s=>s.id===expected));
  }
  assert.equal(startingPoint([1]),'meet');
  assert.equal(startingPoint([1,1,'yes',1,1]),'invite');
});
