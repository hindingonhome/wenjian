// 流风行楷 · 120-unit drawing, 8 s repeat. Navigation uses three threads per
// stroke, as in the 35 / 43 px samples in previews/wen-flowing-script.
(() => {
  'use strict';
  const image = document.querySelector('header img[data-woven]');
  if (!image) return;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  canvas.width = canvas.height = 172;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('data-woven', '');
  context.scale(canvas.width / 120, canvas.height / 120);
  context.lineCap = context.lineJoin = 'round';

  const {sin,cos,PI,abs,hypot,pow,exp,max,min}=Math,T=PI*2;
  const sat=v=>max(0,min(1,v)),ease=v=>sat(v)**2*(3-2*sat(v)),mix=(a,b,f)=>a+(b-a)*f;
  const smooth=(a,b,x)=>ease((x-a)/(b-a)), sq=x=>x*x;
  function samples(fn,a,b,n=72){
    if(b<=a)return [];
    const N=Math.max(2,Math.ceil(n*(b-a)));return Array.from({length:N+1},(_,k)=>fn(mix(a,b,k/N)));
  }
  function drawLine(c,arr,width,color,fade=.085){
    if(arr.length<2)return;
    const left=[],right=[];
    for(let j=0;j<arr.length;j++){
      const a=arr[max(j-1,0)],b=arr[min(j+1,arr.length-1)],p=arr[j],t=j/(arr.length-1);
      const vx=b[0]-a[0],vy=b[1]-a[1];
      const s=width*.5*(p[2]??1)*(.08+.92*smooth(0,fade,min(t,1-t)))/(hypot(vx,vy)||1);
      left.push([p[0]-vy*s,p[1]+vx*s]);right.push([p[0]+vy*s,p[1]-vx*s]);
    }
    c.fillStyle=color;c.beginPath();c.moveTo(...left[0]);
    for(let i=1;i<left.length;i++)c.lineTo(...left[i]);
    for(let i=right.length-1;i>=0;i--)c.lineTo(...right[i]);
    c.closePath();c.fill();
  }
  function stroke(c,pts,w,color){
    if(pts.length<2)return;
    c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();
    c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.stroke();
  }
  function crossing(A,B){
    // Each line crosses the other once. Find their common point on the active spans.
    if(A.length<2||B.length<2)return;
    for(let i=1;i<A.length;i++){
      const [p,q]=A[i-1],u=A[i][0]-p,v=A[i][1]-q;
      if(max(q,q+v)<49 || min(q,q+v)>89)continue;
      for(let j=1;j<B.length;j++){
        const [h,k]=B[j-1];
        if(max(k,B[j][1])<min(q,q+v)||min(k,B[j][1])>max(q,q+v))continue;
        const m=B[j][0]-h,n=B[j][1]-k,d=u*n-v*m;
        if(!d)continue;
        const a=((h-p)*n-(k-q)*m)/d,b=((h-p)*v-(k-q)*u)/d;
        if(a>=0&&a<=1&&b>=0&&b<=1)return {x:p+a*u,y:q+a*v,f:(j-1+b)/(B.length-1)};
      }
    }
  }

  // Seven hand-drawn gestures. Reparametrize by arc length for even shuttle speed.
  const flying=[
    [[37,9],[42,22,27,36,13,43],[6,46.27,9,48.4,15,47],[21,45.6,33,41,40,38]],
    [[46,27],[45,38,25,55,15,63],[7.5,69,11,70.7,17,69],[23,67.3,34,62,40,59]],
    [[6,89],[21,92,33,74,49,71]],
    [[60,9],[68,9,80,16,76,23]],
    [[46,45],[65,45,85,23,110,28]],
    [[85,34],[89,44,77,67,66,78],[54,90,38,98,22,102]],
    [[49,53],[65,55,78,95,113,94]]
  ];
  function metric(path){
    const table=[],segments=path.length-1,step=100;let length=0;
    for(let k=0;k<segments;k++){
      const [x,y]=path[k].slice(-2),[a,b,c,d,h,j]=path[k+1];
      for(let q=k?1:0;q<=step;q++){
        const u=q/step,v=1-u;
        const X=x*v**3+3*a*u*v*v+3*c*v*u*u+h*u**3,Y=y*v**3+3*b*u*v*v+3*d*v*u*u+j*u**3;
        if(table.length)length+=hypot(X-table.at(-1).X,Y-table.at(-1).Y);
        table.push({X,Y,length});
      }
    }
    const at=t=>{
        let lo=0,hi=table.length-1;
        while(hi-lo>1){const m=(hi+lo)>>1;if(table[m].length<length*t)lo=m;else hi=m;}
        const l=table[lo],r=table[hi],v=(length*t-l.length)/(r.length-l.length);
        return [mix(l.X,r.X,v),mix(l.Y,r.Y,v)];
    };
    const coords=[];
    for(let q=0;q<=256;q++){
      const t=q/256,[x,y]=at(t),p=at(max(t-.024,0)),s=at(min(t+.024,1));
      const dx=s[0]-p[0],dy=s[1]-p[1],d=hypot(dx,dy);
      const bend=sat(d/(length*min(.024,t)+length*min(.024,1-t)));
      coords.push([x,y,-dy/d,dx/d,bend]);
    }
    return function(t){
      const u=sat(t)*256,k=min(Math.floor(u),255);
      return coords[k].map((v,j)=>mix(v,coords[k+1][j],u-k));
    };
  }
  const paths=flying.map(metric);
  const ink="#111";
  function weave(c,time){
    const a=T*time/8,shuttleTime=(time/4)%1;

    const n=3;
    const rail=(i,t,z)=>{
      const [x,y,nx,ny,bend]=paths[i](t);
      const phi=2*a-.96*i;
      const long=i>=5;
      const joint=long?exp(-sq((t-(i===5 ? 0.465:.365))/.204)):0;
      const short=i===3,back=i<2;
      const pressure=short ? 0.32+.8*sin(t*PI):
          back ? 0.45+.52*exp(-sq((t-.27)/.22))+.39*exp(-sq((t-.81)/.16)):
          i===2 ? 0.15+.88*exp(-sq((t-.3)/.36)):
          i===4 ? 0.15+.79*exp(-sq((t-.64)/.36))+.15*sin(PI*t):
          i===5 ? 0.16+.65*exp(-sq((t-.28)/.3))+.4*exp(-sq((t-.69)/.17)):
          .14+.4*exp(-sq((t-.30)/.23))+.91*exp(-sq((t-.76)/.17));
      const flutter=sin(6.6*t-phi+z*.35);
      const baseScale=(short?3.65:long?5.95:4.65)*pressure*(.96+.19*flutter);
      const atLoom=long?smooth(.04,.85,joint):0;
      const span=mix(baseScale,6.44+.71*cos(a*2-i),atLoom);
      const fan=back?1-.57*smooth(.51,.66,t):1;
      const wave=.69*z+.38*sin((short?3:7.4)*t-phi+2.34*z);

      const flow=(short ? 0.92:back?1.65:3.55)*sin(phi-5.9*t)*sin(PI*t)+.47*cos(a*3+5.2*t-.45*i);
      const turn=back?1-.67*exp(-sq((t-.62)/.125)):1;
      const normal=span*mix(wave,z,atLoom)*fan*pow(bend,3)*turn+flow*(1-.32*joint)*bend;
      const kick=(long?3.74:1.2)*sin(phi-2.5+z*.22)*t**4;
      const dx=1.15*sin(a-i*1.65+3*t),dy=1.16*cos(phi+4.4*t);
      const glint=pow(.5+.5*cos(5*t+2.5*z-2*a+.65*i),4);
      const weight=mix((.72+.37*pressure)*(1-.39*glint),1,atLoom)*(.80+.20*turn);
      const full=[x+nx*normal+ny*kick+dx,y+ny*normal-nx*kick+dy,weight];

      // Keep a quiet centre. Motion travels out to the free ends with a time lag.
      const lag=2*a-5.8*t+.98*z;
      const flutterPhase=a-1.48*i-3.3*t;
      const lift=sin(lag)+.38*sin(flutterPhase-.62*z);

      if(long){
        const left=i===5,root=left ? 0.628:.557;
        if(t<=root)return full;
        // Carry the ink tangent out of the woven section. The flicks are laid
        // out from that frame; no extra knot is introduced in the ribbon.
        const anchor=rail(i,root,z),q=(t-root)/(1-root),v=1-q;
        const p=rail(i,root-.035,z),ax=anchor[0]-p[0],ay=anchor[1]-p[1];
        const scale=(left?14:12)/max(hypot(ax,ay),.01);
        const direction=left?-1:1;
        const beat=a*2+(left?-.43:1.35);
        const tipX=left?14+4.1*cos(a+.81*z)+2*z:113-2.8*sin(a+.91*z)-.55*z;
        const tipY=left?102+5.2*cos(beat+.43*z)+1.55*z:87.5+6.1*sin(beat-.42*z)+1.43*z;
        const tangentX=tipX-direction*(left?16.5:14.2);
        const tangentY=tipY+(left?5.5:9.3)+(left?6.1:5.9)*sin(beat+1.8)+direction*(left?5.1:3.95)*z;
        const X=v**3*anchor[0]+3*q*v*v*(anchor[0]+ax*scale)+3*v*q*q*tangentX+q**3*tipX;
        const Y=v**3*anchor[1]+3*q*v*v*(anchor[1]+ay*scale)+3*v*q*q*tangentY+q**3*tipY;
        const swing=sin(q*PI)**2*(.64*sin(beat-4*q)+1.46*sin(beat-4*q+z*1.73));
        full[0]=X;full[1]=Y+swing;
        full[2]=mix(anchor[2],.62,smooth(.03,1,q))*(1-.18*sin(3*PI*q+beat+z)*sin(PI*q));
      }else{
        const taper=back?smooth(.6,1,t):smooth(.68,1,t);
        const amp=short ? 0.43:back ? 0.91:i===4 ? 0.87:1.24;
        const breeze=lift*amp*(.44+.56*sin(PI*t))*bend;
        full[0]+=nx*breeze;full[1]+=ny*breeze;
        if(i===4){
          full[0]+=taper*(1.7+2.2*sin(a+.5*z));
          full[1]+=taper*(-2+4.6*sin(2*a-5.91+.4*z)+z*1.4);
        }
        if(i===0)full[0]+=(1-t)**3*(2.4+3.65*sin(a*2-.9)+z*1.4);
        if(i===2)full[1]-=3.4*taper;
        full[2]*=(.81+.13*sin(PI*t))*(1-(short ? 0.3:.53)*taper);
      }
      return full;
    };
    const groups=[];
    for(let i=0;i<7;i++){
      const lines=[];
      for(let k=0;k<n;k++){
        const f=k/(n-1), z=2*f-1;
        const ph=a*2+f*5.2-i*.72;
        const lo=(i===3 ? 0.048:i>=5 ? 0.036:.074)*pow(.5+.5*sin(ph),2.4);
        const tailCut=i>=4 ? 0.062+.052*abs(z):i<2 ? 0.076:.09;
        const hi=1-tailCut*pow(.5+.5*cos(ph+.57),2.35);
        const pts=samples(t=>rail(i,t,z),lo,hi,100);
        const w=2.85;
        drawLine(c,pts,w,ink,.109);
        lines.push({lo,hi,pts,w,z});
      }
      groups.push(lines);
    }
    // A single filament travels from the second turn of 纟 into the crossing.
    const strand=groups[1][n-1],target=groups[6][1];
    const [x,y]=rail(1,strand.hi,strand.z),[X,Y]=rail(6,.145,target.z);
    const swing=sin(T*shuttleTime-.6);
    const shuttle=t=>{
      if(t<.19)return rail(1,mix(.68,strand.hi,t/.19),strand.z);
      if(t>.48)return rail(6,mix(.145,.97,(t-.48)/.52),target.z);
      const u=(t-.19)/.29,v=1-u;
      return [v**3*x+3*u*v*v*(x+8)+3*u*u*v*(X-7)+u**3*X,
                      v**3*y+3*u*v*v*(y-5)+3*u*u*v*(Y-4-6*swing)+u**3*Y];
    };
    const head=smooth(.02,.79,shuttleTime),tail=smooth(.39,.96,shuttleTime);
    const headAtCross=mix(.145,.97,sat((head-.48)/.52));
    if(head>tail){
        const pts=samples(shuttle,tail,head,150);
        drawLine(c,pts,2.15,ink,.11);
        if(pts.length){const [tx,ty]=pts.at(-1);
        const rad=smooth(.15,.34,head)*smooth(.96,.78,head)*1.62;
        c.beginPath();c.arc(tx,ty,rad,0,T);c.fillStyle=ink;c.fill();}
    }
    // Each pass reverses the over / under order at the nine intersections.
    for(let j=0;j<n;j++)for(let k=0;k<n;k++){
        const l=groups[5][j],r=groups[6][k];
        const cross=crossing(l.pts,r.pts);if(!cross)continue;
        const arrive=mix(r.lo,r.hi,cross.f),pass=smooth(arrive-.031,arrive+.031,headAtCross);
        const lift=Math.floor(time/4)%2?1-pass:pass;
        const top=((j+k)%2===0)===(lift<.5)?l:r;
        c.save();c.beginPath();c.arc(cross.x,cross.y,2.27,0,T);c.clip();
        c.globalCompositeOperation='destination-out';
        stroke(c,top.pts,top.w+1.97*abs(2*lift-1),ink);
        c.globalCompositeOperation='source-over';
        drawLine(c,top.pts,top.w,ink,.105);c.restore();
    }
  }

  // Do not run the renderer for background pages, hidden archive headers or
  // reduced motion. The SVG stays in the document until the first draw succeeds.
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 40;
  let nextFrame, lastTick = -interval, elapsed = 0, visible = true;

  function tick(now) {
    if (now - lastTick >= interval) {
      elapsed = (elapsed + Math.min(now - lastTick, 100)) % 8000;
      lastTick = now;
      context.clearRect(0, 0, 120, 120);
      weave(context, elapsed / 1000);
    }
    nextFrame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(nextFrame);
    if (motion.matches) {
      if (canvas.isConnected) canvas.replaceWith(image);
      return;
    }
    if (!visible || document.hidden) return;
    lastTick = performance.now() - interval;
    tick(performance.now());
    if (image.isConnected) image.replaceWith(canvas);
  }

  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (visible !== entry.isIntersecting) {
        visible = entry.isIntersecting;
        sync();
      }
    }).observe(image.parentElement);
  }
  sync();
})();

