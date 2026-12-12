const COLLEGES = Object.freeze([
  "机械工程学院", "化学与化工学院", "电子工程与光电技术学院", "计算机科学与工程学院",
  "经济管理学院", "能源与动力工程学院", "自动化学院", "物理学院",
  "外国语学院", "公共事务学院", "马克思主义学院", "材料科学与工程学院",
  "环境与生物工程学院", "设计科学与艺术学院", "钱学森学院", "知识产权学院",
  "中法工程师学院", "数学与统计学院", "集成电路学院（微电子学院）", "网络空间安全学院",
  "智能科学与技术学院", "新能源学院", "安全科学与工程学院（应急管理学院）",
]);

const grades=['大一','大二','大三','大四','研究生一年级','研究生二年级','研究生三年级'];
const levels=['','小白','入门','熟练','擅长','精通'];
const stylesOfCompany=['偏安静','都可以','偏外向'];
const peerInfo=[
  null,['男','bad','ball','偏外向',100,'有耐心','乐于帮忙'],
  ['女','book','bad','偏安静',99,'很专注','准时到场'],
  ['女','cam','food','都可以',98,'好相处','沟通清楚'],
  ['不公开','run','bad','都可以',98,'有耐心','准时到场'],
  ['女','food','cam','偏外向',97,'很健谈','好相处'],
  ['男','ball','run','偏外向',99,'有条理','乐于帮忙'],
  ['男','film','book','偏安静',96,'好相处','有耐心']
];
function initialProfile(){
  return {school:people[0][1],year:people[0][2],gender:'不公开',credit:100,
    interests:'羽毛球，摄影，徒步',locations:'南区体育馆，图书馆',style:'都可以',min:2,max:6,
    allow:true,push:false,skills:[['羽毛球',2],['摄影',4]],photo:'',summary:'',
    messages:[
      {title:'新的活动邀请',body:'小满和栗子发来了活动邀请。',view:'invites'},
      {title:'还有一位搭子等你评价',body:'回顾昨天的羽毛球基础练习。',view:'past'}
    ],unread:true};
}
function setCampus(id){
  if(id===state.campus)return;
  if(['南区体育馆，图书馆','体育馆，图书馆'].includes(state.me.locations))
    state.me.locations=place('bad',id)+'，图书馆';
  state.campus=id;
  state.draft.location='';state.batch=0;
}
function bellButton(){
  return `<button class="bell" aria-label="我的消息${state.me.unread?'，有未读消息':''}" data-do="messages">${icon('bell',21)}${state.me.unread?'<i></i>':''}</button>`;
}
function logMessage(title,body,id,view='plans'){
  state.me.messages.unshift({title,body,id,view});
  state.me.unread=true;
  chrome();
}
function demoInvite(){
  const p=state.me;
  if(!p.allow){
    modal('已关闭新邀请',`<p>你不会出现在同学的邀请列表里。已收到的邀请仍然保留，你可以主动找搭子。</p>
    <div class="actions"><button class="primary" data-go="profile">前往个人主页</button></div>`);
    return;
  }
  if(inCampus().some(e=>e.sample&&e.invite==='pending')){notice('这条邀请还在列表里，先处理一下吧');return}
  const e={id:Math.max(...state.events.map(x=>x.id))+1,c:state.campus,k:'cam',day:'后天',time:'16:00',
    title:'相约校园拍日落',members:[3,4],total:4,note:'一起去拍日落，手机也可以。',place:place('cam'),sample:true,invite:'pending'};
  state.events.unshift(e);
  logMessage('林小雨邀请你参加摄影局',e.title,e.id,'invites');
  render();
  if(p.push)modal('活动提醒',`<p>林小雨邀请你去「相约校园拍日落」。</p><p class="hint">这是页面内的模拟通知。</p><div class="actions"><button class="primary" data-do="detail" data-id="${e.id}">查看邀请</button></div>`,'narrow');
  else notice('收到 1 条站内邀请');
}
function messages(){
  state.me.unread=false;
  chrome();
  modal('我的消息',`<div class="mail-list">${state.me.messages.map((m,i)=>`<button data-do="mail" data-id="${i}"><span><b>${esc(m.title)}</b><small>${esc(m.body)}</small></span>${icon('right')}</button>`).join('')}</div>`);
}
const listText=text=>[...new Set(text.split(/[、，,；;\n]/).map(x=>x.trim()).filter(Boolean))];
const chips=items=>`<div class="tokens">${items.filter(Boolean).map(s=>`<span>${esc(s)}</span>`).join('')||'暂未填写'}</div>`;
const sign=id=>id?peerInfo[id][0]:state.me.gender;
const credit=id=>id?peerInfo[id][4]:state.me.credit;
const genderMark=id=>sign(id)==='不公开'?'':`<small class="gender">${sign(id)==='男'?'♂ 男':'♀ 女'}</small>`;
function publicInfo(id,c=state.campus){
  if(!id)return {...state.me,name:state.name,bio:state.bio,habits:['羽毛球','摄影'],traits:['准时到场','有耐心']};
  const [name,school,year,bio]=people[id];
  const [gender,k,k2,style,score,a,b]=peerInfo[id];
  const ratings=state.events.flatMap(e=>e.feedback?.[id]?.tags||[]);
  return {name,school,year,bio,gender,style,credit:score,skills:[[kind(k),id===1?5:4],[kind(k2),3]],
    interests:[kind(k),kind(k2)].join('，'),locations:[place(k,c),place(k2,c)].join('，'),
    min:2,max:style==='偏安静'?4:6,habits:[kind(k),kind(k2)],traits:[...new Set([a,b,...ratings])]};
}
function person(id,from){
  const c=byID(+from)?.c??state.campus;
  const p=publicInfo(id,c);
  const facts=(title,vals)=>`<div><small>${title}</small>${chips(vals)}</div>`;
  modal(id?'搭子主页':'我的公开主页',`<div class="public-id row">${avatar(id,64)}<div><h3>${esc(p.name)} ${genderMark(id)}</h3>
    <p>${esc([p.school,p.year,campus(c)].filter(Boolean).join(' · '))}</p></div>
    <span class="points">搭子信用<b>${p.credit}</b></span></div>
    <div class="identity-part"><h3>${id?'TA 介绍的自己':'我的自我介绍'}<small>本人填写</small></h3>
    <p>${esc(p.bio||'还没有写自我介绍。')}</p>
    ${facts('兴趣',listText(p.interests))}${facts('爱好与特长水平',p.skills.filter(s=>s[0].trim()).map(([s,n])=>s+' · '+levels[n]))}
    ${facts('常去地点',listText(p.locations))}${facts('相处偏好',[p.style,(p.min===p.max?p.min:p.min+'–'+p.max)+' 人'])}</div>
    <div class="identity-part system"><h3>活动与评价形成的印象<small>系统画像</small></h3>
    <p>经常参加${p.habits.join('和')}活动。搭子们提到，${p.traits.slice(0,2).join('、')}是很鲜明的特点。</p>
    ${facts('常参加的活动',p.habits)}${facts('相处印象',p.traits)}
    ${id===0?systemMark():''}${id===6?'<p class="hint">篮球 · 近 3 条示例反馈的水平差异较大，建议先沟通强度。</p>':''}</div>
    <div class="actions"><button class="soft" ${from?`data-do="detail" data-id="${from}"`:'data-do="close"'}>返回</button></div>`,'public-profile');
}
function creditHelp(){
  const explanation=[
    ['取消活动','提前超过 1 小时退出不扣分，开始前 1 小时内退出扣 10 分，开始后不能退出。'],
    ['活动评价','到场、评分、守时与帮助他人等会影响信用，每次 −10 至 +3 分。涉及爽约或反馈冲突时，可能先请第三人复核。'],
    ['参与复核','提交通过审核的评价、评价得到第三人支持或完成复核，均有机会加 1 分。经确认的不实严重指控会扣 3 分。'],
    ['如何影响匹配','信用占候选搭子基础分的 10%。提出最低信用要求时会筛选候选人。低分不会直接导致账号停用。'],
    ['如何恢复','正向活动反馈、认真评价与参与复核能恢复分数。没有自动回分或付费恢复。']
  ];
  modal('搭子信用是什么？',`<p>初始 100 分，范围 0–100 分。这项分数只记录履约和经审核的互评。</p>
   <dl class="explain">${explanation.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`);
}
function formSelect(title,key,items,value,optional=false){
  return `<label>${title}<select name="${key}">${optional?'<option value="">暂不填写</option>':''}${items.map(x=>`<option ${value===x?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`;
}
function toggle(key,label,desc,checked){
  return `<label class="toggle"><span><b>${label}</b><small>${desc}</small></span><input type="checkbox" role="switch" name="${key}" ${checked?'checked':''}></label>`;
}
function groupSlider(key,title){
  return `<label class="range"><span>${title}<output>${state.me[key]} 人</output></span>
    <input type="range" min="2" max="30" name="${key}" value="${state.me[key]}"></label>`;
}
function levelSlider(n,key){
  return `<label class="range"><span>水平<output>${levels[n]}</output></span><input type="range" name="${key}" value="${n}" min="1" max="5" aria-valuetext="${levels[n]}"><span class="scale">${levels.slice(1).map(s=>`<small>${s}</small>`).join('')}</span></label>`;
}
function systemMark(){
  const bad=state.me.skills.find(([name])=>name.trim()==='羽毛球');
  return bad&&bad[1]===1?'<p class="hint skill-mark">羽毛球 · 3 条示例反馈认为你的水平已超过「小白」，可以和搭子先聊聊运动强度。</p>':'';
}
function skillRows(){
  return state.me.skills.map(([name,n],i)=>`<div class="skill">
    <input name="skill" type="text" maxlength="40" aria-label="第 ${i+1} 项爱好" placeholder="爱好或特长" value="${esc(name)}">
    ${levelSlider(n,'level')}
    <button type="button" class="circle" data-do="removeSkill" data-id="${i}" aria-label="移除这项特长">${icon('close')}</button>
  </div>`).join('')||'<p class="hint">还没有特长，点「添加一项」试试。</p>';
}
function profile(){
  const p=state.me;
  return `<div class="account">
    <section class="me-head">
      <div class="who"><button data-do="avatar" class="avatar-btn" aria-label="更换头像">${avatar(0,82)}<i>${icon('cam',15)}</i></button>
      <div><h1 id="nickname">${esc(state.name)}</h1><p id="byline">${esc([p.school,p.year,campus(state.campus)].filter(Boolean).join(' · '))}</p>
        <button data-do="person" data-id="0" class="preview">${icon('eye',16)}查看公开主页 ${icon('right',14)}</button></div></div>
      <div class="numbers"><button data-go="plans"><strong>${state.events.filter(e=>member(e)&&(!e.past||e.c===state.campus)).length}</strong>参与活动</button>
        <span><strong>100%</strong>履约率</span><button data-do="credit" aria-label="了解搭子信用规则"><strong>${p.credit}</strong><span>搭子信用 ${icon('help',16)}</span></button></div>
    </section>
    <section class="highlights">
      <article class="panel summary"><h2>${icon('sparkle',22)}AI 看见的综合形象</h2>
        <p id="portrait" aria-live="polite">${esc(p.summary||'结合资料和活动反馈，看看花花眼中的你。')}</p>
        <div class="between"><button class="primary" data-do="summary">${icon('sparkle')}${p.summary?'重新总结':'让 AI 总结我'}</button><small>本地模拟 · 仅自己可见</small></div>
        <img src="mascot-bloom.svg" class="petal" alt="">
      </article>
      <article class="panel notify"><h2>${icon('bell',21)}活动提醒</h2>
        <p>邀请、入局申请和改期消息保留在站内。演示期间不会申请系统权限。</p>
        <div class="between">${toggle('push','本设备活动通知',p.push?'已开启模拟提醒':'已关闭',p.push)}<button class="text-btn" data-do="messages">我的消息 ${icon('right',15)}</button></div>
      </article>
    </section>
    <div class="between settings-header"><h2>个人资料</h2><small id="saved" role="status">修改后自动保存在本页</small></div>
    <form id="personal" autocomplete="off">
      <div class="settings-grid">
        <section class="panel fields"><h3>${icon('profile')}基本信息</h3>
          <div class="photo-row"><span id="face">${avatar(0,50)}</span><button class="soft" type="button" data-do="avatar">${p.photo?'更换头像':'上传头像'}</button>
          ${p.photo?'<button class="text-btn" type="button" data-do="defaultAvatar">恢复默认</button>':''}</div>
          <label>昵称<input type="text" name="name" maxlength="80" required value="${esc(state.name)}"></label>
          <div class="pair">${formSelect('校区','campus',['南京','江阴'],['南京','江阴'][state.campus])}${formSelect('年级','year',grades,p.year,true)}</div>
          ${formSelect('学院','school',COLLEGES,p.school,true)}
          <fieldset><legend>性别</legend><div class="gender-list">${['男','女','不公开'].map((s,i)=>`<label><input type="radio" name="gender" value="${s}" ${s===p.gender?'checked':''}><span>${['♂','♀','—'][i]} ${s}</span></label>`).join('')}</div>
          <small>选择不公开时只计入活动人数。性别不参与推荐排序。</small></fieldset>
        </section>
        <section class="panel fields"><h3>${icon('heart')}我的偏好</h3>
          <label>兴趣<input type="text" name="interests" value="${esc(p.interests)}" maxlength="240" placeholder="羽毛球，摄影，徒步"></label>
          <label>常去地点<input type="text" name="locations" value="${esc(p.locations)}" maxlength="200" placeholder="用逗号分隔地点"></label>
          ${formSelect('社交方式','style',stylesOfCompany,p.style)}
          ${groupSlider('min','偏好最少人数')}${groupSlider('max','偏好最多人数')}
          ${toggle('allow','允许别人邀请我','关闭后不再接收新邀请，仍可主动组局。',p.allow)}
        </section>
      </div>
      <section class="panel"><label class="intro"><span>自我介绍 <small id="bio-count">${state.bio.length} / 500</small></span><textarea name="bio" rows="3" maxlength="500" placeholder="简单说说你的活动习惯">${esc(state.bio)}</textarea></label></section>
      <section class="panel"><div class="between"><h3>${icon('star')}我的爱好与特长</h3>
        <button class="soft" type="button" data-do="addSkill">${icon('plus',16)}添加一项</button></div>
        <p class="hint">选出你的实际水平，花花会参考它来推荐搭子。</p>
        <div id="skills">${skillRows()}</div><div id="skill-mark">${systemMark()}</div>
      </section>
    </form>
    <div class="between account-foot"><button data-do="logout">退出登录</button><button data-go="plans" class="soft">我的活动 ${icon('arrow',16)}</button></div>
  </div>`;
}

function photoDialog(){
  modal('更换头像',`<div class="center">${avatar(0,104)}<p>选择本地图片后会居中裁成方形。只在本页显示，刷新即清除。</p>
    <label class="file-button primary">${icon('cam')}选择图片<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" id="portrait-file"></label>
    <p class="hint" role="status" id="image-status">支持 JPG、PNG、WebP、GIF，最大 25 MB。</p>
    ${state.me.photo?'<button class="text-btn" data-do="defaultAvatar">恢复默认</button>':''}</div>`,'narrow');
}
// A local preview only. Never retain the original file or its metadata.
async function localPhoto(file,portrait){
  if(!/^image\/(jpeg|png|gif|webp)$/.test(file.type)||file.size>25*1024*1024)throw Error('请选择 25 MB 以内的 JPG、PNG、WebP 或 GIF。');
  const src=await new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(Error('文件读取失败，请换一张图片。'));
    reader.readAsDataURL(file);
  });
  const img=new Image();
  img.src=src;
  try{await img.decode()}catch{throw Error('图片无法打开，请换一张图片。')}
  const w=img.naturalWidth,h=img.naturalHeight,side=Math.min(w,h);
  const canvas=document.createElement('canvas');
  const scale=Math.min(1,1280/Math.max(w,h));
  canvas.width=portrait?512:Math.round(w*scale);
  canvas.height=portrait?512:Math.round(h*scale);
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
  if(portrait)ctx.drawImage(img,(w-side)/2,(h-side)/2,side,side,0,0,512,512);
  else ctx.drawImage(img,0,0,canvas.width,canvas.height);
  return canvas.toDataURL('image/jpeg',.83);
}
document.addEventListener('change',async event=>{
  const input=event.target;
  if(input.type!=='file'||!input.files[0])return;
  const status=$('#image-status'),portrait=input.id==='portrait-file';
  status.textContent='正在处理…';
  try{
    const src=await localPhoto(input.files[0],portrait);
    if(!input.isConnected||!sheet.open)return;
    if(portrait){state.me.photo=src;closeSheet();render();notice('头像已更新')}
    else{
      const e=byID(Number(input.dataset.id));
      e.photos=[src,...(e.photos||[])].slice(0,5);
      photos(e);
    }
  }catch(error){status.textContent=error.message;input.value=''}
});
function updateLevel(input){
  const label=levels[+input.value];
  input.closest('.range').querySelector('output').textContent=label;
  input.setAttribute('aria-valuetext',label);
}
function saved(){
  if($('#saved'))$('#saved').textContent='已自动保存到本页';
}
document.addEventListener('input',event=>{
  const input=event.target;
  const key=input.name;
  if(key==='feedbackLevel'){updateLevel(input);return}
  if(!input.closest('.account'))return;
  const p=state.me,value=input.value;
  const f=$('#personal').elements;
  switch(key){
    case 'name':
      if(!value.trim()){$('#saved').textContent='请填写昵称';return}
      state.name=value.trim();$('#nickname').textContent=state.name;chrome();break;
    case 'campus':
      setCampus(input.selectedIndex);f.locations.value=p.locations;chrome();break;
    case 'year':case 'school':case 'style':case 'interests':case 'locations':case 'gender':
      p[key]=value;
      if(key==='gender'&&value==='不公开')state.draft.same=false;
      break;
    case 'bio':state.bio=value;$('#bio-count').textContent=value.length+' / 500';break;
    case 'min':case 'max':
      p[key]=Number(value);
      if(p.min>p.max)p[key==='min'?'max':'min']=p[key];
      for(const k of ['min','max']){
        f[k].value=p[k];
        f[k].parentElement.querySelector('output').textContent=p[k]+' 人';
      }break;
    case 'push':
      p.push=input.checked;
      input.parentNode.querySelector('small').textContent=p.push?'已开启模拟提醒':'已关闭';
      if(p.push)logMessage('模拟提醒已开启','活动开始前 15 分钟，你会收到集合提醒。',null,'profile');
      notice(p.push?'已开启模拟提醒':'已关闭模拟提醒，仍可查看站内消息');return;
    case 'allow':p.allow=input.checked;notice(p.allow?'已允许其他人邀请':'不再接收新邀请，已收到的邀请保留');break;
    case 'level':case 'skill':{
      const i=Array.from($('#skills').children).indexOf(input.closest('.skill'));
      if(key==='level'){p.skills[i][1]=Number(value);updateLevel(input)}
      else p.skills[i][0]=value;
      $('#skill-mark').innerHTML=systemMark();
      break;
    }
    default:return;
  }
  $('#byline').textContent=[p.school,p.year,campus(state.campus)].filter(Boolean).join(' · ');
  saved();
});
function summaryText(){
  const p=state.me;
  const interests=listText(p.interests).slice(0,3).join('、');
  const places=listText(p.locations).slice(0,2).join('和');
  const skilled=p.skills.filter(([s])=>s.trim()).sort((a,b)=>b[1]-a[1])[0];
  const groups=p.min===p.max?p.min:p.min+' 到 '+p.max;
  const habits={'偏外向':'你很乐意主动认识新朋友','都可以':'安静做事或边走边聊，你都能适应','偏安静':'你更喜欢安静地一起做事，不用刻意找话题'}[p.style];
  const recent=state.events.find(e=>member(e)&&!e.past);
  return `${state.name}，${habits}。${interests?'聊起'+interests+'，你和同好就有了共同话题。':''}${skilled?skilled[1]>=4?'你擅长'+skilled[0]+'，有机会可以带带新手。':'你在练习'+skilled[0]+'，适合找节奏相近的搭子。':''}${places?'在'+places+'附近，':''}${groups} 人的小组很适合你。${recent?'你已经约好了「'+recent.title+'」。':''}${p.credit<100?'临时有变时，记得提前和搭子沟通。':'过去的搭子提到，你守时，也有耐心。'}`;
}
function profileAction(action,id,btn){
  const p=state.me;
  switch(action){
    case 'demoInvite':demoInvite();break;
    case 'credit':creditHelp();break;
    case 'summary':{
      const box=$('#portrait');
      btn.disabled=true;btn.textContent='花花正在整理…';
      box.textContent='正在查看兴趣、特长、活动与评价…';
      setTimeout(()=>{
        if(!btn.isConnected)return;
        p.summary=summaryText();box.textContent=p.summary;
        btn.disabled=false;btn.innerHTML=icon('sparkle')+'重新总结';
      },650);break;
    }
    case 'messages':messages();break;
    case 'mail':{
      const m=p.messages[id],e=byID(m.id);
      if(e&&(member(e)||e.invite==='pending'||e.requested))detail(e);
      else if(m.view==='past'){go('plans');state.planTab='past';render()}
      else go(m.view);
      break;
    }
    case 'avatar':photoDialog();break;
    case 'defaultAvatar':p.photo='';closeSheet();render();notice('已恢复默认头像');break;
    case 'addSkill':
      if(p.skills.length>=30){notice('最多添加 30 项');break}
      p.skills.push(['',1]);$('#skills').innerHTML=skillRows();
      $('#skills .skill:last-child input').focus();break;
    case 'removeSkill':
      p.skills.splice(id,1);$('#skills').innerHTML=skillRows();$('#skill-mark').innerHTML=systemMark();saved();break;
    case 'logout':confirmAction('退出登录？','将清空本次体验的资料、头像和活动，回到演示入口。','signout');break;
    case 'signout':
      state=initial();go('home');
      modal('理工搭子局',`<div class="center"><img class="success" src="mascot-bloom.svg" alt=""><h3>演示账号已退出</h3><p>无需学号和密码，随时可以重新开始。</p><button class="primary" data-go="home">使用演示账号体验</button></div>`,'narrow');break;
    default:return false;
  }
  return true;
}
