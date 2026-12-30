import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const tau = Math.PI*2;
export const bladeProgress = (p:number) => Math.min(12, p * 23);
export const dialSteps = (p:number) => Math.min(p * 1.14, 1) * 11;
export const routeProgress = (p:number) => Math.min(3, p * 3.25);
export const secondsLeft = (p:number) => 65 - Math.floor(p * 6);
const seq = (n:number) => Array.from({length:n},(_,i)=>i);
export function buildExhibit(canvas:HTMLCanvasElement, context:WebGL2RenderingContext,index:number) {
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.setSize(1000,600,false);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(31,5/3,.1,60);
  const group = (parent:T.Object3D,x=0,y=0,z=0) => {
    const g=new T.Group(); parent.add(g); g.position.set(x,y,z); return g;
  };
  const root=group(scene);
  const mat=(color:number,metalness=.35,roughness=.28,glow=0)=>new T.MeshStandardMaterial({color,metalness,roughness,emissive:color,emissiveIntensity:glow});
  const gold=mat(0xf5bb69,.43,.32,.06), dark=mat(0x143447,.25,.35);
  const blue=mat(0x117e88,.28,.25), aqua=mat(0x8aeee1,.12,.3,.16);
  const white=mat(0xf2f6f4,.08,.45), brass=mat(0xc78541,.39,.33);
  const mesh=(parent:T.Object3D,geo:T.BufferGeometry,m:T.Material,x:number,y:number,z:number)=>{
    const obj=new T.Mesh(geo,m);obj.position.set(x,y,z);parent.add(obj);return obj;
  };
  const box=(g:T.Object3D,m:T.Material,w:number,h:number,d:number,x=0,y=0,z=0,r=.05)=>
    mesh(g,new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z);
  const disk=(g:T.Object3D,m:T.Material,r:number,h:number,y:number,x=0,z=0)=>
    mesh(g,new T.CylinderGeometry(r,r,h,64),m,x,y,z);
  const ring=(g:T.Object3D,m:T.Material,r:number,t:number,y=0,z=0)=>
    mesh(g,new T.TorusGeometry(r,t,10,80),m,0,y,z);
  function label(g:T.Object3D,value:string,x:number,y:number,z:number,w:number,h:number) {
    const c=document.createElement("canvas"); c.width=512;c.height=160;
    const ctx=c.getContext("2d")!;
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;
    mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}),x,y,z);
    let prev="";
    const update=(v:string)=>{
      if(prev===v) return;
      prev=v;ctx.clearRect(0,0,512,160);ctx.fillStyle="#fff5cb";
      ctx.font="bold 126px monospace";ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText(v,256,85,500);map.needsUpdate=true;
    };
    update(value);return update;
  }
  scene.add(new T.HemisphereLight(0xf1faff,0xb1ceda,1.55));
  const key=new T.DirectionalLight(0xfff2dc,2.5);
  key.position.set(-3,6,4);
  key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  key.shadow.normalBias=.015;
  key.shadow.bias=-.0003;
  scene.add(key);
  for(const [color,power,x,y,z] of [[0xd5f8ff,3.8,3,4,-4],[0xfff4e8,1,4,1,3]]){
    const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l);
  }
  disk(root,white,2.32,.24,-1.67);
  disk(root,gold,2.33,.035,-1.58);
  disk(root,white,2.24,.08,-1.51);
  disk(root,index===3?dark:white,2.2,.06,-1.45).receiveShadow=true;
  ring(root,gold,2.08,.014,-1.415).rotation.x=Math.PI/2;
  for(const i of seq(48)){
    const a=i*tau/48;
    box(root,i%4?blue:gold,.018,.012,i%4?.065:.14,1.93*Math.sin(a),-1.414,1.93*Math.cos(a)).rotation.y=a;
  }
  let animate:(p:number)=>void;
  if(index===0 || index===2) {
    const wheel=group(root,0,.24);
    const water=index===0;
    for(const side of [-1,1]){
      for(const sign of [-1,1]){
        box(root,dark,.18,1.85,.18,.39*sign,-.58,side*.53).rotation.z=sign*.45;
        box(root,gold,.32,.14,.33,.76*sign,-1.34,side*.53);
      }
      ring(wheel,gold,1.25,.066,0,side*.29);
      ring(wheel,aqua,1.16,.018,0,side*.29);
    }
    const paddles=seq(water?12:8).map(i=>{
      const blade=group(wheel);
      blade.rotation.z=-i*tau/(water?12:8);
      if(water){
        for(const side of [-1,1]){
          box(blade,brass,.095,1.28,.085,0,.7,side*.29);
          box(blade,gold,.12,.12,.13,0,1.25,side*.33);
        }
        box(blade,blue,.39,.12,.84,0,1.39,0);
        box(blade,aqua,.36,.022,.78,0,1.45,0);
      }else{
        mesh(blade,new T.CylinderGeometry(1.21,1.21,.54,16,1,false,-Math.PI/8,Math.PI/4),i===3?brass:i%2?blue:dark,0,0,0).rotation.x=Math.PI/2;
        label(blade,String(i),0,.94,.31,1.25,.38);
      }
      return blade;
    });
    if(!water) mesh(root,new T.ConeGeometry(.16,.36,4),gold,0,1.63,.42).rotation.z=Math.PI;
    disk(wheel,gold,.23,1.33,0).rotation.x=Math.PI/2;
    disk(wheel,aqua,.13,1.37,0).rotation.x=Math.PI/2;
    animate=p=>{
      if(water) paddles.forEach((g,i)=>g.scale.setScalar(Math.max(.001,Math.min(1,bladeProgress(p)-i))));
      wheel.rotation.z=water?-Math.max(p-.52,0)*tau*.7:dialSteps(p)*tau/8;
    };
  }else if(index===1){
    const bot=group(root);
    box(bot,white,1.85,1.38,1.24,0,.55,0,.38);
    box(bot,dark,1.65,1.06,.4,0,.55,.5,.2);
    box(bot,blue,1.14,.98,.94,0,-.67,0,.32);
    box(bot,gold,.4,.15,.12,0,-.59,.47);
    disk(bot,gold,.04,.42,1.38);
    mesh(bot,new T.SphereGeometry(.12),aqua,0,1.64,0);
    const eyes=[-1,1].map(sign=>{
      box(bot,gold,.26,.67,.55,sign*.93,.55,0,.12);
      box(bot,white,.3,.78,.47,sign*.82,-.58,0,.15).rotation.z=sign*.4;
      return box(bot,aqua,.16,.36,.08,sign*.34,.58,.7);
    });
    animate=p=>{
      bot.position.y=Math.sin(p*13)*.13;bot.rotation.y=.39*Math.sin(p*7);
      bot.rotation.z=p>.5?.16:0;eyes.forEach(e=>e.scale.y=Math.abs(p-.51)<.02?.1:1);
    };
  }else if(index===3){
    const stops=[[-1.64,.25],[-.55,-1.21],[.34,.96],[1.58,-.5]];
    stops.forEach(([x,z],i)=>{
      disk(root,blue,.24,.14,-1.34,x,z);
      disk(root,gold,.024,1,-.87,x,z);
      box(root,blue,.51,.47,.15,x,-.24,z);
      label(root,"ABCD"[i],x,-.24,z+.08,1.16,.38);
      if(i){
        const [a,b]=stops[i-1];
        box(root,aqua,.073,.04,Math.hypot(x-a,z-b),(a+x)/2,-1.39,(b+z)/2).rotation.y=Math.atan2(x-a,z-b);
      }
    });
    const car=group(root);
    box(car,gold,.46,.35,.72,0,.06,0,.09);
    box(car,white,.42,.27,.42,0,.33,-.08,.09);
    box(car,dark,.4,.15,.43,0,.32,-.07);
    for(const x of [-.23,.23])for(const z of [-.21,.21])disk(car,dark,.12,.09,-.1,x,z).rotation.z=Math.PI/2;
    animate=p=>{
      const t=routeProgress(p),i=Math.min(2,Math.floor(t));
      const [x,z]=stops[i], dx=stops[i+1][0]-x,dz=stops[i+1][1]-z;
      car.position.set(x+dx*(t-i),-1.03,z+dz*(t-i)+.24);
      car.rotation.y=Math.atan2(dx,dz);
    };
  }else if(index===4){
    const clock=group(root,0,.13);
    box(clock,gold,3.45,1.95,1,0,0,0,.29);
    box(clock,dark,3.24,1.73,.26,0,0,.43,.13);
    for(const x of [-1.16,1.16])box(clock,blue,.35,.78,.58,x,-1.16,0);
    disk(clock,blue,.3,.2,1.03);
    const update=label(clock,"01:05",0,0,.58,2.9,1.12);
    animate=p=>{const t=secondsLeft(p);update(t>=60?"01:0"+(t-60):"00:59")};
  }else{
    disk(root,dark,.82,.46,-1.19);
    disk(root,gold,.73,.1,-.92);
    disk(root,gold,.18,1,-.5);
    const cup=group(root);
    mesh(cup,new T.LatheGeometry([[0,-.2],[.45,-.07],[.76,.32],[.94,1.3],[.86,1.3],[.69,.38],[0,0]].map(([x,y])=>new T.Vector2(x,y)),64),gold,0,0,0);
    for(const x of [-.94,.94])ring(cup,gold,.46,.085,.73).position.x=x;
    ring(cup,aqua,.92,.032,1.29).rotation.x=Math.PI/2;
    box(cup,dark,.94,.48,.12,0,.75,.84);
    label(cup,"</>",0,.75,.91,1.02,.39);
    animate=p=>{cup.rotation.y=tau*(1-p)**3};
  }
  root.traverse(obj=>{
    if(obj instanceof T.Mesh && !obj.receiveShadow && !obj.material.map) obj.castShadow=true;
  });
  let yaw=0,progress=0;
  function draw(p:number){
    progress=p;
    const angle=yaw+(index===0?.64-.28*p:.36-.2*p);
    const height=index===3?6.6:2.18;
    const distance=index===3?6.3:9.3;
    camera.position.set(Math.sin(angle)*distance,height,Math.cos(angle)*distance);
    camera.lookAt(0,index===3?-1:-.33,0);
    animate(p);renderer.render(scene,camera);
  }
  return {draw,rotate(delta:number){yaw-=delta;draw(progress)},dispose(){
    scene.traverse(obj=>{
      if(obj instanceof T.Mesh){
        obj.geometry.dispose(); obj.material.map?.dispose(); obj.material.dispose();
      }
    });
    key.shadow.dispose();
    renderer.dispose();
  }};
}
