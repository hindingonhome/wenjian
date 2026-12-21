'use strict';
const T=window.WenJianTHREE, $=id=>document.getElementById(id), V=(x,y,z)=>new T.Vector3(x,y,z), tau=2*Math.PI;
const stage=$('stage'), renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));stage.append(renderer.domElement);
const scene=new T.Scene(), camera=new T.PerspectiveCamera(31,1,.1,100);
scene.add(new T.HemisphereLight(0xf5f8ff,0x9096a0,2));for(const [x,y,z,p] of [[-4,6,5,2.2],[4,2,-3,2]]){const l=new T.DirectionalLight(0xfffdfa,p);l.position.set(x,y,z);scene.add(l)}

const group=new T.Group();scene.add(group);
let seed=821,t=0,playing=true,spin=true,yaw=.12,pitch=.18,zoom=1,last=0,updateSpecial;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function diffusion(){
  // Turing (1952), section 10: local conversion X -> Y and nearest-neighbour exchange.
  const count=20, frames=[],dt=.08,steps=64;
  let x=new Float64Array(count).fill(1),y=Float64Array.from(x,()=>1+(random()-.5)*.014);
  let nextX=x.slice(),nextY=y.slice();
  for(let frame=0;frame<=150;frame++){
    frames.push(y.slice());
    for(let step=0;step<steps;step++){
      const gamma=.0625*Math.max(0,1-Math.max(0,frame-70)/35);
      for(let i=0;i<count;i++){
        const l=(i+count-1)%count,r=(i+1)%count;
        const conversion=(50*x[i]*y[i]+7*x[i]*x[i]-55*(1+gamma))/32;
        const exchangeX=.5*(x[l]+x[r]-2*x[i]);
        const exchangeY=.25*(y[l]+y[r]-2*y[i]);
        const flux=Math.max(conversion,-y[i]/dt+y[i]/16-exchangeY);
        nextX[i]=x[i]+dt*(1/16-flux+exchangeX);
        nextY[i]=Math.max(0,y[i]+dt*(flux-y[i]/16+exchangeY));
      }
      [x,nextX]=[nextX,x];[y,nextY]=[nextY,y];
    }
  }
  // Periodic concentration field lifted onto a gently turning ceramic profile.
  const sectors=180, levels=90, height=160, floor=3.2, wall=2.8;
  const rings=2*(levels+1), verts=rings*sectors+2, indices=[];
  for(let ring=0;ring<rings-1;ring++)for(let j=0;j<sectors;j++){
    const a=ring*sectors+j,b=ring*sectors+(j+1)%sectors;
    indices.push(a,a+sectors,b,b,a+sectors,b+sectors);
  }
  const foot=verts-2,inside=verts-1;
  for(let j=0;j<sectors;j++){
    const k=(j+1)%sectors,base=(rings-1)*sectors;
    indices.push(foot,j,k,inside,base+k,base+j);
  }
  const geo=new T.BufferGeometry();
  const pos=new T.Float32BufferAttribute(new Float32Array(verts*3),3);
  geo.setAttribute('position',pos);geo.setIndex(indices);
  group.add(new T.Mesh(geo,new T.MeshStandardMaterial({color:0xa3c4c4,roughness:.34})));
  const smooth=u=>u*u*(3-2*u);
  let previous=-1;
  updateSpecial=time=>{
    const tick=Math.round(time*900);if(tick===previous)return;previous=tick;
    const progress=tick/900;
    // A transient drift in the displayed concentration field settles to the print mesh.
    const drift=1-Math.exp(-4*progress);
    const front=.36+.53*drift;
    const swell=7.4*(-Math.expm1(-85*progress))*(1-smooth(progress));
    for(let ring=0;ring<rings;ring++){
      const inner=ring>levels, v=(inner?rings-1-ring:ring)/levels;
      const z=inner?floor+(height-floor)*v:height*v;
      const h=z/height;
      // Delay the same concentration history progressively towards the lip.
      const local=Math.max(0,Math.min(1,(progress-.48*h)/(.58-.06*h)));
      const emergence=smooth(local);
      const frame=local*150, index=Math.floor(frame), blend=frame-index;
      const field=frames[index], next=frames[Math.min(150,index+1)];
      const band=Math.exp(-.5*((h-front)/.23)**2)*Math.sin(Math.PI*h);
      const offset=.44*(1-drift)+.14*Math.sin(4*h-5*progress)*(1-progress);
      const waist=26+19*Math.sin(Math.PI*h)**1.55+11*h;
      for(let j=0;j<sectors;j++){
        const angle=tau*j/sectors;
        const phase=((j/sectors+.21*smooth(h))*count)%count;
        const i=Math.floor(phase),Y=T.MathUtils.lerp(field[i],field[(i+1)%count],smooth(phase-i));
        const nextY=T.MathUtils.lerp(next[i],next[(i+1)%count],smooth(phase-i));
        const signal=Math.tanh(2.7*(T.MathUtils.lerp(Y,nextY,blend)-1));
        const relief=emergence*(2.7*signal+1.55*Math.cos(angle*9+6*smooth(h)))*Math.sin(Math.PI*h*.78)**.95;
        const travelingPhase=(phase+(1+offset)*count)%count;
        const k=Math.floor(travelingPhase);
        const peak=T.MathUtils.lerp(frames[150][k],frames[150][(k+1)%count],smooth(travelingPhase-k));
        const travelingRelief=swell*band*Math.tanh(1.5*(peak-1));
        const radius=waist+relief+travelingRelief-(inner?wall:0);
        const rim=emergence*2.5*Math.sin(3*angle+1.1)*h**6;
        pos.setXYZ(ring*sectors+j,radius*Math.cos(angle),z+rim,.85*radius*Math.sin(angle));
      }
    }
    pos.setXYZ(foot,0,0,0);pos.setXYZ(inside,0,floor,0);
    pos.needsUpdate=true;geo.computeVertexNormals();
  };
}

function drawParts(){updateSpecial(t)}
diffusion();updateSpecial(1);
const box=new T.Box3().setFromObject(group),size=box.getSize(V()),center=box.getCenter(V());
group.scale.setScalar(2.8/Math.max(size.x,size.y,size.z));group.position.copy(center).multiplyScalar(-group.scale.x);
drawParts();
$('play').onclick=()=>{if(t>=1)t=0;playing=!playing;$('play').textContent=playing?'暂停':'继续'};$('restart').onclick=()=>{playing=true;t=0;$('play').textContent='暂停'};$('spin').onclick=()=>{spin=!spin;$('spin').textContent='自动旋转：'+(spin?'开':'关');$('spin').setAttribute('aria-pressed',spin)};$('seek').oninput=e=>{t=e.target.value/1000;playing=false;$('play').textContent=t===1?'重播':'继续';drawParts()};
let drag=null;stage.onpointerdown=e=>{drag=[e.clientX,e.clientY];stage.setPointerCapture(e.pointerId)};stage.onpointermove=e=>{if(drag){yaw-=(e.clientX-drag[0])*.009;pitch=Math.max(-1.5,Math.min(1.5,pitch+(e.clientY-drag[1])*.008));drag=[e.clientX,e.clientY]}};stage.onpointerup=stage.onpointercancel=()=>drag=null;stage.onwheel=e=>{e.preventDefault();zoom=Math.max(.65,Math.min(1.65,zoom*Math.exp(-e.deltaY*.001)))};
new ResizeObserver(()=>{renderer.setSize(stage.clientWidth,stage.clientHeight,false);camera.aspect=stage.clientWidth/stage.clientHeight;camera.updateProjectionMatrix()}).observe(stage);
function animate(now){let dt=Math.min(.1,(now-last)/1000);last=now;if(playing){t=Math.min(1,t+dt/32);drawParts();if(t===1){playing=false;$('play').textContent='重播'}}$('seek').value=Math.round(t*1000);if(spin&&!drag)yaw+=dt*.041;let r=6.15/zoom/Math.min(1,camera.aspect);camera.position.set(r*Math.sin(yaw)*Math.cos(pitch),r*Math.sin(pitch),r*Math.cos(yaw)*Math.cos(pitch));camera.lookAt(0,0,0);renderer.render(scene,camera);requestAnimationFrame(animate)}requestAnimationFrame(animate);
