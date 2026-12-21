// Keep each model's own clock, renderer and control bindings.
(() => {
  if(new URLSearchParams(location.search).has('jewel') || document.body.classList.contains('jewel')) return;
  const get=id=>document.getElementById(id);
  const branch=!!get('front-view');
  const bar=branch?document.querySelector('.controls'):document.querySelector('footer');
  const stage=get('stage')||document.querySelector('main');
  const attr=get('stage')?'data-angle':'data-view';
  const views=document.createElement('div'),playback=document.createElement('div');
  document.body.classList.add('growth-view');
  stage.classList.add('growth-stage');
  bar.classList.add('growth-bar');
  views.className='jewel-views';
  views.setAttribute('role','group');views.setAttribute('aria-label','观察角度');
  for(const [deg,id,title] of [[0,'front','正面'],[45,'oblique','斜侧'],[90,'side','侧面'],[180,'back','背面']]){
    const button=(branch?get(id+'-view'):document.querySelector('['+attr+'="'+deg+'"]'))||document.createElement('button');
    button.type='button';button.textContent=title;button.title=title+' '+deg+'°';
    if(branch)button.id=id+'-view';
    else button.setAttribute(attr,deg);
    button.setAttribute('aria-pressed',String(deg===0));
    views.append(button);
  }
  const spin=get('spin')||get('rotate');
  spin.setAttribute('aria-pressed','false');
  if(branch){
    views.addEventListener('click',e=>{
      for(const b of views.querySelectorAll('button:not(#rotate)'))b.setAttribute('aria-pressed',String(b===e.target));
    });
    stage.addEventListener('pointerdown',()=>views.querySelectorAll('button:not(#rotate)').forEach(b=>b.setAttribute('aria-pressed','false')));
    stage.append(get('phase'));
  }
  views.append(spin);
  playback.className='growth-playback';
  const label=bar.querySelector('label');
  for(const n of [...label.childNodes])if(n.nodeType===3)n.remove();
  label.querySelector('input').setAttribute('aria-label','生长进度');
  get('replay').textContent='重播';get('complete').textContent='成形';
  const play=get('play'),replay=get('replay');
  playback.append(play,replay,get('complete'),label);
  function syncReplay(){replay.hidden=play.textContent.trim()==='重播'}
  new MutationObserver(syncReplay).observe(play,{childList:true,subtree:true,characterData:true});
  syncReplay();
  const hint=document.createElement('small');
  hint.textContent='拖动旋转 · 滚轮或双指缩放';
  // Retain other nodes for the individual bundles' export and reset handlers.
  for(const child of bar.children)child.hidden=true;
  bar.append(views,playback,hint);
  if(get('stage')) window.addEventListener('message',e=>{
    if(e.source===parent&&e.data?.type==='wenjian-theme'&&['light','dark'].includes(e.data.theme))document.documentElement.dataset.theme=e.data.theme;
  });
})();
