(() => {
  const entries = {venation:{number:'01',jewel:'脉影胸针'},...window.jewelry};
  entries.frond={number:'06',name:'L 系统 × 空间殖民算法',jewel:'合蕨对戒',ringPath:'frond/Frond',detail:'正合时，八条侧枝沿金银交界处展开，拼成一枝蕨。反合时，三簇枝梢只留下柔和的外缘起伏，背面保留素面。'};
  entries.bangle={number:'04',name:'反应–扩散系统',jewel:'洄纹手镯',detail:'三列孔隙沿腕面错开，两道金线穿过其间。金线在腕侧渐隐，转舌和扣舌藏进银色弧面。卸下窄边螺丝，平移 3 mm 后可翻开 40°。'};
  const studyFor=id=>({estuary:'physarum',bangle:'reaction',reef:'reaction',frond:'lsystem'})[id]||id;
  entries.reef={number:'04',name:'反应–扩散系统',title:'潮汐青瓷',jewel:'叠潮挂件',detail:'浓度较高的区域在曲壳上形成弯曲的孔道。背面顺着孔缘与外沿局部加厚，保留连贯的留白和顶部穿绳孔。',size:'28.18 × 19.93 × 7.59 mm · 925 银估重 5.06 g，不含绳链'};
  // Recomputed from the actual millimetre STLs, independent of display finish.
  const measured = {
  bangle:[64.72,51.39,17.04,2663.965533],
  "Vein-50": [20.21,50,4.01,119.6269],
  "colonization": [36.07,52,5.3,1251.0032],
  "Sun-6": [21.05,22.14,9.46,274.5473],
  "Sun-9": [24.69,25.47,11.08,457.1194],
  "Frond-6":[20.1615,20.17739,4.58858,327.64594],
  "Frond-9":[21.92199,21.93798,4.96415,372.81669],
  "Reef-9": [19.93,28.18,7.59,487.9768],
  ...Object.fromEntries(Object.entries(window.atelier).map(([key,entry])=>[key,entry.spec]))
};
  const fittings = {
    bangle:'内圈 58 × 48 mm · 内藏滑铰与沉头螺扣，含五个零件。局部壁厚约 0.28 mm，待打样验证',
    mountain: '按毫米读取原件，材质和佩戴配件待确认',
    venation: '焊台中心距 26.02 mm，活动背扣另配',
    colonization: '焊台中心距 23.01 mm，活动背扣另配',
    frond: '两枚独立佩戴，手动对齐展示，无锁扣',
    selforg: '一体成形，戒围及分枝强度待试戴',
    reaction: '无穿孔浅浮雕，内缘倒圆，需试戴确认戒围',
    reef: '顶部穿孔，绳链另配',
    dla: '链孔内径约 1.46 mm，孔距 50.05 mm，跳环和链另配',
    lsystem: '卷尖吊眼约 1.6 mm，耳钩与跳环另配。钛合金单只估重 0.98 g',
    phyllotaxis: '独立吊孔约 1.11 mm，配 0.57 mm 线径的连接环，环与链另配',
    physarum: '内椭圆约 59 × 46 mm，开口约 29.71 mm，试戴确认松紧',
    estuary: '链孔内径约 1.72 mm，孔距 66.68 mm，跳环与链另配',
    neuralca: '背面一体横孔约 3 mm，细链另配',
    gca: '连续内圈，镂空戒肩，宽戒面需试戴确认'
  };
  const order=['venation','colonization','selforg','bangle','reaction','reef','dla','frond','lsystem','phyllotaxis','physarum','estuary','neuralca','gca','mountain'];
  const variants=id=>!entries[id].ringPath?['one']:id==='reaction'?[6,9]:['pair',6,9];
  function filesFor(id,size){
    const piece=entries[id],model=window.atelierKey(id,size),pair=size==='pair';
    const path=id==='venation'?'assets/print-studies/vein/Vein-50':
      id==='bangle'?'assets/editions/tidal/Bangle':
      model?'assets/editions/atelier/'+model:
      piece.ringPath?'assets/editions/'+piece.ringPath+'-'+size:
      id==='reef'?'assets/editions/reef/Reef-9':'assets/editions/'+id;
    const zip=id==='bangle'||pair&&!model;
    const base=id==='venation'?'assets/print-studies/vein/leaf':
      id==='colonization'?'assets/editions/files/'+id+'-j-30-':path+'-';
    const query=id==='bangle'?'?v=48':id==='phyllotaxis'?'?v=31':id==='dla'?'?v=26':id==='estuary'?'?v=46':'';
    const photo=angle=>base+angle+'.png'+query;
    const stl=path+(zip?'-STL.zip':'.stl')+query;
    const sliceBase=id==='colonization'?'assets/editions/files/'+id:path;
    const slice=sliceBase+(zip?'-A1.zip':'-A1.3mf')+query;
    return {photo,stl,slice,zip,path,model};
  }
  function specFor(id,size){
    const base=id==='venation'?'Vein-50':id==='reef'?'Reef-9':({lsystem:'pinna',physarum:'wrist',neuralca:'silk',dla:'fernarc'})[id]||id;
    const prefix={frond:'Frond',selforg:'Sun',reaction:'Tide',gca:'gca'}[id];
    const keys=prefix?(size==='pair'?[6,9]:[size]).map(v=>prefix+'-'+v):[base];
    const data=keys.map(k=>measured[k]),pair=data.length===2;
    const format=n=>n.toFixed(2);
    const labels=pair?['女款','男款']:[''];
    const units=data.map(([x,y,z],i)=>{
      const us=keys[i].split('-')[1];
      return prefix?(pair?labels[i]+' ':'')+'内径 '+(us==='6'?'16.5':'18.9')+' mm · 戒面宽 '+format(window.atelier[keys[i]]?.peak??z)+' mm':[x,y,z].map(format).join(' × ')+' mm';
    });
    const grams=data.map(a=>a[3]*10.36/1000);
    let weight=grams.map((g,i)=>labels[i]+' '+format(g)+' g').join('　').trim();
    if(id==='lsystem')weight='单件 '+weight+' · 一对 '+format(2*grams[0])+' g';
    return [[prefix?'佩戴尺寸':id==='lsystem'?'单件外廓':'主体外廓',units.join('\n')],['925 银估重',weight],['结构与配件',fittings[id]]];
  }
  window.wjCollection={entries,studyFor,order,variants,filesFor,specFor};
})();
