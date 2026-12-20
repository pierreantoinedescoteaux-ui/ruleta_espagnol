// Source for the two static dashboard miniatures. Render in a browser on localhost.
import * as T from '../vendor/three.module.min.js';
export function render(id) {
  const r = new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  r.setSize(256,220);
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-2.15,2.15,1.86,-1.86,.1,50);
  camera.position.z=8;
  const key = new T.DirectionalLight(0xfff0df,2.55), edge=new T.DirectionalLight(0xffecda,2);
  key.position.set(-4,6,3);edge.position.set(1,2,-3);
  scene.add(key,edge,new T.HemisphereLight(0xfffaff,0xc8abeb,1.65));
  const group = new T.Group();
  scene.add(group);
  const gold=0xffb219, apricot=0xde5500, milk=0xfffce2, blue=0x172663, red=0xfc2249;
  function put(geo,c,x,y,z){
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.31}));
    m.position.set(x,y,z);
    group.add(m);
    return m;
  }
  const ring = (size,tube,c,x,y,z)=>put(new T.TorusGeometry(size,tube,16,64),c,x,y,z);
  const disk = (radius,depth,c,z)=>put(new T.CylinderGeometry(radius,radius,depth,64),c,0,0,z).rotateX(Math.PI/2);
  if (id==='compass') {
    group.rotation.set(.44,-.31,-.44);
    group.position.y=-.16;
    ring(.29,.1,gold,0,1.67,0);
    put(new T.CylinderGeometry(.23,.19,.32,16),apricot,0,1.37,0);
    disk(1.39,.41,apricot,-.1);
    ring(1.24,.19,gold,0,0,.16);
    disk(1.11,.1,blue,.14);
    disk(.99,.05,milk,.2);
    for(let j=0;j<16;j++){
      const angle=j*Math.PI/8;
      put(new T.BoxGeometry(.075,j%4?.14:.29,.06),blue,.87*Math.sin(angle),.87*Math.cos(angle),.25).rotation.z=-angle;
    }
    for(const n of [-1,1]){
      const pointer=put(new T.ConeGeometry(.36,.98,4),n===1?red:0x1265c6,0,.46*n,.38);
      pointer.rotation.z=n===1?0:Math.PI;
    }
    put(new T.SphereGeometry(.19,20,12),gold,0,0,.58);
  } else {
    group.rotation.set(.44,-.17,.12);
    group.position.y=-.2;
    put(new T.CylinderGeometry(1.72,1.42,.22,48),0x048c9c,0,-.86,0);
    ring(1.64,.095,0x21e1d3,0,-.73,0).rotation.x=Math.PI/2;
    ring(.48,.148,gold,1.19,.12,0);
    const points=[[0,-.75],[.58,-.75],[.8,-.67],[1,-.32],[1.09,.22],[1.12,.76],[1,.78],[.94,.14],[0,0]];
    put(new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),48),gold,0,0,0);
    ring(1.065,.079,milk,0,.76,0).rotation.x=Math.PI/2;
    put(new T.CylinderGeometry(1.007,1,.05,64),0x52212a,0,.647,0);
    ring(.9,.031,0xd07646,0,.665,0).rotation.x=Math.PI/2;
    for(const x of [-.22,.25]){
      const m=put(new T.SphereGeometry(.26,18,15),red,x,.15,1.03);m.scale.set(1,1.45,.39);m.rotation.z=x*2.65;
    }
    for(const x of [-.26,.24]){
      const curve=new T.CatmullRomCurve3([0,1,2,3,4].map(i=>new T.Vector3(x+.088*Math.sin(i*1.7),1+i*.185,0)));
      put(new T.TubeGeometry(curve,20,.057,7,false),milk,0,0,0);
    }
  }
  r.render(scene,camera);
  const data=r.domElement.toDataURL();
  r.dispose();
  return data;
}
