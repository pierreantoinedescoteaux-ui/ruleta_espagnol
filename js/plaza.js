// Optional miniature. Coordinates are in plaza units, with the sea at y = 0.
import * as T from '../vendor/three.module.min.js';

export function mount(canvas) {
  const renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(1.65, devicePixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  // Bake the fixed scenery once. Moving performers have their own contact shadows.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const world=canvas.parentElement;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-6,6,6,-6,.1,80);
  const sun = new T.DirectionalLight(0xffefd6,2.25);
  sun.position.set(-6,12,6);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:36});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.024;
  sun.shadow.bias=-.0003;
  scene.add(sun, new T.HemisphereLight(0xfffaff,0xc39fe5,1.55));
  const box = new T.BoxGeometry(1,1,1,3,3,3), ball = new T.SphereGeometry(.5,16,12);
  // A shared bevel softens the silhouettes of all painted blocks.
  const {position,normal}=box.attributes;
  for(let i=0;i<position.count;i++){
    const p=new T.Vector3().fromBufferAttribute(position,i);
    const center=p.clone().clampScalar(-.43,.43);
    const n=p.sub(center).normalize();
    normal.setXYZ(i,n.x,n.y,n.z);
    center.addScaledVector(n,.07);
    position.setXYZ(i,center.x,center.y,center.z);
  }
  const trunk = new T.CylinderGeometry(.47,.5,1,24);
  const roof = new T.CylinderGeometry(.32,.59,1,4);
  roof.rotateY(Math.PI/4);
  const cone = new T.ConeGeometry(.5,1,10);
  const mat = new T.MeshStandardMaterial({flatShading:false,roughness:1});
  const cream=0xffe8bd, mango=0xffac0b, pink=0xf32668, blue=0x1641ad, teal=0x008f91;
  const wood=0x873550, dark=0x252155, red=0xfa4933;
  const batches=new Map();
  function shape(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    const node=new T.Object3D();
    node.position.set(x,y,z);
    node.scale.set(w,h,d);
    node.rotation.set(rx,ry,rz);
    node.updateMatrix();
    if (!batches.has(g)) batches.set(g,[]);
    batches.get(g).push([node.matrix,new T.Color(c)]);
  }
  const cube=(...a)=>shape(box,...a), round=(...a)=>shape(ball,...a);
  // Sandstone quay, bands of warm stone and steps into the water.
  shape(trunk,0x008faf,0,.02,0,11,.12,8.7);
  shape(trunk,0xcd7563,0,.39,0,10,.7,8);
  shape(trunk,0xffcc88,0,.75,0,10.3,.22,8.3);
  shape(trunk,0xffe0af,0,.86,0,9.85,.05,7.9);
  for(let i=0;i<5;i++) cube(i%2?0xffaf72:cream,0,.76-i*.15,3.46+i*.27,2.6,.2,.44);
  for(let i=0;i<36;i++){
    const a=i*2.4, r=5.5+i%7;
    cube(i%3?0x8feeee:0xfff5cf,r*Math.sin(a),0,r*Math.cos(a),.25+i%4*.23,.035,.08,0,-.25);
  }
  function house(x,z,w,h,color,trim) {
    const top=.88+h;
    cube(color,x,.88+h/2,z,w,h,2.1);
    cube(trim,x,.99,z,w+.06,.22,2.17);
    cube(cream,x,top,z,w+.22,.2,2.32);
    shape(roof,red,x,top+.42,z,w*1.38,.68,2.98);
    cube(0xc12f48,x,top+.77,z,w*.63,.13,1.35);
    for(let i=-5;i<=5;i++){
      // Terracotta ridges, front to back.
      cube(0xff6342,x+i*w*.059,top+.415,z+.955,.086,.09,.95,.91);
    }
    for(const dx of [-w*.32,0,w*.32]){
      const px=x+dx;
      cube(cream,px,1.59,z+1.06,.68,1.46,.15);
      cube(trim,px,1.56,z+1.15,.52,1.36,.09);
      for(const y of [1.4,1.94]) cube(dark,px,y,z+1.21,.38,.38,.04);
      if(h>3){
        cube(cream,px,top-.8,z+1.08,.62,1.18,.12);
        cube(dark,px,top-.84,z+1.18,.47,1,.09);
        for(const sign of [-1,1]) cube(trim,px+sign*.31,top-.83,z+1.2,.15,1.05,.13);
      }
    }
    if(h>3){
      cube(trim,x,top-1.45,z+1.3,w+.1,.14,.75);
      cube(wood,x,top-.98,z+1.61,w,.09,.1);
      for(let i=0;i<15;i++) cube(wood,x-w/2+i*w/14,top-1.2,z+1.61,.046,.46,.05);
      for(let i=0;i<40;i++){
        const xx=x+w*.49*Math.sin(i*.164), yy=top-1.23+.16*Math.cos(i*1.4);
        round(0x098e74,xx,yy-.1,z+1.68,.29,.34,.3);
        round([pink,0xf51664,0xff5772,0xffbe36][i%4],xx,yy,z+1.78,.245,.21,.24);
        if(i%2) round(cream,xx,yy+.037,z+1.88,.065,.065,.065);
      }
    }
    for(let i=0;i<11;i++){
      const px=x+w*(i-5)/11;
      cube(i%2?cream:trim,px,2.43,z+1.43,w/11,.11,.87,.38);
      cube(i%2?cream:trim,px,2.21,z+1.82,w/11,.22,.08);
      round(i%2?cream:trim,px,2.11,z+1.82,w/11,.18,.08);
    }
    for(const dx of [-1,1]) cube(cream,x+dx*w*.49,.88+h/2,z+1.08,.12,h,.12);
  }
  house(-2.57,-1.14,2.35,2.62,0xff5861,blue);
  house(.06,-1.57,2.87,3.88,mango,teal);
  house(2.63,-1.1,2.25,2.69,0x06c8cc,pink);
  // Enamel shop signs. Designed to remain legible under the floating map labels.
  function sign(x,y,z,color){
    round(cream,x,y,z,1.24,1.24,.17);
    round(color,x,y,z+.055,1.14,1.14,.16);
  }
  sign(-2.57,3.33,.07,blue);
  for(const dx of [-.18,.19]){
    round(cream,-2.64+dx,3.21,.23,.245,.18,.12,0,0,.32);
    cube(cream,-2.55+dx,3.45,.22,.078,.49,.09);
  }
  cube(cream,-2.55,3.68,.22,.44,.105,.1);
  sign(2.63,3.33,.13,0xd70f53);
  cube(cream,2.63,3.33,.29,.93,.087,.09);
  for(const side of [-1,1]){
    cube(cream,2.63+side*.28,3.33,.29,.14,.51,.1);
    cube(mango,2.63+side*.416,3.33,.29,.1,.32,.1);
  }
  sign(.06,4.55,-.14,0x006d77);
  shape(trunk,cream,.04,4.56,.016,.6,.37,.24);
  shape(trunk,wood,.04,4.755,.017,.49,.038,.22);
  round(cream,.06,4.33,.04,.8,.084,.14);
  shape(new T.TorusGeometry(.11,.046,8,16),cream,.36,4.55,.015,1,1,1);
  function palm(x,z,h){
    shape(trunk,wood,x,.88+h/2,z,.23,h,.23);
    for(let i=0;i<9;i++){
      const a=i*2.4;
      round([0x008870,0x00ae7e,0x9acc36][i%3],x+.54*Math.sin(a),.9+h+i%2*.18,z+.54*Math.cos(a),.55,.28,1.74,0,a);
    }
    for(let i=0;i<7;i++) round(i%2?0x02a68e:0x087568,x+.34*Math.sin(i),1.02,z+.35*Math.cos(i),.65,.48,.65);
  }
  palm(-3.89,.54,3.44);palm(3.94,.48,3.95);palm(3.31,1.53,2.35);
  for(const x of [-2.18,1.84]){
    const z=1.55;
    round(0xdf926d,x,.895,z,2.12,.03,1.72);
    shape(trunk,wood,x,1.77,z,.085,1.84,.085);
    shape(trunk,cream,x,1.5,z,1.05,.12,1.05);
    for(const dx of [-.7,.7]) shape(trunk,blue,x+dx,1.13,z,.46,.5,.46);
    shape(cone,x<0?pink:mango,x,2.63,z,2.08,.6,2.08);
    round(cream,x,2.96,z,.15,.15,.15);
    for(let i=0;i<10;i++){
      const a=(i+.5)*Math.PI/5;
      round(x<0?pink:mango,x+.88*Math.sin(a),2.34,z+.88*Math.cos(a),.59,.18,.24,0,a);
      round(cream,x+.87*Math.sin(a),2.355,z+.87*Math.cos(a),.115,.12,.115);
    }
  }
  // Papel picado above the plaza.
  for(let i=0;i<20;i++){
    const x=-3.8+i*.4,y=3.37+.048*x*x;
    cube(wood,x,y,1.03,.43,.032,.04,0,0,.096*x);
    shape(cone,[blue,mango,pink,teal,cream][i%5],x,y-.21,1.03,.36,.44,.12,Math.PI);
  }
  // Painted local bus and flower boxes on the waterfront.
  cube(mango,-1.2,1.32,2.73,2.16,.76,.73);
  cube(red,-1.2,1.16,2.73,2.2,.15,.76);
  cube(teal,-1.2,1.73,2.73,2.23,.12,.79);
  for(let i=0;i<5;i++) cube(dark,-2+i*.4,1.51,3.11,.32,.29,.05);
  for(const x of [-1.87,-.56]){
    round(dark,x,1,3.11,.44,.44,.23);
    round(cream,x,1,3.24,.19,.19,.08);
  }
  cube(blue,-.107,1.5,2.74,.05,.31,.6);
  for(const z of [2.5,2.94]) round(cream,-.09,1.21,z,.11,.12,.11);
  const dance=performers(scene,{box,ball,trunk});
  for(const [g,parts] of batches){
    const mesh=new T.InstancedMesh(g,mat,parts.length);
    parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
    mesh.castShadow=mesh.receiveShadow=true;
    scene.add(mesh);
  }
  const boat=new T.Group();
  function boatPart(g,c,x,y,w,h,d){
    const part=new T.Mesh(g,new T.MeshStandardMaterial({color:c}));
    part.scale.set(w,h,d);part.position.set(x,y,0);boat.add(part);
  }
  boatPart(ball,blue,0,0,2.1,.51,.85);
  boatPart(ball,cream,0,.16,2.04,.24,.82);
  boatPart(box,wood,0,.79,.06,1.3,.06);
  boatPart(cone,red,.28,.83,.64,1.07,.09);
  scene.add(boat);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let angle=.38,start,visible=false,frame,last=0;
  const coords = {cafe:[0,5.9,-1.35], bus:[-1.75,.3,4.12], salsa:[-3,4,-1], gym:[3.18,4,-.88]};
  const pins = [...document.querySelectorAll('#places a')].map(link => {
    const slug = link.hash.split('/')[1];
    return {link, at:new T.Vector3(...coords[slug])};
  });
  function draw(time=0){
    const ratio=canvas.clientHeight/canvas.clientWidth || 1;
    const finale=world.parentElement.id==='done-world';
    const party=finale && world.dataset.gate==='true';
    const town=world.parentElement.id==='town-world';
    const city=Number(world.dataset.city)||0;
    const pose=angle+(finale ? [-.16,-.32,.03,-.25,-.1,-.4][city] : 0);
    sun.color.set(finale ? [0xffdda8,0xffd5eb,0xfff7b7,0xffb681,0xd0ebff,0xffeba5][city] : 0xffefd6);
    const width=finale ? 4.35 : town ? 6 : Math.max(5.98,3.98/ratio);
    camera.left=-width;camera.right=width;
    camera.top=width*ratio;camera.bottom=-camera.top;camera.updateProjectionMatrix();
    camera.position.set(15*Math.sin(pose),finale ? 8.4 : 11,15*Math.cos(pose));
    camera.lookAt(finale ? .42 : 0,finale ? 1.74 : town ? 2.56 : 3.03,finale ? 1 : 0);
    boat.visible=town;
    boat.position.set(3.02+.53*Math.cos(time),.22+.07*Math.sin(time*3),3.65);
    boat.rotation.set(0,.58,.08*Math.sin(time*3));
    dance.forEach(({move})=>move(time,party,finale ? Number(world.dataset.points) : 0));
    renderer.render(scene,camera);
    if(town)pins.forEach(({at,link})=>{
      const point=at.clone().project(camera);
      link.style.left = Math.max(11,Math.min(89,50+50*point.x))+'%';
      link.style.top = Math.min(84,Math.max(25,50-50*point.y))+'%';
    });
  }
  function loop(t){
    if(t-last>48){draw(t*.0006);last=t}
    frame=requestAnimationFrame(loop);
  }
  function refresh(){
    cancelAnimationFrame(frame);
    if(!visible || !canvas.clientWidth || renderer.getContext().isContextLost()) return;
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    draw();
    canvas.classList.add('ready');
    if(!reduced.matches && !document.hidden && !document.querySelector('dialog[open]')) frame=requestAnimationFrame(loop);
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas);
  new ResizeObserver(refresh).observe(canvas);
  new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['open'],subtree:true});
  document.addEventListener('visibilitychange',refresh);
  reduced.onchange=refresh;
  canvas.onpointerdown=e=>{start=[e.clientX,angle];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{
    if(!start)return;
    angle=T.MathUtils.clamp(start[1]+(start[0]-e.clientX)*.009,-.48,.48);
    draw();
  };
  canvas.onlostpointercapture=()=>{start=null};
  canvas.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(frame);canvas.classList.remove('ready')});
  canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;refresh()});
}

// Reuse the character rig in the offline sprint sprite renderer.
export function performers(scene,{box,ball,trunk}){
  const cream=0xffe8bd, mango=0xffac0b, pink=0xf32668, blue=0x1641ad, teal=0x008f91;
  const wood=0x873550, dark=0x252155, red=0xfa4933;
  // Articulated locals with opposing footwork, independent of the camera.
  function dancer(x, sign, shirt, skin, instrument=''){
    const musician=!!instrument;
    const baseZ=musician ? 2.72 : 1.25;
    const shade=new T.Mesh(ball,new T.MeshBasicMaterial({color:0x822049,transparent:true,opacity:.24}));
    shade.scale.set(.73,.022,.55);
    shade.position.set(x,.906,baseZ);
    scene.add(shade);
    const body=new T.Group();
    function part(parent,g,color,x,y,z,w,h,d){
      const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color}));
      mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;
    }
    body.position.set(x,.91,baseZ);scene.add(body);
    if(sign===1) {
      part(body,trunk,shirt,0,.43,0,.56,.22,.5);
      part(body,trunk,mango,0,.345,0,.58,.06,.5);
      part(body,trunk,cream,0,.54,0,.43,.073,.4);
    }
    part(body,trunk,shirt,0,.58,0,.46,.44,.35);
    part(body,ball,skin,0,1,0,.54,.59,.52);
    part(body,ball,dark,0,1.17,-.05,.61,.37,.57);
    if(sign===1) part(body,ball,dark,0,1.36,-.16,.35,.35,.33);
    else part(body,trunk,mango,0,1.18,0,.77,.065,.77);
    if(sign===1) {
      part(body,ball,mango,.21,1.29,.07,.17,.17,.16);
      part(body,ball,pink,.145,1.315,.125,.13,.13,.12);
    } else {
      part(body,trunk,cream,0,1.27,0,.52,.18,.5);
      part(body,trunk,pink,0,1.227,0,.54,.06,.51);
    }
    if(instrument==='conga'||instrument==='bongo'){
      for(const dx of instrument==='bongo'?[-.18,.18]:[0]){
        const w=dx ? .33 : .51;
        part(body,trunk,red,dx,.39,.34,w,.58,w);
        part(body,trunk,cream,dx,.69,.34,w+.03,.09,w+.03);
        part(body,trunk,dark,dx,.615,.34,w+.02,.05,w+.02);
      }
    }
    if(instrument==='bass'){
      part(body,ball,wood,.15,.49,.3,.6,.52,.21);
      part(body,box,mango,-.22,.74,.3,.12,.94,.1).rotation.z=.78;
      part(body,ball,dark,.08,.57,.39,.19,.19,.06);
    }
    const legs=[],arms=[];
    for(const side of [-1,1]){
      part(body,ball,dark,side*.091,1,.247,.045,.064,.05);
      const leg=new T.Group();leg.position.set(side*.1,.4,0);body.add(leg);legs.push(leg);
      part(leg,trunk,blue,0,-.157,0,.146,.34,.146);
      part(leg,ball,cream,0,-.34,.036,.178,.132,.27);
      const arm=new T.Group();body.add(arm);arms.push(arm);
      arm.position.set(side*.2,.72,0);
      part(arm,trunk,shirt,0,-.09,0,.18,.23,.18);
      part(arm,trunk,skin,0,-.24,0,.13,.19,.13);
      part(arm,ball,skin,0,-.33,.04,.16,.16,.17);
      if(instrument==='maracas'){
        part(arm,trunk,mango,0,-.46,.04,.052,.33,.052);
        part(arm,ball,red,0,-.63,.04,.19,.26,.19);
      }
      arm.rotation.z=side*.49;
    }
    const move=(t,party,count)=>{
      const rank=['conga','bass','maracas','bongo'].indexOf(instrument);
      body.visible=shade.visible=!musician || count>rank;
      if(!body.visible)return;
      const phase=t*8.72+(musician ? rank*.32 : 0),beat=Math.sin(phase);
      body.rotation.y=musician ? .3+beat*.07 : sign*(.86+beat*.19+(party? Math.PI*(1-Math.cos(phase/8)):0));
      body.position.z=baseZ+Math.sin(phase)*.053*sign;
      arms.forEach((arm,i)=>{
        const swing=Math.sin(phase+i*Math.PI);
        arm.rotation.x=musician ? -1.72+swing*.44 : -1.06+swing*.49-(party ? .86 : 0);
        arm.rotation.z=(i?1:-1)*(musician ? .22 : .52);
      });
      body.position.x=x+Math.cos(phase)*.057;
      body.position.y=.92+Math.abs(beat)*.047;
      legs[0].rotation.x=beat*.49;legs[1].rotation.x=-beat*.49;
    };
    return {body,move};
  }
  return [dancer(-.45,1,pink,0xb46038),dancer(.43,-1,teal,0x834029),
    dancer(.43,-1,blue,0xb46038,'conga'),dancer(1.19,1,teal,0x784023,'bass'),
    dancer(2,-1,pink,0xa74722,'maracas'),dancer(2.81,1,mango,0x803819,'bongo')];
}
