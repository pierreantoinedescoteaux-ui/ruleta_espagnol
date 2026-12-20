// As with band.js, serve the repo root, call render() from a local browser
// and save the data URL as assets/lift.webp. Gameplay never opens a GPU scene.
import * as T from '../vendor/three.module.min.js';
import { performers } from '../js/plaza.js';

const plum=0x392039, mango=0xffb60f, coral=0xfa3455, teal=0x008077;
const frames=16, width=176, height=144;

export function render() {
  const renderer = new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(width, height*frames);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1.1,1.1,.9,-.9,.1,20);
  camera.position.set(0,1.48,6);
  camera.lookAt(0,.79,0);
  const key = new T.DirectionalLight(0xffe7bc,2.1);
  key.position.set(-3,6,4);
  scene.add(key,new T.HemisphereLight(0xfffaff,0xffb8c2,2));
  const ball = new T.SphereGeometry(.5,24,16);
  const trunk = new T.CylinderGeometry(.5,.5,1,28);
  const [, {body}] = performers(scene,{box:new T.BoxGeometry(),ball,trunk});
  scene.children.filter(o=>!o.isLight && o!==body).forEach(o=>scene.remove(o));
  body.position.set(0,.015,0);
  body.rotation.y = -.24;
  const mesh = (parent,geom,color,x,y,z,w,h,d) => {
    const part = new T.Mesh(geom,new T.MeshStandardMaterial({color}));
    part.position.set(x,y,z);
    part.scale.set(w,h,d);
    parent.add(part);
    return part;
  };
  const shadow=mesh(scene,ball,plum,0,.004,0,1.05,.015,.5);
  shadow.material.transparent=true;
  shadow.material.opacity=.22;
  // Same plaza performer, with the hat swapped for a terry headband.
  body.children.filter(part=>part.geometry===trunk && part.position.y>1).forEach(part=>body.remove(part));
  mesh(body,trunk,mango,0,1.13,-.032,.618,.092,.582);
  mesh(body,trunk,coral,0,1.12,-.032,.623,.033,.59);
  mesh(body,new T.TorusGeometry(.053,.011,8,16,Math.PI),plum,0,.93,.245,1,.68,1).rotation.z=Math.PI;
  const joints=body.children.filter(o=>o.isGroup);
  const arms=joints.filter(o=>o.position.y>.6);
  const legs=joints.filter(o=>o.position.y<.6);
  for (const leg of legs) {
    leg.rotation.z=Math.sign(leg.position.x)*.28;
    leg.children[0].material.color.setHex(plum);
    leg.children[1].material.color.setHex(coral);
  }
  const axis=new T.Vector3(0,1,0);
  function link(piece,start,end) {
    const direction = end.clone().sub(start);
    piece.position.lerpVectors(start,end,.5);
    piece.scale.y = direction.length();
    piece.quaternion.setFromUnitVectors(axis,direction.normalize());
  }
  const presses=arms.map(arm=>{
    const side=Math.sign(arm.position.x);
    const shoulder=arm.position.clone();
    const [sleeve,forearm,hand]=arm.children;
    body.remove(arm);
    body.add(sleeve,forearm,hand);
    const skin=hand.material.color;
    const elbow=mesh(body,ball,skin,0,0,0,.148,.148,.148);
    const bicep=mesh(body,trunk,skin,0,0,0,.156,1,.156);
    mesh(body,ball,teal,...shoulder,.185,.185,.185);
    const weight=new T.Group();
    body.add(weight);
    const rod=(x,w,size,color)=>{
      mesh(weight,trunk,color,x,0,0,size,w,size).rotation.z=Math.PI/2;
    };
    rod(0,.42,.066,plum);
    for(const sign of [-1,1]) {
      rod(sign*.16,.082,.245,plum);
      rod(sign*.211,.046,.19,coral);
      rod(sign*.236,.023,.085,mango);
    }
    return progress=>{
      // Equal-length bones, elbow pointed out and down. The grip holds each
      // weight level throughout the rep, even when the elbow bends.
      const wrist=hand.position.set(side*(.646-.225*progress),.925+.53*progress,.11);
      const delta=wrist.clone().sub(shoulder);
      const bend=Math.sqrt(.39**2-delta.lengthSq()/4);
      const normal=new T.Vector3(side*delta.y,-side*delta.x,0).normalize();
      elbow.position.lerpVectors(shoulder,wrist,.5).addScaledVector(normal,bend);
      link(bicep,shoulder,elbow.position);
      link(sleeve,shoulder,shoulder.clone().lerp(elbow.position,.59));
      link(forearm,elbow.position,wrist);
      weight.position.copy(wrist);
    };
  });
  renderer.setScissorTest(true);
  for (let i=0; i<frames; i++) {
    const t=i/frames;
    // Hold briefly at full extension. First frame doubles as the still pose.
    const progress=Math.min(1,.53+.535*Math.cos(t*2*Math.PI));
    presses.forEach(setPose=>setPose(progress));
    const y=(frames-1-i)*height;
    renderer.setViewport(0,y,width,height);
    renderer.setScissor(0,y,width,height);
    renderer.render(scene,camera);
  }
  const url=renderer.domElement.toDataURL('image/webp',.92);
  renderer.dispose();
  return url;
}
