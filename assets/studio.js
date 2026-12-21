// Paths are design annotations in the 250 × 250 front-view image space.
(() => {
 const map={
 bangle:['随浓度场起伏','反应扩散场改变前片的局部起伏，两端的滑铰和扣舌保持原位。实验导出仅含手镯前片。','M28 117Q68 79 125 106T222 109M28 127Q68 89 125 116T222 119M28 137Q68 99 125 126T222 129'],
 mountain:['灰度与山脊','正面灰度控制起伏，等高线密度控制台阶的间距。拖动步数，从低谷逐层看到峰顶。切换到结构对照，核对等高线与山脊的位置。',''],
 venation:['脉络回接','沿主脉分出侧脉，细脉在叶缘重新接合。把闭合的网眼留空，较粗的主脉贯穿三片叶子，支撑背针。','M150 228Q150 158 141 100C140 58 98 62 84 22M141 100Q177 130 154 178M144 150Q122 148 108 122M91 40Q110 69 136 77M101 58Q120 70 131 87'],
 colonization:['向空处伸展','枝梢向邻近的空处延伸。胸针将枝束梳成五道羽尖，外缘回弯，细枝跨过留白接回主脊。','M107 229Q83 202 86 164Q86 83 165 22M92 203Q94 139 188 45M92 203Q124 151 198 106M91 204Q39 160 60 113Q75 59 147 35M60 113Q71 99 96 94'],
 selforg:['保留向光枝','芽点争取光照，保留的侧枝沿戒肩生长。下半圈连成完整的承力弧，背光一侧留出更宽的空隙。','M47 99Q78 80 110 99M47 99Q77 95 110 99M63 96Q76 86 88 90M81 91L89 98M127 98Q163 79 198 100M127 98Q164 93 198 100M144 96Q159 85 175 90M167 89L175 98'],
 reaction:['沿浓度场起伏','对两种物质的浓度场迭代 315 步。将条带映射到戒面外侧，保留高低起伏，靠近戒肩时逐渐收平。','M56 116C108 46 109 101 160 88Q179 87 193 105M58 124C115 62 110 120 163 103Q182 99 192 113M65 126C114 84 120 139 165 117Q183 111 191 126'],
 reef:['沿等值线穿孔','沿浓度场的边界取线，把相连的波谷拉成长短不同的透孔。保留孔间连续的金属脊，在顶部留出穿绳孔。','M79 126Q104 125 106 86Q106 65 114 58M91 130C145 112 109 85 131 83C155 83 136 121 112 122M103 173C158 155 108 139 154 120Q161 116 149 88'],
 dla:['从分枝到双蕨','主枝从中央伸向两端链孔，另一枝垂向下缘。金色沿附着路径展开，最后用细脉接合相邻分枝，围出 166 个纹样孔。',fernNetwork.guides],
 frond:['沿羽轴分枝','八条侧枝从羽轴两侧伸出，两枚戒圈各取一半。背面保留素面，弧形外缘参考空间殖民算法生成的三组枝梢。','M52 124Q83 135 121 122T198 124 M66 128l18 -18m-8 8v-8 M82 128l22 19m-10 -10h10 M98 127l22 -21m-12 11v-10 M115 124l22 19m-10 -10h8 M128 120l22 -18m-11 9v-8 M143 118l19 16 M156 118l20 -14 M172 120l16 15'],
 lsystem:['递归的羽枝','七个生长节点各分出一对羽片，羽片再长出小羽片。将顶端内卷成吊眼，按左右耳镜像成对。',''],
 phyllotaxis:['旋臂与留白','把模拟中叶原基的疏密变化转成十三道旋臂的局部偏移。外圈一分为二，三十九道透孔让光穿过弧面。',''],
 estuary:['从通量到项链','在锁骨弧面上布置十六组起讫点。经过 32 轮通量反馈，主通路加粗，细支路围出不等宽的空隙。',''],
 physarum:['从路径到腕环','在展开的腕带上设置十二组起点和终点。反复计算各支路的通量，让常用的路径加宽，再将整张网弯向手腕。',''],
 neuralca:['交叉处的高差','沿元胞生长的三瓣目标图案提取中线，抬高上瓣，让三处交叉轮流上浮和下沉。沿带面留缝，背面留出穿链横孔。',''],
 gca:['孔隙与戒肩','从指腹一侧沿相邻体素扩展，保留连通的骨梁。孔道随周期曲面弯入戒肩，内圈维持选定的戒围。','']
 };
 const get=id=>document.getElementById(id);
 const stage=document.querySelector('.stage');
 stage.insertAdjacentHTML('beforeend',`<div class="object-head"><span>首饰设计</span><a href="#print-studies" id="object-link"></a></div>
 <div id="plate"><div class="registered"><img id="object-img" alt=""><svg viewBox="0 0 250 250" aria-hidden="true"><path pathLength="1"/></svg></div></div>
 <div class="modes" role="group" aria-label="首饰对照方式"><button data-mode="live">参数模型</button><button data-mode="photo">原版图</button><button data-mode="trace">结构对照</button><button data-mode="line">设计线稿</button></div>
 <div class="translation"><h2 id="principle"></h2><p id="rationale"></p><small id="map-note"></small></div>`);
 document.querySelector('.stage-top').insertAdjacentHTML('afterbegin','<b>算法模拟</b>');
 const plate=get('plate'),path=plate.querySelector('path');
 function mode(name){
      plate.dataset.mode=name;
   const metal=window.atelier[plate.dataset.profile];
   if(metal)path.setAttribute('d',name==='line'?metal.drawing:metal.relief);
   if(plate.dataset.piece==='dla')path.setAttribute('d',name==='line'?fernNetwork.cut:fernNetwork.guides);get('variant').hidden=name!=='live';
   get('map-note').textContent=name==='live'?(selectedId==='reaction'?'浓度场控制外侧浮雕的起伏。':'模拟中的密集区抬高金属表面。')+' 孔位沿用原版，实验 STL 尚未试印。':'结构线标示设计取舍。切换到参数模型可拖动查看实时变化。';
   if(plate.dataset.piece==='dla'){
     get('map-note').textContent=({live:'新形态改变附着次序和枝路弯曲程度。形变调至 0% 可还原定稿。实验 STL 导出完整网面，尚未试印。',photo:'细网版定稿。切换到结构对照可查看九条设计主线。',trace:'黑线标出定稿的九条主线，细脉在主线之间回接。',line:'定稿的镂空轮廓。上方两个圆孔用于接链。'})[name];
   }
   if(metal&&plate.dataset.piece!=='dla')get('map-note').textContent=({live:'亮区随模拟推进，局部起伏随参数改变。调至 0% 可还原定稿几何。实验 STL 需另行试印。',photo:'定稿模型正面渲染。',line:'由定稿网格正投影得到的外轮廓和可见开孔。',trace:'黑线沿可见表面的中位深度描出转折，便于对照前后层次。'})[name];
   if(plate.dataset.piece==='reaction'&&name==='live')get('map-note').textContent='浓度场改变戒面浮雕，内圈保持不变。形变调至 0% 可还原定稿。实验 STL 尚未试印。';
   if(plate.dataset.piece==='mountain')get('map-note').textContent=({live:'默认参数在最后一步还原原件。新形态改变局部起伏。数字制造区保留原始 STL。',line:'从正面高度样本提取的轮廓和等高线。',photo:'原始网格的正面渲染，银色为材质示意。',trace:'在原件正面叠加四组等高线。'})[name];
   if(name==='live')window.drawProjection(state);
   for(const btn of stage.querySelectorAll('button[data-mode]'))btn.setAttribute('aria-pressed',btn.dataset.mode===name);
   if(name!=='photo'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
     path.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:1450,easing:'ease-out'});
 }
 window.restartModel=()=>{if(plate.dataset.mode!=='live')mode('live')};
 for(const btn of stage.querySelectorAll('button[data-mode]'))btn.onclick=()=>mode(btn.dataset.mode);
 window.comparePiece=(id,size,src,title)=>{
   get('object-link').textContent=title;get('object-link').title='查看'+title+'定稿';
   get('object-img').src=src;get('object-img').alt=title+' · 正面渲染';
   plate.dataset.piece=id;plate.dataset.profile=window.atelierKey(id,size)||'';
   path.ownerSVGElement.setAttribute('viewBox',id==='dla'?'0 0 1110 690':'0 0 250 250');
   const [heading,body,d]=map[id];
   get('principle').textContent=heading;get('rationale').textContent=body;
   path.setAttribute('d',id==='selforg'&&size!=='pair'?'M58 101Q121 12 185 101M60 94Q122 97 184 99M83 94Q110 67 138 73M130 72L145 98M149 76L162 98':d);
   window.chooseMesh(id,size);mode(plate.dataset.mode||'live');
 };
})();


(()=>{
 const lab=document.querySelector('.lab-head>div');
 lab.insertAdjacentHTML('afterbegin','<label id="scrub">模拟步数<input type="range" min="0" step="1"><output></output></label>');
 const slider=lab.querySelector('input'),value=lab.querySelector('output');
 const ends={selforg:26,reaction:2125,venation:156,colonization:260,dla:360,lsystem:180,phyllotaxis:301,physarum:681,neuralca:177,gca:101,mountain:300};
 const captions={
   venation:['主脉延伸','侧脉展开','细脉回接'],
   colonization:['分配吸引点','枝梢延伸','吸引点减少'],
   selforg:['主梢伸长','侧芽竞争','树冠分化'],
   reaction:['局部扩散','斑点分裂','条纹形成'],
   dla:['游走与附着','分枝延伸','细脉回接'],
   lsystem:['羽轴伸长','羽枝分叉','末梢细分'],
   phyllotaxis:['原基形成','相互抑制','螺旋排列'],
   physarum:['探索食物源','轨迹强化','通道重组'],
   neuralca:['种子扩张','弧瓣交织','组织修复'],
   mountain:['基底定位','层纹抬升','峰顶还原'],
   gca:['种子扩展','体素增减','孔道形成']
 };
 const stage=document.createElement('span');stage.id='phase';
 document.getElementById('canvas-area').append(stage);
 let pending=0;
 // Both attraction systems stop when they run out of targets. Determine the
 // actual length once per seed rather than changing the range at the last frame.
 const lengths=new Map();
 function horizon(s){
   if(s.kind==='lsystem')return s.data.segments.at(-1).born+4;
   if(!['venation','colonization'].includes(s.kind))return ends[s.kind];
   const k=[s.kind,s.seed,s.density,s.spread,s.detail].join('/');
   if(!lengths.has(k)){
     const copy=createStudy(s.kind,s);
     while(copy.running)advanceStudy(copy);
     if(lengths.size>40)lengths.clear();
     lengths.set(k,copy.iteration);
   }
   return lengths.get(k);
 }
 window.syncStep=s=>{
   slider.max=s.endStep||(!s.running?s.iteration:horizon(s));
   const progress=s.iteration/Math.max(1,Number(slider.max));
   const idx=progress<.24?0:progress<.64?1:2;
   const caption=s.kind==='neuralca'&&s.data.wound&&s.iteration-s.data.wound.step<13?'局部损伤':captions[s.kind][idx];
   const label=s.kind==='dla'?(progress===1?'双蕨成形':progress>.7?'细脉回接 '+s.data.bridges+'/168':captions.dla[progress<.2?0:1]):caption;
   stage.textContent=label+'　'+Math.floor(progress*100)+'%';
   slider.value=s.iteration;value.textContent=s.iteration+' 步';
 };
 window.syncStep(state);
 slider.oninput=()=>{
   playing=false;
   const target=+slider.value,prior=state,epoch=runEpoch;
   value.textContent=target+' 步';
   cancelAnimationFrame(pending);
   pending=requestAnimationFrame(()=>{
     if(prior!==state||epoch!==runEpoch||playing)return;
     const end=prior.endStep||(!prior.running?prior.iteration:null);
     if(target<state.iteration)state=createStudy(selectedId,prior);
     while(state.running&&state.iteration<target)advanceStudy(state);
     state.endStep=end;
     accumulated=0;activeHistory=-1;update();render();
   });
 };
})();
