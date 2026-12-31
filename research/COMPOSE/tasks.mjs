import {realize} from './engine.mjs';

export function compile(row,extension) {
  const output=realize(row,extension);
  if(!output)return;
  const changed=['je','tu','nous'].filter(person=>person!==row.person)
    .flatMap(person=>realize({...row,person},extension)?.models??[]);
  return {...row,...output,changed};
}
