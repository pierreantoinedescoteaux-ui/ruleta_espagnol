// Inspect a fresh route before and after adding catalog content.
import {unitPath,routeView} from '../js/unit-path.js';
import {load} from '../js/store.js';
const rows=unitPath(load());
for(const group of routeView(rows).groups){
  const grammar=group.units.filter(r=>r.kind==='grammar').length;
  console.log(group.title+' · '+group.units.length+' unités dont '+grammar+' de grammaire');
  for(const r of group.units)if(!r.extra || process.argv.includes('--all'))
    console.log('  '+r.order+'  '+r.id+'  '+r.title);
  if(group.extra.length)console.log('  + '+group.extra.length+' autres formes irrégulières');
}
