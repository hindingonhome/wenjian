// 05. DLA on the medial graph of the F18 design. Undirected edges are
// distinct even when two curved passages have the same endpoints.
// The attachment tree is stochastic. Completing cycles is a design operation.
function createFernDLA(s) {
  const {junctions:P,edges:E,samples:S,root}=fernNetwork, r=s.rng;
  const N=P.length, neighbors=P.map(()=>[]);
  E.forEach(([a,b],e)=>{neighbors[a].push([b,e]);neighbors[b].push([a,e])});
  const rank=new Int16Array(N).fill(-1),arrive=new Float64Array(N);
  const tree=[],occupied=new Set(),order=[root],unused=new Set(P.map((_,i)=>i));
  rank[root]=0; unused.delete(root);
  const chance=s.detail/100, batch=1+s.density/10;
  const maxSteps=4+Math.floor(s.spread*.7),pick=values=>values[Math.floor(r()*values.length)];
  // Walkers diffuse simultaneously from vacant junctions. The first
  // contact accepted in a batch claims its edge. A rejected walker can
  // diffuse away and return. Re-launch at the rim for sparse fronts.
  while(unused.size) {
    const free=[...unused];
    let hit;
    for(let pass=0;!hit;pass++){
      const pool=pass<3?free:free.filter(i=>neighbors[i].some(([j])=>rank[j]>=0));
      if(!pool.length)throw Error('Disconnected fern graph');
      const walkers=Array.from({length:Math.floor(batch+r())},()=>[pick(pool)]);
      diffuse:for(let t=0;t<maxSteps;t++)for(const walk of walkers){
        const b=walk.at(-1),links=neighbors[b],touch=links.filter(([a])=>rank[a]>=0);
        if(touch.length&&r()<chance){
          const [a,e]=pick(touch);
          hit={a,b,e,walk};break diffuse;
        }
        const open=links.filter(([a])=>rank[a]<0);
        if(open.length)walk.push(pick(open)[0]);
      }
    }
    const {a,b,e}=hit;
    rank[b]=order.length;order.push(b);unused.delete(b);occupied.add(e);
    // Reconstructible time codes, including the time needed to traverse
    // the parent. No advancing tip can appear before its attachment.
    const duration=Math.min(10,2+E[e][3]*.23);
    hit.start=Math.max(arrive[a],232*Math.pow(rank[b]/(N-1),1.13));
    hit.end=hit.start+duration;arrive[b]=hit.end;tree.push(hit);
  }
  const close=[];
  E.forEach(([a,b],e)=>{
    if(!occupied.has(e))close.push({a,b,e,join:true,priority:Math.max(rank[a],rank[b])+r()*30});
  });
  const latest=Math.max(...arrive);
  for(const h of tree){h.start=252*(h.start/latest);h.end=252*(h.end/latest);arrive[h.b]=h.end}
  close.sort((a,b)=>a.priority-b.priority).forEach((h,i)=>{
    h.start=252+94*i/(close.length-1);h.end=h.start+14;
  });
  const events=tree.concat(close).sort((a,b)=>a.start-b.start);
  const times=new Float32Array(S.length),loads=new Float32Array(N).fill(1);
  for(let i=tree.length-1;i>=0;i--)loads[tree[i].a]+=loads[tree[i].b];
  for(const h of events){
    const [a,,k,n]=E[h.e];
    h.from=h.a===a?k:k+n-1;h.inc=h.a===a?1:-1;h.n=n;
    for(let i=0;i<n;i++){
      const u=i/(n-1),f=h.join?2*Math.min(u,1-u):u;
      // At a shared endpoint any incident curve can win nearest lookup.
      times[h.from+i*h.inc]=i===0?arrive[h.a]:i===n-1?arrive[h.b]:h.start+f*(h.end-h.start);
    }
  }
  const field=fernDisplacement(P,tree,loads);
  const xy=S.map(([x,y])=>fernOffset(field,x,y));
  return {events,times,field,xy,order,loads,visible:0,attached:1,bridges:0};
}

// Smooth the direction of the actual attachment tree over a regular mm grid.
// A branch with more descendants contributes more. The same continuous warp
// drives the drawing and STL vertices. Both chain holes stay fixed.
function fernDisplacement(P,tree,loads){
  const w=69,h=40,dx=new Float32Array(w*h),dy=new Float32Array(w*h),sum=new Float32Array(w*h);
  for(const {a,b} of tree){
    const [x,y]=P[b],vx=x-P[a][0],vy=y-P[a][1],len=Math.hypot(vx,vy)||1;
    const load=Math.log1p(loads[b]);
    for(let j=Math.max(0,Math.ceil(y+27-13));j<=Math.min(h-1,y+27+13);j++){
      for(let i=Math.max(0,Math.ceil(x+34-13));i<=Math.min(w-1,x+34+13);i++){
        const k=j*w+i,f=Math.exp(-((i-34-x)**2+(j-27-y)**2)/36)*load;
        dx[k]+=vx/len*f;dy[k]+=vy/len*f;sum[k]+=f;
      }
    }
  }
  for(let i=0;i<sum.length;i++){
    const factor=2.65/(sum[i]+1.5);dx[i]*=factor;dy[i]*=factor;
  }
  return {dx,dy,w};
}
function fernOffset(field,x,y,out=[0,0]){
  const {dx,dy,w}=field,X=x+34,Y=y+27,i=Math.floor(X),j=Math.floor(Y),k=i+w*j,a=X-i,b=Y-j;
  const t=Math.min(1,Math.max(0,(Math.sqrt((Math.abs(x)-25.715)**2+(y-8.59)**2)-2)/7));
  const f=t*t*(3-2*t);
  out[0]=f*((dx[k]*(1-a)+dx[k+1]*a)*(1-b)+(dx[k+w]*(1-a)+dx[k+w+1]*a)*b);
  out[1]=f*((dy[k]*(1-a)+dy[k+1]*a)*(1-b)+(dy[k+w]*(1-a)+dy[k+w+1]*a)*b);
  return out;
}
function crystalStep(s){
  const d=s.data,step=s.iteration+1;
  while(d.visible<d.events.length&&d.events[d.visible].start<=step)d.visible++;
  d.attached=1;d.bridges=0;
  for(let i=0;i<d.visible;i++)if(d.events[i].end<=step){
    if(d.events[i].join)d.bridges++;else d.attached++;
  }
  s.running=step<360;
}
function drawFern(ctx,s,alpha,mini,ink,soft){
  const {samples:S,root,junctions:P}=fernNetwork,d=s.data;
  const t=Math.max(0,s.iteration-1+alpha),gain=mini?0:(d.gain??.7);
  const gold=ink==='#141413'?'#ae6922':'#f4bd73';
  ctx.translate(450,300);ctx.scale(12.26,-12.26);ctx.translate(.092,7.098);
  function xy(i){return [S[i][0]+gain*d.xy[i][0],S[i][1]+gain*d.xy[i][1]]}
  function node(i){const [x,y]=P[i],q=fernOffset(d.field,x,y);return [x+gain*q[0],y+gain*q[1]]}
  function dot(p,r,c){ctx.beginPath();ctx.arc(...p,r,0,2*Math.PI);ctx.fillStyle=c;ctx.fill()}
  const tips=[];
  dot(node(root),.54,ink);
  for(let j=0;j<d.visible;j++){
    const h=d.events[j],p=Math.min(1,Math.max(0,(t-h.start)/(h.end-h.start)));
    if(!p)continue;
    const load=h.join?0:Math.min(1,Math.log1p(d.loads[h.b])/4);
    const width=mini ? .72 : (h.join ? .40 : .46+.33*load);
    const length=(h.n-1)*(h.join ? .5 : 1)*p;
    ctx.strokeStyle=ink;
    function grow(from,inc){
      let a=xy(from);
      for(let k=1;k<=Math.ceil(length);k++){
        const n=from+inc*k,b=xy(n),u=Math.min(1,length+1-k);
        const end=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
        ctx.lineWidth=Math.max(.15,width*S[n][2]);
        ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...end);ctx.stroke();a=end;
      }
      if(!mini&&p<1)tips.push([a,p]);
    }
    grow(h.from,h.inc);
    if(h.join)grow(h.from+h.inc*(h.n-1),-h.inc);
  }
  if(mini)return;
  // Show a short, real section of the accepted walk before the next contact.
  for(let j=d.visible;j<Math.min(d.visible+32,d.events.length);j++){
    const h=d.events[j],dt=h.start-t;
    if(dt>10)break;
    if(!h.walk||h.walk.length<2)continue;
    const path=h.walk.slice(-6).map(node),u=(1-dt/10)*(path.length-1);
    if(u<0)continue;
    const i=Math.floor(u),a=path[i],b=path[i+1]||a;
    const q=[a[0]+(b[0]-a[0])*(u-i),a[1]+(b[1]-a[1])*(u-i)];
    ctx.lineWidth=.108;ctx.strokeStyle=soft;ctx.globalAlpha=.48;
    ctx.beginPath();ctx.moveTo(...path[0]);for(let k=1;k<=i;k++)ctx.lineTo(...path[k]);
    ctx.lineTo(...q);ctx.stroke();ctx.globalAlpha=1;dot(q,.27,soft);break;
  }
  for(const [q,p] of tips){
    const pulse=Math.sin(Math.PI*p);
    ctx.globalAlpha=.16*pulse;dot(q,.85,gold);ctx.globalAlpha=1;
    dot(q,.22+.19*pulse,gold);
  }
}
