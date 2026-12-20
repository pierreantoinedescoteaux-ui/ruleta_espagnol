// From a local browser, save the returned PNG URL as assets/band.png.
// The same four musicians and poses as the WebGL finale, with no second GPU
// scene to keep alive during a timed quiz.
import * as T from '../vendor/three.module.min.js';
import { performers } from '../js/plaza.js';

export function render(){
  const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  r.setSize(384,768);
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-.95,.95,.95,-.95,.1,40);
  camera.position.set(0,1.63,5);
  camera.lookAt(0,.84,0);
  const light=new T.DirectionalLight(0xffe8c7,2.45);
  light.position.set(-4,6,3);
  scene.add(light,new T.HemisphereLight(0xfffaff,0xc8abeb,1.9));
  const cast=performers(scene,{
    box:new T.BoxGeometry(),ball:new T.SphereGeometry(.5,20,16),trunk:new T.CylinderGeometry(.47,.5,1,24)
  });
  scene.children.filter(item=>!item.isLight).forEach(item=>item.visible=false);
  for(const [col,{body,move}] of cast.slice(2).entries()){
    for(let row=0;row<8;row++){
      move(row*Math.PI/4/8.72,false,4);
      scene.children.forEach(item=>{ if(item.isMesh)item.visible=false; });
      body.position.set(Math.cos(row*Math.PI/4)*.052,.06+Math.abs(Math.sin(row*Math.PI/4))*.05,0);
      body.rotation.y-=.55;
      r.setViewport(col*96,(7-row)*96,96,96);
      r.setScissor(col*96,(7-row)*96,96,96);
      r.setScissorTest(true);
      r.render(scene,camera);
    }
    body.visible=false;
  }
  const result=r.domElement.toDataURL('image/png');
  r.dispose();
  return result;
}
