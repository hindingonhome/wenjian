const get=id=>document.getElementById(id),stage=get('stage'),cv=get('view'),slider=get('progress'),play=get('play');
let items,render,scene,camera,group,x=.96,y=-.23,z=-.25,zoom=1,mode='all',motion=0,last=0,queue=0,spin=false,ghost=false;
const clamp=t=>Math.max(0,Math.min(1,t));
function dirty(){if(!queue)queue=requestAnimationFrame(draw)}
function draw(now){
 queue=0;if(!items)return;
 const dt=Math.min(750,now-(last||now));last=now;
 let f=Number(slider.value);
 if(motion){
   f=Math.max(0,Math.min(1000,f+dt*motion*.136));slider.value=f;
   if(!f||f===1000)motion=0
 }
 if(spin)y+=dt*.00043;
 const turn=7.5*clamp(f/250),rise=.35*turn+7.375*clamp((f-250)/145),pull=3.00*clamp((f-395)/195),swing=clamp((f-590)/410),a=swing*40*Math.PI/180;
 const c=Math.cos(a),s=Math.sin(a),h=30.37,k=3.98;
 const [leaf,base,pin,plug,bolt]=items;
 leaf.position.set(h*c-k*s-h,h*s+k*c-k+pull,0);leaf.rotation.z=a;
 pin.position.y=pull;
 const b=turn*2*Math.PI;
 bolt.rotation.z=b;bolt.position.set(30.61*(1-Math.cos(b)),-30.61*Math.sin(b),rise);
 base.material=ghost?base.userData.glass:base.userData.silver;
 pin.material.color.set(ghost?0xffac37:0xffffff);
 const aspect=stage.clientWidth/stage.clientHeight;
 const detail=mode==='pivot'||mode==='lock';
 let width=detail?25:80+swing*17;
 const span=Math.max(width/aspect,detail?23:62+36*swing)/zoom;
 camera.left=-span*aspect/2;camera.right=-camera.left;camera.top=span/2;camera.bottom=-span/2;camera.updateProjectionMatrix();
 group.rotation.set(x,y,z,'ZXY');
 const T=window.WenJianTHREE;
 group.position.copy((mode==='pivot'?new T.Vector3(-30.37,-3.98+pull,0):mode==='lock'?new T.Vector3(30.61,0,rise*.46):new T.Vector3(-.85-7*swing,2*swing+pull*.5+9*swing,0)).applyQuaternion(group.quaternion)).negate();
 render.render(scene,camera);
 get('phase').textContent=!f?'闭合':f<250?'旋松螺丝':f<395?'取出螺丝':f<=590?'滑出转舌':f<1000?'绕轴展开':'完全展开';
 if(motion<0)get('phase').textContent=f>590?'转回对正':f>395?'收回转舌':f>250?'放入螺丝':'旋入螺丝';
 get('measure').textContent=f<395?'升程 '+rise.toFixed(2)+' mm':f<=590?'行程 '+pull.toFixed(2)+' mm':(swing*40).toFixed(1)+'°';
 play.textContent=motion?'暂停':f===1000?'合上手镯':'打开手镯';
 if(motion||spin)dirty()
}
function preset(m){
 mode=m;spin=false;zoom=1;
 [x,y,z]=({all:[.96,-.23,-.25],top:[.14,0,0],face:[1.49,0,0],pivot:[.81,1.17,-.1],lock:[.92,-1.07,0],inside:[.91,-1.48,.1]})[m];
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===m));
 get('spin').setAttribute('aria-pressed',false);dirty()
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>preset(b.dataset.view));
get('ghost').onclick=e=>{ghost=!ghost;e.target.setAttribute('aria-pressed',ghost);dirty()};
get('spin').onclick=e=>{spin=!spin;e.target.setAttribute('aria-pressed',spin);dirty()};
slider.oninput=()=>{motion=0;dirty()};
play.onclick=()=>{last=performance.now();motion=motion?0:Number(slider.value)>=1000?-1:1;dirty()};
for(const b of document.querySelectorAll('[data-step]'))b.onclick=()=>{motion=0;slider.value=b.dataset.step;dirty()};
const fingers=new Map();
cv.onpointerdown=e=>{spin=false;get('spin').setAttribute('aria-pressed',false);cv.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY])};
const dist=()=>{const [p,q]=fingers.values();return Math.max(1,Math.hypot(p[0]-q[0],p[1]-q[1]))};
const scale=d=>{zoom=Math.min(4.2,Math.max(.52,d*zoom));dirty()};
cv.onpointermove=e=>{const p=fingers.get(e.pointerId);if(!p)return;const k=fingers.size===2?dist():0;fingers.set(e.pointerId,[e.clientX,e.clientY]);if(k)return scale(dist()/k);y+=(e.clientX-p[0])*.01;x+=(e.clientY-p[1])*.009;dirty()};
cv.onpointercancel=cv.onpointerup=cv.onlostpointercapture=e=>fingers.delete(e.pointerId);
cv.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0012))};
async function boot(){
 const T=window.WenJianTHREE;
 render=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});render.setPixelRatio(Math.min(2,Math.max(1.15,devicePixelRatio)));
 scene=new T.Scene();camera=new T.OrthographicCamera(-1,1,1,-1,.1,280);camera.position.z=140;
 group=new T.Group();scene.add(group);
 const env=document.createElement('canvas');env.width=1024;env.height=512;
 const c=env.getContext('2d'),g=c.createLinearGradient(0,0,0,512);
 for(const [k,col]of [[0,'#888'],[.18,'#eee'],[.34,'#ededed'],[.41,'#565656'],[.48,'#eee'],[.53,'#555'],[.69,'#d9d9d9'],[.76,'#292929'],[.8,'#f5f5f5'],[1,'#ddd']])g.addColorStop(k,col);
 c.fillStyle=g;c.fillRect(0,0,1024,512);c.save();c.rotate(-.33);
 for(const x of [70,242,425,576,775,916]){
  c.fillStyle='#222';c.fillRect(x,200,27,550);c.fillStyle='#fff';c.fillRect(x+27,200,37,550)
 }
 c.restore();const envtex=new T.CanvasTexture(env);envtex.colorSpace=T.SRGBColorSpace;envtex.mapping=T.EquirectangularReflectionMapping;
 scene.environment=envtex;
 const light=new T.DirectionalLight(0xfffbf7,1.9);light.position.set(-2,3,5);scene.add(light);scene.add(new T.HemisphereLight(0xfffeff,0xe1e0df,.6));
 const parts=await Promise.all(meshData.map(async(raw,i)=>{
  const data=Uint8Array.fromBase64?Uint8Array.fromBase64(raw):Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
  const ab=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const [n,m]=new Uint32Array(ab,0,2),geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(ab,8,n*3),3));
  geometry.setIndex(new T.BufferAttribute(new Uint32Array(ab,8+12*n,m),1));
  geometry.setAttribute('normal',new T.BufferAttribute(new Int16Array(ab,8+12*n+4*m,3*n),3,true));
  geometry.setAttribute('satin',new T.BufferAttribute(new Uint8Array(ab,8+18*n+4*m,n),1,true));
  const surface=new Uint8Array(ab,8+19*n+4*m,n),colors=new Float32Array(3*n);
  for(let j=0;j<n;j++){
   const k=surface[j]/255*clamp((30.2-Math.abs(geometry.attributes.position.getX(j)))/3.6);
   colors[j*3]=.785+.16*k;colors[j*3+1]=.807-.216*k;colors[j*3+2]=.83-.57*k;
  }
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  const mat=new T.MeshPhysicalMaterial({vertexColors:true,metalness:.956,roughness:.25,envMapIntensity:1.02,clearcoat:.03});
  mat.onBeforeCompile=s=>{
   s.vertexShader='attribute float satin;varying float sheenV;varying float cavity;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat alignRad=dot(normal.xy,normalize(position.xy));sheenV=satin;cavity=smoothstep(0.07,0.65,abs(alignRad))*.84+.16;');
   s.fragmentShader='varying float sheenV;varying float cavity;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.167,.384,sheenV);diffuseColor.rgb*=cavity;');
  };
  const o=new T.Mesh(geometry,mat);group.add(o);return o
 }));
 items=parts;
 items[1].userData.silver=parts[1].material;
 items[1].userData.glass=new T.MeshBasicMaterial({color:0x788696,transparent:true,opacity:.235,depthWrite:false});
 const resize=()=>{render.setSize(stage.clientWidth,stage.clientHeight,false);dirty()};resize();new ResizeObserver(resize).observe(stage);
 get('still').hidden=true;document.body.dataset.ready='yes';dirty()
}
boot().catch(e=>{console.error(e);get('phase').textContent='当前浏览器不支持三维预览';cv.hidden=true;document.querySelector('nav').hidden=true});
