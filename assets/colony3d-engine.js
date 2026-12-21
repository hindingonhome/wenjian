/* Space colonization in XYZ. Independent educational translation of Runions et al. (2007). */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WenJianColony3D=api})(globalThis,()=>{
 function random(seed){let s=seed>>>0;return()=>{s+=0x6D2B79F5;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
 function generate(options={}){const seed=Number(options.seed)||73, density=Number(options.density)||55,spread=Number(options.spread)||55,detail=Number(options.detail)||55,rng=random(seed);const points=[];const total=Math.round(170+density*4.1),step=.075,influence=.32+spread*.0045,kill=.065+detail*.00065;
  // An art-directed fan envelope: spatial targets, not a prescribed branching topology.
  const sway=(rng()-.5)*.12;
  while(points.length<total){const angle=(rng()*2-1)*1.22,r=.38+Math.sqrt(rng())*1.84;const x=Math.sin(angle)*r*.66*(1+.08*Math.sin(angle*3)),y=-1.25+Math.cos(angle)*r,z=Math.sin(angle*2.1+sway)*.19*(r/2.2)+(rng()-.5)*.24;points.push({x:x+sway*r*.2,y,z})}
  const initialPoints=points.map(p=>({...p}));const nodes=[{x:0,y:-1.28,z:0,parent:-1,birth:0}],dist2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2;let remaining=points,stalled=0;
  for(let iteration=1;iteration<135&&remaining.length&&nodes.length<1650;iteration++){const vectors=new Map();let closest=Infinity,nearPoint,nearIndex=0;const survivors=[];
   for(const p of remaining){let best=Infinity,index=-1;for(let i=0;i<nodes.length;i++){const d=dist2(p,nodes[i]);if(d<best){best=d;index=i}}if(best<closest){closest=best;nearPoint=p;nearIndex=index}if(best<kill*kill)continue;survivors.push(p);if(best<influence*influence){const n=nodes[index],d=Math.sqrt(best);const v=vectors.get(index)||{x:0,y:0,z:0,count:0};v.x+=(p.x-n.x)/d;v.y+=(p.y-n.y)/d;v.z+=(p.z-n.z)/d;v.count++;vectors.set(index,v)}}
   remaining=survivors;const added=[];for(const [parent,v]of vectors){const p=nodes[parent],prev=p.parent>=0?nodes[p.parent]:{x:p.x,y:p.y-step,z:p.z};const x=v.x/v.count+(p.x-prev.x)/step*.24,y=v.y/v.count+(p.y-prev.y)/step*.24,z=v.z/v.count+(p.z-prev.z)/step*.24,l=Math.hypot(x,y,z);if(l<.0001)continue;const n={x:p.x+x/l*step,y:p.y+y/l*step,z:p.z+z/l*step,parent,birth:iteration};if(!nodes.some(q=>dist2(n,q)<step*step*.26))added.push(n)}
   if(!added.length){if(!vectors.size&&nearPoint&&iteration<25){const p=nodes[nearIndex],l=Math.sqrt(closest);added.push({x:p.x+(nearPoint.x-p.x)/l*step,y:p.y+(nearPoint.y-p.y)/l*step,z:p.z+(nearPoint.z-p.z)/l*step,parent:nearIndex,birth:iteration})}else if(++stalled>3)break}else stalled=0;nodes.push(...added.slice(0,1650-nodes.length));
  }
  const descendants=new Array(nodes.length).fill(0);for(let i=nodes.length-1;i>0;i--)descendants[nodes[i].parent]+=1+descendants[i];const lastBirth=Math.max(...nodes.map(n=>n.birth),1);nodes.forEach((n,i)=>{n.radius=Math.min(.079,.008+Math.pow(descendants[i],.43)*.0047);n.time=n.birth/lastBirth});return{seed,density,spread,detail,nodes,attractors:initialPoints,remaining:remaining.length,version:'colony3d-0.1.0',mechanism:'nearest attractor directions; fixed-length extension; proximity removal'};
 }
 return {generate}
});
