import {readFileSync,writeFileSync} from 'node:fs'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const modules=['extend','predicate','sense','parts','engine','blocks','pack','studio','client']
function inline(name,i){
  const source=read((i<4?'../transfer/':'')+name+'.mjs')
  const exports=[...source.matchAll(/^export (?:function\*?|const) (\w+)/gm)].map(m=>m[1])
  const code=source.replace(/^import (\{.*?\}) from '.*\/(\w+)\.mjs'$/gm,'const $1 = module_$2').replace(/^export /gm,'')
  return 'const module_'+name+'=(()=>{\n'+code+'\nreturn {'+exports.join(',')+'}\n})();'
}
const fonts=['nunito','baloo-2'].map((filename,i)=>{
  const file='../../../vendor/'+filename
  return '/*'+read(file+'.LICENSE')+'*/\n@font-face{font-family:'+(i?'Baloo':'Nunito')+';font-weight:200 1000;src:url(data:font/woff2;base64,'+readFileSync(new URL(file+'.woff2',import.meta.url)).toString('base64')+') format("woff2")}'
}).join('\n')
writeFileSync(process.argv[2],read('page.html').replace('/* FONTS */',()=>fonts).replace('// SOURCE',()=>modules.map(inline).join('\n')))
