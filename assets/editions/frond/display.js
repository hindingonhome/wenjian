(()=>{
const get=id=>document.getElementById(id),buttons=[...document.querySelectorAll('[data-cam]')];
const stage=get('stage'),svg=get('proof'),diagram=get('diagram'),input=get('move'),hint=get('hint'),guide=get('guide'),spin=get('spin');
const value=new URLSearchParams(location.search).get('us');
const sizes=['6','9'].includes(value)?[value]:['6','9'];
const single=sizes.length===1;
if(single){document.querySelector('.states').hidden=document.querySelector('.split').hidden=guide.hidden=true;document.body.style.gridTemplateRows='1fr auto'}
window.addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='wenjian-theme')document.body.classList.toggle('dark',e.data.theme==='dark')});
const sources={};
window.jewelData=(key,data)=>{sources[key]=data};
function source(s){return new Promise((ok,fail)=>{const a=document.createElement("script");a.src="Frond-"+s+".js";a.onload=()=>ok(sources['Frond-'+s]);a.onerror=fail;document.body.append(a)})}
let reversed=false,turn=null,roll=0,yaw=0,tilt=0,z=1,apart=0,cam=0,show=false,auto=false,raf=0,count=0,w=28,h=20,scene,camera,render,group,items=[],last=0,tween;
const path=(pts)=>'M'+pts.map(v=>v[0].toFixed(3)+','+(-v[1]).toFixed(3)).join('L');
const ink=['#b28449','#505d67'];
let marks=[];
function lines(){
for(const [parent,large] of [[diagram,false],[svg,true]]){
 let content='';
 for(const side of [1,-1]){
  const clr=large?'#532615':ink[side===1?0:1];
  if(reversed){
    content+='<g data-shift="'+side+'" fill="none" stroke="'+clr+'" stroke-linecap="round" stroke-linejoin="round">';
    const outlineEdge=pattern[side===1?'rim6':'rim9'].filter(p=>Math.abs(p[0])<7.4);
    content+='<path stroke-width="'+(large?.032:.052)+'" stroke-opacity=".79" d="'+path(outlineEdge)+'"/>';
    if(!large)content+='<path stroke="none" fill="'+clr+'" fill-opacity=".12" d="'+path(outlineEdge)+'L'+outlineEdge.at(-1)[0]+',0L'+outlineEdge[0][0]+',0Z"/><path stroke-opacity=".52" stroke-width=".022" d="M-7.4 0H7.4"/>';
    content+='</g>';continue;
  }
  const center=pattern.spine.filter(q=>Math.abs(q[0])<(side===1?9.5:10.84));
  content+='<g data-shift="'+side+'" fill="none" stroke="'+clr+'" stroke-linecap="round" stroke-linejoin="round">';
  content+='<path d="'+path(center)+'" stroke-width="'+(large?.067:.098)+'"/>';
  for(const branch of pattern.arms)if(branch.side===side){
   content+='<path stroke-width="'+(branch.ch==='G'?(large?.064:.095):(large?.057:.064))+'" d="'+path(branch.pts)+'"/>';
  }
  content+='</g>';
 }
 parent.innerHTML=content;
}
marks=[...document.querySelectorAll('[data-shift]')];
diagram.setAttribute('viewBox',reversed?'-9 -6.87 18 13.74':'-11.2 -5.8 22.4 11.6')
}
lines();
function shift(v){
 apart=v;
 input.value=Math.round(v*100);
 get('open').textContent=v<.5?'分开':'合拢';
 for(const g of marks)g.setAttribute('transform','translate(0 '+(-Number(g.dataset.shift)*v*(g.ownerSVGElement===svg?2.72:1.94))+')');
 seat(+reversed,0);
 state();dirty()
}
function seat(t,extra){
 items.forEach((o,i)=>{
  if(single){o.rotation.x=Math.PI/2;o.position.set(0,sizes[0]==='6'?-2:2,0);return}
  const side=i?-1:1;
  o.rotation.x=(.5-t)*Math.PI;
  o.position.z=i?-1.34*(1-t):0;
  o.position.y=side*(2.72*apart+pattern.widths[i]*t+extra);
 });
}
function switchPair(rev){
 if(turn)return;if(reversed===rev){pose(rev?4:0);return;}
 tween=null;const previous=+reversed;reversed=rev;
 const target=+rev;pose(rev?4:0);lines();shift(0);
 get('canopy').setAttribute('aria-pressed',rev);get('fern').setAttribute('aria-pressed',!rev);
 get('tech').textContent=rev?'02　空间殖民算法 · 弧形外缘':'06　L 系统';
 get('idea').textContent=rev?'两枚戒圈以平边相接。背面留白，三簇枝梢的高低只体现在外缘的缓弧上。':'两枚戒指共用一条弯曲的边。金色一侧向上分枝，银色一侧向下分枝。靠拢后，接缝成为蕨叶的羽轴。';
 guide.textContent=rev?'叠加轮廓':'叠加枝线';
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
   turn={begin:performance.now(),previous,target};
   input.disabled=get('open').disabled=guide.disabled=get('fern').disabled=get('canopy').disabled=true
 }
 dirty()
}
get('canopy').onclick=()=>switchPair(true);get('fern').onclick=()=>switchPair(false);
function state(){
 get('state').textContent=(apart===0?'合拢':apart===1?'分开':'分合 '+Math.round(apart*100)+'%')+'　/　'+(show?(reversed?'轮廓对照':'枝线对照'):auto?'自转':cam===4?'反合视角':cam<0?'自由视角':buttons[cam].textContent);
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===cam&&!auto));
 guide.setAttribute('aria-pressed',show);svg.toggleAttribute('hidden',!show);svg.style.display=show?'block':'none';spin.setAttribute('aria-pressed',auto)
}
function draw(time){
 raf=0;const dt=Math.min(55,time-last);last=time;
 if(auto)yaw+=.00053*dt;
 if(tween){const a=Math.min(1,Math.max(0,(time-tween.begin)/800));shift(tween.from+(tween.to-tween.from)*(a*a*(3-2*a)));if(a===1)tween=null}
 let frameHeight=(cam===4?19.4:18.4);
 if(turn){
   const f=Math.min(1,Math.max(0,(time-turn.begin)/1760)),sm=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)));
   const move=sm((f-.185)/.63),out=sm(Math.min(f,1-f)/.30);
   seat(turn.previous+(turn.target-turn.previous)*move,11.45*out);
   frameHeight+=34*out;
   if(f===1){turn=null;input.disabled=get('open').disabled=guide.disabled=get('fern').disabled=get('canopy').disabled=false;seat(+reversed,0)}
 }
 if(render&&items.length===sizes.length){
   group.rotation.set(tilt,yaw,roll,'YXZ');
   const aspect=stage.clientWidth/stage.clientHeight;
   h=Math.max(frameHeight,(cam===4?28.7:26.6)/aspect)/z;w=aspect*h;
   camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();
   svg.setAttribute('viewBox',[-w/2,-h/2,w,h].join(' '));
   render.render(scene,camera)
 }
 if(tween||auto||turn)dirty()
}
function dirty(){if(!raf)raf=requestAnimationFrame(draw)}
input.oninput=()=>{tween=null;shift(+input.value/100)};
get('open').onclick=()=>{const to=apart<.5?1:0;tween=null;if(matchMedia('(prefers-reduced-motion:reduce)').matches)return shift(to);tween={from:apart,to,begin:performance.now()};dirty()};
function pose(i){cam=i;show=false;auto=false;z=1;[tilt,yaw,roll]=[[0,0,0],[-.47,-.75,.16],[0,Math.PI/2,0],[0,Math.PI,0],[-.052,0,0]][i];state();dirty()}
buttons.forEach((b,i)=>b.onclick=()=>pose(i));guide.onclick=()=>{
 const v=!show;pose(0);show=v;state();dirty();
 if(v&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  const ink=[...svg.querySelectorAll('g')];
  ink.forEach(g=>[...g.children].forEach((line,i)=>{
    const length=line.getTotalLength(),age=reversed?i:i?pattern.arms.filter(q=>String(q.side)===g.dataset.shift)[i-1].gen:0;
    line.animate([{strokeDasharray:length+' '+length,strokeDashoffset:length},{strokeDasharray:length+' '+length,strokeDashoffset:0}],{duration:i?245:570,delay:i?220+age*128:0,fill:'backwards',easing:'ease-in-out'});
  }));
 }
};
spin.onclick=()=>{auto=!auto;show=false;cam=-1;state();dirty()};
shift(0);pose(0);
const fingers=new Map();
let distance=0;
const cv=stage.querySelector('canvas');
cv.onpointerdown=e=>{fingers.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId);distance=0};
cv.onpointermove=e=>{
 if(turn||!fingers.has(e.pointerId))return;
 const old=fingers.get(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);
 if(fingers.size===1){yaw+=(e.clientX-old[0])*.011;tilt+=(e.clientY-old[1])*.011;show=false;auto=false;cam=-1;state()}
 else{const [a,b]=fingers.values(),l=Math.hypot(a[0]-b[0],a[1]-b[1]);if(distance)z=Math.min(4,Math.max(.7,z*l/distance));distance=l}
 dirty()
};
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{fingers.delete(e.pointerId);distance=0};
cv.onwheel=e=>{e.preventDefault();z=Math.max(.7,Math.min(4,z*Math.exp(-.0012*e.deltaY)));dirty()};
cv.ondblclick=()=>pose(0);
async function boot(){
 const T=window.WenJianTHREE;
 render=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});render.setPixelRatio(Math.min(2.4,Math.max(1.65,devicePixelRatio)));
 scene=new T.Scene();camera=new T.OrthographicCamera(-1,1,1,-1,.1,280);camera.position.z=90;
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
 const meshData=await Promise.all(sizes.map(source));
 const parts=await Promise.all(meshData.map(async(raw,i)=>{
  const data=Uint8Array.fromBase64?Uint8Array.fromBase64(raw):Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
  const ab=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const [n,m]=new Uint32Array(ab,0,2),geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(ab,8,n*3),3));
  geometry.setIndex(new T.BufferAttribute(new Uint32Array(ab,8+12*n,m),1));
  geometry.setAttribute('normal',new T.BufferAttribute(new Int16Array(ab,8+12*n+4*m,3*n),3,true));
  geometry.setAttribute('satin',new T.BufferAttribute(new Uint8Array(ab,8+18*n+4*m,n),1,true));
  const mat=new T.MeshPhysicalMaterial({color:sizes[i]==="9"?0xebe9e6:0xf2c694,metalness:.956,roughness:.25,envMapIntensity:1.02,clearcoat:.03});
  mat.onBeforeCompile=s=>{
   s.vertexShader='attribute float satin;varying float sheenV;varying float cavity;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat alignRad=dot(normal.xy,normalize(position.xy));sheenV=satin;cavity=smoothstep(0.07,0.65,abs(alignRad))*.84+.16;');
   s.fragmentShader='varying float sheenV;varying float cavity;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.168,.375,sheenV);diffuseColor.rgb*=cavity;');
  };
  const o=new T.Mesh(geometry,mat);group.add(o);return o
 }));
 items=parts;
 const resize=()=>{render.setSize(stage.clientWidth,stage.clientHeight,false);dirty()};resize();new ResizeObserver(resize).observe(stage);
 shift(apart);hint.textContent='拖动旋转　·　滚轮或双指缩放';get('still').hidden=true;document.body.dataset.ready='yes'
}
boot().catch(e=>{console.error(e);hint.textContent='静态正面　·　可拖动右侧线稿分合';document.querySelector('nav').hidden=true;cv.hidden=true})
})();
