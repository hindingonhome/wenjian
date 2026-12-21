// A diptych keeps the drawing attached to its piece, including on narrow screens.
(() => {
  const {entries,studyFor,order,specFor}=window.wjCollection;
  const grid=document.getElementById('wear-grid');
  const index=document.getElementById('wear-index');
  const detail=document.getElementById('wear-detail');
  const section=document.getElementById('wearing');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const portraits={
    venation:['leaf','丝绸肩线上别着镂空的金色叶片'],
    colonization:['feather','深棕色翻领上舒展的银色掠羽胸针'],
    selforg:['sun','金色逐光戒指的弧形分枝在指间交错'],
    bangle:['bangle','金线穿过银色洄纹手镯的三列孔隙'],
    reaction:['hand','手指轻扶深色衣领，银色洄纹戒沿指根起伏'],
    reef:['reef','叠潮挂件垂在米白色针织衣领下'],
    dla:['fern','双蕨颈饰的细密分枝沿领口展开'],
    frond:['frond','金色的合蕨女戒沿一侧镂出细枝'],
    lsystem:['pinna','银色卷羽蕨从耳垂垂下'],
    phyllotaxis:['solar','金色日轮坠垂在黑色衣领下方'],
    physarum:['cuff','银色双汊腕环的网格沿手腕弯曲'],
    estuary:['estuary','沿锁骨展开的金色流域颈饰'],
    neuralca:['silk','黑色衣领之间的玫瑰金色绯潮结'],
    gca:['gca','浅色衣袖旁的金色洞石印戒'],
    mountain:['mountain','山形首饰以胸针形式别在黑色翻领上']
  };
  const photo=key=>'assets/wearing/'+key+'.jpg?v=6';
  const pieces=[];
  let open=null,returnTop=0;
  const animate=(element,frames)=>{
    if(!reduced.matches)element.animate(frames,{duration:380,easing:'cubic-bezier(.2,.65,.25,1)'});
  };
  function syncLocation(){
    const url=new URL(location.href);
    for(const key of ['wear','scale','scene'])url.searchParams.delete(key);
    if(open){
      for(const key of ['study','piece','us','view'])url.searchParams.delete(key);
      url.searchParams.set('wear',open.id);
      const view=open.caption.querySelector('button[aria-pressed="true"]');
      if(view?.hasAttribute('data-scale'))url.searchParams.set('scale','1');
      if(view?.dataset.scene)url.searchParams.set('scene',view.dataset.scene);
    }
    url.hash='wearing';
    history.replaceState(history.state,'',url.href);
  }
  function show(piece){
    const first=piece.spread.getBoundingClientRect();
    const closing=open===piece;
    if(!open)returnTop=section.getBoundingClientRect().top;
    if(open)open.reset?.();
    open=closing?null:piece;
    section.classList.toggle('has-selection',!!open);
    detail.replaceChildren();
    for(const item of pieces){
      const selected=item===open;
      item.spread.classList.toggle('is-open',selected);
      item.spread.setAttribute('aria-expanded',String(selected));
      item.label.setAttribute('aria-expanded',String(selected));
    }
    if(open){
      const study=studyFor(open.id);
      if(selectedId!==study)selectStudy(study);
      window.showJewelry(open.id);
      detail.append(open.caption);
      if(document.activeElement!==document.body)open.caption.querySelector('.wear-close').focus({preventScroll:true});
    }else{
      piece.spread.focus({preventScroll:true});
    }
    syncLocation();
    const margin=document.getElementById('site-header').getBoundingClientRect().bottom+14;
    const y=closing?returnTop:margin;
    window.scrollBy({top:section.getBoundingClientRect().top-y,behavior:'instant'});
    const box=piece.spread.getBoundingClientRect();
    if(closing && (box.bottom<margin||box.top>innerHeight))piece.spread.scrollIntoView({block:'center',behavior:'instant'});
    if(first.width===box.width||first.height>innerHeight||box.height>innerHeight){
      animate(piece.spread,[{opacity:.6,transform:'scale(.98)'},{opacity:1,transform:'none'}]);
    }else{
      animate(piece.spread,[
        {transform:'translate('+(first.left-box.left)+'px,'+(first.top-box.top)+'px) scale('+first.width/box.width+')'},
        {transform:'none'}
      ]);
    }
  }
  function ringViews(piece,file,alt){
    const {id,caption,spread}=piece;
    const title=entries[id].jewel;
    const scenes=[
      [file,'女款',alt,6],
      [file+'-male','男款',title+'男款佩戴效果',9],
      [id==='reaction'?'pair':file+'-duet','双戒',title+'金属对戒静物']
    ];
    if(id==='gca')scenes.unshift(['gca-both','合戴','指尖轻触台面，两只手分别戴着金银洞石印戒']);
    if(id==='reaction')scenes.splice(1,0,['nape','侧后','佩戴女戒的手轻扶发髻',6]);
    const controls=document.createElement('div');
    controls.className='wear-scenes';
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label',title+'视角');
    const img=spread.querySelector('img');
    const link=caption.querySelector('a');
    const size=document.createElement('small');
    size.className='wear-size';
    function select([key,,description,us]){
      for(const b of controls.children)b.setAttribute('aria-pressed',String(b.dataset.scene===key));
      if(img.getAttribute('src')!==photo(key)){
        img.onload=()=>animate(img,[{opacity:.35},{opacity:1}]);
        img.src=photo(key);
      }
      img.alt=description;
      const url=new URL(link.href);
      if(us)url.searchParams.set('us',us);
      else url.searchParams.delete('us');
      link.href=url.href;
      size.textContent=us?specFor(id,us)[0][1]:'内径 16.5 mm / 18.9 mm';
    }
    for(const scene of scenes){
      const button=document.createElement('button');
      button.type='button';button.textContent=scene[1];
      button.dataset.scene=scene[0];
      button.onclick=()=>{
        if(button.getAttribute('aria-pressed')==='true')return;
        select(scene);
        syncLocation();
      };
      controls.append(button);
    }
    piece.reset=()=>select(scenes[0]);
    piece.reset();
    link.before(size,controls);
  }
  function necklaceViews(piece,id,svg){
    const frame=piece.spread.querySelector('span:nth-child(2)');
    const draft=frame.firstElementChild;
    const drawing=document.createElement('template');
    drawing.innerHTML=svg;
    const diagram=drawing.content.firstElementChild;
    const controls=document.createElement('div');
    controls.className='wear-scenes';
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label',entries[id].jewel+'对照');
    const [w,h]=window.atelier[window.atelierKey(id)].spec;
    const size=document.createElement('small');
    size.className='wear-size';
    size.textContent='宽 '+w.toFixed(2)+' × 高 '+h.toFixed(2)+' mm';
    for(const [text,target] of [['手稿',draft],['尺寸',diagram]]){
      const b=document.createElement('button');
      b.type='button';b.textContent=text;
      if(target===diagram)b.dataset.scale='';
      b.setAttribute('aria-pressed',String(target===draft));
      b.onclick=()=>{
        if(target===frame.firstElementChild)return;
        frame.replaceChildren(target);
        for(const sibling of controls.children)sibling.setAttribute('aria-pressed',String(sibling===b));
        syncLocation();
        if(matchMedia('(max-width:740px)').matches)frame.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'nearest'});
        animate(frame,[{opacity:.25},{opacity:1}]);
      };
      controls.append(b);
    }
    piece.reset=()=>{
      if(frame.firstElementChild===draft)return;
      frame.replaceChildren(draft);
      for(const b of controls.children)b.setAttribute('aria-pressed',String(!b.hasAttribute('data-scale')));
    };
    piece.caption.querySelector('a').before(size,controls);
  }
  for(const id of order){
    const [file,alt]=portraits[id];
    const {jewel,number}=entries[id];
    const spread=document.createElement('button'),label=document.createElement('button');
    const caption=document.createElement('div');
    const piece={spread,label,caption,id};
    pieces.push(piece);
    label.type=spread.type='button';
    label.innerHTML='<small>'+number+'</small>'+jewel;
    spread.className='wear-spread';
    spread.id='wear-'+id;
    spread.setAttribute('aria-label',jewel+' · 佩戴与手稿');
    label.setAttribute('aria-controls',spread.id);
    for(const [key,text] of [[id==='gca'?'gca-both':file,alt],[file+'-study',jewel+'与铅笔设计草稿']]){
      const frame=document.createElement('span');
      const img=new Image(1122,1402);
      img.alt=text;img.loading='lazy';img.decoding='async';img.src=photo(key);
      frame.append(img);spread.append(frame);
    }
    const name=document.createElement('small');
    name.textContent=number+'　'+jewel;spread.append(name);
    caption.className='wear-caption';
    caption.innerHTML=`<h3>${jewel}</h3>
      <a href="index.html?study=${studyFor(id)}&amp;piece=${id}&amp;view=1#print-studies" aria-label="查看${jewel}三维模型">三维模型</a>
      <button type="button" class="wear-close">收起</button>`;
    caption.querySelector('button').onclick=()=>show(piece);
    const svg=window.neckScale(id);
    if(entries[id].ringPath)ringViews(piece,file,alt);
    else if(svg)necklaceViews(piece,id,svg);
    else{
      const info=document.createElement('small');
      info.className='wear-size';
      info.textContent=specFor(id,'one')[0][1];
      if(id==='mountain'){
        info.classList.add('wear-concept');
        info.textContent+=' · 胸针佩戴设想，原模型未设背扣';
      }
      caption.querySelector('a').before(info);
    }
    for(const node of [label,spread]){
      node.setAttribute('aria-expanded','false');
      node.onclick=()=>show(piece);
      const other=node===label?spread:label;
      node.onmouseenter=node.onfocus=()=>other.classList.add('related');
      node.onmouseleave=node.onblur=()=>other.classList.remove('related');
    }
    index.append(label);
    grid.append(spread);
  }
  const params=new URLSearchParams(location.search);
  const requested=params.get('wear');
  const selected=pieces.find(p=>p.id===requested);
  if(selected&&location.hash==='#wearing'){
    window.addEventListener('load',()=>requestAnimationFrame(()=>{
      show(selected);
      if(params.has('scale'))selected.caption.querySelector('button[data-scale]')?.click();
      if(params.has('scene'))[...selected.caption.querySelectorAll('button[data-scene]')].find(b=>b.dataset.scene===params.get('scene'))?.click();
    }),{once:true});
  }
  section.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&open){
      e.stopPropagation();
      show(open);
    }
  });
})();