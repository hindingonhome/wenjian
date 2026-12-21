// Study 11.  The orthographic map only holds the foremost sample per ray.
// Height transformations are monotone along each ray, including at the back.
function reliefStudy(s){
  const levels=Math.round(6+.22*s.density),gamma=Math.pow(2,(55-s.spread)/96);
  const scale=1+(s.detail-55)*.0075;
  const relief={levels,gamma,scale,terrace:(s.density-55)/88,seed:s.seed,phase:s.rng()*Math.PI*2,range:scale*(s.seed===73?1:1.098)};
  return relief;
}
function heightSample(d,u,v,q){
  const a=d.seed===73?0:Math.sin(9.8*u+3.4*v+d.phase)*Math.sin(9.3*v-2*u+2*d.phase)*.36;
  const h=Math.pow(Math.max(0,Math.min(1,q)),d.gamma+a),period=Math.PI*2*d.levels;
  return d.scale*(h-d.terrace*Math.sin(period*h)/period)*(1+.27*a);
}
function raisedHeight(t,h,range){
  // Smoothly lift the active contour. Retain a strictly positive depth gradient.
  const e=t*(range+.08)-.04, x=Math.min(.08,Math.max(0,h-e+.04));
  if(t>=1)return h;
  return .15*h+.85*(Math.min(h,e+.04)-x*x/.16);
}
// Trace each level once at subpixel precision. Using a nearest-level threshold
// per pixel gives broken lines on the steep walls of this terraced model.
function reliefContours(values,w,h,levels){
  const layers=[];
  for(let z=0;z<levels;z++){
    const height=z/levels,path=new Path2D();
    for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){
      const at=j*w+i,a=values[at],b=values[at+1],c=values[at+w+1],d=values[at+w];
      if(z&&Math.min(a,b,c,d)<0)continue;
      let start=true;
      const put=(x,y)=>{if(start)path.moveTo(x,y);else path.lineTo(x,y);start=!start};
      if((a>height)!==(b>height))put(i+(height-a)/(b-a),j);
      if((b>height)!==(c>height))put(i+1,j+(height-b)/(c-b));
      if((c>height)!==(d>height))put(i+(height-d)/(c-d),j+1);
      if((a>height)!==(d>height))put(i,j+(height-a)/(d-a));
    }
    layers.push({height,path});
  }
  return layers;
}
function drawRelief(ctx,s,p,mini){
  const d=s.data,w=512,h=274;
  if(!d.image){
    const raw=atob(window.atelier.mountain.profile);
    const cv=d.image=document.createElement('canvas');cv.width=w;cv.height=h;
    d.gray=new Float32Array(w*h);
    for(let i=0;i<raw.length;i++){
      const g=raw.charCodeAt(i);
      d.gray[i]=g?heightSample(d,i%w/w,Math.floor(i/w)/h,(g-1)/254):-1;
    }
    d.isolines=reliefContours(d.gray,w,h,mini?9:d.levels);
    d.ctx=cv.getContext('2d');
    d.pixels=d.ctx.createImageData(w,h);
  }
  const t=s.iteration/300,data=d.pixels.data,dark=p.bg===graphPalettes.dark.bg;
  for(let i=0;i<w*h;i++){
    const g=d.gray[i];if(g<0)continue;
    const height=raisedHeight(t,g,d.range);
    const threshold=Math.min(1,Math.max(0,(t*d.range-g+.12)*6));
    let lum=Math.max(30,Math.min(246,62+183*height));
    lum=(dark?44:222)*(1-threshold)+threshold*(dark?lum*.86+16:lum);
    data[i*4]=data[i*4+1]=data[i*4+2]=lum;
    data[i*4+3]=255;
  }
  d.ctx.putImageData(d.pixels,0,0);
  if(!mini)ctx.drawImage(d.image,54,88,792,424);
  ctx.save();ctx.translate(54.77,88.77);ctx.scale(792/w,424/h);
  ctx.strokeStyle=p.strong;
  for(const {height,path} of d.isolines){
    const k=Math.min(1,Math.max(0,(t*d.range-height+.065)*11));
    ctx.globalAlpha=height===0?.85:mini?.06+k*.88:.08+k*.46;
    ctx.lineWidth=mini?1.45:height===0?.99:.64;
    ctx.stroke(path);
  }
  ctx.restore();
}
function sculptRelief(p,f,heat,gain){
  const {geo,base,xyz}=p,colors=geo.attributes.color.array;
  const depth=p.size.z,t=f.step/300;
  if(p.lastMap!==f.relief){
    p.lastMap=f.relief;p.elevations=new Float32Array(base.length/3);
    for(let j=0,i=0;i<base.length;i+=3,j++){
      p.elevations[j]=heightSample(f.relief,.5+base[i]/p.size.x,.5-base[i+1]/p.size.y,.5+base[i+2]/depth);
    }
  }
  let peak=0;
  const original=f.relief.seed===73&&f.relief.gamma===1&&f.relief.scale===1&&f.relief.terrace===0;
  for(let j=0,i=2;i<base.length;i+=3,j++){
    const delta=(original&&t===1)?0:gain*((raisedHeight(t,p.elevations[j],f.relief.range)-.5)*depth-base[i]);
    xyz[i]=base[i]+delta;
    peak=Math.max(peak,Math.abs(delta));
    if(heat){
      const v=Math.min(1,Math.abs(delta));
      colors[i-2]=.025+v*.96;colors[i-1]=.105+.46*v;colors[i]=.19-.14*v;
    }
  }
  p.peak=peak;p.mesh.material=heat?p.material:p.mat;
  if(heat)geo.attributes.color.needsUpdate=true;
  geo.attributes.position.needsUpdate=true;
  geo.computeVertexNormals();
}
