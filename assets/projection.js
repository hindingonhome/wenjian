// Smooth spatial density before transferring it to the exterior of the original mesh.
window.drawProjection=s=>{
   if(!s)return;
   if(s.kind==='dla')s.data.gain=Number(document.getElementById('gain').value)/100;
   if(document.getElementById('plate').dataset.mode!=='live')return;
   if(s.kind==='mountain')return window.meshField({relief:s.data,step:s.iteration});
   const field=new Float32Array(40*40),d=s.data;
   if(s.kind==='dla'){
     window.meshField({fern:d,step:s.iteration});
     return;
   }
   const add=(x,y,w=1)=>{
     const i=Math.round(x*39),j=Math.round(y*39);
     if(i>=0&&i<40&&j>=0&&j<40)field[i+j*40]+=w;
   };
   if(d.b){
     for(let i=0;i<d.b.length;i++)add(i%120/119,1-Math.floor(i/120)/119,d.b[i]);
   }else if(s.kind==='venation'){
     const leaf=unfolded(d,s.iteration);
     for(const n of d.nodes){const q=leaf.point(n);add(q.x/900,q.y/600,n.rank===0?2:1)}
   }else if(d.nodes)for(const p of d.nodes)add(p.x/900,p.y/600);
   else if(d.field){for(let i=0;i<d.field.length;i++)add(i%180/179,Math.floor(i/180)/119,Math.log1p(d.field[i]))}
   else if(d.segments)for(let i=0;i<d.visible;i++)add(d.segments[i].x2/900,d.segments[i].y2/600);
   else if(s.kind==='neuralca')d.cells.forEach((v,i)=>{if(v)add(i%d.w/d.w,Math.floor(i/d.w)/d.h)});
   else if(s.kind==='gca')for(const [x,y,z] of d.points)add(.5+x*d.scale/900,.5+y*d.scale/600,1+z/40);

   else for(const p of d.points)add(p.x/900,p.y/600);
   const tmp=new Float32Array(field.length);
   for(let pass=0;pass<(d.b?1:8);pass++){
     for(let i=0;i<field.length;i++)tmp[i]=field[i]*.5+((i%40?field[i-1]:0)+(i%40<39?field[i+1]:0)+(field[i-40]||0)+(field[i+40]||0))*.125;
     field.set(tmp);
   }
   const peak=Math.max(.001,...field);
   for(let i=0;i<field.length;i++)field[i]=d.b?field[i]/peak:Math.sqrt(field[i]/peak);
   // Only the comparison model responds to the laboratory. The separate
   // edition viewer and the download links always refer to the fitted master.
   if(window.jewelry[s.kind]?.atelier){
     const end=s.kind==='lsystem'?d.segments.at(-1).born+4:
       {phyllotaxis:301,physarum:681,neuralca:177,gca:101}[s.kind];
     field.progress=s.running?Math.min(1,s.iteration/end):1;
     if(s.kind==='neuralca'&&d.wound){
       const {x,y,r,step}=d.wound;
       field.repair={x:x/900,y:y/600,r:r/900,age:s.iteration-step};
     }
   }
   window.meshField(field);
};
