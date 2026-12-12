// All participants and messages are simulated in the current page.
const pad=n=>String(n).padStart(2,'0');
function dateFor(day){
  if(/^\d{4}-\d\d-\d\d$/.test(day))return day;
  const now=new Date(),index='日一二三四五六'.indexOf(day?.[1]);
  const delta=({'昨天':-1,'今天':0,'明天':1,'后天':2,'大后天':3,'周末':(6-now.getDay()+7)%7,'周天':(7-now.getDay())%7})[day]??(index-now.getDay()+7)%7;
  now.setDate(now.getDate()+delta);
  return `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;
}
function dayFor(date){
  return ['今天','明天','后天','大后天'].find(day=>dateFor(day)===date)||date;
}
const timestamp=e=>new Date(dateFor(e.day)+'T'+e.time+':00').getTime();
const finish=e=>timestamp(e)+(e.duration||90)*60000;
function localDate(ms){
  const date=new Date(ms);
  return new Date(ms-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
}
function timeInputs(e){
  return `<div class="times"><label>开始时间<input name="begin" type="datetime-local" value="${localDate(timestamp(e))}" required></label>
    <label>结束时间<input name="end" type="datetime-local" value="${localDate(finish(e))}" required></label></div>`;
}
function getTimeRange(form,data){
  const duration=(new Date(data.end)-new Date(data.begin))/60000;
  const error=duration<=0?'结束时间要晚于开始时间。':new Date(data.begin)<=new Date()?'请选择未来的开始时间。':'';
  if(error){form.querySelector('.error').textContent=error;return null}
  return {day:dayFor(data.begin.slice(0,10)),time:data.begin.slice(11),duration};
}
function options(){
  const d=state.draft;
  modal('调整组局计划',`<form id="settings">
    <label>活动类型<select name="k">${keys.map(k=>`<option value="${k}" ${d.k===k?'selected':''}>${kind(k)}</option>`).join('')}</select></label>
    <label id="custom-label" ${d.k==='other'?'':'hidden'}>自定义活动<input name="custom" maxlength="50" value="${esc(d.custom||'')}" placeholder="例如，骑行或桌游"></label>
    ${timeInputs(d)}
    <label>集合地点（选填）<input name="location" maxlength="80" value="${esc(d.location||'')}" placeholder="${esc(place(d.k))}，发布前可修改"></label>
    <label>活动标题（选填）<input name="title" maxlength="64" value="${esc(d.title||'')}" placeholder="给这局起个名字"></label>
    <label class="range"><span>还要找几人<output>${d.count} 人</output></span>
      <input type="range" min="1" max="9" name="count" value="${d.count}"></label>
    ${toggle('same','只允许同性加入',sign(0)==='不公开'?'先在个人主页设置性别，才能使用此选项。':'只推荐和邀请与我同性的搭子。',d.same)}
    <p class="error" role="alert"></p><button class="primary">保存计划</button></form>`);
  const f=$('#settings').elements;
  f.same.disabled=sign(0)==='不公开';
  f.count.oninput=()=>f.count.parentElement.querySelector('output').textContent=f.count.value+' 人';
  f.k.onchange=()=>{
    $('#custom-label').hidden=f.k.value!=='other';
    f.location.value='';f.location.placeholder=place(f.k.value);
  };
  f.begin.onchange=()=>{
    if(f.begin.value)f.end.value=localDate(+new Date(f.begin.value)+(d.duration||90)*60000);
  };
}
function rankPeers(d){
  const p=state.me;
  const wantStyle=/安静|独处/.test(d.text)?'偏安静':/健谈|外向|聊天/.test(d.text)?'偏外向':p.style;
  const skill=p.skills.find(([s])=>s.trim()===kind(d.k));
  const newHere=/新手|入门|带我|小白/.test(d.text)||skill?.[1]<=2;
  const minCredit=+(d.text.match(/信用(?:分)?(?:至少|不低于|达到|>=|大于等于)?\s*(\d+)/)?.[1]||0);
  const avoid=new Set(state.events.filter(e=>member(e)&&!e.past&&timestamp(e)<finish(d)&&timestamp(d)<finish(e)).flatMap(e=>e.members));
  const result=[];
  for(let id=1;id<people.length;id++){
    if(avoid.has(id)||credit(id)<minCredit||d.same&&sign(id)!==sign(0))continue;
    const peer=publicInfo(id);
    const activity=peer.skills.find(([name])=>name===kind(d.k));
    const shared=listText(p.interests).filter(s=>listText(peer.interests).includes(s));
    const locations=listText(peer.locations);
    const near=locations.some(s=>[d.location||place(d.k),...listText(p.locations)].some(l=>l.includes(s)||s.includes(l)));
    const social=wantStyle==='都可以'||peer.style===wantStyle;
    const size=d.count+1,groupFit=size>=peer.min&&size<=peer.max&&size>=p.min&&size<=p.max;
    const factors=[
      ['活动',activity?activity[1]>=4?1:.85:.5,25],
      ['地点',near?1:.65,15],
      ['共同兴趣',shared.length?1:.55,15],
      ['人数',groupFit?1:.6,5],
      ['社交方式',social?1:.3,5]
    ];
    const score=Math.round(10+peer.credit*.1+factors.reduce((sum,[,value,w])=>sum+value*w,0)*80/65);
    const reason=activity?`${kind(d.k)}水平为「${levels[activity[1]]}」。`:shared.length?`你们都对${shared[0]}感兴趣。`:'这段时间有空。';
    result.push({id,score,reason:reason+reasons[id],factors,priority:score+(newHere&&activity?.[1]>=4?8:0)+(social?3:0)});
  }
  return result.sort((a,b)=>b.priority-a.priority||b.score-a.score).slice(0,Math.max(3,d.count));
}
function breakdown(id){
  const r=state.ranks.find(v=>v.id===id);
  modal('为什么推荐 '+people[id][0]+'？',`<p>${esc(r.reason)}</p><div class="scores">${[['时间',1],['信用',credit(id)/100],...r.factors].map(([name,v])=>`<div>${name}<progress max="100" value="${Math.round(v*100)}"></progress>${Math.round(v*100)}</div>`).join('')}</div>
    <p class="hint">模拟匹配参考活动、地点、时间、信用、兴趣、人数和社交偏好。性别仅用于你主动选择的同性限制，不参与评分。</p>`);
}
function reviewChoice(){
  const d=state.draft;
  modal('核对搭子属性',`<p>${esc(d.custom||kind(d.k))} · ${when(d)} · 还需 ${d.count} 人</p>
    <div class="mail-list">${state.selected.map(i=>`<button data-do="reviewWho" data-id="${i}">${avatar(i,42)}<span>${people[i][0]} ${genderMark(i)}<small>${publicInfo(i).style} · 信用 ${credit(i)} · ${people[i][2]}</small></span>${icon('right')}</button>`).join('')||'<p>未选择搭子，可以直接发布到校区广场。</p>'}</div>
    <p class="hint">还没有发出邀请，下一步可以修改活动名称和地点。</p>
    <div class="actions"><button data-do="close">修改选择</button><button class="primary" data-do="publishSettings">发布设置 ${icon('arrow',17)}</button></div>`);
}
function guide(){
  modal('组局操作导览',`<dl class="explain"><dt>1　选择结果</dt><dd>点击头像查看搭子的公开主页，点合拍分查看推荐理由。也可直接加入下方的现成活动。</dd>
    <dt>2　核对搭子属性</dt><dd>选好搭子后核对人数和偏好。取消所有选择，也能自己先开一局。</dd>
    <dt>3　发布设置</dt><dd>补全活动标题和地点，再确认发布。模拟邀请自动接受，剩余名额会在活动广场开放。</dd></dl>`);
}
function squareFilter(){
  modal('筛选活动',`<form id="date-filter"><label>活动类型<select name="type"><option value="">全部类型</option>${keys.map(k=>`<option value="${k}" ${state.only===k?'selected':''}>${kind(k)}</option>`).join('')}</select></label>
    <label>活动日期<input type="date" name="date" value="${state.date||''}"></label>
    <div class="actions"><button type="button" data-do="clearFilter">重置</button><button class="primary">应用筛选</button></div></form>`,'narrow');
}
function refreshSquare(){
  const key='extra'+state.campus;
  if(!state[key]){
    const evt={id:Math.max(...state.events.map(e=>e.id))+1,k:'run',c:state.campus,title:'晨跑后一起吃早饭',day:'后天',time:'07:30',place:place('run'),members:[4,2],total:5,note:'在操场门口集合，跑两公里后一起去吃早饭。'};
    state.events.unshift(evt);state[key]=true;
    notice('更新了 1 场示例活动');
  }else notice('已是最新活动');
  render();
}
const waitingFor=e=>e.host&&!e.past&&e.members.length<e.total&&!e.processed&&e.applicant;
function pendingActions(){
  const pending=inCampus().filter(waitingFor);
  const requests=state.planTab==='upcoming'?pending.map(e=>`<div class="task-line">
    ${avatar(e.applicant,39)}<span>${people[e.applicant][0]} 申请加入「${esc(e.title)}」</span>
    <button class="soft" data-do="application" data-id="${e.id}">查看申请</button></div>`).join(''):'';
  const review=state.planTab==='past'&&!state.peerDone?`<div class="task-line">${icon('people',23)}<span>有一条同场评价需要你帮忙复核</span><button class="soft" data-do="peer">第三人复核</button></div>`:'';
  return requests+review;
}
function application(e){
  modal('入局申请',`<div class="row">${avatar(e.applicant,52)}<div><h3>${people[e.applicant][0]}</h3><p>${people[e.applicant][3]}</p></div></div>
    <button class="text-btn" data-do="applicant" data-id="${e.id}">查看申请人主页 ${icon('right')}</button>
    <p>申请加入「${esc(e.title)}」，其他示例成员已同意。</p>
    <div class="actions"><button data-do="deny" data-id="${e.id}">婉拒</button><button class="primary" data-do="approve" data-id="${e.id}">同意加入</button></div>`);
}
function groupStats(e){
  return ['男','女','不公开'].map(g=>g+' '+e.members.filter(i=>sign(i)===g).length).join('　');
}
function activityTools(e){
  if(e.past||!member(e))return '';
  const tool=(name,label,pic)=>`<button data-do="${name}" data-id="${e.id}">${icon(pic,17)}${label}</button>`;
  return `<div class="event-tools">${tool('vote',e.proposal?'查看投票':'改期投票','clock')}${tool('photos','集合照片','cam')}${tool('calendar','导出日历','plans')}</div>
  ${waitingFor(e)?`<button class="text-btn" data-do="application" data-id="${e.id}">有 1 条入局申请，点此查看</button>`:''}`;
}
function vote(e){
  const pending=e.proposal;
  const next={...e,day:localDate(timestamp(e)+86400000).slice(0,10)};
  modal('改期投票',`<p>当前时间　${when(e)}</p>
    ${pending?`<div class="proposal"><b>提议改至 ${when(pending)}</b><p>其他示例成员已同意，等你投票。</p>
      <div class="actions"><button data-do="voteNo" data-id="${e.id}">不同意</button><button class="primary" data-do="voteYes" data-id="${e.id}">同意改期</button></div></div>`:
    `<form id="vote" data-id="${e.id}">${timeInputs(next)}
    <p class="hint">所有搭子同意后才会改期。提交后可模拟最后一票。</p><p class="error" role="alert"></p>
    <button class="primary">发起改期投票</button></form>`}`);
}
function photos(e){
  modal('集合照片',`<p>正式活动开始前 15 分钟开放。这里可提前体验集合场景，图片只在本页显示，保留最近 5 张。</p>
    <div class="gallery">${(e.photos||[]).map((src,i)=>`<img src="${src}" alt="第 ${i+1} 张集合照片">`).join('')}</div>
    <label class="file-button primary">${icon('cam')}选择集合照片<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-id="${e.id}"></label>
    <p class="hint" role="status" id="image-status">建议使用示例图片，避免包含个人信息。</p>
    <button class="text-btn" data-do="detail" data-id="${e.id}">返回活动</button>`);
}
function calendar(e){
  const stamp=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  const clean=text=>text.replace(/[\\,;]/g,'\\$&').replace(/[\r\n]/g,' ');
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ligong Dazi//Demo//ZH','BEGIN:VEVENT',
    'UID:demo-'+e.id+'-'+timestamp(e)+'@ligong-dazi','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(timestamp(e)),
    'DTEND:'+stamp(finish(e)),'SUMMARY:【演示】'+clean(e.title),'LOCATION:'+clean(e.place),'END:VEVENT','END:VCALENDAR',''].join('\r\n');
  modal('导出日历',`<p>${esc(e.title)} · ${when(e)}</p><p class="hint">下载的是带「演示」标记的日历文件，页面不会写入系统日历。</p>
   <div class="actions"><a class="primary download" download="理工搭子局-演示.ics" href="data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}">下载 .ics 文件</a></div>`);
}

function reviewForm(e){
  const tags=(title,items,key)=>`<fieldset class="check-tags"><legend>${title}</legend>${items.map(t=>`<label><input type="checkbox" name="${key}" value="${t}"><span>${t}</span></label>`).join('')}</fieldset>`;
  modal('评价你的搭子',`<form id="review" data-id="${e.id}">
    <p>和${people[e.members[0]][0]}的这次活动感觉怎么样？</p>
    <div class="rating">${[1,2,3,4,5].map(i=>`<button type="button" aria-label="${i} 星" data-do="rate" data-id="${i}" class="lit">${icon('star',30)}</button>`).join('')}</div>
    <input type="hidden" name="score" value="5">
    ${formSelect('到场情况','attendance',['正常参加','没有出现'],'正常参加')}
    ${toggle('judge','评价 TA 的项目水平','积累多个示例反馈后才会形成水平提醒。',false)}
    <section id="extra-skill" hidden><label>爱好或特长<input name="hobby" maxlength="50" value="${kind(e.k)}"></label>${levelSlider(3,'feedbackLevel')}</section>
    ${tags('相处印象（最多 4 个）',['偏安静','偏外向','有耐心','很健谈','很专注','好相处','有条理'],'traits')}
    ${tags('履约表现',['准时到场','乐于帮忙','沟通清楚','有迟到'],'facts')}
    <label>再写几句<textarea name="memo" rows="2" maxlength="500" placeholder="记录你亲眼看到的情况"></textarea></label>
    <p class="error" role="alert"></p><button class="primary">交给审核 Agent</button></form>`);
  $('#review').elements.judge.onchange=ev=>$('#extra-skill').hidden=!ev.target.checked;
}
function peerForm(){
  modal('第三人复核',`<form id="peer">
    <p>在上次摄影局中，一位搭子说「集合后等了十分钟才到齐」，另一位说大家都准时到了。请根据现场情况判断。</p>
    ${formSelect('你认为原评价','verdict',['基本真实','部分真实','无法确认','多数不实'],'无法确认')}
    <label>哪些内容真实<textarea name="accurate" rows="2" maxlength="500"></textarea></label>
    <label>哪些内容需要补充或修正<textarea name="fix" rows="2" maxlength="500"></textarea></label>
    <label>补充说明<textarea name="note" rows="2" maxlength="500"></textarea></label>
    <button class="primary">提交复核</button></form>`);
}
function checkLeave(e){
  const delta=timestamp(e)-Date.now();
  if(delta<=0){modal('活动已开始','<p>活动开始后无法退出。</p>');return}
  confirmAction(e.host?'取消活动？':'退出活动？',delta<=3600000?'离开始不足 1 小时，本次模拟会扣 10 分信用。':'距离开始超过 1 小时，退出不会扣信用分。','left',e.id);
}
function activityAction(action,id,btn){
  const e=byID(id);
  switch(action){
    case 'breakdown':breakdown(id);break;
    case 'guide':guide();break;
    case 'reviewWho':
      person(id);
      sheet.querySelector('.actions button').dataset.do='confirm';break;
    case 'publishSettings':confirmPlan();break;
    case 'filterEvents':squareFilter();break;
    case 'clearFilter':state.date='';state.only='';state.filter='全部';closeSheet();render();break;
    case 'refresh':refreshSquare();break;
    case 'new':go('home');options();break;
    case 'apply':{
      if(member(e))break;
      if(!e.requested)logMessage('入局申请已发出',e.title,e.id);
      e.requested=true;render();
      modal('等待全员同意',`<p>申请已发给「${esc(e.title)}」的 ${e.members.length} 位搭子。</p>
        <div class="actions"><button data-do="withdraw" data-id="${id}">撤回申请</button><button class="primary" data-do="join" data-id="${id}">模拟全员通过</button></div>`);break;
    }
    case 'withdraw':e.requested=false;closeSheet();render();notice('申请已撤回');break;
    case 'application':application(e);break;
    case 'applicant':person(e.applicant);sheet.querySelector('.actions button').dataset.do='application';sheet.querySelector('.actions button').dataset.id=id;break;
    case 'approve':case 'deny':
      if(!waitingFor(e))break;
      if(action==='approve')e.members.push(e.applicant);
      e.processed=true;closeSheet();render();
      logMessage(action==='approve'?'新搭子已加入':'已婉拒入局申请',e.title,e.id);notice(action==='approve'?'已同意加入':'已婉拒');break;
    case 'vote':vote(e);break;
    case 'voteYes':case 'voteNo':
      if(action==='voteYes')Object.assign(e,e.proposal);
      delete e.proposal;
      render();logMessage(action==='voteYes'?'全员同意，改期成功':'未通过改期投票',e.title+' · '+when(e),e.id);
      modal(action==='voteYes'?'改期成功':'保留原时间',`<p>${esc(e.title)} · ${when(e)}</p><div class="actions"><button class="primary" data-do="detail" data-id="${id}">查看活动</button></div>`);break;
    case 'calendar':calendar(e);break;
    case 'photos':photos(e);break;
    case 'review':reviewForm(e);break;
    case 'peer':peerForm();break;
    default:return false;
  }
  return true;
}
function activitySubmit(form,data){
  const e=byID(+form.dataset.id);
  switch(form.id){
    case 'settings':{
      const times=getTimeRange(form,data);
      if(!times)return true;
      const d=state.draft;
      if(d.k!==data.k)d.text=types[data.k][4];
      Object.assign(d,times,{k:data.k,count:+data.count,location:data.location.trim(),title:data.title.trim(),same:!!data.same,custom:data.k==='other'?data.custom.trim():''});
      closeSheet();render();break;
    }
    case 'date-filter':
      state.date=data.date;state.only=data.type;state.filter='全部';closeSheet();render();break;
    case 'vote':{
      const newTime=getTimeRange(form,data);
      if(!newTime)return true;
      e.proposal=newTime;logMessage('有新的改期提案',e.title,e.id);vote(e);break;
    }
    case 'review':{
      const fields=new FormData(form),traits=fields.getAll('traits'),facts=fields.getAll('facts');
      if(traits.length>4){form.querySelector('.error').textContent='相处印象最多可选 4 个。';return true}
      const dispute=data.attendance==='没有出现'||+data.score<=2||facts.includes('有迟到')&&facts.includes('准时到场');
      e.review=+data.score;
      e.feedback={[e.members[0]]:{tags:dispute?[]:[...traits,...facts],memo:data.memo,attendance:data.attendance,skill:data.judge?[data.hobby,+data.feedbackLevel]:null}};
      e.dispute=dispute;
      if(!dispute)state.me.credit=Math.min(100,state.me.credit+1);
      logMessage(dispute?'评价已转入第三人复核':'模拟评价通过审核',e.title,e.id);
      closeSheet();render();notice(dispute?'已转入第三人复核':'已提交模拟评价');break;
    }
    case 'peer':state.peerDone=data;state.me.credit=Math.min(100,state.me.credit+1);closeSheet();render();notice('已提交复核意见');break;
    default:return false;
  }
  return true;
}
