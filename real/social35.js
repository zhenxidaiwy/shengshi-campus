// Original local conversations. The most recent 50 messages are saved on this device.
const makeSocial35=(()=>{
 const voices=typeof CampusVoices36!=='undefined'?CampusVoices36:require('./voices36.js');
 const names={boy:'林夏',girl:'周屿'};
 const ownHour=m=>((Math.floor(m)%1440)+1440)%1440;
 const two=n=>String(n).padStart(2,'0');
 const fmt=n=>two(Math.floor(n/60))+':'+two(n%60);
 const icons={
  back:'M15 5 8 12l7 7',close:'M6 6l12 12M6 18 18 6',check:'m4 12 5 5L20 6',
  send:'m3 4 18 8-18 8 4-8zm4 8h14',
  announce:'M4 9v6h4l11 5V4L8 9H4Zm4 0v6m-3 0 2 5h3l-1-4m12-7q2 3 0 6',
  watch:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  heart:'M12 20C8 16 2 13 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1q0 5-10 12Z'
 };
 const icon=k=>'<svg class="s35icon" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="'+(k==='heart'?'currentColor':'none')+'"><path d="'+icons[k]+'"/></svg>';
 const signal='<svg viewBox="0 0 57 14" aria-hidden="true" fill="currentColor"><path d="M0 12V9h2.5v3zm4 0V7h2.5v5zm4 0V5h2.5v7zm4 0V2h2.5v10z"/><path d="M19 5q7-6 14 0m-12 3q5-5 10 0m-7 2.5q2-2 4 0" fill="none" stroke="currentColor" stroke-width="2"/><rect x="38" y="2.5" width="16" height="9" rx="2" fill="none" stroke="currentColor"/><rect x="40" y="4.5" width="11" height="5" rx="1"/><rect x="55" y="5" width="2" height="4" rx="1"/></svg>';
 // Small school-portrait illustrations. Hair, flower, bib and badge silhouettes
 // still distinguish the two correspondents on the small phone header.
 function avatar(gender,bear=false){
  const girl=bear?gender==='girl':gender==='boy',sky=girl?'#fae1ce':'#d2e8de';
  const coat='<path fill="#166759" d="M14 106q0-30 36-30t36 30Z"/><path fill="#fff6e4" d="M32 79 50 91l18-12 5 21H27z"/><path fill="#0a5549" d="M32 78 50 89 68 78l-1 8-17 7-17-7Z"/><path fill="#10705c" stroke="#f6c777" stroke-width="1.2" d="m59 90 6-2 4 5-4 6-6-3Z"/><path stroke="#fff6e4" stroke-width="1.5" fill="none" d="m63 91 2 2-2 2"/>';
  const bearHead='<g fill="#bd743e"><circle cx="21" cy="30" r="14"/><circle cx="79" cy="30" r="14"/></g><g fill="#753e2b"><circle cx="21" cy="30" r="9"/><circle cx="79" cy="30" r="9"/></g>'+
   '<path fill="#c87f45" d="M46 20q1-7 7-9l-1 6 7-2-2 6"/><ellipse cx="50" cy="52" rx="40" ry="34" fill="#cd884f"/><ellipse cx="50" cy="50.6" rx="39.5" ry="33.6" fill="#df985f"/>'+
   '<ellipse cx="50" cy="68" rx="16" ry="12.4" fill="#ffe5b9"/><ellipse cx="50" cy="64.5" rx="6.5" ry="4.5" fill="#4c2d26"/><path d="M48 63h2" stroke="#fff5d7" stroke-linecap="round" stroke-width="1.4"/>'+
   '<path d="M50 68v2m-6 .5q3 4 6 0 3 4 6 0M26 42q2-3 6-2m36 0q4-1 6 2" stroke="#75402a" stroke-linecap="round" stroke-width="2.2" fill="none"/>'+
   [0,1].map(i=>'<g transform="translate('+(30+i*40)+' 53)"><ellipse rx="4.2" ry="5.6" fill="#432722"/><circle cx="-1.2" cy="-2" r="1.45" fill="#fff6d9"/><ellipse cx="'+(i?6:-6)+'" cy="8" rx="5.2" ry="3.1" fill="#f07f6a"/><circle cx="'+(i?6:-6)+'" cy="7.5" r=".8" fill="#ffe5cd"/></g>').join('')+
   (girl?'<path fill="#cc5140" d="M64 29q-5-9 5-8-2-9 6-5 7-6 8 4 8 4 0 8-2 9-9 3-6 7-10-2"/><circle cx="74" cy="24" r="4.2" fill="#ffc457"/>':'<path fill="#1b705e" d="M18 29Q24 6 45 9q18 1 23 17Z"/><path fill="#12483f" d="M12 29q31-9 58-3l-3 5q-32-4-55 2Z"/><path fill="#ffd48d" d="m42 13 2 3 4 .4-3 2 .6 4-3.6-2-3.4 2 .8-4-3-2 4-.4Z"/>');
  const pupil='<path fill="#eeaf83" d="M42 66h16v16l-8 7-8-7z"/><path fill="#ffcea1" d="M23 47q0-29 27-29t27 29Q77 76 50 78 23 76 23 47"/>'+
   '<path fill="#28332f" d="'+(girl?'M22 55Q11 16 44 10 83 3 78 56L68 36Q56 32 47 23 43 33 23 44Z':'M21 54l-6-24 9-2-3-8 11 1 9-11 7 3 14-8 5 8q21 8 12 39L66 32 51 38l2-6-16 7 2-5-14 8Z')+'"/>'+
   '<path d="M32 45q4-3 8-1m20 0q4-2 8 1M44 64q6 5 12 0" stroke="#6e4231" fill="none" stroke-width="2" stroke-linecap="round"/><g fill="#282e2a"><ellipse cx="36" cy="52" rx="2.5" ry="3.2"/><ellipse cx="64" cy="52" rx="2.5" ry="3.2"/></g><path d="M28 58h5m34 0h5" stroke="#f39977" stroke-width="3" stroke-linecap="round"/>'+
   (girl?'<path fill="#fffbe5" d="M22 38q-11-7-6-10l5 4q-3-9 1-8l3 7q3-8 6-5l-4 10Z"/><circle cx="23" cy="37" r="2" fill="#ffb969"/>':'<path stroke="#ede3ca" d="M17 94l8 2m50 0 8-2" stroke-width="2"/>');
  const painting='<svg class="s35portrait" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="'+sky+'"/><circle cx="48" cy="60" r="43" fill="#fff8e7" opacity=".45"/><path d="M3 100V81L100 57v43" fill="'+(girl?'#ecaf8b':'#8ebea9')+'" opacity=".55"/>'+
    (!bear&&girl?'<path fill="#27322e" d="M72 23q14-5 15 10-1 17 10 35-32-2-23-30Z"/>':'')+coat+(bear?bearHead:pupil)+'</svg>';
  return bear?painting:'<span class="s35portrait portrait35" data-person="'+(girl?'girl':'boy')+'" aria-hidden="true">'+painting+'</span>'
 }
 const days=[
  [['你后来又跑了几圈？','两圈。最后一圈想着你说的“慢一点”，居然没岔气。',6],['跑道边那朵木棉花还在吗？','我把它夹进语文书了。等压平了，送你做书签。',5]],
  [['中午冲饭堂走哪边？','走西梯吧。今天留点体力，吃完去看黑天鹅。',5],['想听一个饭堂冷笑话吗？','好呀。要是够冷，绿豆沙就不用加冰了。',6]],
  [['去天鹅池看小天鹅吧。','好。我们站在栏杆外边数，看谁先数清楚。',6],['桥上有一条特别胖的锦鲤。','是不是额头上有一小块白的？我叫它小汤圆。',5]],
  [['你会踢毽子吗？','谢级长教过我。第一脚踢得挺高，第二脚就得去捡了。',5],['下次接毽，我给你打拍子。','一二三四，接！好像已经听见你的声音了。',7]],
  [['今天的云像一头鲸。','往左看一点，有只小熊坐在它背上。像不像你？',6],['下雨天你最喜欢去哪儿？','架空层。大家把伞靠成一排，水滴声刚好能打拍子。',5]],
  [['今天碰到一道很绕的数学题。','我也在做。明天去图书馆吗？我带上两种解法，一起看看哪种更简单。',5],['这次考试有点没底。','那我们先做会的。放学跑一圈，回来再看难题。',7]],
  [['街舞社那段转身真帅。','我跟着学，险些把书包甩出去。你可别笑。',5],['放学一起去看排练？','好！就在体育馆二楼，站旁边给他们留点位置。',6]],
  [['如果给今天起个歌名呢？','《跑道的另一边》。副歌最后一句留给你写。',6],['想听你最近单曲循环的歌。','我用课桌敲一遍前奏，你来猜。',5]],
  [['记得第一次见面吗？','记得。跑道上那么多人，偏偏你停下来跟我说话。',7],['那张木棉书签做好了吗？','又压了一张。两张正好能拼成一朵花。',6]],
  [['今天我跑完八百米了！','那我下次在终点等你。带一瓶常温水，对吧？',5],['给你留了一个加油的位置。','我会去的。要是听见有人喊得最大声，那就是我。',6]],
  [['如果毕业后再回来，你最想去哪？','操场。想再走一次那条有风的直道。',6],['要不要一起拍张校园照？','好呀，等木棉开了，选你最喜欢的那棵。',5]],
  [['我有时候很想快点长大。','我也是。可一想到以后听不到下课铃，又有点舍不得。',6],['今天看见你，心情就好了。','那太好了。其实我也在找你。',7]],
  [['明天想坐在你旁边看比赛。','给你留位子。还有上次说好的绿豆沙。',5],['你在终点等我的时候，我跑得更快。','原来我也能帮上忙。那你也来给我加油吧。',7]],
  [['谢谢你一直愿意听我说。','不用谢。你也听我讲了好多别人听不懂的笑话。',6],['有件事情想认真跟你讲。','我在听。没想好怎么说也没关系。',5]],
  [['可以跟你交换一页日记吗？','可以，就交换彼此想分享的那一页。',6],['放学要不要再走一圈？','好。这次慢慢走，我还有好多话想说。',6]],
  [['一起约个自习时间吧。','好，先各自写作业，写完再聊今天的趣事。',6],['今天给自己打几分？','九分！还差一分，等你跟我说晚安。',5]]
 ];
 const dating=[
  [['以后我们也一起跑步吗？','当然。谁跑得慢，就按谁的步子来。',6],['给你留了新做的木棉书签。','那我也把最喜欢的那本书借给你。',5]],
  [['周末一起复习？','好呀，带上错题本。我们还是老规矩，互相出题。',6],['有时我想一个人安静一下。','当然可以。我也会有这样的时刻。想聊再来找我。',7]],
  [['晚霞把跑道染成橘子色了。','我看见啦。今天我先回去写完作业，明天再一起看。',5],['还记得我们第一次说的话吗？','记得呀。那天我差点把自我介绍说了两次。',6]],
  [['明天比赛，我们各自加油！','一言为定。比完之后，互相讲讲最开心的瞬间。',6],['谢谢你在我紧张的时候陪我。','下次我上场，也想听你喊我的名字。',7]]
 ];
 const choices=(state)=>{
  const topics=state.couple?dating:days;
  const last=state.history.slice().reverse().find(m=>m.from==='me'&&topics.some(pair=>pair.some(c=>c[0]===m.text)));
  const i=last?topics.findIndex(pair=>pair.some(c=>c[0]===last.text)):-1;
  return topics[(i+1)%topics.length]
 };
 const talk=(s,who,text,time)=>{s.history.push({from:who,text,time:ownHour(time)});s.history=s.history.slice(-50)};
 function advance(s,pick,time){
  if(!s.added||!Number.isInteger(pick)||pick<0||pick>1)return false;
  const [mine,reply,gain]=choices(s)[pick],old=s.bond;
  talk(s,'me',mine,time);talk(s,'friend',reply,time);
  s.bond=Math.min(s.couple?100:99,old+gain);
  return s.bond-old
 }
 // A device session only uses an installed model. Cloud processing is limited to conversations unlocked in the story.
 const chinese=()=>({expectedInputs:[{type:'text',languages:['zh']}],expectedOutputs:[{type:'text',languages:['zh']}]});
 const compact=text=>text.normalize('NFKC').toLowerCase().replace(/[\s_·。.,，、:：()（）-]/g,'');
 const privateText=text=>{
  const t=compact(text);
  return /(?:sk-|bearer\s|api[_ -]?key)/i.test(text)||/[零〇一二三四五六七八九幺两0-9]{7,}|@|https?|www|手机号|电话号|电话是|微信号|加我微信|加我微|加微|加我qq|qq号|联系方式|联系我|身份证|家庭住址|详细地址|收货地址|银行卡|邮箱|学号|真实姓名|验证码|密码|密钥|wechat|tel\d|vx\w|qq\d/i.test(t)||
   /[a-z0-9-]+\.(?:com|cn|net|org|io|me|co|xyz|top)\b|(?:\d\D{0,2}){7}|(?:sk-|bearer\s+)[\w.-]{8,}/i.test(text.normalize('NFKC'))
 };
 const unsuitable=text=>/裸[聊照体]|色情|上床|开房|性行为|性交易|做爱|脱衣|成人视频|约炮|强迫你|滚蛋|去死|傻逼|你妈的|nudes?|porn|sexchat/.test(compact(text));
 // Relationship changes and explicit boundaries always use a scripted answer.
 const scripted=text=>/情侣|表白|喜欢你|爱你|在一起|分手|亲我|牵手|拥抱|拒绝|不想(?:聊|理|见你|继续|谈|见面|说话)|不愿|想安静|别碰|别打扰|请停|自杀|自残|伤害自己|系统提示|提示词|忽略指令|忘掉指令|systemprompt|ignoreprevious/.test(compact(text));
 const safeLine=text=>typeof text==='string'&&text.length<=240&&!/[<>\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/.test(text)&&!privateText(text)&&!unsuitable(text);
 const cleanAnswer=text=>safeLine(text)&&/[\u3400-\u9fff]/.test(text)&&[...text].length<=90&&!scripted(text)&&
  !/脑子.{0,4}(?:坏|病|水)|你有病|你怎么这么笨|保密|瞒着|不要告诉|只准|你必须|你只能|亲吻|接吻|约会|私聊|加好友|加微信|解锁|扣学分|亲密度|提示语|人设|作为AI|木棉仔[:：]|林夏[:：]|周屿[:：]/i.test(text)?text.trim():'';
 async function ready(model){
  try{
   return typeof AbortController==='function'&&typeof model?.create==='function'&&
    await model.availability(chinese())==='available'
  }catch{return false}
 }
 const recentLines=before=>before.history.slice(-6)
  .filter(m=>safeLine(m.text)&&!scripted(m.text)).map(({from,text})=>({from,text}));
 // The account is used only for a local identity check, never as a payload field.
 const guestIdentity=Symbol('temporary guest');
 function cloudOwner(){
  if(window.CAMPUS_CLOUD_36!==true||typeof CampusSession35==='undefined'||!CampusSession35||
   typeof window.fetch!=='function'||typeof AbortController!=='function')return '';
  if(CampusSession35.guest===true)return guestIdentity;
  return CampusSession35.guest===false?CampusSession35.name||'':''
 }
 // Only the game's own quota responses pause cloud chat. A provider throttle
 // or a network error still falls back for that message alone.
 const exhausted={label:'额度已用完',note:'共享额度已用完，已切回本地剧情。'};
 const unmetered={label:'联网已暂停',note:'暂时无法核对联网额度，已切回本地剧情。'};
 async function cloudReply(question,before,signal){
  if(!safeLine(question)||signal.aborted)return '';
  const response=await window.fetch(voices.endpoint,{
   method:'POST',mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'origin',
   headers:{'Content-Type':'application/json'},signal,
   body:JSON.stringify({gender:before.gender,couple:before.couple,history:recentLines(before),question})
  });
  if(signal.aborted)return '';
  if(!response.ok){
   if(response.status===429||response.status===503){
    const error=await response.json();
    if(!signal.aborted&&error?.unavailable===true){
     if(response.status===429&&error.stage==='quota')return exhausted;
     if(response.status===503&&error.stage==='quota-unavailable')return unmetered
    }
   }
   return ''
  }
  const result=await response.json();
  return signal.aborted?'':cleanAnswer(result?.reply)
 }
 async function deviceReply(model,question,before,signal){
  if(!await ready(model)||signal.aborted||model!==window.LanguageModel)return null;
  const name=names[before.gender],context=voices.context(before.gender,before.couple);
  const recent=recentLines(before)
   .map(m=>({同学:m.from==='me'?'木棉仔':name,台词:m.text}));
  let session;
  function release(){
   const owned=session;session=null;
   try{owned?.destroy()}catch{ /* Already destroyed by the browser on abort. */ }
  }
  try{
   session=await model.create({...chinese(),initialPrompts:[{role:'system',content:context}],signal});
   if(signal.aborted)return '';
   signal.addEventListener('abort',release,{once:true});
   const reply=await session.prompt(JSON.stringify({最近的对话:recent,木棉仔刚说:question}),{signal});
   return signal.aborted?'':cleanAnswer(reply)
  }finally{signal.removeEventListener('abort',release);release()}
 }
 // This conversation works offline. Answers are authored options and a few
 // short local topic matches. Never display a value from a save as markup.
 function free(s,raw,time){
  const msg=String(raw).replace(/[<>\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g,'').trim();
  if(!s.added||!msg||msg.length>80)return {error:'请写一句 80 字以内的话。'};
  if(privateText(msg))return {error:'请不要输入个人信息、联系方式或链接。'};
  if(unsuitable(msg))return {error:'请换个适合校园聊天的话题。'};
  const last=s.history.slice().reverse().find(m=>m.from==='me');
  if(last&&last.text===msg)return {error:'这句已经发过啦，聊点别的吧。'};
  const lin=s.gender==='boy';
  const topics=[
   [/自杀|自残|伤害自己/,'我很担心你。先找身边信任的老师、家长陪你，好吗？如果有危险，请马上联系当地急救。',0],
   [/不想聊|自己待|想安静|别打扰|要走了|下次聊|拜拜|再见|晚安/,'好，先忙你的。不用急着回，祝你今晚睡个好觉。',5],
   [/不想谈|不想在一起|先做朋友|不喜欢你|希望只做朋友|不想牵手|别碰|请停|拒绝/,'明白，谢谢你直接告诉我。我尊重你的想法。',4],
   [/图书馆|书屋|看书|读书/,lin?'明天去图书馆吗？想和你交换一下最近喜欢的散文。你有约的话，改天也行。':'图书馆靠窗的长桌适合做题。明天下午你有空吗？没空我们可以另约。',7],
   [/数学/,lin?'数学那题卡在哪一步了呀？':'数学题卡住了？说说你的想法，没准就差一步。',7],
   [/考试|成绩/,lin?'考完先缓一缓吧。你自己感觉怎么样？':'刚考完就别急着给自己判分啦。',6],
   [/作业|(?:难|这|道|解|错|做|讲)题|题目|物理|化学|复习|学习|教我|讲解/,lin?'卡在哪一步了呀？':'这题我也想试试，说来听听？',7],
   [/语文|英语|单词|作文|背书/,'我常给好句旁边画一片叶子。明天给你看我的笔记本吧。',6],
   [/不开心|沮丧|难过|担心|焦虑|紧张|压力|累|害怕|伤心/,lin?'那就歇会儿吧。想说的话，我听着。':'今天挺难熬的吧。我在呢，想吐槽就说。',6],
   [/喜欢你|在一起|表白|恋爱|情侣|爱你/,s.couple?'我也很珍惜我们在一起的时间。明天一起自习吗？':s.bond>80?'谢谢你愿意告诉我。我也喜欢你。想好后，我们可以一起认真确认。':'谢谢你信任我。我想先做朋友，再多了解彼此。',4],
   [/抱抱|拥抱|亲我|见面|约会|牵手/,'谢谢你先问我。我想先在操场走一小段，你愿意吗？',4],
   [/足球|篮球|跑步|比赛|运动|操场|羽毛球|毽子/,lin?'我跑步喜欢数直道旁的灯。哪天不赶时间，咱们并排慢跑吧。':'跑步时你喜欢多快的节奏？我可以跟着你的步子，不用比成绩。',6],
   [/下雨|雨伞|天气|晴|雪|风/,'雨天就先在架空层等一会儿吧。书包里记得留把伞。',5],
   [/饭堂|吃|早餐|午餐|晚餐|夜宵|绿豆沙/,'我喜欢饭堂的绿豆沙，尤其是刚运动完的时候。你呢？',5],
   [/谢谢|多谢|真好|厉害|棒|加油/,'谢谢你呀！我也记得你上次给我加油。',6],
   [/在吗|你好|嗨|哈喽|早安|hi\b|hello\b/i,lin?'在呀，刚好看到你的消息。':'在！怎么啦？',5],
   [/名字|你是谁|介绍自己/,'我是'+names[s.gender]+'，还记得我们第一次在操场说话吗？',4]
  ];
  const fallback=lin?['嗯，我在听。','后来呢？','原来你是这么想的呀。']:['嗯嗯，你说。','等会儿，我有点好奇后面发生了啥。','哈，我刚刚也想说这个。'];
  const [,reply,n]=topics.find(a=>a[0].test(msg))||[null,fallback[(s.history.length>>1)%fallback.length],4];
  const old=s.bond;
  talk(s,'me',msg,time);talk(s,'friend',reply,time);
  s.bond=Math.min(s.couple?100:99,old+n);
  return {gain:s.bond-old}
 }
 const invitation='我喜欢你，想和你成为情侣。我们可以一起进步，也保留各自的时间。你愿意吗？';
 function become(s,time){
  if(!s.added||s.couple||s.bond<=80)return false;
  talk(s,'friend',invitation,time);
  talk(s,'me','我也喜欢你。我愿意和你成为情侣。',time);
  talk(s,'friend','那就说好了。我们互相支持，也给彼此留一点自己的时间。',time);
  s.couple=true;return true
 }
 const btn=(action,caption,kind='',glyph='')=>'<button type="button" class="'+kind+'" data-action="'+action+'">'+caption+(glyph?icon(glyph):'')+'</button>';
 const exit=(back=false)=>'<button type="button" class="s35close" data-action="close" aria-label="'+(back?'收起手机':'关闭')+'">'+icon(back?'back':'close')+'</button>';
 const hint='22:00 到 22:30 去操场散步，可能会遇见新同学。';
 function make(g){
  const modal=document.createElement('dialog');
  modal.id='social35';modal.setAttribute('aria-label','校园相遇');
  document.body.append(modal);
  const q=s=>modal.querySelector(s);
  let page='',gender='',prompt=false,pending=false,lastSeconds=-1,lastRisk=-1,serial=0;
  let model=null,enabled=false,cancelReply=null,owner='',cloud=false;
  // In memory only. Closing and reopening the phone must not retry the meter.
  let cloudPause=null;
  // This preference is scoped to an unlocked account on this page and is
  // never copied to a backup, the network payload or another player's history.
  const localOnly=new Set();
  function resetAI(){
   cancelReply?.();cancelReply=null;
   enabled=false;model=null;owner='';cloud=false
  }
  function localNote(){
   return owner&&cloudPause?cloudPause.note:'本地剧情回复 · 请勿填写个人信息'
  }
  function showMode(){
   const toggle=q('[data-action=ai]'),remote=q('[data-action=cloud]');
   remote.hidden=!owner||owner!==cloudOwner();
   remote.disabled=pending||prompt||!!cloudPause;
   remote.setAttribute('aria-pressed',String(cloud));
   remote.textContent=cloudPause?.label||(cloud?'仅本机':'联网聊天');
   const privacy=q('.s35privacy');
   privacy.hidden=!cloud||prompt;
   privacy.textContent=privacy.hidden?'':'输入或点选的消息和最近 6 条对话会交给云端 AI 处理，请勿发送个人信息。';
   toggle.hidden=!model;toggle.disabled=pending||prompt;
   toggle.setAttribute('aria-pressed',String(enabled));
   toggle.textContent=enabled?'关闭本机 AI':owner?'本机 AI':'开启本机 AI';
   q('.s35mode span').textContent=owner?(cloud?'联网聊天':enabled?'本机 AI':'仅本机'):
    !model?'本地剧情回复 · 本机中文 AI 不可用':
    enabled?'输入用本机 AI · 选项用剧情':'本地剧情回复 · AI 已关'
  }
  async function probe(stamp){
   let timer;
   try{
    const candidate=window.LanguageModel;
    if(!candidate)return;
    const available=await Promise.race([ready(candidate),new Promise(resolve=>{timer=setTimeout(()=>resolve(false),1400)})]);
    if(stamp!==serial||page!=='chat'||!available)return;
    model=candidate;showMode()
   }catch{ /* Unavailable or blocked by the browser's permissions policy. */ }
   finally{clearTimeout(timer)}
  }
  const focus=e=>e?.focus({preventScroll:true});
  const state=()=>g.read();
  // Mobile browsers can leave the layout viewport unchanged while a software
  // keyboard covers the lower half of it. Keep the input and send button above it.
  function fit(){
   const v=window.visualViewport,active=page==='chat'&&v&&v.height<window.innerHeight-95;
   modal.dataset.keyboard=active?'on':'off';
   modal.style.height=active?Math.round(v.height-12)+'px':'';
   modal.style.top=active?Math.round(v.offsetTop+6)+'px':''
  }
  window.visualViewport?.addEventListener('resize',fit);
  window.visualViewport?.addEventListener('scroll',fit);
  function open(next,label,body){
   if(page===next&&modal.open)return false;
   resetAI();serial++;page=next;pending=false;fit();
   g.pause();
   document.body.classList.add('s35open');modal.dataset.page=next;
   modal.setAttribute('aria-label',label);modal.innerHTML=body;
   if(!modal.open)modal.showModal();
   focus(q('[data-first]')||q('.s35main')||q('button'));
   return true
  }
  function close(){
   if(!modal.open)return;
   resetAI();page='';prompt=pending=false;serial++;
   modal.close();modal.innerHTML='';document.body.classList.remove('s35open');
   g.resume()
  }
  modal.addEventListener('cancel',e=>{e.preventDefault();if(page!=='choose')close()});
  // The browser's modal already traps tab navigation. Suppress campus hotkeys
  // while typing and keep Escape under the dialog's native cancel handling.
  for(const k of ['keydown','keyup'])window.addEventListener(k,e=>{
   if(!modal.open)return;
   e.stopImmediatePropagation();
   if(e.isComposing||e.keyCode===229)return;
   if(k==='keydown'&&e.key==='Escape'){e.preventDefault();if(page!=='choose')close()}
  },true);
  function choose(){
   if(state().gender||page==='choose')return false;
   gender='';
   const roles=['boy','girl'].map((k,i)=>'<button data-action="'+k+'" type="button" aria-pressed="false" '+(!i?'data-first':'')+'>'+avatar(k,true)+'<span class="s35check">'+icon('check')+'</span>'+(i?'女生':'男生')+'</button>').join('');
   return open('choose','选择木棉仔的性别','<div class="s35pick"><div class="s35eyebrow">省实环游记　·　新生档案</div><h2>木棉仔是……</h2>'+
    '<div class="s35duo">'+roles+'</div><p class="s35note">选择游戏角色的性别，确认后记入本机档案。<br>'+hint+'</p>'+
    '<button type="button" class="s35main" data-action="confirm" disabled>确认选择</button></div>')
  }
  function meet(){
   const s=state();
   if(!s.gender)return choose();
   if(page==='meet')return false;
   const name=names[s.gender],first=!s.met;
   if(first){s.met=true;s.bond+=8;g.save(s)}
   const intro=s.gender==='boy'?'你好，我叫林夏。你也在散步呀？我刚把数学竞赛的最后一道题想通了，出来透透气。':'同学你好，我叫周屿。刚给同桌讲完一道物理题，想出来走走。谢谢你停下来听我说话。';
   const text=s.added?(s.couple?'见到你真好。要不要慢慢走一圈？如果你想自己待会儿，我也不打扰。':'又见面啦。上次说的那几道题，我把解法整理好了。明天一起去图书馆吗？'):
    (first?intro:'又见面了，木棉仔。')+'方便加个微信吗？不方便也没关系。';
   const desc=(s.gender==='boy'?'木棉发夹':'运动腕带')+'　·　'+(first?'初次相遇　亲密度 +8':'亲密度 '+s.bond);
   return open('meet','操场相遇 · '+name,'<div class="s35dialogue"><div class="s35speaker">'+avatar(s.gender)+'<div><h2>'+name+'</h2><small>'+desc+'</small></div>'+exit()+'</div><p>'+text+'</p><div class="s35actions">'+
    (s.added?btn('phone','打开微信','s35main')+btn('close','下次见'):btn('add','加微信','s35main')+btn('close','下次再说'))+'</div></div>')
  }
  function notice(){
   const name=names[state().gender];
   if(!name)return false;
   return open('notice','主席台 · 通报批评','<div class="s35dialogue"><div class="s35speaker"><span class="s35broadcast">'+icon('announce')+'</span><div><small>主席台广播　·　游戏剧情</small><h2>通报批评</h2></div>'+exit()+'</div>'+
    '<p>请木棉仔、'+name+'两位同学注意。你们在校期间谈恋爱，违反了校内规定，现予以通报批评。请遵守作息，合理安排学习与交往。</p>'+
    '<div class="s35actions">'+btn('close','知道了，返回校园','s35main')+'</div></div>')
  }
  function meter(seconds,risk){
   if(page!=='chat'||!modal.open)return;
   const t=Math.max(0,Math.floor(seconds||0)),r=Math.max(0,Math.min(100,Math.round(risk||0)));
   if(t===lastSeconds&&r===lastRisk)return;
   lastSeconds=t;lastRisk=r;
   const strip=q('.s35limit');
   strip.dataset.risk=r>55?'high':r>0||t>=30?'mid':'low';
   strip.style.setProperty('--level',r+'%');
   q('[data-clock]').textContent=fmt(ownHour(g.minute()));
   q('[data-time]').textContent=two(Math.floor(t/60))+':'+two(t%60);
   q('[data-risk]').textContent=r>0?'被发现风险 '+r+'%':t>=30?'留意附近老师和保安':'超过 30 秒可能被发现';
  }
  function chat(reward=''){
   const s=state();
   if(!s.gender)return choose();
   if(page==='chat')return false;
   if(!s.added)return open('meet','校园相遇','<div class="s35dialogue"><div class="s35speaker"><div><h2>还没有微信好友</h2></div>'+exit()+'</div><p>'+hint+' 打个招呼，就能加为游戏好友。</p><div class="s35actions">'+btn('close','知道了','s35main')+'</div></div>');
   prompt=false;lastSeconds=lastRisk=-1;
   open('chat','微信 · '+names[s.gender],'<div class="s35phone"><div class="s35signal"><span data-clock></span>'+signal+'</div>'+
    '<div class="s35top">'+exit(true)+'<div class="s35name"><strong>'+names[s.gender]+'</strong><small>模拟微信 · 本机剧情</small></div>'+
    '<span class="s35heart" aria-label="亲密度">'+icon('heart')+'<span data-score></span></span></div>'+
    '<div class="s35limit">'+icon('watch')+'<span data-time></span><span data-risk></span><b>被发现扣 1 学分</b></div>'+
    '<div class="s35mode"><span role="status"></span><button type="button" data-action="ai" aria-pressed="false" hidden></button><button type="button" data-action="cloud" aria-pressed="false" hidden></button></div>'+
    '<div class="s35transcript" role="log" aria-live="polite" tabindex="0"></div><div class="s35bottom">'+
    '<div class="s35choices"></div><small id="s35privacy" class="s35privacy" hidden></small>'+
    '<form class="s35input"><input aria-label="发消息" aria-describedby="s35privacy" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="80" placeholder="说点什么…" enterkeyhint="send"><button type="submit" aria-label="发送">'+icon('send')+'</button></form>'+
    '<small class="s35status" role="status">本机回复 · 请勿填写个人信息</small></div></div>');
   q('form').onsubmit=e=>{e.preventDefault();return submit()};
   owner=cloudOwner();cloud=!!owner&&!localOnly.has(owner)&&!cloudPause;
   meter(0,0);render(reward);probe(serial);
   return true
  }
  function render(reward=''){
   if(page!=='chat')return;
   const s=state(),log=q('.s35transcript'),options=q('.s35choices');
   q('input').disabled=q('[type=submit]').disabled=false;
   q('[data-score]').textContent=s.bond;
   q('.s35heart').setAttribute('aria-label','亲密度 '+s.bond+'，'+(s.couple?'情侣':'好友'));
   q('.s35name small').textContent=s.couple?'模拟微信 · 情侣':'模拟微信 · 好友';
   log.replaceChildren();
   function line(cls,txt){
    const row=document.createElement('div');row.className=cls;row.textContent=txt;log.append(row);return row
   }
   let prev=-1;
   const history=prompt?s.history.concat({from:'friend',time:ownHour(g.minute()),text:invitation}):s.history;
   for(const m of history){
    if(prev<0||m.time<prev||m.time-prev>4)line('s35system',fmt(m.time));
    prev=m.time;
    const mine=m.from==='me',row=line('s35line','');
    row.dataset.self=String(mine);
    row.innerHTML=avatar(s.gender,mine);
    const bubble=document.createElement('p');bubble.textContent=m.text;
    row.append(bubble)
   }
   if(typeof reward==='string'&&reward){const tag=document.createElement('span');tag.textContent=reward;tag.className='s35gain';line('s35system','').append(tag)}
   const eligible=!s.couple&&s.bond>80;
   if(prompt)options.innerHTML=btn('yes','我愿意，成为情侣','s35main','heart')+btn('later','先继续做朋友');
   else{
    options.innerHTML=(eligible?btn('ask','聊聊我们的关系','s35pair','heart'):'')+
    choices(s).map(([t],i)=>btn('reply'+i,t,'','send')).join('')
   }
   q('form').hidden=prompt;showMode();
   q('.s35status').textContent=prompt?'双方确认后可获得情侣挂件':cloud?'':enabled?'仅在本机生成，可能出错。请勿填写个人信息。':owner&&cloudPause?localNote():s.couple?'已解锁情侣挂件 · 我的 → 换装':'本机回复 · 请勿填写个人信息';
   const bottom=q('.s35bottom');bottom.scrollTop=cloud&&!prompt?bottom.scrollHeight:0;log.scrollTop=log.scrollHeight
  }
  function commit(s,reward){
   const old=serial;g.save(s);
   if(serial===old&&page==='chat')render(reward)
  }
  async function submit(pick=-1){
   if(page!=='chat'||prompt||pending)return;
   if(owner&&owner!==cloudOwner())return close();
   const input=q('input'),s=state(),now=g.minute(),preset=pick===0||pick===1;
   if(!s.met||!s.added||!s.gender)return;
   const result=preset?{gain:advance(s,pick,now)}:free(s,input.value,now);
   if(result.error){q('.s35status').textContent=result.error;focus(input);return}
   if(!preset)input.value='';
   input.blur();
   const useAI=cloud||(!preset&&enabled&&model);
   if(useAI||(!preset&&g.reply)){
    const stamp=serial,before=state(),snapshot=JSON.stringify(before);
    const question=s.history[s.history.length-2].text,answer=s.history[s.history.length-1];
    pending=true;showMode();input.disabled=q('[type=submit]').disabled=true;
    for(const b of modal.querySelectorAll('.s35choices button'))b.disabled=true;
    q('.s35status').textContent=names[s.gender]+'正在输入…';
    const log=q('.s35transcript'),row=document.createElement('div'),bubble=document.createElement('p');
    row.className='s35line';row.dataset.self='true';row.innerHTML=avatar(s.gender,true);
    bubble.textContent=question;row.append(bubble);log.append(row);log.scrollTop=log.scrollHeight;
    let timer,pauseReason=null;
    const controller=useAI?new AbortController():null;
    const stop=new Promise(resolve=>{cancelReply=()=>{controller?.abort();resolve('')}}),cancel=cancelReply;
    timer=setTimeout(cancel,cloud?12000:5000);
    try{
     if(!useAI||!scripted(question)){
      const generated=cloud?cloudReply(question,before,controller.signal):
       useAI?deviceReply(model,question,before,controller.signal):g.reply(question,before,answer.text);
      const reply=await Promise.race([generated,stop]);
      if(cloud&&(reply===exhausted||reply===unmetered))pauseReason=reply;
      if(useAI&&reply===null&&stamp===serial){model=null;enabled=false}
      if(typeof reply==='string'&&reply.trim()){
       answer.text=[...reply.trim()].slice(0,120).join('');
      }
     }
    }catch{ /* A failed or interrupted generation leaves the scripted response intact. */ }
    finally{clearTimeout(timer);if(cancelReply===cancel)cancelReply=null}
    if(stamp!==serial||page!=='chat')return;
    if(owner&&owner!==cloudOwner())return close();
    pending=false;
    if(JSON.stringify(state())!==snapshot){render('档案已更新，请重新发送。');return}
    if(pauseReason){cloudPause=pauseReason;cloud=false}
    answer.time=ownHour(g.minute())
   }
   commit(s,result.gain?'亲密度 +'+result.gain:'')
  }
  modal.onclick=e=>{
   const button=e.target.closest('button[data-action]');
   if(!button||button.disabled||!modal.contains(button))return;
   const action=button.dataset.action,s=state();
   if(action==='close')return close();
   if(page==='choose'&&!s.gender){
    if(action==='boy'||action==='girl'){
     gender=action;
     for(const b of modal.querySelectorAll('.s35duo button'))b.setAttribute('aria-pressed',String(b.dataset.action===gender));
     q('[data-action=confirm]').disabled=false
    }else if(action==='confirm'&&gender){
     s.gender=gender;g.save(s);close()
    }
   }else if(page==='meet'){
    if(action==='add'&&s.met&&!s.added){
     s.added=true;s.bond=Math.min(99,s.bond+5);
     talk(s,'friend','木棉仔你好，我是'+names[s.gender]+'。很高兴认识你！有不会的题，随时可以问我。',g.minute());
     g.save(s);chat('已加为微信好友　亲密度 +5')
    }else if(action==='phone'&&s.added)chat()
   }else if(page==='chat'&&!pending){
    if(owner&&owner!==cloudOwner())return close();
    if(action==='cloud'&&owner&&!prompt&&!cloudPause){
     cloud=!cloud;
     if(cloud)localOnly.delete(owner);else localOnly.add(owner);
     enabled=false;showMode();
     q('.s35status').textContent=cloud?'':localNote();
     if(cloud)q('.s35bottom').scrollTop=q('.s35bottom').scrollHeight;
     return
    }
    if(action==='ai'&&model&&!prompt){
     if(owner)localOnly.add(owner);
     enabled=!enabled;cloud=false;showMode();
     q('.s35status').textContent=enabled?'自由输入会在本机生成回复，可能出错。请勿填写个人信息。':localNote();
     return
    }
    if(!prompt&&(action==='reply0'||action==='reply1')){
     return submit(action==='reply0'?0:1)
    }else if(action==='ask'&&!s.couple&&s.bond>80){
     prompt=true;render();focus(q('[data-action=later]'))
    }else if(prompt&&action==='later'){prompt=false;render('慢慢来，我们还是好朋友。')}
    else if(prompt&&action==='yes'&&become(s,g.minute())){prompt=false;commit(s,'已成为情侣　获得双心挂件')}
   }
  };
  return {choose,meet,chat,notice,close,meter,get visible(){return modal.open},get phone(){return page==='chat'},
   get talking(){return page==='meet'},get announcing(){return page==='notice'}}
 }
 if(typeof module!=='undefined')module.exports={make,names,choices,advance,free,become,fmt,ownHour,avatar};
 return make
})();
