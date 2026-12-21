(() => {
  const {entries,studyFor,order,variants,filesFor,specFor}=window.wjCollection;
  const get=id=>document.getElementById(id);
  const root=document.documentElement;
  const create=(tag,cls,text)=>{
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(text)node.textContent=text;
    return node;
  };
  const link=(href,text,cls)=>{
    const a=create('a',cls,text);a.href=href;return a;
  };
  const download=(url,label,filename,cls)=>{
    if (/\.stl(?:\?|$)/i.test(url)) {
      url=url.replace(/\.stl/i,'.stl.zip');
      label=label.replace('下载 ','')+' · ZIP';
      filename+='-STL';
    }
    const a=link(url,label,cls);a.download=filename+'.'+url.split('?')[0].split('.').pop();
    a.setAttribute('aria-label','下载 '+filename+' '+label);return a;
  };
  const groups=new Map();
  const variantLabel=(id,size)=>size==='pair'?'双戒':size===6?'女款 · US 6':size===9?'男款 · US 9':
    id==='lsystem'?'一对':id==='bangle'?'分件':id==='mountain'?'原件':'主体';
  function buildWork(id,index){
    const study=studyFor(id),piece=entries[id],number=String(index+1).padStart(2,'0');
    const versions=variants(id);
    const preview=filesFor(id,versions[0]);
    const row=create('article','work');
    row.id='work-'+id;
    const base='index.html?study='+study+'&piece='+id+'&view=1';
    const home=base+'#print-studies';
    const info=create('div','info'),name=create('h3');
    name.append(link(home,piece.jewel));
    info.append(name,create('p','',specFor(id,versions[0])[2][1]));
    if(id==='venation')info.append(link('assets/print-studies/vein/制作说明.txt','配装说明','extra'));
    if(id==='physarum')info.append(link('assets/editions/view.html?id=physarum&jewel&original','查看原版','extra'),download('assets/editions/atelier/physarum.stl','原版 STL','双汊腕环-原版','extra'));
    if(id==='lsystem')info.append(download('assets/editions/atelier/pinna.stl','单只 STL','卷羽蕨耳坠-单只','extra'),create('p','caution','金属打样前请与工厂复核细枝、吊眼和支撑位置。'));
    if(id==='mountain')info.append(download('assets/editions/atelier/mountain-height16.png','16 位高度图 PNG','山形首饰-正面高度图','extra'));
    if(id==='bangle')info.append(create('p','caution','STL 包含装配 GLB。A1 包含前后两片，轴销、封塞与螺丝另制。'));
    const views=create('div','views');
    for(const [key,label] of [[0,'正面'],[45,'斜侧'],id==='venation'?['open','背针']:[90,'侧面']]){
      const photo=link(preview.photo(key),'');
      photo.target='_blank';photo.rel='noopener';
      const image=new Image();image.loading='lazy';image.alt=piece.jewel+' · '+label;image.src=photo.href;
      photo.append(image);views.append(photo);
    }
    const versionsBox=create('div','versions');
    for(const size of versions){
      const src=filesFor(id,size),spec=specFor(id,size);
      const item=create('div','variant');
      item.id=id+(size==='one'?'':'-'+size);
      const label=variantLabel(id,size),file=number+'-'+piece.jewel+'-'+label.replace(' · ','-');
      const variant=create('div','measure');
      const title=link(base+([6,9].includes(size)?'&us='+size:'')+'#print-studies',label);
      const weight=spec[1][1];
      const metric=size==='pair'?'US 6 / US 9':spec[0][1];
      variant.append(title,create('span','weight',weight),create('span','size',metric));
      const actions=create('div','actions');
      actions.append(download(src.stl,src.zip?'STL · ZIP':'下载 STL',file,'file model'),
        download(src.slice,src.zip?'3MF · ZIP':'下载 3MF',file+'-A1','file slice'));
      item.append(variant,actions);
      versionsBox.append(item);
    }
    row.append(info,views,versionsBox);
    return row;
  }
  for(const [i,study] of archive.entries()){
    const ids=order.filter(id=>studyFor(id)===study.id);
    if(!ids.length)continue;
    const number=String(i+1).padStart(2,'0');
    const label=number+'　'+study.name;
    get('choose').add(new Option(label,study.id));
    const group=create('section','system');
    group.dataset.study=study.id;
    const head=seriesTitle(study,number,'h2');
    head.classList.add('system-name');
    const rows=create('div','rows');
    for(const id of ids)rows.append(buildWork(id,i));
    group.append(head,rows);get('sheets').append(group);groups.set(study.id,group);
  }
  const filter=get('choose');
  function display(){
    let n=0;
    groups.forEach((node,id)=>{
      node.hidden=!!filter.value&&filter.value!==id;
      if(!node.hidden)n+=node.querySelectorAll('article').length;
    });
    get('total').textContent=n+' 件作品';
  }
  function locate(){
    const dest=get(location.hash.slice(1));
    if(!dest?.matches('.variant'))return;
    const study=dest.closest('[data-study]').dataset.study;
    get('home').href=dest.closest('article').querySelector('h3 a').href;
    get('archive').href='archive.html?study='+study;
    if(dest.closest('[hidden]')){filter.value='';display()}
    requestAnimationFrame(()=>dest.scrollIntoView({block:'center',behavior:'instant'}));
  }
  filter.onchange=()=>{
    history.replaceState(null,'',location.pathname+location.search);
    display();window.scrollTo({top:0,behavior:'instant'});
  };
  window.addEventListener('hashchange',locate);
  display();locate();
  get('theme').setAttribute('aria-pressed',String(root.dataset.theme==='dark'));
  get('theme').onclick=()=>{
    root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
    get('theme').setAttribute('aria-pressed',String(root.dataset.theme==='dark'));
    try{localStorage.setItem('growth-atlas-theme',root.dataset.theme)}catch{}
  };
})();
