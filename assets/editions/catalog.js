window.editions = {
  selforg: {
    number:'03', name:'自组织树模型', title:'迎光山毛榉',
    stages:['幼苗展叶','侧芽接力抽梢','向光枝争取空间','树冠逐渐合拢'],
    story:'第一对嫩叶展开后，主梢分几轮向上生长。向光处的新枝伸得更远，拥挤处的芽逐渐停长。试着在第 15 秒暂停，切换左右来光，比较同一株树的两种生长结果。'
  },
  reaction: {
    number:'04', name:'反应–扩散系统', title:'潮汐青瓷', stages:['釉下起伏','纹路分化','脊线汇合','釉色沉定'],
    story:'器腹先浮出几处浅痕，随后分岔、游走，在肩部联成细长的脊线。转动器身，观察凹处的积釉和凸缘上的淡青色。',
    jewel:'洄纹戒', metal:0xd5dfdb, atelier:'Tide', detail:'反应扩散的浓度差化作高低不同的银脊。两股水纹在指背相遇，细纹从其间分出，沿戒肩隐入光面。掌侧收窄，内圈连续。', ringPath:'atelier/Tide', sizes:{6:'内径 16.5 mm · 戒面宽约 7.71 mm · 925 银估重 2.82 g',9:'内径 18.9 mm · 戒面宽约 8.58 mm · 925 银估重 4.38 g'}
  },
  lsystem: {
    number:'06', name:'L 系统', title:'卷羽蕨', stages:['羽轴抽长','侧轴展开','小羽片舒展','尾梢展开'],
    story:'弯曲的羽轴上，侧轴从低到高依次展开。同一条分枝规则在更小的羽片上重复，细密的末梢沿着光线收拢。',
    jewel:'卷羽蕨耳坠', metal:0xe5d9c7, atelier:'pinna-pair', detail:'卷起的蕨尖藏住吊眼。沿着弯曲的羽轴，七对羽片错落展开，三十五枚小羽片由同一分枝规则生成。左右耳坠相向，叶缘和梢端圆收。', size:'单只约 34.95 mm · 耳钩和跳环另配'
  },
  phyllotaxis: {
    number:'07', name:'叶序抑制场模型', title:'碧心莲座', stages:['初叶舒展','螺旋错位','叶心聚拢','叶缘着色'],
    story:'新叶从叶心尚有空隙的位置抬起。外层逐渐摊开，内层仍然蜷着，粉青色的叶片边缘透出一线胭脂。',
    jewel:'日轮坠', metal:0xeeb960, atelier:'phyllotaxis', detail:'从中央留白向外，十三道弯曲的脊线逐渐翻起。内圈一道长孔，在外圈分作两道错开的窄孔。顶端金属脊上单开一枚圆孔，连接环固定在日轮上方，三十九处镂空保留给光线。', size:'宽约 31.20 mm · 顶部独立吊孔'
  },
  physarum: {
    number:'08', name:'黏菌运输网络', title:'流金群岛', stages:['探出细丝','跨接成环','弱路退去','主路增厚'],
    story:'细丝从中央探索邻近的营养点，跨越凹处连成环。连接多个远端的通道渐渐变厚，部分支路随之退去。',
    jewel:'双汊腕环', metal:0xded6c9, atelier:'wrist', detail:'两道弧脊沿腕背交汇，二十九处网孔向两侧收细。保留椭圆内弧，将腕面收窄到 19 mm，开口两端微微外翻，接触处加宽。', size:'内椭圆约 59 × 46 mm · 开口约 29.71 mm'
  },
  neuralca: {
    number:'09', name:'神经元胞自动机', title:'绯潮海扇', stages:['基部萌发','珊瑚扩张','局部缺损','边缘再生'],
    story:'从根部开始，生长沿相邻的珊瑚枝传递。后段一处组织消退，附近枝缘向缺口内重新闭合。以网格邻域演示再生过程。',
    jewel:'绯潮结', metal:0xe29779, atelier:'silk', detail:'取三瓣生长图案的中线，拉长上瓣，让下缘偏向一侧。玫瑰金色的缎带翻转三次，细缝随弧线张合，链条穿过上瓣背后的横孔。', size:'高约 36 mm · 链另配'
  },
  gca: {
    number:'10', name:'三维生成式元胞自动机', title:'潮蚀骨塔', stages:['晶核聚集','孔壁生长','孔道贯通','边缘矿化'],
    story:'细胞在弯曲的骨架上向相邻空间扩展，局部退去形成贯穿孔道。转到侧面，可以透过近处的孔洞看到内部连续的曲面。',
    jewel:'洞石印戒', metal:0xe2c796, atelier:'gca', ringPath:'atelier/gca', detail:'孔道从戒面弯入两肩，在指腹一侧收成连续的戒臂。小号的开口斜向穿插，大号的拱梁横向展开。两种戒围分别计算了孔位和截面。', sizes:{6:'内径 16.5 mm',9:'内径 18.9 mm',pair:'女款 US 6 · 男款 US 9'}
  }
};

// These studies have their own growth viewers. Only the print model uses the shared renderer.
window.jewelry = {
  
...window.editions,
  estuary: {
    number:'08',name:'黏菌运输网络',jewel:'流域颈饰',metal:0xf1c17d,atelier:'estuary',
    detail:'两股细流沿锁骨展开。十六组起讫点之间的通量决定枝路粗细，支流在中段交错，围成十五处透空。两端向后回弯。',
    size:'宽约 70.10 mm · 两端接链'
  },
  mountain: {
    number:'11',name:'高度场浮雕',title:'山形首饰',jewel:'山形首饰',atelier:'mountain',metal:0xd4d6d5,
    detail:'沿着外缘转到侧面，山脊从薄处渐次抬起。正面能看到三处透空，背面保留了原件的凹面和孔壁。银色仅作材质示意。',
    size:'按毫米读取约 64.15 × 34.33 × 4.35 mm'
  },
  colonization: {
    number:'02', name:'空间殖民算法', title:'银色分枝', jewel:'掠羽胸针', metal:0xd9d7d1,
    detail:'五道分枝沿弧线收成羽尖，四道弧形细枝顺着外沿向主脊收拢。转到背面，打开背针可以观察铰座与旋扣的配合。',
    size:'52 × 36.07 × 5.30 mm · 双焊台中心距 23.01 mm · 活动背扣另配'
  },
  selforg: {
    number:'03', name:'自组织树模型', title:'迎光山毛榉', jewel:'逐光戒指', metal:0xdfb777,
    detail:'13 个芽点争取光照与空间。五轮计算后，六条侧枝沿戒肩伸展，背光侧留出较大的空隙。点击「分枝依据」可分辨主轴、保留枝和承力结构。',
    ringPath:'sun-pair/Sun', sizes:{pair:'女款 US 6 · 内径 16.5 mm · 925 银约 2.84 g　／　男款 US 9 · 内径 18.9 mm · 925 银约 4.74 g',6:'内径 16.5 mm · 戒面宽约 9.46 mm · 925 银估重 2.84 g',9:'内径 18.9 mm · 戒面宽约 11.08 mm · 925 银估重 4.74 g'}
  },
  dla: {
    number:'05', name:'扩散限制凝聚模型', title:'蕨状铜', jewel:'双蕨颈饰', atelier:'fernarc', metal:0xf7c77a,
    detail:'中央的分枝向左右两处链孔延伸，一支偏向右下。九条主线之间以细脉回接，留下 166 个大小不同的开口。两翼沿锁骨向后弯，链孔处相对中部回收约 4.4 mm。',
    size:'60.63 × 34.90 × 9.50 mm · 链孔内径约 1.46 mm · 跳环和链另配'
  }
};
window.atelierKey=(id,size=6)=>id==='reaction'?'Tide-'+size:id==='gca'?'gca-'+size:window.jewelry[id]?.atelier;
window.atelierAngle=id=>id==='physarum'?1.10:id==='reaction'?1.23:id==='gca'?.78:0;
window.atelierMetal=(id,size)=>id==='gca'&&String(size)==='9'?0xd9dddf:window.jewelry[id]?.metal;
