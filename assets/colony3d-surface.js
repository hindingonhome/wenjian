/* Gyroid porous shell, shaped by art controls; colony supplies a reproducible growth-time profile. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory;else root.WenJianOrganicSurface=factory(root.WenJianTHREE,root.WenJianMarchingCubes)})(globalThis,(T,MarchingCubes)=>{
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function build(model,options={}){
  if(!model.nodes?.length)throw Error('A growth snapshot is required');
  const resolution=clamp(Math.round(options.resolution||128),32,160),scale=1.82;
  const density=clamp(Number(model.density)||55,1,100),spread=clamp(Number(model.spread)||55,1,100),detail=clamp(Number(model.detail)||55,1,100);
  const nodes=model.nodes,phase=(model.seed%97)/97*.24;
  const mc=new MarchingCubes(resolution,new T.MeshBasicMaterial(),false,false,250000);mc.isolation=0;
  const softMax=(a,b,k)=>Math.max(a,b)+Math.max(k-Math.abs(a-b),0)**2/(4*k);
  const frequency=4.7+density*.011,band=.32+detail*.0017,twist=.22+spread*.0022;
  function distance(x,y,z){
   const angle=y*twist,xx=Math.cos(angle)*x-Math.sin(angle)*z,zz=Math.sin(angle)*x+Math.cos(angle)*z;
   const shift=.12*Math.sin(y*1.7),rx=1.04*(1+.10*Math.sin(y*1.8));
   const envelope=(Math.hypot((xx-shift)/rx,(y+.10)/1.23,zz/.86)-1)*.9;
   const g=Math.sin(frequency*xx+phase)*Math.cos(frequency*y)+Math.sin(frequency*y)*Math.cos(frequency*zz)+Math.sin(frequency*zz)*Math.cos(frequency*xx+phase);
   const rimBand=.29*Math.exp(-Math.abs(envelope)/.13);
   const sheet=(Math.abs(g)-(band+rimBand))/(frequency*1.7);
   return softMax(envelope,sheet,.07);
  }
  for(let iz=0;iz<resolution;iz++)for(let iy=0;iy<resolution;iy++)for(let ix=0;ix<resolution;ix++){
   mc.field[ix+iy*resolution+iz*resolution*resolution]=-distance((ix/resolution*2-1)*scale,(iy/resolution*2-1)*scale,(iz/resolution*2-1)*scale);
  }
  mc.update();const count=mc.geometry.drawRange.count;
  if(count<3||count>mc.geometry.attributes.position.count)throw Error('Surface exceeds geometry budget');
  const raw=mc.geometry.attributes.position.array,vertexMap=new Map(),positions=[],indices=[];
  for(let i=0;i<count;i++){
   const x=raw[i*3]*scale,y=raw[i*3+1]*scale,z=raw[i*3+2]*scale;if(![x,y,z].every(Number.isFinite))throw Error('Non-finite surface');
   const key=Math.round(x*1e5)+','+Math.round(y*1e5)+','+Math.round(z*1e5);let index=vertexMap.get(key);
   if(index===undefined){index=positions.length/3;vertexMap.set(key,index);positions.push(x,y,z)}indices.push(index);
  }
  mc.geometry.dispose();mc.material.dispose();
  const triangles=[];for(let i=0;i<indices.length;i+=3){const [a,b,c]=indices.slice(i,i+3);if(a!==b&&a!==c&&b!==c)triangles.push(a,b,c)}
  // Alternating Laplacian steps soften the cropped rims without shrinking the overall shape.
  const points=new Float32Array(positions),sum=new Float32Array(points.length),weights=new Float32Array(points.length/3);
  for(let pass=0;pass<10;pass++){
   sum.fill(0);weights.fill(0);
   for(let i=0;i<triangles.length;i+=3){const a=triangles[i],b=triangles[i+1],c=triangles[i+2];for(const [u,v,w]of [[a,b,c],[b,c,a],[c,a,b]]){for(let axis=0;axis<3;axis++)sum[u*3+axis]+=points[v*3+axis]+points[w*3+axis];weights[u]+=2}}
   const amount=pass%2===0?.42:-.45;
   for(let i=0;i<weights.length;i++)if(weights[i])for(let axis=0;axis<3;axis++){const j=i*3+axis;points[j]+=amount*(sum[j]/weights[i]-points[j])}
  }
  const centers=new Float32Array(points.length),birth=new Float32Array(points.length/3),levels=Array.from({length:64},()=>[]);
  for(const n of nodes){const index=clamp(Math.floor((n.y+1.4)/2.7*64),0,63);levels[index].push(n.time)}const times=levels.map((items,i)=>items.length?Math.min(...items):i/63);
  for(let i=0;i<birth.length;i++){const x=points[i*3],y=points[i*3+1],z=points[i*3+2],index=clamp(Math.floor((y+1.4)/2.7*64),0,63);birth[i]=clamp((y+1.4)/2.7*.86+times[index]*.1,0,1);centers.set([x*.16,-1.35+(y+1.35)*.96,z*.16],i*3)}
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(points,3));geometry.setAttribute('stemCenter',new T.BufferAttribute(centers,3));geometry.setAttribute('stemBirth',new T.BufferAttribute(birth,1));geometry.setIndex(triangles);geometry.computeVertexNormals();
  // Field gradients avoid shading ripples caused by sliver triangles at the rounded rims.
  const normal=geometry.attributes.normal,h=.0075;
  for(let i=0;i<birth.length;i++){
   const x=points[i*3],y=points[i*3+1],z=points[i*3+2];
   const dx=distance(x+h,y,z)-distance(x-h,y,z),dy=distance(x,y+h,z)-distance(x,y-h,z),dz=distance(x,y,z+h)-distance(x,y,z-h),length=Math.hypot(dx,dy,dz);
   if(Number.isFinite(length)&&length>1e-10)normal.setXYZ(i,dx/length,dy/length,dz/length);
  }
  geometry.computeBoundingSphere();geometry.computeBoundingBox();
  return{geometry,version:'colony-gyroid-hybrid-0.3.1',resolution,triangleCount:triangles.length/3,sourceNodes:nodes.length};
 }
 return{build};
});
