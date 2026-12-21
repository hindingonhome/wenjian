// The large study and menu strips share this drawing pass; no bitmap motifs.
function drawStudy(ctx,s,alpha=1,mini=false){
 const d=s.data,p=drawingColors,ink=p.strong,soft=p.solid,bg=p.bg,tau=Math.PI*2;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.fillStyle=bg;ctx.fillRect(0,0,900,600);
 const stroke=(color,width,opacity=1)=>{
   ctx.strokeStyle=color;ctx.globalAlpha=opacity;ctx.lineWidth=width*(mini?1.55:1);ctx.stroke();ctx.globalAlpha=1;
 };
 const line=(a,b,x,y,w,c=ink,o=1)=>{ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);stroke(c,w,o)};
 const dot=(x,y,r,c=ink,o=1)=>{ctx.globalAlpha=o;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();ctx.globalAlpha=1};
 const oval=(x,y,a,b,rot,c,o=1)=>{ctx.globalAlpha=o;ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,rot,0,tau);ctx.fill();ctx.globalAlpha=1};
 const tree=s.kind==='selforg',leaf=s.kind==='venation';
 if(d.nodes){
   const growth=leaf?unfolded(d,s.iteration-1+alpha):null;
   if(leaf&&growth.L>.002){
     ctx.beginPath();
     for(const side of [-1,1])for(let i=0;i<=146;i++){
       const v=side<0?i/146:1-i/146;
       const q=growth.boundary(v,side);ctx.lineTo(q.x,q.y);
     }
     ctx.closePath();stroke(ink,1.58,.75);
   }
   if(d.points&&!mini)for(const q of d.points){
     const p=leaf?growth.point(q):q;dot(p.x,p.y,leaf?1.15:1.48,soft,leaf?.27:.47);
   }
   const mass=d.nodes.map(()=>1),best=[];
   for(let i=mass.length-1;i>0;i--){
     const n=d.nodes[i],parent=n.parent;
     mass[parent]+=mass[i];
     if(!best[parent]||mass[i]>mass[best[parent]])best[parent]=i;
   }
   const pos=d.nodes.map((n,i)=>{
     if(!i)return n;
     const a=d.nodes[n.parent],age=s.iteration-(n.born??n.depth);
     const f=age===0?alpha:1;
     const q={x:a.x+(n.x-a.x)*f,y:a.y+(n.y-a.y)*f,rank:n.rank};
     return leaf?growth.point(q):q;
   });
   for(let i=1;i<d.nodes.length;i++){
     const n=d.nodes[i],a=pos[n.parent],b=pos[i];
     const u=leaf&&n.rank!==d.nodes[n.parent].rank?a:pos[d.nodes[n.parent].parent]||a;
     const v=leaf&&d.nodes[best[i]]?.rank!==n.rank?b:pos[best[i]]||b;
     const r=tree?1.3+.91*Math.sqrt(mass[i]):leaf?(n.rank===0?1.35+Math.sqrt(mass[i])*.165:n.rank===1?1.45+Math.sqrt(mass[i])*.20:1.03):1.05+.3*Math.sqrt(mass[i]);
     ctx.beginPath();ctx.moveTo(a.x,a.y);
     ctx.bezierCurveTo(a.x+(b.x-u.x)*.165,a.y+(b.y-u.y)*.165,b.x-(v.x-a.x)*.165,b.y-(v.y-a.y)*.165,b.x,b.y);
     stroke(ink,r,n.rank===2?.69:.97);
     if(n.bridge!=null){const q=pos[n.bridge];line(b.x,b.y,q.x,q.y,.95,ink,.5)}
     if(tree&&n.dormant)dot(b.x,b.y,2.7,soft,.42);
     if(tree&&n.depth>8&&(mass[i]<7||(!best[i]&&n.dormant))){
       const angle=n.angle+(i%2?1:-1)*.64,span=(6+7*n.light)*clamp((s.iteration-n.depth+alpha)/2,0,1);
       oval(b.x+span*Math.cos(angle)*.8,b.y+span*Math.sin(angle)*.8,span,span*.36,angle,ink,.47+.3*n.light);
     }
   }
   if(tree){
     for(const i of d.tips){const q=pos[i];dot(q.x,q.y,3.7);dot(q.x,q.y,7,soft,.12)}
     if(!mini&&s.running){
       const dir=(s.spread-50)/55;
       for(let j=-2;j<=2;j++)line(450+335*dir+j*14,30,450+245*dir+j*14,115-Math.abs(j)*16,1.3,soft,.32);
     }
   }else if(!mini&&s.running&&!leaf){
     if(!leaf)for(const ray of d.rays||[])line(...ray,1.5,soft,.46);
     for(let i=d.nodes.length-1;i>=1&&d.nodes[i].born===s.iteration;i--)dot(pos[i].x,pos[i].y,2.9);
   }
 }else if(s.kind==='reaction'||s.kind==='physarum'){
   const tide=!!d.b;
   if(tide||d.field)drawContours(ctx,tide?d.b:d.field,tide?120:180,120,p,tide,mini);
   if(!tide){
     for(const agent of d.agents)dot(agent.x,agent.y,1.9,ink,.73);
     for(const f of d.food){dot(f.x,f.y,7,bg);dot(f.x,f.y,4.5,ink)}
   }
 }else if(s.kind==='dla'){
   drawFern(ctx,s,alpha,mini,ink,soft);
 }else if(s.kind==='lsystem'){
   for(let i=0;i<d.visible;i++){
     const q=d.segments[i],f=clamp((s.iteration-q.born-1+alpha)/(q.depth?1.75:3),0,1);
     const dx=(q.x2-q.x1)*f,dy=(q.y2-q.y1)*f;
     if(q.depth===2)oval(q.x1+dx*.5,q.y1+dy*.5,Math.hypot(dx,dy)*.54,Math.min(2.2,Math.hypot(dx,dy)*.17),Math.atan2(dy,dx),ink,.87);
     else line(q.x1,q.y1,q.x1+dx,q.y1+dy,q.weight);
   }
 }else if(s.kind==='phyllotaxis'){
   if(d.zone){ctx.beginPath();ctx.arc(450,300,d.zone,0,tau);stroke(soft,1,.35)}
   for(const q of d.points){
     const v=q.r*(.8+.52*q.rad/270),rot=q.a+.67;
     oval(q.x,q.y,v*1.65,v,rot,ink,.45+.55*q.rad/272);
     if(!mini)line(q.x-Math.cos(rot)*v,q.y-Math.sin(rot)*v,q.x+Math.cos(rot)*v*.86,q.y+Math.sin(rot)*v*.86,.86,bg,.8);
   }
   if(d.points.length){const a=d.points.at(-1);dot(a.x,a.y,8,ink,.16)}
 }else if(s.kind==='neuralca'){
   drawPetals(ctx,s,p,mini);
 }else if(s.kind==='mountain'){
   drawRelief(ctx,s,p,mini);
 }else if(s.kind==='gca'){
   shellSurface(ctx,s,ink,mini);
 }
 ctx.restore()
}
// Interpolate threshold crossings in the chemical field at sub-cell precision.
function drawContours(c,data,w,h,p,tide,mini){
 const sx=tide?4.45:4.51,sy=sx,ox=(900-(w-1)*sx)/2,oy=(600-(h-1)*sy)/2;
 const at=(x,y)=>data[(tide?h-1-y:y)*w+x];
 const layers=tide?[[.065,.15],[.119,.38],[.175,1],[.248,.48]]:[[.065,.14],[.32,.34],[1.04,1],[3.6,.62]];
 for(const [level,opacity] of layers){
   c.beginPath();
   for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){
     const a=at(x,y),b=at(x+1,y),d=at(x,y+1),e=at(x+1,y+1);
     const bit=(a>level?1:0)|(b>level?2:0)|(e>level?4:0)|(d>level?8:0);
     if(!bit||bit===15)continue;
     const offsets=[0,0,1,0,1,1,0,1],v=[a,b,e,d];
     let first=true;
     for(let i=0;i<4;i++){
       const j=(i+1)%4;if((v[i]>level)===(v[j]>level))continue;
       const ratio=(level-v[i])/(v[j]-v[i]);
       const xx=ox+(x+offsets[2*i]*(1-ratio)+offsets[2*j]*ratio)*sx,yy=oy+(y+offsets[2*i+1]*(1-ratio)+offsets[2*j+1]*ratio)*sy;
       if(first)c.moveTo(xx,yy);else c.lineTo(xx,yy);first=!first;
     }
   }
   c.strokeStyle=p.strong;c.globalAlpha=opacity;c.lineWidth=(opacity===1?3.3:1.8)*(mini?1.45:1);c.stroke();
 }
 c.globalAlpha=1;
}
