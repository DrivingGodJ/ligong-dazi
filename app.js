const $ = selector => document.querySelector(selector);
const main = $('main'), sheet = $('dialog');
const demoURL = 'https://drivinggodj.github.io/ligong-dazi/';
const esc = value => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const types = {
  bad:  ['羽毛球','南区体育馆','体育馆','19:00','想练练高远球，求一个能带新手的搭子！','羽毛球双打，缺一位','球和场地都准备好了，带上球拍就行。先热身，再换着搭档打几轮。','运动','#ebe4ff','#7043bd'],
  book: ['自习','图书馆三楼','图书馆二楼','14:00','想找个安静的自习搭子，一起复习高数。','图书馆两小时专注自习','各自复习，休息时可以一起对答案。带好耳机，进馆后在楼梯口碰面。','学习','#d9f5eb','#287862'],
  cam:  ['摄影','二月兰花海','校园湖畔','16:30','想在校园里拍日落，手机摄影也可以。','日落前，去校园扫街','从树影拍到晚霞，边走边聊。相机、手机都欢迎，也可以互相拍人像。','摄影','#ffead2','#ab561b'],
  run:  ['跑步','南区操场','田径场','20:00','想找人慢跑三公里，配速不限。','操场慢跑三公里','先一起拉伸十分钟，按最慢同学的节奏跑，累了就走一圈。','运动','#dfeaff','#3b61ae'],
  food: ['吃饭','二食堂门口','学生食堂门口','17:30','想约个饭搭子，尝尝食堂的新菜。','一起去食堂尝新菜','今天换个窗口，各点一道没吃过的菜，顺便交换食堂攻略。','美食','#ffe2df','#ad493e'],
  ball: ['篮球','东区篮球场','篮球场','17:00','想打半场篮球，轻松娱乐局。','下课来打半场篮球','有球，分队轮换上场。刚开始学也可以来，打累了就休息。','运动','#ffead5','#a34d1c'],
  film: ['电影','大学生活动中心','学生活动中心','19:30','想约人看电影，结束后聊聊剧情。','周末电影放映会','一起选片，散场后在门口集合，聊聊各自喜欢的镜头。','休闲','#efe3ff','#7440ae'],
  other:['其他','图书馆门口','图书馆门口','15:00','一起尝试新鲜事。','校园兴趣小组','一起交流心得，欢迎感兴趣的同学。','兴趣','#ebe4ff','#7043bd']
};
const people = [
  ['小曾','设计科学与艺术学院','大一','喜欢边走边拍，也在练羽毛球。'],
  ['阿橙','计算机科学与工程学院','大二','常去球馆，带过好几次新手局。'],
  ['小满','外国语学院','大三','喜欢安静自习，习惯提前十分钟到。'],
  ['林小雨','设计科学与艺术学院','大二','爱拍树影和晚霞，手机也能拍出好照片。'],
  ['青禾','自动化学院','大二','跑步不卷配速，喜欢和朋友一起坚持。'],
  ['栗子','经济管理学院','大一','爱探店，熟悉食堂里的隐藏菜单。'],
  ['一木','机械工程学院','大三','会带球和水，欢迎一起打球。'],
  ['小蓝','物理学院','大二','喜欢看电影、逛展，周末常组织活动。']
];
const keys = Object.keys(types);
const quick = ['bad','book','cam','run','food'];
const defaultText = k => k==='bad' ? '明晚打羽毛球，想找个搭子带我入门。' : types[k][4];
const campus = c => c===0?'南京校区':'江阴校区';
const place = (k,c=state.campus) => types[k][c+1];
const kind = k=>types[k][0];
const when = e=>e.day+' '+e.time;
const byID = id=>state.events.find(e=>e.id===id);
const member = e=>e.members.includes(0);
const theme = k=>`--wash:${types[k][8]};--accent:${types[k][9]}`;
const styles = k=>`style="${theme(k)}"`;
function initial(){
  const events = [];
  for(const c of [0,1]){
    const add=(k,day,total,members,attrs={})=>events.push({
      id:events.length+1,c,k,day,time:types[k][3],place:place(k,c),title:types[k][5],
      note:types[k][6],total,members,...attrs
    });
    add('bad','明天',4,[1,3,4]);
    add('book','明天',4,[2,7]);
    add('cam','后天',5,[3,2,5]);
    add('run','明天',5,[4,6,5,7]);
    add('food','后天',4,[5,3]);
    add('ball','后天',6,[6,1,4,7]);
    add('film','大后天',5,[7,2,1]);
    add('book','后天',3,[2],{invite:'pending',title:'英语听力打卡',time:'09:30',note:'各做一套听力，再一起对答案、整理错题。记得带耳机。'});
    add('food','明天',3,[5,4],{invite:'pending',title:'下课一起吃晚饭'});
    add('bad','昨天',2,[1,0],{past:true,title:'羽毛球基础练习'});
  }
  return {events,campus:0,view:'home',batch:0,query:'',filter:'全部',planTab:'upcoming',
    draft:{k:'bad',text:'',day:'明天',time:'19:00',location:'',count:1},selected:[],matches:[],name:'小曾',bio:people[0][3]};
}
let state=initial(), timer, toastTimer;
function notice(text){
  clearTimeout(toastTimer);
  $('#toast').textContent=text;
  $('#toast').classList.add('show');
  toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2400);
}
function closeSheet(){
  clearTimeout(timer);
  if(sheet.open)sheet.close();
}
function modal(title,body,css=''){
  sheet.className=css;
  sheet.innerHTML=`<div class="sheet-head"><h2 id="sheet-title" tabindex="-1">${title}</h2><button class="circle" data-do="close" aria-label="关闭">${icon('close',23)}</button></div>${body}`;
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;
  $('#sheet-title').focus({preventScroll:true});
}
function empty(title,subtitle,go='square',label='去活动广场'){
  return `<div class="empty"><img alt="" src="mascot-bloom.svg"><h3>${title}</h3><p>${subtitle}</p><button class="soft" data-go="${go}">${label} ${icon('arrow',17)}</button></div>`;
}
const inCampus = () => state.events.filter(e=>e.c===state.campus);
const squareEvents=()=>inCampus().filter(e=>!e.past&&!e.invite&&!e.private);
function chrome(){
  const tab=state.view==='results'?'home':state.view;
  const count=inCampus().filter(e=>e.invite==='pending').length;
  $('nav').innerHTML=Object.entries({home:'找搭子',square:'活动广场',invites:'邀请',plans:'我的活动',profile:'我的'}).map(([k,v])=>
     `<button data-go="${k}" ${tab===k?'aria-current="page"':''}>${k==='home'?'<img src="brand-flower.svg" alt="">':icon(k,21)}<span>${v}</span>${k==='invites'&&count?`<b class="count">${count}</b>`:''}</button>`).join('');
  $('.tools').innerHTML=`<button class="qr-link" data-do="share" aria-label="扫码体验">${icon('share',20)}<span>扫码体验</span></button>
    <button class="user" data-go="profile" aria-label="个人主页" ${tab==='profile'?'aria-current="page"':''}>${avatar(0,38)}<span>${esc(state.name)}</span></button>`;
}
function campusButton(){
  return `<button class="campus" data-do="campus">${icon('pin',17)}南京理工大学 · ${campus(state.campus)}${icon('down',14)}</button>`;
}
function faces(ids,size=30){
  return `<span class="faces">${ids.slice(0,4).map(i=>avatar(i,size)).join('')}</span>`;
}
function card(e){
  const {k,id,members,title,total}=e;
  const status=e.past?(e.review?'已评价':'待评价'):e.host?'我发起的':member(e)?'已加入':e.invite==='pending'?'待回应':`还差 <b>${total-members.length}</b> 人`;
  return `<button class="card" ${styles(k)} data-do="detail" data-id="${id}">
    <span class="card-top"><span class="tag">${icon(k,16)}${kind(k)}</span>${art(k)}</span>
    <strong>${esc(title)}</strong><span class="info">${icon('clock',16)}${when(e)}</span>
    <span class="info">${icon('pin',16)}${esc(e.place)}</span>
    <span class="card-foot">${faces(members)}<span>${status}</span><i>${icon('arrow',18)}</i></span>
    </button>`;
}
const grid=events=>`<div class="cards">${events.map(card).join('')}</div>`;
function home(){
  const d=state.draft;
  const rows=squareEvents();
  const picks=Array.from({length:3},(_,i)=>rows[(state.batch+i)%rows.length]);
  return `<section class="hero">
    <div class="scene" aria-hidden="true"><img class="land" src="campus.svg" alt=""><img class="bloom" src="mascot-bloom.svg" alt=""><span class="bubble">Hi~</span></div>
    <div class="hero-copy">${campusButton()}
      <h1><label for="wish">今天想找什么<em>搭子</em>？</label></h1>
      <div class="composer">
        <textarea id="wish" maxlength="140" rows="2" placeholder="${defaultText('bad')}">${esc(d.text)}</textarea>
        <div class="compose-bar"><button data-do="options" id="timing"></button><button data-do="options" id="number"></button>
          <button class="primary" data-do="match">${icon('sparkle',21)}花花帮我找</button></div>
      </div>
      <div class="quick"><small>试一试</small>${quick.map(k=>`<button data-do="example" data-key="${k}">${icon(k,17)}${kind(k)}</button>`).join('')}</div>
    </div>
    </section>
    <section><div class="section-bar"><h2>${icon('fire',25)}热门搭子局</h2>
      <button data-do="swap">${icon('swap',16)}换一批</button><button class="more" data-go="square">全部活动 ${icon('right',16)}</button></div>
      ${grid(picks)}
    </section>`;
}
function timing(){
  const d=state.draft;
  $('#timing').innerHTML=icon('clock',16)+when(d)+icon('down',14);
  $('#number').innerHTML=icon('people',16)+`找 ${d.count} 人`+icon('down',14);
}
function pageTitle(title,mascot){
  return `<div class="page-title"><div>${campusButton()}<h1>${title}</h1></div><img src="mascot-${mascot}.svg" alt=""></div>`;
}
function square(){
  return `${pageTitle('活动广场','square')}<div class="filter-bar">
    <div class="filters">${['全部','运动','学习','摄影','美食','休闲'].map(f=>`<button data-do="filter" data-key="${f}" aria-pressed="${f===state.filter}">${f}</button>`).join('')}</div>
    <label class="search">${icon('search',18)}<input type="search" aria-label="搜索活动或地点" placeholder="搜索活动或地点" value="${esc(state.query)}" maxlength="50"></label>
    </div><section id="list">${filtered()}</section>`;
}
function filtered(){
  const rows=squareEvents().filter(e=>(state.filter==='全部'||types[e.k][7]===state.filter)&&
    [e.title,e.place,kind(e.k),e.note].join(' ').toLowerCase().includes(state.query.trim().toLowerCase()));
  return rows.length?grid(rows):empty('没找到这样的活动','换个关键词，或者让花花帮你发起一局。','home','去找搭子');
}
function invites(){
  const list=inCampus().filter(e=>e.invite==='pending');
  return pageTitle('收到的邀请','invitations')+(list.length?`<div class="inbox">${list.map(e=>`
    <article ${styles(e.k)}><div class="row">${avatar(e.members[0],48)}<div><h3>${people[e.members[0]][0]} 邀你一起${kind(e.k)}</h3><p>${e.title}</p></div></div>
    <p class="info">${icon('clock',16)}${when(e)}　${icon('pin',16)}${e.place}</p>
    <div class="actions"><button data-do="decline" data-id="${e.id}">婉拒</button><button class="soft" data-do="detail" data-id="${e.id}">查看邀请 ${icon('right',16)}</button></div></article>`).join('')}</div>`:empty('邀请都处理好啦','可以在我的活动里查看已接受的邀请。','plans','查看我的活动'));
}
function plans(){
  const past=state.planTab==='past';
  const rows=inCampus().filter(e=>member(e)&&!!e.past===past).sort((a,b)=>['今天','明天','后天','大后天','周末'].indexOf(a.day)-['今天','明天','后天','大后天','周末'].indexOf(b.day)||a.time.localeCompare(b.time));
  return pageTitle('我的活动','activities')+`<div class="filters"><button data-do="plan" data-key="upcoming" aria-pressed="${!past}">即将开始</button><button data-do="plan" data-key="past" aria-pressed="${past}">已结束</button></div>`+(rows.length?grid(rows):empty('还没有约好的活动','加入感兴趣的搭子局，时间和地点就会出现在这里。'));
}
function profile(){
  const [,school,year]=people[0];
  return `<div class="profile"><div class="profile-head">${avatar(0,84)}<div><h1>${esc(state.name)}</h1><p>${school} · ${year}</p></div><button data-do="edit" class="soft">编辑资料</button></div>
    ${campusButton()}<p>${esc(state.bio)}</p>
    <div class="stats"><div><b>${inCampus().filter(member).length}</b>参与活动</div><div><b>100</b>搭子信用</div><div><b>100%</b>履约率</div></div>
    <h3>${icon('sparkle')}花花眼中的你</h3><p>约好就会准时到。喜欢在球场上认识新朋友，也享受安静的自习时光。</p>
    <div class="actions"><button data-do="reset">${icon('reset',16)}重置演示</button><button class="primary" data-go="plans">我的活动 ${icon('arrow',18)}</button></div></div>`;
}
function render(){
  chrome();
  main.innerHTML=({home,square,invites,plans,profile,results})[state.view]();
  if(state.view==='home')timing();
  if(state.view==='results')paintSelection();
}
function go(view){
  closeSheet();
  $('#toast').classList.remove('show');
  state.view=view;
  if(view==='square'){state.query='';state.filter='全部'}
  if(view==='plans')state.planTab='upcoming';
  render();
  window.scrollTo(0,0);
  main.focus({preventScroll:true});
}

// Interpret a few common phrases. Suggestions are examples built entirely in memory.
function readWish(text){
  const d=state.draft;
  const match=Object.entries({
    bad:/羽毛|高远球|双打|羽球/,book:/自习|复习|高数|图书馆|学习|考研|作业|英语|背单词/,
    cam:/摄影|拍|扫街|日落/,run:/跑步|慢跑|夜跑|公里|散步/,food:/吃|饭|食堂|火锅|聚餐/,ball:/篮球|半场/,film:/电影|观影|看剧/
  }).find(([,rx])=>rx.test(text));
  const k=match?.[0] || (text.trim()?'other':'bad');
  if(k!==d.k){d.k=k;d.time=types[k][3];d.location=''}
  d.text=text;
  const day=text.match(/大后天|后天|明天|明晚|明早|今晚|今天|今早|周[一二三四五六日天]|周末/);
  d.day=day?day[0].replace(/明晚|明早/,'明天').replace(/今晚|今早/,'今天'):d.day;
  const hour=text.match(/([01]?\d|2[0-3]|[一二三四五六七八九十])(?:[:：]([0-5]\d)|点(半)?)/);
  if(hour){
    let h=Number(hour[1])||'零一二三四五六七八九十'.indexOf(hour[1]);
    if(h<0)h=0;
    if(h<12 && /晚|下午|夜/.test(text))h+=12;
    d.time=String(h).padStart(2,'0')+':'+(hour[2]||(hour[3]?'30':'00'));
  }else if(/上午|早上|明早/.test(text))d.time='09:00';
  else if(/下午/.test(text))d.time='15:00';
  else if(/晚|夜/.test(text)&&Number(d.time.slice(0,2))<17)d.time='19:00';
  const num=text.match(/(?:找|缺|约|还差|想要)\s*([一二两三123])\s*[位个人]/);
  if(num)d.count=Number(num[1])||({一:1,二:2,两:2,三:3})[num[1]];
  const loc=keys.map(key=>place(key)).sort((a,b)=>b.length-a.length).find(p=>text.includes(p));
  if(loc)d.location=loc;
  timing();
}
function options(){
  const d=state.draft;
  const select=(opts,value)=>[...new Set(opts.concat(value))].map(x=>`<option ${value===x?'selected':''}>${esc(x)}</option>`).join('');
  modal('调整组局计划',`<form id="settings">
    <label>活动类型<select name="k">${keys.map(k=>`<option value="${k}" ${d.k===k?'selected':''}>${kind(k)}</option>`).join('')}</select></label>
    <div class="pair"><label>日期<select name="day">${select(['今天','明天','后天','大后天','周末'],d.day)}</select></label>
    <label>时间<input name="time" type="time" value="${d.time}" required></label></div>
    <label>集合地点<input name="location" maxlength="32" value="${esc(d.location||place(d.k))}" required></label>
    <label>还要找几人<select name="count">${[1,2,3].map(i=>`<option value="${i}" ${d.count===i?'selected':''}>${i} 人</option>`).join('')}</select></label>
    <button class="primary">保存计划</button></form>`);
  sheet.querySelector('[name="k"]').onchange=event=>{
    $('#settings').elements.location.value=place(event.target.value);
    $('#settings').elements.time.value=types[event.target.value][3];
  };
}
function match(){
  const d=state.draft;
  if(!d.text.trim()&&d.k!=='other')d.text=d.k==='bad'&&d.day==='明天'&&d.time==='19:00'?defaultText('bad'):types[d.k][4];
  const base=keys.indexOf(d.k)+1;
  let order=[base>7?3:base,2,1,4,7,5,6,3];
  if(/安静|i人|不说话/.test(d.text))order.unshift(2);
  if(/带我|新手|入门|小白/.test(d.text)&&['bad','ball'].includes(d.k))order.unshift(d.k==='bad'?1:6);
  state.matches=[...new Set(order)].slice(0,3);
  state.selected=[state.matches[0]];
  modal('花花正在帮你找搭子',`<div class="center loading"><img alt="" src="mascot-bloom.svg"><p role="status">正在对照示例搭子的时间和兴趣…</p></div>`,'narrow');
  timer=setTimeout(()=>{if(sheet.open)go('results')},850);
}
const reasons=[
  '','熟悉场地，愿意带第一次参加的同学。','偏爱安静的氛围，习惯提前到场。','喜欢边走边聊，擅长用照片记录校园。','不赶进度，愿意配合伙伴的节奏。','常约小组活动，喜欢主动暖场。','经常组织球局，愿意分享练习技巧。','时间灵活，喜欢结识新朋友。'
];
function results(){
  const d=state.draft;
  const same=squareEvents().filter(e=>e.k===d.k&&!member(e)&&e.day===d.day&&e.time===d.time&&e.place===(d.location||place(d.k))&&e.total-e.members.length>=d.count);
  const subject=d.k==='other'?'兴趣':kind(d.k);
  return `<section class="results">
    <button class="back" data-go="home">‹　修改需求</button>
    <div class="row"><img src="mascot-bloom.svg" width="72" alt=""><div><h1>找到 3 位合拍的搭子</h1>
    <p>${subject} · ${when(d)} · ${esc(d.location||place(d.k))} · 找 ${d.count} 人</p></div></div>
    <p class="quoted">${esc(d.text||'一起试试新鲜事。')}</p>
    <div class="choices">${state.matches.map((id,i)=>{
      const p=people[id];
      return `<article class="candidate" id="person-${id}">
        <div class="row"><button data-do="person" data-id="${id}">${avatar(id,46)}<span><b>${p[0]} ${icon('right',14)}</b>${p[2]} · 信用 ${100-i}</span></button><strong>${[98,94,89][i]}% 合拍</strong></div>
        <p>${i===0?'这段时间有空，也想参加'+subject+'局。':''}${reasons[id]}</p>
        <button class="pick" data-do="pick" data-id="${id}"></button></article>`;
    }).join('')}</div>
    <div class="confirm-bar"><span id="selection"></span><button class="primary" data-do="confirm">核对并组局 ${icon('arrow',18)}</button></div>
    ${same.length?`<div class="section-bar"><h2>也可以直接加入这局</h2></div>${grid(same)}`:''}
    </section>`;
}
function paintSelection(){
  const d=state.draft;
  for(const id of state.matches){
    const el=$('#person-'+id);
    const chosen=state.selected.includes(id);
    el.classList.toggle('chosen',chosen);
    const btn=el.querySelector('.pick');
    btn.setAttribute('aria-pressed',chosen);
    btn.innerHTML=chosen?icon('check',16)+'已选中':icon('plus',16)+'选搭子';
  }
  $('#selection').textContent=state.selected.length?`已选 ${state.selected.length} / ${d.count} 人`:'未选搭子，可直接发布到广场';
}
function confirmPlan(){
  const d=state.draft;
  const title=d.k==='other'?(d.text.trim().slice(0,24)||'校园兴趣局'):kind(d.k)+'搭子局';
  modal('确认组局',`<form id="publish"><p>${campus(state.campus)} · ${when(d)}</p>
    <label>活动名称<input name="title" value="${esc(title)}" maxlength="32" required></label>
    <label>集合地点<input name="place" value="${esc(d.location||place(d.k))}" maxlength="32" required></label>
    <div class="row">${faces(state.selected)}${state.selected.length?'邀请 '+state.selected.map(id=>people[id][0]).join('、'):'公开招募搭子'}</div>
    <p class="hint">${state.selected.length?'演示中，选中的搭子会自动接受邀请。':''}${state.selected.length<d.count?'空位会显示在活动广场。':''}不会联系真实同学。</p>
    <button class="primary">${state.selected.length?'确认邀请并组局':'发布到活动广场'}</button></form>`);
}
function done(title,e){
  render();
  modal(title,`<div class="center"><img class="success" src="mascot-activities.svg" alt=""><h3>${esc(e.title)}</h3><p>${when(e)} · ${esc(e.place)}</p>
    <p class="hint">已加入「我的活动」，仅本次演示有效。</p>
    <button class="primary" data-go="plans">查看我的活动 ${icon('arrow',18)}</button></div>`,'narrow');
}
function detail(e){
  const participants=e.members.map(i=>`<button data-do="person" data-id="${i}" data-event="${e.id}">${avatar(i,32)}${i===0?'我':people[i][0]}</button>`).join('');
  const action=(key,label,css='primary')=>`<button class="${css}" data-do="${key}" data-id="${e.id}">${label}</button>`;
  modal('活动详情',`<div class="detail" ${styles(e.k)}>
    <div class="event-head"><div><small>${campus(e.c)} · ${kind(e.k)}</small><h3>${esc(e.title)}</h3></div>${art(e.k)}</div>
    <div class="info">${icon('clock')}${when(e)}</div><div class="info">${icon('pin')}${esc(e.place)}</div>
    <p>${esc(e.note)}</p><h4>参与搭子　${e.members.length} / ${e.total} 人</h4>
    <div class="members">${participants}</div>
    <p class="hint">模拟活动，仅在此页面体验。</p>
    <div class="actions">${e.past?e.review?`<strong>已评价 · ${e.review} 星</strong>`:action('review','评价搭子'):
    member(e)?action('leave',e.host?'取消活动':'退出活动','soft')+(state.view==='plans'?'':action('plans','我的活动')):
    e.invite?action('decline','婉拒','')+action('join','接受邀请'):action('join','确认加入这局')}</div></div>`);
}
function person(id,from){
  const [name,school,year,bio]=people[id];
  modal('搭子主页',`<div class="center">${avatar(id,76)}<h3>${esc(id?name:state.name)}</h3><p>${school} · ${year}</p><p>${esc(id?bio:state.bio)}</p>
  <button class="soft" ${from?`data-do="detail" data-id="${from}"`:'data-do="close"'}>返回</button></div>`,'narrow');
}
function confirmAction(title,tip,action,id=''){
  modal(title,`<p>${tip}</p><div class="actions"><button data-do="close">返回</button><button class="primary" data-do="${action}" data-id="${id}">${title.replace('？','')}</button></div>`,'narrow');
}

document.addEventListener('input',event=>{
  if(event.target.id==='wish'){
    document.querySelectorAll('.quick button').forEach(b=>b.removeAttribute('aria-pressed'));
    readWish(event.target.value);
  }
  if(event.target.type==='search'){
    state.query=event.target.value;
    $('#list').innerHTML=filtered();
  }
});
sheet.addEventListener('cancel',()=>clearTimeout(timer));
sheet.addEventListener('click',event=>{
  if(event.target!==sheet)return;
  const box=sheet.getBoundingClientRect();
  if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)closeSheet();
});
document.addEventListener('click',event=>{
  const btn=event.target.closest('button');
  if(!btn)return;
  const {go:target,do:action,key,event:source}=btn.dataset;
  const id=Number(btn.dataset.id),e=byID(id);
  if(target)return go(target);
  switch(action){
    case 'close':closeSheet();break;
    case 'about':modal('理工搭子局 · 演示版',`<p>选一个活动，或者把想法告诉花花，试着找一位同校搭子。</p><p class="hint">人物、活动和推荐分数都是示例。匹配使用本地关键词，不调用 AI 服务。所有操作只影响当前页面，刷新即可重来。</p><div class="actions"><button data-do="reset">重置演示</button><button class="primary" data-do="close">继续体验</button></div>`);break;
    case 'share':modal('扫码体验理工搭子局',`<div class="center"><img class="qr" src="share.svg" alt="理工搭子局体验二维码"><p>无需登录，扫码就能试一试</p><p class="hint url">${demoURL}</p><button class="soft" data-do="copy">复制体验链接</button></div>`,'share');break;
    case 'copy':
      if(navigator.clipboard?.writeText)navigator.clipboard.writeText(demoURL).then(()=>btn.textContent='已复制',()=>btn.textContent='请长按上方网址复制');
      else btn.textContent='请长按上方网址复制';
      break;
    case 'campus':modal('选择校区',`<div class="campuses">${[0,1].map(n=>`<button data-do="switch" data-id="${n}">${campus(n)} ${n===state.campus?icon('check'):''}</button>`).join('')}</div>`,'narrow');break;
    case 'switch':
      if(state.campus===id){closeSheet();break}
      state.campus=id;state.batch=0;state.draft.location='';go(state.view);notice('已切换至'+campus(id));break;
    case 'example':
      state.draft={k:key,day:'明天',time:types[key][3],location:'',text:defaultText(key),count:1};
      $('#wish').value=state.draft.text;
      timing();
      document.querySelectorAll('.quick button').forEach(b=>b.setAttribute('aria-pressed',b===btn));
      break;
    case 'options':options();break;
    case 'match':match();break;
    case 'pick':
      if(state.selected.includes(id))state.selected=state.selected.filter(v=>v!==id);
      else{
        if(state.selected.length>=state.draft.count)state.selected.shift();
        state.selected.push(id);
      }
      paintSelection();break;
    case 'confirm':confirmPlan();break;
    case 'swap':state.batch=(state.batch+3)%squareEvents().length;render();break;
    case 'filter':state.filter=key;render();break;
    case 'plan':state.planTab=key;render();break;
    case 'plans':go('plans');break;
    case 'person':person(id,source);break;
    case 'detail':detail(e);break;
    case 'join':
      if(member(e)||e.members.length>=e.total)break;
      e.members.push(0);
      if(e.invite)e.invite='accepted';
      done('加入成功！',e);break;
    case 'decline':confirmAction('婉拒邀请？','这条邀请将从列表移除。','declined',id);break;
    case 'declined':e.invite='declined';closeSheet();render();notice('已婉拒邀请');break;
    case 'leave':confirmAction(e.host?'取消活动？':'退出活动？','这局将从「我的活动」中移除。','left',id);break;
    case 'left':
      if(e.host)state.events=state.events.filter(item=>item!==e);
      else{e.members=e.members.filter(v=>v!==0);if(e.invite)e.invite='pending'}
      closeSheet();render();notice(e.host?'已取消活动':'已退出活动');break;
    case 'review':modal('评价搭子',`<form id="review" data-id="${id}"><p>和${people[e.members[0]][0]}的这次活动感觉怎么样？</p><div class="rating">${[1,2,3,4,5].map(i=>`<button type="button" aria-label="${i} 星" data-do="rate" data-id="${i}" class="lit">${icon('star',30)}</button>`).join('')}</div><input type="hidden" name="score" value="5"><button class="primary">提交评价</button></form>`,'narrow');break;
    case 'rate':
      $('#review').elements.score.value=id;
      document.querySelectorAll('.rating button').forEach((b,i)=>b.classList.toggle('lit',i<id));break;
    case 'edit':modal('编辑演示资料',`<form id="edit"><label>昵称<input name="nickname" required maxlength="12" value="${esc(state.name)}"></label><label>个人介绍<textarea name="bio" rows="3" maxlength="100">${esc(state.bio)}</textarea></label><p class="hint">仅本页可见，请使用虚构资料。</p><button class="primary">保存资料</button></form>`);break;
    case 'reset':confirmAction('重置演示？','清除本页的模拟记录，回到最初的示例。','restart');break;
    case 'restart':state=initial();go('home');notice('已恢复初始演示');break;
  }
});
document.addEventListener('submit',event=>{
  event.preventDefault();
  const form=event.target;
  const data=Object.fromEntries(new FormData(form));
  switch(form.id){
    case 'settings':{
      const d=state.draft;
      if(d.k!==data.k)d.text=types[data.k][4];
      Object.assign(d,data,{count:Number(data.count),location:data.location.trim()});
      closeSheet();render();break;
    }
    case 'publish':{
      const d=state.draft;
      const e={id:Math.max(...state.events.map(item=>item.id))+1,c:state.campus,k:d.k,title:data.title.trim()||'我的搭子局',day:d.day,time:d.time,
        place:data.place.trim()||place(d.k),note:d.text||'来一起组局吧。',members:[0,...state.selected],total:1+d.count,host:true,private:state.selected.length===d.count};
      state.events.unshift(e);
      state.view='plans';state.planTab='upcoming';window.scrollTo(0,0);
      done('组局成功！',e);break;
    }
    case 'review':byID(Number(form.dataset.id)).review=Number(data.score);closeSheet();render();notice('已提交模拟评价');break;
    case 'edit':state.name=data.nickname.trim()||'小曾';state.bio=data.bio.trim();closeSheet();render();notice('已保存演示资料');break;
  }
});
render();
