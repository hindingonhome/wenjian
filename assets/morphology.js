// Veins grow in material coordinates. drawStudy and the jewellery projection
// both unfold these coordinates on the same expanding blade.
function midrib(leaf,t){
 return leaf.base-leaf.slope*t+leaf.bend*Math.sin(Math.PI*t)+leaf.turn*Math.sin(2*Math.PI*t);
}
function margin(leaf,t,side){
 const sw=Math.sin(Math.PI*clamp(t,0,1));
 return leaf.width*sw**leaf.exponent*(1+leaf.taper*(.5-t))*(1+side*leaf.bias+.022*Math.sin(17*t+side*2+leaf.phase));
}
function bladeAt(leaf,t,side=0){
 return {x:leaf.x0+t*leaf.length,y:midrib(leaf,t)+side*margin(leaf,t,Math.sign(side))};
}
function unfolded(d,step){
 const leaf=d.blade,L=clamp((step-5)/74,.001,1);
 const opening=.34+.66*(1-(1-L)**1.8);
 function boundary(v,side){
   return bladeAtOffset(v*L,side*opening*L**.66*margin(leaf,v,side));
 }
 function bladeAtOffset(t,y){return {x:leaf.x0+t*leaf.length,y:midrib(leaf,t)+y}}
 function point(q){
   if(!q||q.rank===0)return q;
   const t=clamp((q.x-leaf.x0)/leaf.length,0,1);
   const offset=q.y-midrib(leaf,t),sign=Math.sign(offset);
   const ratio=clamp(offset/Math.max(.001,margin(leaf,t,sign)),-1,1);
   return bladeAtOffset(t,ratio*opening*L**.66*margin(leaf,t/L,sign));
 }
 return {point,boundary,L};
}
function prepareLeaf(s){
 const d=s.data,r=s.rng,form=s.seed===73?.52:(s.seed%5+.16+.68*r())/5;
 const slope=130+96*r(),bias=(r()-.5)*.12;
 const leaf=d.blade={x0:111,length:708+24*r(),base:300+slope/2,slope,
   width:145+57*form,taper:.22+.58*r(),bias,exponent:.69+.22*r(),
   bend:38*(r()-.5),turn:14*(r()-.5),phase:r()*6.28};
 d.nodes=[{...bladeAt(leaf,-6/74),parent:-1,rank:0,born:0}];d.pending=[];d.sources=[];d.points=[];
 const add=(p,parent,rank,due)=>{
   const n={...p,prev:parent,rank,due};d.pending.push(n);return n;
 };
 let prev={index:0},stem=[];
 for(let i=-4;i<=74;i++)stem.push(prev=add(bladeAt(leaf,i/74),prev,0,i+5));
 for(const side of [-1,1]){
   const rows=4+Math.round(s.density/24+form*2+r());
   for(let j=0;j<rows;j++){
     const a=Math.round((.026+(.83*j+.27*r())/rows+(side===1?.028:0))*74)/74;
     const b=Math.min(.965,a+(.162+.09*Math.sin(a*3.2)+.042*r())*(1-a*.64)*(.81+s.spread*.0028));
     const start=stem[4+Math.round(a*74)],end=bladeAt(leaf,b,side);
     const count=Math.max(9,Math.ceil(Math.hypot(end.x-start.x,end.y-start.y)/8.2));
     const delay=Math.floor(2+r()*4),bend=.13+.14*r(),sway=(r()-.5)*.058;
     let branch=start;
     for(let i=1;i<=count;i++){
       const q=i/count;
       const t=a+(b-a)*(q-bend*Math.sin(q*Math.PI)*.51+sway*Math.sin(2*Math.PI*q));
       const p=bladeAt(leaf,t);
       const finalWidth=margin(leaf,b,side);
       const lateral=q+(.074+sway)*Math.sin(q*Math.PI);
       p.y+=side*Math.min(finalWidth*lateral,margin(leaf,t,side)*(.45+.55*q));
       const time=Math.max(start.due+delay+Math.round(i*1.12),Math.ceil(74*t)+6);
       branch=add(p,branch,1,Math.max(time,branch.due+1));
     }
   }
 }
 for(let i=0;i<620+s.density*9;i++){
   const t=.022+.95*r(),y=(r()*2-1)*.955;
   d.sources.push({...bladeAt(leaf,t,y),due:Math.floor(t*74+15+Math.abs(y)*12+r()*17)});
 }
 d.sources.sort((a,b)=>b.due-a.due);d.pending.sort((a,b)=>b.due-a.due);
 d.influence=16+s.spread*.31;d.kill=6+s.detail*.083;d.step=5.6;
}


function leafStep(s){
 const d=s.data,n=s.iteration+1;
 while(d.pending.length&&d.pending.at(-1).due<=n){
   const q=d.pending.pop();q.index=d.nodes.length;
   d.nodes.push({x:q.x,y:q.y,rank:q.rank,parent:q.prev.index,born:n});
 }
 while(d.sources.length&&d.sources.at(-1).due<=n)d.points.push(d.sources.pop());
 const first=d.nodes.length;
 d.running=true;
 const added=advanceColony(d);
 for(let i=first;i<d.nodes.length;i++){d.nodes[i].rank=2;d.nodes[i].born=n}
 veinBridges(d,first);
 s.iteration=d.iteration=n;s.running=n<156&&(added||d.sources.length>0||d.pending.length>0);
 return true;
}
function crown(s){
 const d=s.data,r=s.rng;
 let clusters=[[198,203,122,90],[399,147,143,96],[620,131,131,92],[706,236,125,82],[351,310,192,98],[571,276,140,82]];
 const tilt=s.seed===73?0:(s.seed%5-2)*.32+(r()-.5)*.18;
 if(s.seed!==73){
   clusters=clusters.map(([x,y,rx,ry])=>[
     x+tilt*(360-y)*.52+55*(r()-.5),y+tilt*(x-450)*.24+62*(r()-.5),rx*(.74+.38*r()),ry*(.72+.41*r())]);
 }
 d.points=[];
 for(let i=0;i<300+s.density*9;i++){
   const [x,y,rx,ry]=clusters[i%clusters.length],theta=r()*Math.PI*2,radius=Math.sqrt(r());
   const px=x+rx*radius*Math.cos(theta),py=y+ry*radius*Math.sin(theta);
   if(px>42&&px<858&&py>38&&py<442)d.points.push({x:px,y:py});
 }
 for(let i=1;i<19;i++)d.points.push({x:450-40*Math.sin(i/6)+tilt*i*5,y:558-13*i});
 d.step=6;d.influence=70+s.spread*1.08;
}
// Bracketed fern. A expands along the rachis, B puts out alternating
// pinnae, C extends pinnules. Birth time follows the local parent.
function fernStudy(s){
 const random=s.rng,original=s.seed===73,variation=original?0:s.seed%5-2;
 const n=10+Math.round(s.density*.09)+variation,segments=[];
 const pitch=original?0:random()*.026-.013,arch=original?0:random()*.26-.13;
 const angle=(34+s.spread*.4)*Math.PI/180,decay=.96-s.detail*.0014;
 let grammar='A';
 for(let k=0;k<n;k++)grammar=grammar.replace(/[ABC]/g,ch=>({A:'F[+B]F[-B]A',B:'G[+C]G[-C]B',C:'H'}[ch]));
 const stack=[];let x=0,y=0,a=-.52+arch,order=0,l=0,t=0,j=0;
 for(const ch of grammar){
   if(ch==='['){stack.push([x,y,a,order,l,t,j]);order++;j=0;t+=order===1?4:2;continue}
   if(ch===']'){[x,y,a,order,l,t,j]=stack.pop();continue}
   if(ch==='+'||ch==='-'){a+=(ch==='+'?1:-1)*(order===1?angle+arch:angle*.79)+.04*(random()-.5);continue}
   if(!'FGH'.includes(ch))continue;
   const shape=.43+.67*Math.sin(Math.PI*(l+.2+arch*.65));
   const len=order===0?22:order===1?17*shape*Math.pow(decay,j):12*shape*Math.pow(decay,stack.at(-1)[6]*.65);
   if(order===0){l+=1/(2*n);a+=.016*Math.cos(l*4)-.005+pitch}
   if(order===1)a+=(stack.at(-1)[2]-a)*(.065+.13*arch);
   const ex=x+Math.cos(a)*len,ey=y+Math.sin(a)*len;
   segments.push({x1:x,y1:y,x2:ex,y2:ey,depth:order,born:t,weight:order===0?6-4*l:order===1?2.7*Math.pow(.93,j):1.2});
   t+=order===0?3:order===1?2:1;x=ex;y=ey;j++;
 }
 const xs=segments.flatMap(q=>[q.x1,q.x2]),ys=segments.flatMap(q=>[q.y1,q.y2]);
 const left=Math.min(...xs),top=Math.min(...ys),width=Math.max(...xs)-left,height=Math.max(...ys)-top,m=Math.min(774/width,515/height);
 for(const q of segments)for(const i of [1,2]){
   q['x'+i]=450+(q['x'+i]-left-width/2)*m;q['y'+i]=300+(q['y'+i]-top-height/2)*m;
 }
 segments.sort((a,b)=>a.born-b.born);
 return {segments,grammar,visible:0,generations:n};
}
