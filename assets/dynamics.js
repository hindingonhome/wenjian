// Local, seeded teaching models. All geometry uses the 900 x 600 study plane.
function growBudRound(s){
 const d=s.data, nodes=d.nodes, buds=d.tips, r=s.rng;
 const light=(s.spread-50)/55;
 if(!d.habit)d.habit=s.seed===73?{fork:4,reach:1,bend:0}:{fork:3+s.seed%5,reach:.84+r()*.32,bend:(r()-.5)*.115};
 const sum=new Float64Array(nodes.length),budget=new Float64Array(nodes.length);
 for(const i of buds){
   const p=nodes[i];let shade=0;
   for(const j of buds){
     const q=nodes[j],dy=p.y-q.y;
     if(i!==j&&dy>=-12)shade+=Math.exp(-Math.abs(p.x+dy*light-q.x)/23-dy/160);
   }
   p.light=sum[i]=Math.exp(-.85*shade)*(.84+.16*Math.cos(p.angle+Math.PI/2-light));
 }
 for(let i=nodes.length-1;i>0;i--)sum[nodes[i].parent]+=sum[i];
 budget[0]=sum[0];
 for(let i=0;i<nodes.length;i++){
   const kids=nodes[i].kids;if(!kids)continue;
   const weighted=kids.map((j,k)=>sum[j]*(k?1:1.06+s.detail*.0015));
   const total=weighted.reduce((a,b)=>a+b,0);
   kids.forEach((j,k)=>budget[j]=total?budget[i]*weighted[k]/total:0);
 }
 const tips=[];
 for(const i of buds){
   const p=nodes[i], energy=Math.min(1.4,budget[i]);
   if(energy<.16){p.dormant=true;continue}
   const a=.91*p.angle+.09*(-Math.PI/2+light*.85)+.076*Math.sin(p.depth*.67)+(r()-.5)*.25+d.habit.bend*Math.sin(.32*p.depth);
   const angles=[a];
   if(p.depth>=d.habit.fork&&p.depth<21&&(p.depth===d.habit.fork+1||r()<(.30+s.density*.006)*Math.min(1,energy)))
     angles.push(a+(p.side||1)*(.62+.52*r())*d.habit.reach);
   p.kids=[];
   for(const [k,angle] of angles.entries()){
     const dir=clamp(angle,-3.04,-.10),len=(20.5-.25*p.depth)*(.68+.34*energy)*(k?.86:1);
     const x=p.x+Math.cos(dir)*len,y=p.y+Math.sin(dir)*len;
     if(y<28||x<25||x>875||nodes.some(n=>(n.x-x)**2+(n.y-y)**2<80))continue;
     const j=nodes.length;
     nodes.push({x,y,parent:i,depth:p.depth+1,angle:dir,light:energy,side:-(p.side||1)});
     tips.push(j);p.kids.push(j);
   }
 }
 d.tips=tips;s.running=tips.length>0&&s.iteration<25;
}
function addPrimordium(s){
 const d=s.data;
 if(!d.fieldScale){
   d.fieldScale=s.seed===73?1:.78+(s.seed%5)*.095+s.rng()*.055;
   d.drift=s.seed===73?1:.82+s.rng()*.36;
   d.asym=s.seed===73?0:s.rng()*.08;
 }
 const R=38+s.spread*.24;
 for(const p of d.points){p.rad+=(.86+s.detail*.007)*d.drift;p.x=450+Math.cos(p.a)*p.rad;p.y=300+Math.sin(p.a)*p.rad;p.r=3.5+p.rad*.023}
 d.points=d.points.filter(p=>p.rad<271);
 const scale=(23-s.density*.16)*d.fieldScale;
 let min=Infinity,angle=0;
 for(let i=0;i<144;i++){
   const a=i*Math.PI/72,x=450+R*Math.cos(a),y=300+R*Math.sin(a);
   let v=s.rng()*.0004+d.asym*(1+Math.sin(3*a+s.iteration*.021));
   for(const p of d.points)if(p.rad<R+scale*5)v+=Math.exp(-((x-p.x)**2+(y-p.y)**2)/(2*scale*scale));
   if(v<min){min=v;angle=a}
 }
 if(min<.54)d.points.push({x:450+R*Math.cos(angle),y:300+R*Math.sin(angle),a:angle,rad:R,r:3});
 d.zone=R;s.running=s.iteration<300;
}
function senseTrails(s){
 const d=s.data,r=s.rng,w=180,h=120;
 if(!d.field){
   d.field=new Float32Array(w*h);d.next=d.field.slice();
   for(const p of d.agents){const f=d.food[Math.floor(r()*d.food.length)],t=r();p.x=450+(f.x-450)*t+50*(r()-.5);p.y=300+(f.y-300)*t+50*(r()-.5)}
 }
 const field=d.field,idx=(x,y)=>Math.floor(y/5)*w+Math.floor(x/5);
 const sensor=(p,a)=>field[idx(p.x+28*Math.cos(a),p.y+28*Math.sin(a))]||0;
 for(const f of d.food){
   const i=idx(f.x,f.y);
   for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++)field[i+y*w+x]+=.36*Math.exp(-(x*x+y*y)/14);
   field[i]+=20;
 }
 let k=0;
 for(const p of d.agents){
   if(r()<.013){
     const a=d.food[k%d.food.length],b=d.food[(k+1)%d.food.length];
     p.x=a.x;p.y=a.y;p.a=Math.atan2(b.y-a.y,b.x-a.x)+(r()-.5)*1.1;
   }
   k++;
   const l=sensor(p,p.a-.65),c=sensor(p,p.a),t=sensor(p,p.a+.65);
   if(c<Math.max(l,t)&&c<5)p.a+=l>t?-.39:.39;
   p.a+=(r()-.5)*(.16+s.detail*.006);
   const x=p.x+3.1*Math.cos(p.a),y=p.y+3.1*Math.sin(p.a);
   if(x<31||x>869||y<31||y>569){p.a+=Math.PI*.81;continue}
   p.x=x;p.y=y;field[idx(x,y)]+=1.1;
 }
 for(let y=1;y<h-1;y++)for(let i=y*w+1;i<(y+1)*w-1;i++)
   d.next[i]=.965*(.58*field[i]+.105*(field[i-1]+field[i+1]+field[i-w]+field[i+w]));
 d.field=d.next;d.next=field;s.running=s.iteration<680;
}
function veinBridges(d,first){
 for(let i=first;i<d.nodes.length;i++){
   const a=d.nodes[i];let best=14;
   for(let j=0;j<i;j++){
     const b=d.nodes[j],dist=Math.hypot(a.x-b.x,a.y-b.y);if(dist>=best)continue;
     let p=i,q=j,related=false;
     for(let k=0;k<6;k++){if(p===j||q===i||p===q){related=true;break}p=d.nodes[p]?.parent;q=d.nodes[q]?.parent}
     if(!related&&!b.bridge&&a.rank===2){a.bridge=j;best=dist}
   }
 }
}


