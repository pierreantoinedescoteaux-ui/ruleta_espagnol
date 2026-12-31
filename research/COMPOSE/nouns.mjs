import {topics} from '../../js/catalog.js';

// All article-headed cards, including the awkward ones. Never select with a model answer.
export const nouns=['Vêtements et boutiques','Au marché'].flatMap((title,i)=>
  topics.find(t=>t.title===title).items.filter(c=>/^(el|la|las|los|un|una) /.test(c.es))
    .map(({es,fr})=>({title,es,fr,role:i?'produce':'wear'})));
if(process.argv[1]===new URL(import.meta.url).pathname)console.log(JSON.stringify(nouns));
