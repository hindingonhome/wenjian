// Offline indexed copies of the production STL files, in mm. No server or inference.
(()=>{
 const T=window.WenJianTHREE,el=id=>document.getElementById(id),plate=el('plate');
 plate.insertAdjacentHTML('beforeend','<canvas id="metal" aria-label="可拖动旋转的参数化首饰"></canvas><span id="feedback" role="status"></span>');
 document.querySelector('.translation').insertAdjacentHTML('afterbegin','<div class="model-tools"><label>形变幅度 <input type="range" min="0" max="100" value="70" id="gain"><output id="amount">70%</output></label><button id="heat" aria-pressed="false">形变分布</button><button id="straight" hidden>复位视角</button></div>');
 const canvas=el('metal'),note=el('feedback'),gain=el('gain'),save=el('variant');
 let renderer,scene,camera,group,version=0,parts=[],last=0,field,dirty=false,frameId=0;
 let heat=false,lost=false,selection=null;
 function cancelRefresh(){
   if(frameId)cancelAnimationFrame(frameId);
   frameId=0;dirty=false;
 }
 window.resetProjection=()=>{
   cancelRefresh();field=null;last=0;
   if(!parts.length&&selection&&!lost&&pending.size===0)window.chooseMesh(...selection);
 };
 canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();lost=true;cancelRefresh();
   note.textContent='正在恢复三维画面…';save.disabled=true;
 });
 canvas.addEventListener('webglcontextrestored',()=>{
   lost=false;
   requestAnimationFrame(()=>{
     if(!parts.length&&selection){window.chooseMesh(...selection);return}
     save.disabled=false;window.drawProjection(state);paint();
   });
 });
 el('heat').onclick=()=>{
   heat=!heat;el('heat').setAttribute('aria-pressed',String(heat));
   dirty=false;refresh();
 };
 const pending=new Map(),cache=new Map();
function decode(base64){
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(base64);
  const raw=atob(base64),out=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);
  return out;
}
 window.jewelData=async(key,base64)=>{
   const job=pending.get(key);if(!job)return;
   try{
     const bytes=decode(base64);
     const buf=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
     const count=new Uint32Array(buf,0,1)[0];
     // 05 also has an index count and one centreline sample per vertex.
     const data=key.startsWith('Frond-')?{
       xyz:new Float32Array(buf,8,count*3),idx:new Uint32Array(buf,8+count*12,new Uint32Array(buf,4,1)[0])
     }:key==='dla'?{
       xyz:new Float32Array(buf,8,count*3),
       idx:new Uint32Array(buf,8+count*12,new Uint32Array(buf,4,1)[0]),
       binding:new Uint16Array(buf,buf.byteLength-2*count,count)
     }:{xyz:new Float32Array(buf,4,count*3),idx:new Uint32Array(buf,4+count*12)};
     if(cache.size>2)cache.delete(cache.keys().next().value);
     cache.set(key,data);job.resolve(data);
   }catch(e){job.reject(e)}finally{pending.delete(key)}
 };
 function load(key){
   if(cache.has(key))return Promise.resolve(cache.get(key));
   if(pending.has(key))return pending.get(key).promise;
   const job={};job.promise=new Promise((resolve,reject)=>Object.assign(job,{resolve,reject}));pending.set(key,job);
   const tag=document.createElement('script');tag.src=(key.startsWith('Frond-')?'assets/editions/frond/':window.atelier[key]?'assets/editions/atelier/':'assets/parametric/')+key+'.js'+(key==='bangle'?'?v=48':key==='phyllotaxis'?'?v=31':key==='dla'?'?v=45':key==='estuary'?'?v=46':'');
   tag.onload=()=>tag.remove();tag.onerror=()=>{pending.delete(key);job.reject(Error(key))};
   document.head.append(tag);return job.promise;
 }
 function init(){
   renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
   scene=new T.Scene();camera=new T.OrthographicCamera(-1,1,1,-1,.01,500);camera.position.z=140;
   group=new T.Group();scene.add(group);
   // A grayscale photography tent with narrow strip lights, reflected by the metal.
   const env=document.createElement('canvas');env.width=512;env.height=256;
   const ctx=env.getContext('2d'),g=ctx.createLinearGradient(0,0,0,256);
   for(const [v,c] of [[0,'#fff'],[.24,'#d5d5d5'],[.42,'#333'],[.46,'#fafafa'],[.5,'#858585'],[.52,'#161616'],[.73,'#ccc'],[1,'#fafafa']])g.addColorStop(v,c);
   ctx.fillStyle=g;ctx.fillRect(0,0,512,256);
   ctx.rotate(.28);
   for(const x of [30,170,330,450]){ctx.fillStyle='#222';ctx.fillRect(x,-40,26,240);ctx.fillStyle='white';ctx.fillRect(x+28,-50,36,240)}
   const texture=new T.CanvasTexture(env);texture.mapping=T.EquirectangularReflectionMapping;texture.colorSpace=T.SRGBColorSpace;
   scene.environment=texture;scene.add(new T.HemisphereLight(0xffffff,0xaeb6bd,1.3));
   const light=new T.DirectionalLight(0xfff5e7,2);light.position.set(-2,3,4);scene.add(light);
 }
 function part(key,data,x){
   const geo=new T.BufferGeometry(),base=data.xyz,xyz=base.slice();
   geo.setAttribute('position',new T.BufferAttribute(xyz,3));geo.setIndex(new T.BufferAttribute(data.idx,1));geo.computeBoundingBox();
   const b=geo.boundingBox,mid=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3());
   const ring=/^(Frond|Sun|Tide|gca)/.test(key);
   const item=window.atelier[key],ref=({wrist:'physarum',silk:'neuralca','pinna-pair':'lsystem','Tide-6':'reaction','Tide-9':'reaction'})[key]||key.split('-')[0];
   const color=item?window.atelierMetal(ref,key.split('-')[1]):key==='dla'?0xf7c77a:key==='venation'||key==='Sun-6'||key==='Frond-6'||key==='phyllotaxis'?0xf6be65:key.startsWith('Tide')?0x97bdbc:key==='silk'?0xde895a:0xe0d3bd;
   const mat=new T.MeshStandardMaterial({color,metalness:.88,roughness:.26,envMapIntensity:1.55});
   const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.69,metalness:.15,envMapIntensity:.45});
   geo.setAttribute('color',new T.BufferAttribute(new Float32Array(xyz.length),3));
   const mesh=new T.Mesh(geo,mat);mesh.position.copy(mid).negate();
   const pivot=new T.Group();pivot.position.x=x;pivot.add(mesh);group.add(pivot);
   pivot.rotation.x=item?window.atelierAngle(ref):ring?.88:key==='wrist'?.9:0;
   if(key==='bangle')pivot.rotation.x=1.05;
   if(ref==='Frond'){
     pivot.rotation.x=Math.PI/2-.24;
     if(x){pivot.position.x=0;mesh.position.set(0,key==='Frond-9'?-1.34:0,0)}
   }
   if(key==='mountain')return {key,geo,mat,mesh,material,base,xyz,size,idx:data.idx};
   if(key==='dla'){
     // The unformed region remains a faint registration image. Its base
     // is always the solid master, so partial play never exports cut triangles.
     const tick={value:0};
     geo.setAttribute('arrival',new T.BufferAttribute(new Float32Array(base.length/3),1));
     mat.onBeforeCompile=shader=>{
       shader.uniforms.uTick=tick;
       shader.vertexShader='attribute float arrival; varying float vArrival;\n'+
         shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvArrival=arrival;');
       shader.fragmentShader='uniform float uTick; varying float vArrival;\n'+
         shader.fragmentShader.replace('#include <opaque_fragment>',
           '#include <opaque_fragment>\nfloat fadeWidth=clamp(fwidth(vArrival)*0.66,1.1,52.0); float formed=smoothstep(-fadeWidth,fadeWidth,uTick-vArrival); gl_FragColor.a *= mix(.105,1.0,max(formed,smoothstep(356.,360.,uTick)));');
     };
     mat.transparent=material.transparent=true;
     material.onBeforeCompile=mat.onBeforeCompile;
     return {key,geo,mat,mesh,material,base,xyz,size,idx:data.idx,binding:data.binding,tick};
   }
   const lut=new Float32Array(base.length/3*6);
   const front=item&&ref!=='reaction'?new Float32Array(base.length/3):null;
   if(front)mat.vertexColors=true;
   for(let i=0,j=0;i<base.length;i+=3,j+=6){
     const X=base[i],Y=base[i+1],Z=base[i+2],u=(X-b.min.x)/size.x,v=(b.max.y-Y)/size.y,w=(Z-b.min.z)/size.z;
     const radius=Math.hypot(X,Y),theta=Math.atan2(X,Y);
     let a=u,h=v;
     if(ring){a=.5+theta*.30;h=.94-.88*w}
     if(key==='wrist'){a=.5+theta*.14;h=.85-.7*w}
     if(key==='bangle'){a=u;h=1-w}
     if(key==='venation'){a=.06+.88*(1-v);h=.5+.55*(u-.5)}
     if(key==='pinna-pair'){
       // Fold the two mirrored earrings onto the same growing axis.
       a=.16+.68*(Math.abs(X)-2)/(size.x/2-2);h=.06+.88*v;
     }
     if(key==='phyllotaxis'){a=.5+X/54;h=.5-Y/36}
     if(key==='silk'){a=.5+(.9524*X-.305*Y)/67.7;h=.5-(.305*X+.9524*Y)/45.1}
     if(key==='wrist'){a=.5+theta*.116;h=.5+.62*(w-.5)}
     if(ref==='gca'){a=.5+.24*theta;h=.5-.72*(w-.5)}
     // Keep the inner bore and underside untouched. Protect end fittings and flat backing.
     const inner=key.endsWith('-9')?9.45:key==='gca'?9:8.25;
     const t=Math.min(1,Math.max(0,(radius-inner-.15)/1.45));
     let mask=ring?t*t*(3-2*t)*Math.max(0,Math.cos(theta))**2:
       Math.sin(Math.PI*v)**.7*(key==='wrist'?1:Math.min(1,w*3));
     if(key==='estuary')mask*=Math.min(1,Math.max(0,(.425-Math.abs(u-.5))/.11));
     if(key==='pinna-pair')mask*=Math.min(1,Math.max(0,(v-.13)/.15));
     if(key==='phyllotaxis')mask*=Math.min(1,Math.max(0,(Math.hypot(X,Y-14.06)-3.7)/3.3));
     if(key==='silk')mask=Math.min(1,Math.max(0,(v-.12)/.2));
     if(key==='wrist'){
       // Only the outer arc takes relief. Preserve the ellipse and end gap.
       const shell=Math.hypot(X/29.5,Y/23);
       mask=Math.min(1,Math.max(0,(shell-1.005)*21))*Math.min(1,Math.max(0,(Y+15)/13));
     }
     if(front){
       // Transfer order follows a different physical coordinate per design.
       let t=0;
       if(ref==='estuary')t=Math.abs(u-.5)*1.52+.14*v;
       if(ref==='lsystem')t=(1-v)*.84+Math.abs(a-.5)*.36;
       if(ref==='phyllotaxis')t=(radius-3.48)/12.2+.04*Math.sin(13*(theta+radius*.084));
       if(ref==='physarum')t=Math.abs(theta)/2.58+.17*Math.abs(w-.5);
       if(ref==='neuralca')t=(radius-4)/17+.07*Math.sin(3*theta+Z);
       if(ref==='gca')t=(1-Math.abs(theta)/Math.PI)*.88+Math.abs(w-.5)*.24;
       front[i/3]=Math.min(.94,Math.max(.02,t));
     }
     const U=Math.max(0,Math.min(38.999,a*39)),V=Math.max(0,Math.min(38.999,h*39));
     lut[j]=Math.floor(V)*40+Math.floor(U);lut[j+1]=U%1;lut[j+2]=V%1;
     lut[j+3]=ring?mask*Math.sin(theta):mask*(u-.5)*.95;
     lut[j+4]=ring?mask*Math.cos(theta):mask*(v-.5)*.65;
     lut[j+5]=ring?0:mask*1.05;
     if(key==='wrist'){lut[j+3]=mask*Math.sin(theta);lut[j+4]=mask*Math.cos(theta);lut[j+5]=0}
     if(key==='bangle'){
       const outside=Math.hypot(X/29,Y/24);
       const free=Math.min(1,Math.max(0,(Y-10)/6))*Math.min(1,Math.max(0,(outside-1.005)*30));
       lut[j+3]=free*X*.009;lut[j+4]=free*Y*.011;lut[j+5]=0;
     }
     if(key==='pinna-pair')lut[j+3]=mask*(Math.abs(X)/24-.5)*Math.sign(X);
     if(key==='silk'){lut[j+3]=mask*Y*.023;lut[j+4]=-mask*X*.023;lut[j+5]=.63*mask}
     if(key==='phyllotaxis'){lut[j+3]=mask*Y*.035;lut[j+4]=-mask*X*.035;lut[j+5]=.76*mask}
   }
   return {key,geo,mat,mesh,material,base,xyz,lut,size,front,idx:data.idx};
 }
 function deformFern(p,{fern,step}){
   if(!fern)return;
   const {geo,xyz,base,binding}=p,scale=+gain.value/100;
   p.tick.value=step;
   p.mesh.material=heat?p.material:p.mat;
   if(p.fern===fern&&p.gain===scale)return;
   const colors=geo.attributes.color.array,arrival=geo.attributes.arrival.array;
   const out=[0,0];
   let peak=0;
   for(let i=0,j=0;i<xyz.length;i+=3,j++){
     fernOffset(fern.field,base[i],base[i+1],out);
     const dx=scale*out[0],dy=scale*out[1],delta=Math.sqrt(dx*dx+dy*dy);
     xyz[i]=base[i]+dx;xyz[i+1]=base[i+1]+dy;
     arrival[j]=fern.times[binding[j]];
     const v=Math.min(1,delta);
     colors[i]=.025+v*.96;colors[i+1]=.105+.46*v;colors[i+2]=.19-.14*v;
     peak=Math.max(peak,delta);
   }
   p.fern=fern;p.gain=scale;p.peak=peak;
   geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=geo.attributes.arrival.needsUpdate=true;
   geo.computeVertexNormals();
 }
 function deform(p,f){
   if(p.key==='mountain')return sculptRelief(p,f,heat,Number(gain.value)/100);
   if(p.key==='dla')return deformFern(p,f);
   const {xyz,base,lut,geo}=p;
   let peak=0;const colors=geo.attributes.color.array;
   const strength=Number(gain.value)*(window.atelier[p.key]?.008:p.key==='Reef-9'?.009:.013);
   for(let i=0,j=0;i<xyz.length;i+=3,j+=6){
     const k=lut[j],a=lut[j+1],b=lut[j+2];
     const density=((f[k]*(1-a)+f[k+1]*a)*(1-b)+(f[k+40]*(1-a)+f[k+41]*a)*b);
     let z=strength*density;
     if(p.front){
       const level=Math.max(0,Math.min(1,(f.progress-p.front[i/3]+.10*density+.11)/.16));
       let active=level*level*(3-2*level);
       // The damage mask is expressed in the same coordinates as the CA.
       if(f.repair&&f.repair.age<22){
         const dx=(k%40+a)/39-f.repair.x,dy=((Math.floor(k/40)+b)/39-f.repair.y)/1.5;
         const dist=Math.sqrt(dx*dx+dy*dy)/f.repair.r;
         active*=Math.min(1,Math.max(.04,(dist+f.repair.age/22-.7)*3.3));
       }
       z*=active;
       if(!heat){
         const luminance=.12+.88*active;
         colors[i]=colors[i+1]=colors[i+2]=luminance;
       }
     }
     const delta=z*z*(lut[j+3]**2+lut[j+4]**2+lut[j+5]**2);
     peak=Math.max(peak,delta);
     if(heat){
       const v=Math.min(1,Math.sqrt(delta));
       colors[i]=.025+v*.96;colors[i+1]=.105+.46*v;colors[i+2]=.19-.14*v;
     }
     xyz[i]=base[i]+z*lut[j+3];xyz[i+1]=base[i+1]+z*lut[j+4];xyz[i+2]=base[i+2]+z*lut[j+5];
   }
   p.peak=Math.sqrt(peak);
   p.mesh.material=heat?p.material:p.mat;
   if(heat||p.front)geo.attributes.color.needsUpdate=true;
   geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
 }
 function paint(){
   if(lost||!parts.length||plate.dataset.mode!=='live'||!canvas.clientWidth)return;
   const W=canvas.clientWidth,H=canvas.clientHeight,ratio=W/H,p=parts[0];
   const extent=(parts.length===2&&p.key.startsWith('Frond-')?Math.max(25,24/ratio):parts.length===2?Math.max(29,54/ratio):Math.max(p.size.y,p.size.x/ratio,p.size.z))* .61;
   camera.left=-extent*ratio;camera.right=extent*ratio;camera.top=extent;camera.bottom=-extent;
   camera.updateProjectionMatrix();
   if(canvas.width!==Math.floor(W*renderer.getPixelRatio())||canvas.height!==Math.floor(H*renderer.getPixelRatio()))renderer.setSize(W,H,false);
   renderer.render(scene,camera);
 }
 function refresh(){
   if(frameId)cancelAnimationFrame(frameId);
   frameId=0;
   if(lost||!parts.length||!field||plate.dataset.mode!=='live')return;
   if(dirty&&performance.now()-last<(field.fern?32:115)){frameId=requestAnimationFrame(refresh);return}
   for(const p of parts)deform(p,field);
   const distance=Math.max(...parts.map(p=>p.peak));
   note.textContent=(heat?'蓝至金　0–1 mm　':'拖动旋转　')+'最大位移 '+distance.toFixed(2)+' mm';
   last=performance.now();dirty=false;paint();
 }
 window.meshField=f=>{
   field=f;dirty=true;
   if(!lost&&!frameId)frameId=requestAnimationFrame(refresh);
 };
 window.chooseMesh=async(id,size)=>{
   const token=++version;selection=[id,size];cancelRefresh();
   field=null;
   if(group)group.clear();
   for(const p of parts){p.geo.dispose();p.mat.dispose();p.material.dispose()}
   parts=[];note.textContent='正在读取制作网格…';save.disabled=true;
   const keys=id==='dla'?['dla']:id==='frond'?(size==='pair'?['Frond-6','Frond-9']:['Frond-'+size]):id==='gca'&&size==='pair'?['gca-6','gca-9']:window.atelierKey(id,size)?[window.atelierKey(id,size)]:id==='selforg'?(size==='pair'?['Sun-6','Sun-9']:['Sun-'+size]):[id==='reaction'?'Tide-'+size:id==='reef'?'Reef-9':id];
   try{
     if(!renderer)init();
     renderer.clear();group.rotation.set(0,0,0);el('straight').hidden=true;
     const data=await Promise.all(keys.map(load));if(version!==token)return;
     parts=keys.map((k,i)=>part(k,data[i],keys.length===1?0:id==='gca'?(i?12:-13):i?13:-14));
     note.textContent='拖动旋转';save.disabled=false;
     if(!field)window.drawProjection(state);
     dirty=false;refresh();
   }catch(e){if(version===token){note.textContent='三维未载入，点重播重试';save.disabled=true;console.error(e)}}
 };
 let drag;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
 canvas.onpointermove=e=>{
   if(!drag||!group)return;
   el('straight').hidden=false;group.rotation.y+=(e.clientX-drag[0])*.012;group.rotation.x+=(e.clientY-drag[1])*.012;
   drag=[e.clientX,e.clientY];paint()
 };
 canvas.onpointerup=canvas.onlostpointercapture=()=>drag=null;
 el('straight').onclick=()=>{if(group)group.rotation.set(0,0,0);el('straight').hidden=true;paint()};
 gain.oninput=()=>{el('amount').textContent=gain.value+'%';if(state.kind==='dla'){state.data.gain=+gain.value/100;render()}dirty=false;refresh()};
 new ResizeObserver(paint).observe(canvas);
 save.onclick=()=>{
   if(!field||!parts.length)return;
   playing=false;update();dirty=false;refresh();
   const n=parts.reduce((a,p)=>a+p.idx.length/3,0),buf=new ArrayBuffer(84+50*n),view=new DataView(buf);
   view.setUint32(80,n,true);let offset=84;
   for(const p of parts){
     const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),normal=new T.Vector3();
     for(let i=0;i<p.idx.length;i+=3){
       a.fromArray(p.xyz,3*p.idx[i]);b.fromArray(p.xyz,3*p.idx[i+1]);c.fromArray(p.xyz,3*p.idx[i+2]);
       T.Triangle.getNormal(a,b,c,normal);
       const shift=parts.length===2?(p.key.startsWith('gca')?(p===parts[0]?-13:12):(p===parts[0]?-14:13)):0;
       for(const v of [normal,a,b,c]){
         view.setFloat32(offset,v.x+(v===normal?0:shift),true);view.setFloat32(offset+4,v.y,true);view.setFloat32(offset+8,v.z,true);offset+=12;
       }offset+=2;
     }
   }
   const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([buf],{type:'model/stl'}));
   link.download=['WJ',parts.map(p=>p.key).join('_'),state.seed,state.density,state.spread,state.detail,state.iteration,gain.value,'trial-mm'].join('-')+'.stl';
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
 };
})();
