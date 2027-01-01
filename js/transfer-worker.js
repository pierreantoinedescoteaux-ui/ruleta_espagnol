import {read} from '../checker/read.js';
import {readings} from '../checker/words.js';

// Build the reader's local dictionary before the first submitted sentence.
readings('hablo');
self.onmessage=({data:{turn,text,help}})=>{
  try{self.postMessage(read(turn,text,{help}))}
  catch{self.postMessage({status:'unsure',message:'unknown'})}
};
