// Optional miniature. Coordinates are in plaza units, with the sea at y = 0.
import * as T from '../vendor/three.module.min.js';

export function mount(canvas) {
  const renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-6,6,6,-6,.1,80);
  const sun = new T.DirectionalLight(0xffebd3,2.1);
  sun.position.set(-5,10,5);
  scene.add(sun, new T.HemisphereLight(0xfffaff,0xb187ef,1.85));
  const box = new T.BoxGeometry(), ball = new T.IcosahedronGeometry(.5,1);
  const trunk = new T.CylinderGeometry(.42,.5,1,10);
  const roof = new T.CylinderGeometry(.32,.59,1,4);
  roof.rotateY(Math.PI/4);
  const cone = new T.ConeGeometry(.5,1,10);
  const mat = new T.MeshStandardMaterial({flatShading:true,roughness:1});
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
  shape(trunk,0xcb725b,0,.39,0,10,.7,8);
  shape(trunk,0xffcc88,0,.75,0,10.3,.22,8.3);
  shape(trunk,0xffdeab,0,.86,0,9.85,.05,7.9);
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
      for(let i=0;i<24;i++) round(i%3?pink:0xc20c57,x+w*.5*Math.sin(i*.27),top-1.27+.16*Math.cos(i*1.4),z+1.71,.38,.34,.32);
    }
    for(let i=0;i<11;i++){
      const px=x+w*(i-5)/11;
      cube(i%2?cream:trim,px,2.43,z+1.43,w/11,.11,.87,.38);
      cube(i%2?cream:trim,px,2.21,z+1.82,w/11,.22,.08);
    }
    for(const dx of [-1,1]) cube(cream,x+dx*w*.49,.88+h/2,z+1.08,.12,h,.12);
  }
  house(-2.57,-1.14,2.35,2.62,0xff5861,blue);
  house(.06,-1.57,2.87,3.88,mango,teal);
  house(2.63,-1.1,2.25,2.69,0x06c8cc,pink);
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
  // Articulated locals with opposing footwork, independent of the camera.
  function dancer(x, sign, shirt, skin){
    const body=new T.Group();
    function part(parent,g,color,x,y,z,w,h,d){
      const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color}));
      mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;
    }
    body.position.set(x,.91,1.23);scene.add(body);
    part(body,trunk,shirt,0,.58,0,.46,.44,.35);
    part(body,ball,skin,0,1,0,.54,.59,.52);
    part(body,ball,dark,0,1.17,-.05,.61,.37,.57);
    if(sign===1) part(body,ball,dark,0,1.36,-.16,.35,.35,.33);
    else part(body,trunk,mango,0,1.18,0,.77,.065,.77);
    const legs=[];
    for(const side of [-1,1]){
      part(body,ball,dark,side*.091,1,.247,.045,.064,.05);
      const leg=new T.Group();leg.position.set(side*.1,.4,0);body.add(leg);legs.push(leg);
      part(leg,trunk,blue,0,-.157,0,.146,.34,.146);
      part(leg,ball,cream,0,-.34,.036,.178,.132,.27);
      const arm=part(body,trunk,skin,side*.246,.61,.096,.135,.413,.135);
      arm.rotation.z=side*-.54;
      arm.rotation.x=-.87;
    }
    return t=>{
      const phase=t*8.72,beat=Math.sin(phase);
      body.rotation.y=sign*.89+beat*.17;
      body.position.x=x+Math.cos(phase)*.057;
      body.position.y=.92+Math.abs(beat)*.047;
      legs[0].rotation.x=beat*.49;legs[1].rotation.x=-beat*.49;
    };
  }
  const dance=[dancer(-.45,1,pink,0xb46038),dancer(.43,-1,teal,0x834029)];
  for(const [g,parts] of batches){
    const mesh=new T.InstancedMesh(g,mat,parts.length);
    parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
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
  const pins = [...document.querySelectorAll('#places a')];
  const coords = [[0,5.9,-1.35],[-1.75,.3,4.12],[-3,4,-1],[3.18,4,-.88]].map(v=>new T.Vector3(...v));
  function draw(time=0){
    const ratio=canvas.clientHeight/canvas.clientWidth || 1;
    camera.top=6*ratio;camera.bottom=-camera.top;camera.updateProjectionMatrix();
    camera.position.set(15*Math.sin(angle),11,15*Math.cos(angle));
    camera.lookAt(0,2.56,0);
    boat.position.set(3.02+.53*Math.cos(time),.22+.07*Math.sin(time*3),3.65);
    boat.rotation.set(0,.58,.08*Math.sin(time*3));
    dance.forEach(move=>move(time));
    renderer.render(scene,camera);
    coords.forEach((v,i)=>{
      const point=v.clone().project(camera);
      pins[i].style.left = Math.max(11,Math.min(89,50+50*point.x))+'%';
      pins[i].style.top = Math.min(84,Math.max(25,50-50*point.y))+'%';
    });
  }
  function loop(t){
    if(t-last>48){draw(t*.0006);last=t}
    frame=requestAnimationFrame(loop);
  }
  function refresh(){
    cancelAnimationFrame(frame);
    if(!visible || !canvas.clientWidth) return;
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    draw();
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
  canvas.classList.add('ready');
}
