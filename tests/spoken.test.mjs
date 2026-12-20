import assert from 'node:assert/strict';
import { matchesSpeech } from '../js/spoken.js';
const item = {form:'vas a salir',subject:{s:'tú'},cue:{es:'¿Vas a salir esta noche?'}};
for (const answer of ['Vas a salir.', 'Tú vas a salir', '¿Vas a salir esta noche?']) assert.ok(matchesSpeech(answer,item,true));
for (const answer of ['van a salir','yo vas a salir','no vas a salir','vas a salir ayer','']) assert.ok(!matchesSpeech(answer,item,true));
assert.ok(!matchesSpeech('hablo',{form:'habló',subject:{s:'él'}},false));
