(() => {
  const el=id=>document.getElementById(id);
  const params=new URLSearchParams(location.search);
  const index=Math.max(0,archive.findIndex(a=>a.id===params.get('study')));
  const item=archive[index], id=item.id, num=n=>String(n+1).padStart(2,'0');
  const special={
    mountain:['山形首饰','从所提供的 STL 正面投影，沿山脊提取等高线。约 8.4% 的有效采样位置有四个或更多表面交点。下方模型保留了单张高度图无法记录的重叠层次。'],
    venation:['琥珀叶肉','沿叶柄向上，侧脉从主脉陆续分出，细脉之间渐渐铺满透光的琥珀色叶肉。','amber-leaf'],
    colonization:['银色分枝','从舒展的根颈向上，主干弯向空处。转到侧面，可以看到细枝如何在不同深度间展开。','silver-branch'],
    dla:['蕨状铜','从同一根部伸出的晶脊向前后错开。观察侧枝出现的次序和枝端逐渐增厚的晶面。','fern-copper']
  };
  const study=window.editions[id], [title,story,slug]=special[id]||[study.title,study.story];
  const url=id==='mountain'?'assets/editions/view.html?id=mountain&jewel&v=28':slug?'assets/'+slug+'.html':'assets/editions/view.html?id='+id;
  const link=(parent,label,href,blank=false)=>{
    const a=document.createElement('a');
    a.textContent=label;a.href=href;
    if(blank){a.target='_blank';a.rel='noopener'}
    parent.append(a);return a;
  };
  const nav=document.querySelector('nav');
  const path=i=>'archive.html?study='+archive[(i+archive.length)%archive.length].id;
  archive.forEach((a,i)=>{
    const row=link(nav,'',path(i));
    const icon=new Image();
    icon.src='assets/plates/'+a.id+'.webp?v=26';icon.alt='';
    row.append(seriesTitle(a,num(i)),icon);
    if(i===index){row.setAttribute('aria-current','true');row.href=location.href}
  });
  const current=nav.children[index];
  if(nav.scrollWidth>nav.clientWidth)nav.scrollLeft=current.offsetLeft-nav.clientWidth/2+current.offsetWidth/2;
  else nav.scrollTop=Math.max(0,current.offsetTop-nav.clientHeight+current.offsetHeight);
  document.querySelector('.title').prepend(seriesTitle(item,num(index),'h1'));
  document.title=title+' · 实验档案 · 纹间';
  el('story').textContent=story;
  const us=params.get('us');
  const base='index.html?study='+id;
  const ring=base+(id==='reaction'?'&piece=reaction':'')+(['selforg','reaction','gca'].includes(id)&&['6','9'].includes(us)?'&us='+us:'')+'#print-studies';
  const reef=base+'&piece=reef#print-studies';
  const frond=base+'&piece=frond'+(['6','9'].includes(us)?'&us='+us:'')+'#print-studies';
  const isFrond=id==='lsystem'&&params.get('piece')==='frond';
  el('home').href=isFrond?frond:id==='reaction'&&params.get('piece')==='reef'?reef:ring;
  const name=window.jewelry[id]?.jewel||'脉影胸针';
  const pendant=id==='reaction'&&params.get('piece')==='reef';
  el('home').textContent=isFrond?'合蕨对戒':pendant?'叠潮挂件':name;
  if(id==='reaction'){
    const cuff=base+'&piece=bangle#print-studies';
    const showCuff=!pendant&&params.get('piece')!=='reaction'&&!us;
    if(showCuff){el('home').href=cuff;el('home').textContent='洄纹手镯'}
    else link(el('works'),'洄纹手镯',cuff);
    if(showCuff||pendant)link(el('works'),name,ring);
    if(!pendant)link(el('works'),'叠潮挂件',reef);
  }
  else if(id==='lsystem')link(el('works'),isFrond?name:'合蕨对戒',isFrond?ring:frond);
  else if(id==='physarum'){
    const neck=base+'&piece=estuary&view=1#print-studies';
    if(params.get('piece')==='estuary'){
      el('home').href=neck;el('home').textContent=window.jewelry.estuary.jewel;
      link(el('works'),name,ring);
    }else link(el('works'),window.jewelry.estuary.jewel,neck);
  }else el('works').remove();
  el('sources').href='references.html#ref-'+num(index);
  el('paper').textContent=item.source+' · '+item.year+'　';
  link(el('paper'),'原文',item.url,true);
  const file=(label,href)=>link(el('files'),label,href,true);
  link(el('files'),'二维实验',base+'#laboratory');

  file('独立观看',url);
  const frame=document.createElement('iframe');
  frame.title=title+(id==='mountain'?' · 原始形态':' · 生长实验');frame.src=url;
  if(id==='mountain'){
    file('原始 STL · ZIP','assets/editions/atelier/mountain.stl.zip').download='山形首饰.stl.zip';
    file('正面高度图 · 16 位 PNG','assets/editions/atelier/mountain-height16.png').download='山形首饰-正面高度图.png';
  }
  if(study){
    file('生长阶段','assets/editions/files/'+id+'.jpg');
    const save=document.createElement('button');save.textContent='保存当前画面';
    save.onclick=()=>frame.contentWindow.postMessage({type:'wenjian-snapshot'},'*');
    el('files').append(save);
  }
  if(id==='reaction'){
    file('器身 STL · ZIP','assets/editions/tidal-vessel.stl.zip');
    file('器身 A1 切片','assets/editions/files/tidal-vessel-A1.3mf');
    file('早期青瓷 STL · ZIP','assets/tidal-celadon/Tidal-Celadon.stl.zip');
    file('早期青瓷 A1 切片','assets/tidal-celadon/Tidal-Celadon-A1.3mf');
  }
  if(id==='neuralca')file('海扇 GLB','assets/editions/files/SeaFan.glb');
  if(id==='dla')link(el('files'),'自然铜标本','references.html#ref-copper');
  const root=document.documentElement,key='growth-atlas-theme';
  try{if(localStorage.getItem(key)==='dark')root.dataset.theme='dark'}catch{}
  function sync(){
    const theme=root.dataset.theme;
    el('theme').setAttribute('aria-pressed',String(theme==='dark'));
    frame.contentWindow.postMessage({type:'wenjian-theme',theme},'*');
  }
  frame.onload=sync;
  el('stage').append(frame);
  el('theme').onclick=()=>{
    root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
    try{localStorage.setItem(key,root.dataset.theme)}catch{}
    sync();
  };
  el('focusMode').onclick=()=>{
    const focus=document.body.classList.toggle('focus');
    el('focusMode').textContent=focus?'退出专注':'专注观看';
    window.scrollTo(0,0);
  };
  addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('focus'))el('focusMode').click()});
})();
