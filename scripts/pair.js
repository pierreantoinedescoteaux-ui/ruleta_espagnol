// Call render() from a local browser and save the WebP data as assets/pair.webp.
// Columns: solo, duet, finale. The last frame of the finale is the held pose.
import * as T from '../vendor/three.module.min.js';
import { performers } from '../js/plaza.js';

export function render() {
  const width = 240, height = 160, frames = 16;
  const r = new T.WebGLRenderer({alpha:true, antialias:true, preserveDrawingBuffer:true});
  r.setSize(width * 3, height * frames);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1.35,1.35,.9,-.9,.1,40);
  camera.position.set(0,1.57,5);
  camera.lookAt(0,.8,0);
  const light = new T.DirectionalLight(0xffecd3,2.55);
  light.position.set(-3,5,4);
  scene.add(light,new T.HemisphereLight(0xfffaff,0xd2acdd,1.8));
  const pair = performers(scene,{
    box:new T.BoxGeometry(), ball:new T.SphereGeometry(.5,20,16), trunk:new T.CylinderGeometry(.47,.5,1,24)
  }).slice(0,2);
  const shadows = scene.children.filter(c => c.isMesh);
  scene.children.forEach(c => { if (!c.isLight) c.visible = false; });

  for (let col=0; col<3; col++) {
    const solo = col === 0, finale = col === 2;
    for (let row=0; row<frames; row++) {
      const t = row / (finale ? frames-1 : frames);
      const phase = t * 2 * Math.PI;
      const turn = (1-Math.cos(Math.PI*t)) / 2;
      const pose = finale ? Math.max(0, (t-.75)*4) : 0;
      pair.forEach(({body,move}, i) => {
        const sign = i ? -1 : 1;
        move((phase + i*Math.PI)/8.72, finale, 4);
        body.visible = shadows[i].visible = !solo || i===0;
        body.position.x = (solo ? 0 : -sign*.5) + Math.cos(phase)*.075;
        body.position.y -= .88;
        body.position.z -= 1.25;
        shadows[i].position.set(body.position.x,0,body.position.z);
        body.rotation.y = sign*((solo ? .23 : .64) + .21*Math.sin(phase)
          + (finale ? 2*Math.PI*turn - .54*pose : 0));
        body.rotation.z = sign*(Math.sin(phase)*.055 + pose*.103);
        // The last two groups are the right leg and arm. Raise both outer
        // arms into a mirrored salute while the inside hands meet.
        if (finale) {
          const arms = body.children.filter(c=>c.isGroup && c.position.y>.6);
          arms.forEach((arm,j) => {
            const outside = i===j;
            arm.rotation.x *= 1-pose;
            arm.rotation.z += (j ? 1 : -1)*pose*(outside ? 1.92 : 1.05);
          });
        }
      });
      const y = (frames-1-row)*height;
      r.setViewport(col*width,y,width,height);
      r.setScissor(col*width,y,width,height);
      r.setScissorTest(true);
      r.render(scene,camera);
    }
  }
  const data = r.domElement.toDataURL('image/webp',.91);
  r.dispose();
  return data;
}
