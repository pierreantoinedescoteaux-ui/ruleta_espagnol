import {readFileSync} from 'node:fs';

export function read(name) {
  const [head,...lines]=readFileSync(new URL(name,import.meta.url),'utf8').trimEnd().split(/\r?\n/);
  const fields=head.split('|');
  return lines.map(line=>{
    const values=line.split('|');
    if(values.length!==fields.length)throw Error('Bad row in '+name+' '+line);
    return Object.fromEntries(fields.map((field,i)=>[field,values[i]]));
  });
}
export const intentions=read('intentions.psv');
