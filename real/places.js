// Additional names and junctions reference the existing spawn IDs. All coordinates
// are in campus metres at foot height. A doorway is not an edge through a wall.
const CampusPlaces=(()=>{
 const names={
  court:['室外篮球场','露天球场 篮球场 操场 篮球'],basket:['馆内篮球场','第二体育馆 二楼 2F 室内篮球场 篮球'],
  wash:['浣衣坊','洗衣房 洗衣店 洗衣机 生活区'],shop:['生活区商店','小卖部 超市 便利店'],stairs:['乐学楼西梯','教学楼 楼梯 牌匾'],
  class:['阶梯教室','万有楼 一楼 1F 教室 阶梯课室'],lecture:['万有楼侧门','一层 1F 万有楼入口 左门 教室入口'],
  court2:['万有广场','万有楼 正门 一楼 大台阶 1F'],roman:['罗马广场','承运坛 二楼 天台 2F 万有楼'],
  pond:['黑天鹅池','天鹅湖 亭子 白桥'],fish:['锦鲤小桥','喂鱼 池塘'],staff:['乐学楼办公室','教师 答疑'],lift:['博学楼','电梯 理想大学'],
  gate:['省实路正门','校门 大门 一号 省实路1号'],hall:['师生饭堂','食堂 餐厅'],badminton:['二楼羽毛球场','第二体育馆 球馆 2F 羽球'],
  flower:['异木棉树下','木棉花 东侧楼梯 乐学楼'],dorm:['宿舍中庭','学生宿舍 寝室'],square:['院士广场','登字石 雕像'],field:['足球场','跑道 操场 田径场 无线电测向 测向机 PJ80 陈老师 猎狐']
 };
 const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/第?([一二三四五六两1-6])\s*(?:楼|层|f)|f\s*([1-6])/g,(_,a,b)=>(b||'一二三四五六'.indexOf(a)+1||(a==='两'?2:a))+'f').replace(/[ ·　.\-]/g,'');
 function lookup(spots,query){
  const terms=query.normalize('NFKC').trim().split(/\s+/).map(normalize).join(' ').replace(/([1-6]f)/g,' $1 ').trim().split(/\s+/);
  const rows=spots.map(([id,title,x,y,yaw,index])=>{
   const [name=title,aliases='']=names[id]||[];
   return {id,name,index,x,y,yaw,aliases}
  });
  for(const p of extra){
   const src=rows.find(r=>r.id===p.parent);
   rows.push({...p,index:src.index,x:nodes[p.id][0],y:nodes[p.id][1]})
  }
  for(let i=2;i<=5;i++)rows.push({id:'ride'+i,parent:'lift',name:'博学楼电梯 · '+i+'楼',index:120,ride:i,aliases:'博学楼 观景梯 电梯'});
  return rows.filter(p=>{
   p.floor=p.ride||floors[p.id];
   p.text=normalize([p.name,p.aliases,p.id].join(' '));
   return terms.every(q=>/^[1-6]f$/.test(q)?p.floor===Number(q[0]):p.text.includes(q))
  })
 }
 // A floor graph with two approach lanes and a central gallery. The upper deck
 // and the raked seating share their plan coordinates, never their elevation.
 const nodes={
  court2:[100.5,36.45,.23], approach:[100.5,42.32,.23], bottom:[100.5,43.6,.23], top:[100.5,53.39,3.83],
  galleryTop:[100.5,61.61,3.84],roman:[102.56,72.4,3.83],
  lecture:[88.947,42.32,.23],left:[88.947,56.66,.23],rightDoor:[112.053,42.32,.23],right:[112.053,56.66,.23],
  desk:[100.5,56.66,.23],class:[100.5,65.24,1.174],
  west:[-125.7,11.855,.17],high:[-139.94,11.855,4.61],gymEntry:[-139.94,4.86,4.615],badminton:[-140.76,2.1,4.615],
  aisle:[-140.76,-55.34,4.615],cross:[-145.23,-55.34,4.615],basket:[-145.23,-62.67,4.615]
 };
 const chains=[['court2','approach','bottom','top','galleryTop','roman'],['approach','lecture','left','desk','class'],['approach','rightDoor','right','desk'],['west','high','gymEntry','badminton','aisle','cross','basket']];
 const targets=['court2','lecture','class','roman','west','badminton','basket'];
 // Measured in model metres. All outdoor links are checked in both directions
 // in qa/links26.txt. Direct entries into a flight still require a height test.
 const outdoor={base:{"staff":[150,6,0.047],"relay":[-31,-38,0.17],"shore":[-12.48,72.413,0.24],"bench":[61.145,-81.41,0.21],"stairs":[143.757,6.517,0.047],"pond":[-19.4,63.28,0.15],"fish":[162.68,40.5,0.48],"field":[-64,-45.6,0.22],"flower":[174.54,7.74,0.31],"square":[118,-39.98,0.17],"court":[33.18,-119,0.23],"dorm":[112,-96.37,0.27],"wash":[153.8,-116.37,0.17],"shop":[68.35,-122.301,0.23],"west":[-125.7,11.855,0.18],"hall":[-30.216,-149.8,0.17],"gate":[171,-39.45,0.16],"lecture":[88.947,42.32,0.23],"gallery":[144,66.62,0.3],"lift":[8.4,11.54,0.047],"court2":[100.5,36.45,0.23],"heng":[148.46,49.32,0.359],"gezhi":[75.4761,87.93469999999999,0.27],"fit":[-57,41.74,0.22],"hallWest":[-48.28,-153.5,0.173],"board":[10.63,14.5,0.047]},links:[
  ["hall","hallWest",[-30.216,-147.25,.17],[-43.9,-147.25,.17],[-47.25,-150.4,.17],[-47.78,-151.84,.173],[-47.78,-153.5,.173]],
  ["lift","board"],
  ["court2","stairs",[116.5,31.5,0.23],[128,29,0.047],[132.5,24.5,0.22],[133,12.5,0.047],[135.5,5,0.047],[136.5,4,0.047],[140.5,4,0.047]],
  ["stairs","staff"],
  ["staff","flower",[160.5,4,0.047],[179,5.5,0.047],[182.42,6,0.13],[182.42,6.5,0.3],[177,6.5,0.32]],
  ["stairs","heng",[140.5,4,0.047],[136.5,4,0.047],[135.5,5,0.047],[133,14,0.047],[132,25.5,0.22],[142,36,0.25],[143.5,36.5,0.25],[150.5,46,0.31],[149,48,0.23]],
  ["heng","fish",[153,49.5,0.359],[163,49.5,0.359]],
  ["heng","gallery",[150,49.5,0.359],[151,48.5,0.35],[150,45.5,0.25],[149.5,45,0.25],[137,46,0.22],[136,47,0.22],[139.5,65,0.16],[142,68.5,0.29]],
  ["court2","square",[116.5,31.5,0.23],[128,29,0.047],[128.5,27,0.047],[129.5,14.5,0.15],[129.5,-4,0.14],[125,-22,0.23],[119.5,-27.5,0.23]],
  ["gate","square",[163,-30.5,0.16],[161,-30,0.19],[154,-29,0.24],[135.5,-29,0.24],[128.5,-29,0.2],[126,-30.5,0.19]],
  ["lecture","lift",[70.5,39,0.15],[52,39,0.047],[33.5,39,0.19],[16.5,31.5,0.047],[15,31,0.047],[10.5,20,0.047]],
  ["lift","pond",[6,16.5,0.047],[-3,29,0.047],[-10,38,0.047],[-13,43,0.047],[-18.5,61,0.047]],
  ["pond","shore",[-17,63,0.15],[-12.5,71,0.24]],
  ["pond","gezhi",[-4.5,54.5,0.14],[14,54,0.047],[20.5,54,0.047],[33,66,0.047],[48,77,0.047],[65.5,84,0.047],[73.5,87.5,0.22]],
  ["lift","fit",[2,14,0.047],[-9.5,24,0.047],[-27,30.5,0.047],[-44.5,37,0.047]],
  ["fit","west",[-73,32,0.13],[-90.5,25,0.17],[-104.5,19,0.047],[-122.5,13,0.047]],
  ["fit","field",[-57,23,0.17],[-57,4.5,0.2],[-57,-14,0.22],[-59,-32.5,0.22]],
  ["field","relay",[-45.5,-43.5,0.22]],
  ["field","hall",[-62.5,-64.5,0.22],[-56,-82,0.22],[-46,-97.5,0.22],[-33,-110.5,0.17],[-23,-120.5,0.19],[-23.5,-132.5,0.13]],
  ["hall","court",[-29.5,-148.5,0.17],[-15,-137,0.14],[-0.5,-132,0.18],[17,-125,0.22]],
  ["court","bench",[46.5,-105.5,0.2],[49,-102,0.18],[50,-101.5,0.18],[56,-95,0.2],[59,-86.5,0.18],[61,-85,0.28],[61.5,-84.5,0.21]],
  ["court","shop",[52,-119,0.2]],
  ["shop","erya",[67,-121,0.23],[68,-102.5,0.13],[68,-84,0.13],[68,-79,0.13],[69,-78,0.047],[87.5,-78,0.047],[104,-75,0.14],[121.5,-75,0.14]],
  ["dorm","erya1",[113.5,-96,.27]],
  ["shop","xinjin",[67,-123.5,.23],[68.5,-131.5,.047],[69.5,-132,.17],[88,-132,.17],[106.5,-131.5,.17]],
  ["wash","xinjin",[143.5,-116,.17],[125,-116,.17],[117,-129.5,.17]],
  ["erya","wash",[126.5,-75,0.14],[144.5,-75,0.14],[163,-77,0.047],[166.5,-77,0.047],[167,-78,0.047],[167.5,-90,0.14],[167.5,-102,0.14],[166.5,-105.5,0.14],[156.5,-115.5,0.17]],
  ["bench","square",[74.5,-68,0.047],[76.5,-68,0.047],[90.5,-65,0.047],[91.5,-65,0.047],[100,-57,0.23],[100,-56,0.23],[112.5,-46.5,0.24]],
  ["lift","square",[22,-1.5,0.047],[40,-7,0.14],[42.5,-6.5,0.14],[61,-6.5,0.14],[63.5,-6.5,0.14],[67,-9.5,0.15],[69.5,-13,0.15],[80,-14,0.16],[92,-16.5,0.16],[101.5,-25,0.26],[112.5,-33.5,0.24]],
  ["lecture","gezhi",[83,48,0.23],[64.5,48,0.047],[59.5,48,0.047],[58.5,49,0.047],[58.5,65.5,0.22],[71.5,78.5,0.22],[76.5,85.5,0.28],[76.5,86.5,0.27]]
 ]};
 Object.assign(nodes,outdoor.base);
 for(const [a,b,...points] of outdoor.links){
  chains.push([a,...points.map((p,i)=>{const id=a+'_'+b+i;nodes[id]=p;return id}),b])
 }
 const extra=[],floors={stairs:1,flower:1,heng:1,staff:1,hall:1,west:1,gezhi:1,lift:1,lecture:1,court2:1,class:1,roman:2,basket:2,badminton:2};
 function add(id,name,parent,point,level,aliases='',yaw=0){
  nodes[id]=point;extra.push({id,name,parent,yaw,aliases});
  if(level)floors[id]=level
 }
 // Use the same hall and stair centres as the collision model. Only the ground
 // floor connects to the approach from the street. Through-routes between
 // the shop and laundry stay outside the access gates.
 const dorms=typeof module!=='undefined'&&module.exports?require('./dorm35.js'):CampusDorm;
 for(const {id,name,entry,halls,stairs,z} of dorms.blocks){
  const aliases='学生宿舍 寝室 宿舍楼 '+name;
  const cx=r=>(r.x0+r.x1)/2,cy=r=>(r.y0+r.y1)/2;
  const [north,south,west,middle,east]=halls;
  const depth=(north.y1-north.y0)/2;
  add(id,name+' · 正门','dorm',[entry.x,entry.y+2,id==='erya'?.37:.17],1,aliases+' 北门 入口 闸机',Math.PI);
  chains.push([id,id+'1']);
  for(let i=0;i<z.length;i++){
   const level=i+1,key=id+level;
   add(key,name+' · '+level+'楼环廊','dorm',[entry.x,cy(north),z[i]],level,aliases+' 楼梯 走廊 连廊',Math.PI);
   function node(tag,x,y,height=z[i]){
    nodes[key+tag]=[x,y,height];return key+tag
   }
   const nw=node('NW',cx(west),cy(north)),sw=node('SW',cx(west),cy(south));
   const ne=node('NE',cx(east),cy(north)),se=node('SE',cx(east),cy(south));
   const midN=node('N',cx(middle),cy(north)),midS=node('S',cx(middle),cy(south));
   chains.push([nw,midN,key,ne],[midN,midS]);
   // Each lane continues the hall centre line to a different side of the
   // half landing. This prevents shortcuts across the stairwell handrail.
   const [[westUp,westDown],[eastUp,eastDown],[rearUp,rearDown]]=stairs.map((s,j)=>{
    const lane=(tag,sign,d,h)=>node(tag+j,s.x+d*s.dx+sign*s.dy*s.width/4,s.y+d*s.dy-sign*s.dx*s.width/4,h);
    const up=lane('up',1,-depth),down=lane('down',-1,-depth);
    if(level<z.length){
     const d=s.run+s.turn/2,h=(z[i]+z[i+1])/2;
     chains.push([up,lane('in',1,d,h),lane('out',-1,d,h),id+(level+1)+'down'+j])
    }
    return [up,down]
   });
   chains.push([nw,westUp,westDown,sw],[ne,eastDown,eastUp,se],[sw,midS,rearUp,rearDown,se])
  }
 }
 add('xie','乐学楼 · 谢级长','staff',[151.55,13.04,.52],1,'架空层 毽子 踢毽子 五人 音游 级长');
 nodes.xieStep=[151.55,10,.047];
 chains.push(['staff','xieStep','xie']);
 add('gymEast','第一体育馆 · 东门','festival',[70,-37.4,.16],1,'一体 正门 东正门 玻璃门',Math.PI/2);
 add('gymDeck','第一体育馆 · 二楼看台','festival',[39,-17.8,5.151],2,'一体 室内侧梯 楼梯 观赛廊',Math.PI);
 add('gymStage','第一体育馆 · 二楼飘台','festival',[65.94,-32.94,4.78],2,'一体 牌匾下 街舞社排练 平台 阳台 室内侧梯 前庭 楼梯',Math.PI+.034);
 add('gymFoyer','第一体育馆 · 前庭','festival',[60.57,-37.4,.24],1,'一体 门厅 楼梯',0);
 Object.assign(nodes,{gymApproach:[66,-60,.047],gymTurn:[65,-58.5,.047],gymPath:[64,-50.5,.047],
  gymFoot:[60.57,-31.66,.24],gymLanding:[60.57,-25.68,2.51],gymBend:[57.72,-25.68,2.51],
  gymTop:[57.72,-32.94,4.78],gymDoor:[61.55,-32.94,4.78],gymConnector:[55.12,-32.94,4.78],
  gymGallery:[55.12,-17.8,5.151]});
 chains.push(['shop_erya4','gymApproach','gymTurn','gymPath','gymEast','gymFoyer','gymFoot','gymLanding','gymBend','gymTop','gymDoor','gymStage'],
  ['gymTop','gymConnector','gymGallery','gymDeck']);
 names.west=['第二体育馆入口','二体 体育馆 外梯'];
 names.basket[1]+=' 二体 篮球馆';
 names.badminton[1]+=' 二体';
 names.hall[1]+=' 东梯 楼梯';
 names.stairs[1]+=' 西侧楼梯 西楼梯';
 names.flower[1]+=' 东梯 东楼梯';
 names.heng=['恒学楼梯口','恒学楼 楼梯'];
 names.lift=['博学楼广场','博学楼 电梯 理想大学'];
 names.gezhi=['格致楼梯口','格致楼 楼梯'];
 add('board','博学楼电梯口','lift',nodes.board,1,'候梯 电梯 观景梯',-Math.PI/2);
 add('pavilion','天鹅池中亭','pond',[-19.4,74.03,1.081],0,'白桥 黑天鹅池 亭子');
 add('hallWest','饭堂西梯','hall',nodes.hallWest,1,'师生饭堂 食堂 西侧楼梯',Math.PI/2);
 add('hallEast2','饭堂东梯 · 2楼','hall',[-30.216,-160.995,4.266],2,'师生饭堂 食堂 楼梯',Math.PI);
 add('hallWest2','饭堂西梯 · 2楼','hall',[-60.28,-153.5,4.815],2,'师生饭堂 食堂 楼梯',Math.PI/2);
 add('gezhi2','格致楼 · 2楼平台','gezhi',[73.164+.94*1.35-.342*4.39,90.34+.342*1.35+.94*4.39,3.308],2,'门廊 楼梯');
 const rom=r=>[102.56+Math.sin(.495)*r,59.78+Math.cos(.495)*r];
 nodes.arc=[...rom(16.9),3.83];
 add('stands','罗马广场看台','roman',[...rom(29.34),6.558],2,'承运坛 弧形看台 万有楼',2.65);
 chains.push(['pond','pavilion'],['hall','hallEast2'],['hallWest','hallWest2'],['gezhi','gezhi2'],['roman','arc','stands']);
 function tower(id,label,entry,xy,levels,yaw){
  let prev=id;
  for(let i=0;i<levels.length-1;i++){
   const [a,b,c,d]=xy,lo=levels[i],hi=levels[i+1],mid=(lo+hi)/2,k=id+(i+2);
   const turn=[a,b,c].map((p,j)=>{nodes[k+'t'+j]=[...p,j===0?lo:mid];return k+'t'+j});
   add(k,label+' · '+(i+2)+'楼',id,[...d,hi],i+2,'楼梯 教学楼 '+(id==='stairs'?'西侧楼梯 西楼梯':id==='flower'?'东侧楼梯 东楼梯':'恒学楼'),yaw);
   chains.push([prev,...(i?[]:entry),...turn,k]);prev=k
  }
 }
 nodes.eastFoot=[174.54,14.486,.65];nodes.hengFoot=[146.36,49.34,.359];
 tower('stairs','乐学楼西梯',[],[[143.757,10.736],[143.757,16.574],[141.534,16.574],[141.534,10.736]],[.515,3.99,7.89,11.79,15.69],0);
 tower('flower','乐学楼东梯',['eastFoot'],[[176.79,14.486],[183.15,14.486],[183.15,16.588],[176.79,16.588]],[.65,3.95,7.84,11.73,15.62],-Math.PI/2);
 tower('heng','恒学楼梯口',['hengFoot'],[[146.36,49.646],[140.56,49.646],[140.56,47.701],[146.36,47.701]],Array.from({length:6},(_,i)=>.359+3.9*i),Math.PI/2);
 // Connect both Le Xue staircases through the open ground floor and offer
 // clear starts behind the columns in both Wan You galleries.
 Object.assign(nodes,{
  lexSouth:[147.8,10.82,.28],lexFront:[147.8,14.486,.52],lexEast:[161,14.486,.515],
  lexNorth:[161,29.97,.28],lexRear:[147.8,22,.515],lexMiddle:[161,22,.515],
  wyWest:[64.5,51.15,.50],wyWestEnd:[83,51.15,.50],
  wyEast:[117.5,51.15,.50],wyEastEnd:[131,51.15,.50],
  wyApproach:[117.5,48.02,.23],wyOuter:[131,48.02,.047],
  gymExit:[56.5,-41,.24],gymAisle:[56.5,-46,.24],gymSouth:[44,-46,.24],
  gymCentre:[44,-32,.24],gymNorth:[25.8,-24,.24],gymRiser:[25.8,-18.33,.84]
 });
 chains.push(
  ['stairs2t0','lexSouth','lexFront','xie','lexEast','eastFoot'],
  ['lexFront','lexRear','lexMiddle','lexEast'],['lexMiddle','lexNorth'],
  ['lecture_gezhi1','wyWest','wyWestEnd','lecture_gezhi0'],
  ['rightDoor','wyApproach','wyEast','wyEastEnd','wyOuter','court2_stairs1'],
  ['gymFoyer','gymExit','gymAisle','gymSouth','gymCentre','gymNorth','gymRiser']
 );
 for(const key of [...Object.keys(outdoor.base),...extra.map(x=>x.id)])if(!targets.includes(key))targets.push(key);
 const adjacency={};
 for(const chain of chains)for(let j=1;j<chain.length;j++){
  const a=chain[j-1],b=chain[j];
  (adjacency[a]??=[]).push(b);(adjacency[b]??=[]).push(a)
 }
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 // Per contact, in campus metres. Both directions use the same threshold.
 // Keep a microscopic tolerance for sums like 4.8 - 4.4 in the float mesh.
 const maxStep=.48;
 const canStep=(from,to)=>Number.isFinite(from)&&Number.isFinite(to)&&Math.abs(to-from)<=maxStep+1e-6;
 function pass(a,b,allowed){
  const n=Math.ceil(distance(a,b)/.06);
  let z=a[2];
  for(let i=1;i<=n;i++){
   const next=allowed(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,z,true);
   if(!canStep(z,next))return false;
   z=next
  }
  return Math.abs(z-b[2])<.17
 }
 // Cache only static edges within the same collision revision. The connector
 // from the current foot position is always tested from scratch.
 const cache=new WeakMap();
 function paths(from,allowed,revision){
  let hits=cache.get(allowed);
  if(revision===undefined||!hits||hits.revision!==revision){
   hits={revision,edges:new Map()};cache.set(allowed,hits)
  }
  function clear(a,b){
   const key=a+'>'+b;
   if(!hits.edges.has(key))hits.edges.set(key,pass(nodes[a],nodes[b],allowed));
   return hits.edges.get(key)
  }
  const costs={},prev={},todo=new Set(),results={};
  for(const [key,p] of Object.entries(nodes)){
   let d=distance(from,p);
   if(d<16&&pass(from,p,allowed)){costs[key]=d;todo.add(key)}
  }
  while(todo.size){
   let key=[...todo].reduce((a,b)=>costs[a]<=costs[b]?a:b);todo.delete(key);
   for(const dest of adjacency[key]||[]){
     const a=nodes[key],b=nodes[dest],newCost=costs[key]+distance(a,b);
     if(newCost+1e-6<(costs[dest]??Infinity)&&clear(key,dest)){
      costs[dest]=newCost;prev[dest]=key;todo.add(dest)
     }
   }
  }
  for(const id of targets)if(costs[id]>.35){
   let path=[];for(let k=id;k;k=prev[k])path.unshift(nodes[k]);
   results[id]={id,path,length:costs[id]}
  }
  return results
 }
 return {lookup,nodes,pass,paths,targets,chains,extra,maxStep,canStep}
})();
if(typeof module!=='undefined')module.exports=CampusPlaces;
