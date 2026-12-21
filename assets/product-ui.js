/* Product navigation and presentation. The research engines keep their coordinates. */
(() => {
  const byId=id=>document.getElementById(id);
  const menu=byId('algorithm-menu'),trigger=byId('algorithm-menu-trigger'),scrim=byId('algorithm-menu-scrim');
  const grid=byId('algorithm-menu-grid');document.body.append(byId('history-drawer'),byId('live-controls'));
  archive.forEach((item,i)=>{
    const choice=document.createElement('button');
    choice.type='button';choice.className='algorithm-choice';
    choice.dataset.algorithm=item.id;
    const motion=document.createElement('span');
    motion.className='study-motion';motion.setAttribute('aria-hidden','true');
    motion.style.backgroundImage='url(assets/plates/'+item.id+'-steps.webp?v=26)';
    motion.style.setProperty('--offset',-(1.55+(i*1.71)%3.15)+'s');
    choice.append(motion,seriesTitle(item,String(i+1).padStart(2,'0')));
    grid.append(choice);
  });
  let leaveTimer,lastPanelTrigger,hoverOpened=false;
  function setMenu(open,focus=false){if(open)closePanels();else hoverOpened=false;clearTimeout(leaveTimer);menu.open=open;trigger.setAttribute('aria-expanded',String(open));scrim.hidden=!open;if(!open&&focus)trigger.focus({preventScroll:true})}
  menu.addEventListener('toggle',()=>{scrim.hidden=!menu.open;trigger.setAttribute('aria-expanded',String(menu.open))});
  menu.addEventListener('pointerenter',event=>{
    if(event.pointerType!=='mouse')return;
    clearTimeout(leaveTimer);
    if(!menu.open){hoverOpened=true;setMenu(true)}
  });
  trigger.addEventListener('click',event=>{
    event.preventDefault();
    const open=hoverOpened||!menu.open;
    hoverOpened=false;
    setMenu(open);
  });
  menu.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse')leaveTimer=setTimeout(()=>{if(!menu.contains(document.activeElement))setMenu(false)},180)});
  scrim.addEventListener('click',()=>setMenu(false,true));
  function closePanels(focus=false){byId('history-drawer').hidden=true;byId('live-controls').hidden=true;byId('history-toggle').setAttribute('aria-expanded','false');byId('parameters-toggle').setAttribute('aria-expanded','false');if(focus)lastPanelTrigger?.focus({preventScroll:true})}
  function togglePanel(id,button){const open=byId(id).hidden;closePanels();byId(id).hidden=!open;button.setAttribute('aria-expanded',String(open));setMenu(false);if(open)byId(id).querySelector('button,input')?.focus({preventScroll:true})}
  byId('history-toggle').addEventListener('click',()=>togglePanel('history-drawer',byId('history-toggle')));
  byId('parameters-toggle').addEventListener('click',()=>togglePanel('live-controls',byId('parameters-toggle')));
  document.querySelectorAll('[data-close-panel]').forEach(button=>button.addEventListener('click',()=>closePanels(true)));
  grid.addEventListener('click',event=>{
    const button=event.target.closest('button[data-algorithm]');
    if(!button)return;
    // Choose the section before switching, since the previous viewer may change height.
    const current=['print-studies'].map(byId).find(section=>{
      const rect=section.getBoundingClientRect();
      return rect.top<=innerHeight*.5 && rect.bottom>innerHeight*.5;
    }) || byId('laboratory');
    selectStudy(button.dataset.algorithm);
    closePanels();setMenu(false,true);sync();
    if(current.id==='print-studies' && window.focusSeries){
      window.focusSeries(button.dataset.algorithm,motionPref.matches?'instant':'smooth');
      return;
    }
    current.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
  grid.addEventListener('keydown',event=>{const buttons=[...grid.querySelectorAll('button')],index=buttons.indexOf(document.activeElement);if(index<0)return;const columns=getComputedStyle(grid).gridTemplateColumns.split(' ').length;let next=index;
    if(event.key==='ArrowRight')next++;else if(event.key==='ArrowLeft')next--;else if(event.key==='ArrowDown')next+=columns;else if(event.key==='ArrowUp')next-=columns;else if(event.key==='Home')next=0;else if(event.key==='End')next=buttons.length-1;else return;
    event.preventDefault();buttons[Math.max(0,Math.min(buttons.length-1,next))].focus();
  });
  document.addEventListener('keydown',event=>{if(event.key==='Escape'){if(menu.open)setMenu(false,true);else if(!byId('history-drawer').hidden||!byId('live-controls').hidden)closePanels(true)}});
  document.addEventListener('click',event=>{if(menu.open&&!menu.contains(event.target))setMenu(false);if(!byId('history-drawer').contains(event.target)&&!byId('live-controls').contains(event.target)&&!event.target.closest('#history-toggle,#parameters-toggle'))closePanels()});
  const ranges=[['point-count','count-value','density-label'],['influence','influence-value','spread-label'],['kill','kill-value','detail-label'],['speed','speed-value','speed-label']];
  function decorate(range){range.style.setProperty('--range-fill',`${100*(Number(range.value)-Number(range.min))/(Number(range.max)-Number(range.min))}%`)}
  for(const [rangeId,valueId,labelId]of ranges){const range=byId(rangeId),number=byId(valueId);range.setAttribute('aria-labelledby',labelId);range.addEventListener('input',()=>{number.value=range.value;decorate(range)});
    number.addEventListener('change',()=>{const value=Number(number.value);number.value=String(Math.max(Number(range.min),Math.min(Number(range.max),Number.isFinite(value)?Math.round(value):Number(range.value))));range.value=number.value;range.dispatchEvent(new Event('input',{bubbles:true}))});
    number.addEventListener('keydown',event=>{if(event.key==='Enter'){number.blur()}if(event.key==='Escape'){number.value=range.value;number.blur()}});
  }
  let previousId;
  function sync(){const item=archive.find(item=>item.id===selectedId);const changed=previousId!==selectedId;
    if(changed){byId('nav-algorithm-name').textContent=item.name;document.title=item.name+' · 纹间';grid.querySelectorAll('[data-algorithm]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.algorithm===selectedId)));closePanels();previousId=selectedId}
    const historyLabel=currentHistory().length+' / 5';if(byId('history-toggle-count').textContent!==historyLabel)byId('history-toggle-count').textContent=historyLabel;
    for(const [rangeId,valueId,labelId]of ranges){const range=byId(rangeId),number=byId(valueId);if(document.activeElement!==number&&number.value!==range.value)number.value=range.value;if(changed)number.setAttribute('aria-label',byId(labelId).textContent+'数值');decorate(range)}
  }
  window.productUI={sync,closePanels,setMenu};
  // Adapt physical pixels, keeping algorithm geometry and results unchanged.
  render=(alpha=1)=>{const pageWidth=document.documentElement.clientWidth+'px';if(document.documentElement.style.getPropertyValue('--page-width')!==pageWidth)document.documentElement.style.setProperty('--page-width',pageWidth);const rect=canvas.getBoundingClientRect();if(rect.width<1||rect.height<1)return;const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(8000000/(rect.width*rect.height)));const width=Math.round(rect.width*ratio),height=Math.round(rect.height*ratio);if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;
    ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=drawingColors.bg;ctx.fillRect(0,0,width,height);const scale=Math.min(width/900,height/600)*.95;ctx.setTransform(scale,0,0,scale,(width-900*scale)/2,(height-600*scale)/2);drawStudy(ctx,state,alpha);ctx.setTransform(1,0,0,1,0,0);
  };
  // Breakout width must follow resize immediately, even while a hidden window delays animation frames.
  let resizePending=false;const resize=()=>{document.documentElement.style.setProperty('--page-width',document.documentElement.clientWidth+'px');if(resizePending)return;resizePending=true;requestAnimationFrame(()=>{resizePending=false;render()})};
  const observer=new ResizeObserver(resize);observer.observe(canvas);window.addEventListener('resize',resize);
  sync();render();
})();

// Both controls select the same study. The amber frame has its own material viewer.
(() => {
  const byId = id => document.getElementById(id);
  const options = byId('print-options');
  const viewer = byId('edition-jewel');
  // Keep the lower production renderer dormant while browsing simulations.
  // Rapid study changes should only open the final selected model.
  let inRange=false, viewerTimer;
  function scheduleViewer(){
    clearTimeout(viewerTimer);
    if(byId('work-focus').hidden||!inRange||!viewer.dataset.src||viewer.closest('[hidden]'))return;
    viewerTimer=setTimeout(()=>{
      if(viewer.getAttribute('src')!==viewer.dataset.src)viewer.src=viewer.dataset.src;
    },80);
  }
  new IntersectionObserver(([e])=>{inRange=e.isIntersecting;scheduleViewer()},{rootMargin:'160px'}).observe(viewer);

  const {entries,studyFor,filesFor,specFor}=window.wjCollection;
  function showSpecs(id,size){
    const rows=specFor(id,size);
    const list=byId(id==='venation'?'brooch-specs':'piece-size');
    list.replaceChildren(...rows.flatMap(([title,value])=>{
      const term=document.createElement('dt'),description=document.createElement('dd');
      term.textContent=title;description.textContent=value;
      return [term,description];
    }));

  }


  let active, lastSize;
  const selectedSizes = new Map([['frond','pair'],['selforg','pair'],['gca','pair']]);
  const initialPiece=new URLSearchParams(location.search).get('piece');
  const initialId=entries[initialPiece]&&studyFor(initialPiece)===selectedId?initialPiece:selectedId==='reaction'&&!new URLSearchParams(location.search).has('us')?'bangle':selectedId;
  const us=new URLSearchParams(location.search).get('us');if(['6','9'].includes(us))selectedSizes.set(initialId,+us);
  const sizeButtons = byId('sun-size').querySelectorAll('button');
  sizeButtons.forEach(button=>button.onclick=()=>{
    if (!entries[active]?.ringPath) return;
    selectedSizes.set(active,button.dataset.us);
    window.showJewelry(active);setLink(active);
  });
  viewer.addEventListener('load',()=>syncViewerTheme(viewer));
  window.showJewelry = id => {
    if(!entries[id])return;
    reveal(id);
    if(active===id&&(!entries[id].ringPath||lastSize===(selectedSizes.get(id)??6))){scheduleViewer();return}
    active = id;
    const piece = entries[id];
    byId('brooch-card').hidden = id !== 'venation';
    byId('edition-card').hidden = id === 'venation';
    const ring = Boolean(piece.ringPath);
    const size = selectedSizes.get(id) ?? 6;
    lastSize = size;
    const pair=ring&&size==='pair';
    const model=window.atelierKey(id,size);
    byId('sun-size').querySelector('[data-us="pair"]').hidden=!['selforg','gca','frond'].includes(id);
    byId('sun-size').hidden=!ring;
    byId('sun-size').setAttribute('aria-label',piece.jewel+'尺码');
    byId('sun-source').hidden=id!=='selforg';
    sizeButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.us===String(size))));
    const leaf=id==='venation';
    const study=studyFor(id);
    const url='archive.html?study='+study+(id!==study?'&piece='+id:'')+(ring&&!pair?'&us='+size:'');
    byId('archive-nav').href=url;

    showSpecs(id,size);
    const files=filesFor(id,size);
    const slug=id+(ring?'-'+size:'');
    for(const a of document.querySelectorAll('.make-link'))a.href='manufacture.html#'+slug;
    window.selectedJewel={src:files.photo(0),title:piece.jewel};
    if(leaf){
      clearTimeout(viewerTimer);
      viewer.removeAttribute('src');
      return window.comparePiece(id,size,files.photo(0),piece.jewel);
    }
    const cuff=id==='bangle';
    const path=ring||model||cuff||id==='reef'?files.path:'';
    byId('reef-flow').hidden=study!=='reaction'||cuff;
    byId('atelier-photo').hidden=!model;
    byId('atelier-photo').textContent=id==='dla'?'俯视弧度':['phyllotaxis','estuary','neuralca'].includes(id)?'配链效果':'细节渲染';
    if(model)byId('atelier-photo').href=path+(id==='dla'?'-top.png':['estuary','neuralca'].includes(id)?'-chain-studio.png':id==='phyllotaxis'?'-chain.png':'-studio.png')+(id==='estuary'?'?v=46':'');
    const filename=piece.number+'-'+piece.jewel+(pair?'-双戒':ring?'-US'+size:'');
    byId('piece-mechanism').textContent = piece.number+' / '+piece.name;
    byId('piece-name').textContent = piece.jewel;
    byId('piece-detail').textContent = piece.detail;

    viewer.title = piece.jewel+(pair?' 双戒':ring?' US '+size:'')+' · 可旋转打样模型';
    viewer.dataset.src = cuff?'assets/editions/tidal/index.html?v=48':id==='frond'?'assets/editions/frond/index.html?us='+size:model?'assets/editions/view.html?id='+id+'&jewel&us='+size+'&v=46'+(['estuary','neuralca'].includes(id)?'&chain=1':''):path?path+'.html?v=25':id==='colonization' ? 'assets/editions/plume.html?v=25' : 'assets/editions/view.html?id='+id+'&jewel&v=26';
    if(viewer.hasAttribute('src')&&viewer.getAttribute('src')!==viewer.dataset.src)viewer.removeAttribute('src');
    scheduleViewer();
    byId('piece-large').href = viewer.dataset.src;window.comparePiece(id,size,files.photo(0),piece.jewel);
  };
  // Plates stay in document order. Only one enlarged viewer is live at a time.
  const groups=new Map();
  const panel=byId('work-focus'),growth=byId('growth-card'),growthFrame=byId('growth-frame');
  const brooch=byId('brooch-card'),edition=byId('edition-card');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');

  const offset=()=>document.querySelector('.topbar').getBoundingClientRect().height+18;
  const models={venation:'琥珀叶肉',colonization:'银色分枝',dla:'蕨状铜',mountain:'山形首饰'};
  const paths={
    venation:'assets/print-studies/vein/leaf',colonization:'files/colonization-j-30-',
    selforg:'sun-pair/Sun-pair-',frond:'frond/Frond-pair-',lsystem:'atelier/pinna-pair-',
    bangle:'tidal/Bangle-',reaction:'atelier/Tide-6-',reef:'reef/Reef-9-',dla:'atelier/fernarc-',
    phyllotaxis:'atelier/phyllotaxis-',physarum:'atelier/wrist-',estuary:'atelier/estuary-',neuralca:'atelier/silk-',
    gca:'atelier/gca-pair-',mountain:'atelier/mountain-'
  };
  // Each row starts with its distinct pieces. Spare frames are studies of surface and construction.
  const plates={
    venation:[['venation'],['venation',0,3.5,28,104],['venation','open'],['venation',45,3.1,-8,18]],
    colonization:[['colonization'],['colonization',0,3.25,24,25],['colonization',45],['colonization',180,2.45]],
    selforg:[['selforg'],['selforg',0,2.8,60,48],['selforg',45],['selforg',90,1.65]],
    lsystem:[['frond'],['lsystem'],['frond',0,3.4,3,-2],['lsystem',0,3.2,71,75]],
    reaction:[['bangle',45],['reaction'],['reef'],['bangle',0,3.5,5,38]],
    dla:[['dla'],['dla',0,3.15,46,0],['dla','chain-0'],['dla',0,4.2,-49,-2]],
    phyllotaxis:[['phyllotaxis'],['phyllotaxis',0,2.42,-39,26],['phyllotaxis',45],['phyllotaxis','chain',1.65,0,33]],
    physarum:[['physarum',45],['estuary','chain-0'],['estuary',0,2.6,18,-5],['physarum',0]],
    neuralca:[['neuralca','chain-0'],['neuralca',45,2.6,10,-11],['neuralca',45],['neuralca',0,3.25,-33,30]],
    gca:[['gca',45],['gca',0,2.72,-55,39],['gca',0],['gca',45,3.05,70,40]],
    mountain:[['mountain'],['mountain',0,2.6],['mountain',45],['mountain',180]]
  };
  function reveal(id){
    for(const thumb of options.querySelectorAll('[data-piece]')){
      if(thumb.dataset.piece===id && thumb.hasAttribute('data-primary'))thumb.setAttribute('aria-current','true');
      else thumb.removeAttribute('aria-current');
    }
  }
  function scrollToSeries(study,behavior='instant'){
    const box=groups.get(study);
    if(box)window.scrollBy({top:box.getBoundingClientRect().top-offset(),behavior});
  }
  window.focusSeries=(study,behavior)=>{
    if(current && current.row.dataset.family!==study)collapse(false);
    scrollToSeries(study,behavior);
  };
  function setLink(id){
    const url=new URL(location.href);
    for(const field of ['wear','scene','scale'])url.searchParams.delete(field);
    url.searchParams.set('study',studyFor(id));url.searchParams.set('piece',id);
    const size=selectedSizes.get(id);
    if(size && size!=='pair')url.searchParams.set('us',size);else url.searchParams.delete('us');
    url.hash='print-studies';history.replaceState(null,'',url.href);
  }
  // Only the selected row changes layout. Coordinates are local to the row
  // so scrolling during a transition never detaches the image from its grid.
  let current=null,revision=0;
  const closeButton=panel.querySelector('.focus-close');
  const ease='cubic-bezier(.23,.74,.18,1)';
  function measure(row,element){
    const rect=element.getBoundingClientRect(),parent=row.getBoundingClientRect();
    return {left:rect.left-parent.left,top:rect.top-parent.top,width:rect.width,height:rect.height};
  }
  function remember(row){
    const tiles=new Map();
    for(const tile of row.querySelectorAll('.plate-tile')){
      const rect=measure(row,tile);
      if(rect.width)tiles.set(tile,rect);
    }
    return {tiles,height:row.offsetHeight};
  }
  function resetMotion(row){
    row.getAnimations({subtree:true}).forEach(a=>{
      if(a.id==='gallery-shift')a.cancel();
    });
    row.querySelectorAll('.moving-plate').forEach(n=>n.remove());
  }
  function move(row,before,button,frameRect,back=false){
    const duration=back?340:480;
    const settings={duration,easing:ease,id:'gallery-shift'};
    const tileRect=back?measure(row,button):before.tiles.get(button);
    if(reduced.matches||!tileRect?.width||!frameRect.width)return null;
    const endHeight=row.offsetHeight;
    if(before.height!==endHeight)row.animate([{height:before.height+'px'},{height:endHeight+'px'}],settings);
    for(const [tile,first] of before.tiles){
      if(tile===button)continue;
      const last=measure(row,tile);
      if(!last.width)continue;
      const from='translate('+(first.left-last.left)+'px,'+(first.top-last.top)+'px) scale('+
        (first.width/last.width)+','+(first.height/last.height)+')';
      tile.animate([{transform:from},{transform:'none'}],settings);
    }
    const ghost=document.createElement('div');
    ghost.className='moving-plate';
    ghost.setAttribute('aria-hidden','true');
    const photo=button.querySelector('img').cloneNode();
    photo.loading='eager';photo.alt='';
    ghost.append(photo);row.append(ghost);
    const box=r=>({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
    const frames=[box(tileRect),box(frameRect)];
    const source=button.firstElementChild.style;
    const positions=[{transform:'translate('+source.getPropertyValue('--dx')+','+source.getPropertyValue('--dy')+') scale('+source.getPropertyValue('--zoom')+')'},{transform:'none'}];
    if(back){frames.reverse();positions.reverse()}
    photo.animate(positions,{...settings,fill:'both'});
    const move=ghost.animate(frames,{...settings,fill:'both'});
    if(back)button.animate([{opacity:0},{opacity:0}],settings);
    return {ghost,finished:move.finished.catch(()=>{})};
  }
  function collapse(animate=true){
    if(!current)return;
    const {row,button,frame}=current;
    current=null;++revision;
    resetMotion(row);
    const before=remember(row),big=measure(row,frame);
    clearTimeout(viewerTimer);
    panel.hidden=true;
    panel.classList.remove('is-ready');
    row.classList.remove('unfolded');
    button.classList.remove('enlarged');
    button.setAttribute('aria-expanded','false');
    if(frame===growthFrame||frame===viewer)frame.removeAttribute('src');
    if(animate){
      const reverse=move(row,before,button,big,true);
      reverse?.finished.then(()=>reverse.ghost.remove());
      button.focus({preventScroll:true});
    }
  }
  function show(button,card){
    const row=button.closest('.family');
    if(current&&current.row!==row){
      // Preserve the position of the clicked row when a taller one above it closes.
      const y=row.getBoundingClientRect().top;
      collapse(false);
      window.scrollBy({top:row.getBoundingClientRect().top-y,behavior:'instant'});
    }
    resetMotion(row);
    const before=remember(row);
    if(current){
      current.button.classList.remove('enlarged');
      current.button.setAttribute('aria-expanded','false');
      if(current.frame===growthFrame)growthFrame.removeAttribute('src');
    }
    const frame=card.querySelector('iframe'),ticket=++revision;
    current={row,button,frame};
    if(panel.parentNode!==row)row.append(panel);
    for(const node of [brooch,edition,growth])node.hidden=node!==card;
    panel.hidden=false;
    panel.classList.remove('is-ready');
    button.setAttribute('aria-expanded','true');
    button.classList.add('enlarged');
    row.classList.add('unfolded');
    const next=frame.dataset.src;
    const loaded=new Promise(resolve=>{
      if(!next||frame.getAttribute('src')===next)return resolve();
      const finish=()=>{clearTimeout(limit);frame.removeEventListener('load',finish);resolve()};
      const limit=setTimeout(finish,2200);
      frame.addEventListener('load',finish);
      frame.src=next;
    });
    const transition=move(row,before,button,measure(row,frame));
    if(!reduced.matches){
      card.querySelector('.print-copy').animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],
        {id:'gallery-shift',duration:310,delay:80,easing:ease,fill:'backwards'});
    }
    closeButton.focus({preventScroll:true});
    Promise.all([transition?.finished,loaded]).then(()=>{
      if(ticket!==revision)return;
      panel.classList.add('is-ready');
      if(transition){
        const fade=transition.ghost.animate([{opacity:1},{opacity:0}],{id:'gallery-shift',duration:180,fill:'forwards'});
        fade.finished.then(()=>transition.ghost.remove(),()=>transition.ghost.remove());
      }
    });
  }
  closeButton.onclick=()=>collapse();
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&current&&!byId('algorithm-menu').open)collapse();
  });
  growthFrame.addEventListener('load',()=>syncViewerTheme(growthFrame));
  function openGrowth(study,button,title){
    if(study!==selectedId)selectStudy(study);
    setLink(active);
    const slug={venation:'amber-leaf',colonization:'silver-branch',dla:'fern-copper'}[study];
    growth.querySelector('small').textContent=archive.find(a=>a.id===study).name;
    growth.querySelector('h3').textContent=title;
    growth.querySelector('p').textContent=studyNotes[study].text;
    growth.querySelector('a').href='archive.html?study='+study;
    growthFrame.dataset.src=slug?'assets/'+slug+'.html?v=46':'assets/editions/view.html?v=46&id='+study+(study==='mountain'?'&jewel':'');
    show(button,growth);
  }
  function enterPiece(id,button){
    const study=studyFor(id);
    if(selectedId!==study)selectStudy(study);
    window.showJewelry(id);
    setLink(id);
    show(button,id==='venation'?brooch:edition);
  }
  function tile(src,label,subtitle){
    const b=document.createElement('button');
    b.type='button';b.className='plate-tile';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','work-focus');
    b.setAttribute('aria-label',label+(subtitle?' · '+subtitle:''));
    const img=new Image();
    img.alt='';img.loading='lazy';img.decoding='async';img.src=src;
    const caption=document.createElement('span');caption.textContent=subtitle||label;
    b.append(img,caption);return b;
  }
  for(const [index,item] of archive.entries()){
    const study=item.id;
    if(!plates[study])continue;
    const number=String(index+1).padStart(2,'0');
    const section=document.createElement('section');
    section.className='family';section.dataset.family=study;
    const title=seriesTitle(item,number,'h3');
    title.classList.add('family-note');
    const works=document.createElement('div'),seen=new Set();
    works.className='family-works';
    section.append(title,works);
    for(const [id,angle=0,zoom=1,dx=0,dy=0] of plates[study]){
      const src=(id==='venation'?'':'assets/editions/')+paths[id]+angle+'.png'+(id==='bangle'?'?v=48':id==='phyllotaxis'?'?v=31':id==='estuary'?'?v=46':'');
      const primary=!seen.has(id);
      const b=tile(src,entries[id].jewel,primary?'':zoom>2?'局部':angle==='chain-0'?'配链':angle==='open'?'背针':angle===180?'背面':angle===90?'侧面':'另一视角');
      b.dataset.piece=id;
      if(primary){b.dataset.primary='';seen.add(id)}
      else b.classList.add('extra-shot');
      if(zoom>1)b.classList.add('close-study');
      const img=b.firstElementChild;
      img.style.setProperty('--zoom',zoom);
      img.style.setProperty('--dx',dx+'%');img.style.setProperty('--dy',dy+'%');
      b.onclick=()=>enterPiece(id,b);
      works.append(b);
    }
    if(study!=='mountain'){
      const title=models[study]||window.editions[study].title;
      const ext=['venation','colonization','selforg','reaction','dla'].includes(study)?'webp':'png';
      const b=tile('assets/work-thumbnails/'+study+'.'+ext,title,'生长模型');
      b.classList.add('growth-work');b.onclick=()=>openGrowth(study,b,title);
      works.append(b);
    }
    groups.set(study,section);options.append(section);
  }
  for(const id of ['jewel-nav','object-link'])byId(id).addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();setLink(active);
    scrollToSeries(studyFor(active),reduced.matches?'instant':'smooth');
  });
  window.showJewelry(initialId);
  if(location.hash==='#print-studies')window.addEventListener('load',()=>requestAnimationFrame(()=>{
    scrollToSeries(studyFor(active));
    if(new URLSearchParams(location.search).has('view'))options.querySelector('[data-primary][data-piece="'+active+'"]')?.click();
  }),{once:true});
})();
