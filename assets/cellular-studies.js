// 09. A family of closed curves guides the local automaton. Cells and the
// line samples use one coordinate system, including during damage and repair.
function petalDomain(s){
 const w=180,h=120,cells=new Uint8Array(w*h),age=new Uint8Array(w*h),target=new Uint8Array(w*h);
 const curves=[],phase=(s.rng()-.5)*.67+.32,lean=.055+.13*s.rng();
 const origin=60*w+90,count=13;
 const shape=mulberry32(s.seed^9236);
 const offset=s.seed===73?0:(s.seed%5-2)*.065+(shape()-.5)*.038;
 const warp=s.seed===73?0:(shape()-.5)*.38;
 for(let j=0;j<count;j++){
   const f=j/(count-1)-.5,path=[];
   const a=86+f*(23+s.spread*.19),b=129-f*(28+s.spread*.18);
   for(let n=0;n<=720;n++){
     const h=n*Math.PI/360;
     const first=h+f*(.32+.0035*s.detail+offset)+.08*Math.sin(h*3)+warp*Math.sin(2*h);
     const second=-2*h+phase+lean*Math.cos(h)+offset*Math.sin(3*h);
     const radius=1+offset*Math.cos(h+phase);
     const x=450+radius*(a*Math.cos(first)+b*Math.cos(second)),y=300+radius*(a*Math.sin(first)+b*Math.sin(second));
     const index=Math.floor(y/5)*w+Math.floor(x/5);
     const weight=j===0||j===count-1?2.85:1.34+.36*Math.cos(h*3+.6);
     path.push({x,y,index,weight});
     for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)target[index+dy*w+dx]=1;
   }
   curves.push(path);
 }
 // A small initial growth zone connects the central seed to the innermost ribs.
 for(let y=52;y<=68;y++)for(let x=82;x<=98;x++)if((x-90)**2+(y-60)**2<=49)target[y*w+x]=1;
 cells[origin]=1;age[origin]=1;
 return {w,h,cells,age,target,petals:[curves],damageEvents:0};
}


function drawPetals(c,s,palette,mini){
 const d=s.data;
 c.lineCap='round';c.lineJoin='round';
 for(const curves of d.petals){
   for(let k=0;k<curves.length;k++){
     const path=curves[k],edge=k===0||k===curves.length-1;
     if(mini&&!edge&&k%2===0)continue;
     c.strokeStyle=palette.strong;
     let width=-1,opacity=-1;
     for(let i=1;i<path.length;i++){
       const a=path[i-1],b=path[i],age=Math.min(d.age[a.index],d.age[b.index]);
       if(!age){if(width>0)c.stroke();width=-1;continue}
       const intensity=Math.min(1,.22+age/32);
       const next=Math.round(b.weight*4)/4*(mini?1.66:1);
       if(width!==next||opacity!==intensity){
         if(width>0)c.stroke();
         width=next;opacity=intensity;
         c.beginPath();c.moveTo(a.x,a.y);c.lineWidth=width;
         c.globalAlpha=opacity*(edge?1:.86);
       }
       c.lineTo(b.x,b.y);
     }
     if(width>0)c.stroke();
   }
 }
 if(!mini){
   c.fillStyle=palette.strong;
   for(let i=0;i<d.cells.length;i++)if(d.cells[i]&&d.age[i]<15){
     c.globalAlpha=.45*(1-d.age[i]/16);
     c.beginPath();c.arc((i%d.w+.5)*5,(Math.floor(i/d.w)+.5)*5,1.65,0,Math.PI*2);c.fill();
   }
 }
 c.globalAlpha=1;
}

// 10. Growth uses six-neighbour occupancy within a bounded gyroid network.
// The viewing direction is the z axis, also used for the jewellery field.
const boneSide=41,bonePlane=boneSide*boneSide;
function boneDomain(s){
 const size=bonePlane*boneSide,mid=(size-1)/2,allowed=new Uint8Array(size);
 const shape=mulberry32(s.seed^849);
 const mode=s.seed===73?0:(s.seed%5-2)*.48+(shape()-.5)*.26;
 const shift=s.seed===73?0:shape()-.5;
 const scale=12.2+.04*s.spread,depth=8.2+s.detail*.04,frequency=(6.45+mode)/scale;
 const phase=(s.rng()-.5)*.18;
 for(let z=-16;z<=16;z++)for(let y=-17;y<=17;y++)for(let x=-18;x<=18;x++){
   const r=(x/(scale*1.04))**2+(y/scale)**2+(z/depth)**2;
   if(r>1)continue;
   const a=x*frequency+.13*Math.sin(y*.30)+.65,b=y*frequency+.12*Math.sin(x*.31)+.46;
   const angle=-.32+phase+shift*.72,co=Math.cos(angle),si=Math.sin(angle);
   const X=a*co+b*si,Y=b*co-a*si,Z=z*frequency+.13+shift*.7+.17*mode*Math.sin(y*.26);
   const gyroid=Math.sin(X)*Math.cos(Y)+Math.sin(Y)*Math.cos(Z)+Math.sin(Z)*Math.cos(X);
   if(gyroid>.31+.047*mode+.47*r**4)allowed[mid+x+y*boneSide+z*bonePlane]=1;
 }
 const live=new Uint8Array(size),born=new Uint16Array(size);
 live[mid]=1;
 return {allowed,live,born,scale:Math.min(19,274/scale),front:[mid],points:[[0,0,0]],mid,stamp:new Uint16Array(size)};
}
function advanceVoxels(s){
 const d=s.data,offsets=[-1,1,-boneSide,boneSide,-bonePlane,bonePlane];
 const candidates=[],dead=[],births=[],step=s.iteration+1;
 for(const i of d.front){
   let count=0;
   for(const off of offsets){
     const j=i+off;
     if(d.live[j])count++;
     else if(d.allowed[j]&&d.stamp[j]!==step){candidates.push(j);d.stamp[j]=step}
   }
   if(i!==d.mid&&count===1&&step-d.born[i]>3&&s.rng()<.075)dead.push(i);
 }
 for(const i of candidates){
   let n=0;for(const off of offsets)n+=d.live[i+off];
   if(s.rng()<.078+s.density*.00124+.075*(n-1))births.push(i);
 }
 if(d.front.length===1&&!births.length&&candidates.length)births.push(candidates[0]);
 for(const i of dead)d.live[i]=0;
 for(const i of births){d.live[i]=1;d.born[i]=step}
 d.front=d.front.filter(i=>d.live[i]).concat(births);
 d.points=d.front.map(i=>[i%boneSide-20,Math.floor(i/boneSide)%boneSide-20,Math.floor(i/bonePlane)-20]);
 s.running=step<101;
}


// Extract the foremost threshold crossing of the smoothed volume at each
// screen sample. The depth buffer keeps hidden lines out of the cutouts.
const shellSurface=(()=>{
 const N=boneSide,Z=bonePlane,volume=new Float32Array(N*Z),tmp=new Float32Array(N*Z);
 const buffer=document.createElement('canvas'),g=buffer.getContext('2d');
 let size=0,pixels,depth,last=null;
 function smooth(step){
   for(let i=step;i<volume.length-step;i++)tmp[i]=.5*volume[i]+.25*(volume[i-step]+volume[i+step]);
   volume.set(tmp);
 }
 function build(d,tick,mini,fg){
   const res=mini?10:20,W=res*38;
   if(size!==W){
     buffer.width=buffer.height=size=W;
     pixels=g.createImageData(W,W);depth=new Float32Array(W*W);
   }
   volume.fill(0);tmp.fill(0);depth.fill(0);pixels.data.fill(0);
   for(const i of d.front)volume[i]=Math.min(1,(tick-d.born[i]+1)*.36);
   for(let k=0;k<3;k++){smooth(1);smooth(N);smooth(Z)}
   const iso=.38;
   for(let y=1;y<N-2;y++)for(let x=1;x<N-2;x++){
     const origin=x+y*N;
     const planes=[];
     for(let i=origin+(N-2)*Z;i>origin+Z;i-=Z){
       if(volume[i]>=iso||volume[i+1]>=iso||volume[i+N]>=iso||volume[i+N+1]>=iso)planes.push(i);
     }
     if(!planes.length)continue;
     for(let j=0;j<res;j++)for(let k=0;k<res;k++){
       const px=(x-1)*res+k,py=(y-1)*res+j,pos=py*W+px;
       const u=k/res,v=j/res,a=(1-u)*(1-v),b=u*(1-v),c=v*(1-u),e=v*u;
       for(let m=0;m<planes.length;m++){
         const i=planes[m];
         const p=volume[i]*a+volume[i+1]*b+volume[i+N]*c+volume[i+N+1]*e;
         if(p<iso)continue;
         const h=i+Z,q=volume[h]*a+volume[h+1]*b+volume[h+N]*c+volume[h+N+1]*e;
         const t=(p-iso)/Math.max(.000001,p-q);
         depth[pos]=(i-origin)/Z+t;
         break;
       }
     }
   }
   // Oblique sections across the visible surface. Local derivatives keep
   // each section a single ink stroke as the sheet turns away from the eye.
   const img=pixels.data, color=parseInt(fg.slice(1),16);
   const spacing=mini?2.12:1.12;
   const radius=mini?1.50:1.04;
   for(let i=0;i<depth.length;i++){
     const z=depth[i];if(!z)continue;
     const l=depth[i-1],r=depth[i+1],t=depth[i-W],b=depth[i+W];
     const edge=!l||!r||!t||!b||z-Math.min(l,r,t,b)>1.25;
     const rim=z-Math.min(depth[i-2],depth[i+2],depth[i-2*W],depth[i+2*W])>2;
     const dx=Math.abs(r-l)>1.2?0:(r-l)*res/2;
     const dy=Math.abs(b-t)>1.2?0:(b-t)*res/2;
     const x=(i%W)/res-19,y=Math.floor(i/W)/res-19;
     const slice=(.68*z+.34*x+.94*y)/spacing;
     const slope=Math.hypot(.68*dx+.34,.68*dy+.94);
     const dist=Math.abs(slice-Math.round(slice))*spacing*res/Math.max(.02,Math.min(slope,3.6));
     let opacity=edge?1:Math.min(1,Math.max(rim?.86:0,radius+.45-dist));
     if(!opacity)continue;
     img[4*i]=color>>16;img[4*i+1]=(color>>8)&255;img[4*i+2]=color&255;img[4*i+3]=opacity*255;
   }

   g.putImageData(pixels,0,0);
 }
 return (ctx,s,ink,mini)=>{
   if(!last||last.d!==s.data||last.tick!==s.iteration||last.mini!==mini||last.ink!==ink){
     build(s.data,s.iteration,mini,ink);last={d:s.data,tick:s.iteration,mini,ink};
   }
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   const width=38*s.data.scale;ctx.drawImage(buffer,450-width/2,300-width/2,width,width);
   if(s.data.front.length<32){
     ctx.fillStyle=ink;
     for(const [x,y] of s.data.points){ctx.beginPath();ctx.arc(450+x*s.data.scale,300+y*s.data.scale,5,0,Math.PI*2);ctx.fill()}
   }
 };
})();
