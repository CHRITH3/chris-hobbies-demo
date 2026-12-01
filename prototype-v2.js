const $=id=>document.getElementById(id);
const cats=[{id:'tv',name:'剧集',en:'Stories',glyph:'▣',children:['drama','scifi']},{id:'drama',parent:'tv',name:'剧情与悬疑',en:'Drama & mystery',glyph:'◈'},{id:'scifi',parent:'tv',name:'科幻',en:'Science fiction',glyph:'✧'},{id:'games',name:'游戏',en:'Games',glyph:'⌘',children:['action','adventure']},{id:'action',parent:'games',name:'动作游戏',en:'Action',glyph:'◇'},{id:'adventure',parent:'games',name:'探索与冒险',en:'Adventure',glyph:'△'},{id:'life',name:'生活',en:'Life',glyph:'☀'}];
const items=[
{id:'got',cat:'drama',type:'tv',name:'权力的游戏',en:'Game of Thrones',sub:'FIRE, ICE & THE HUMAN HEART',colors:['#647b8b','#172b43'],note:'最吸引我的，是每个选择背后复杂的动机。宏大的世界，最后还是落在人身上。',noteEn:'What draws me in is the motive behind every choice. A vast world, made human.',tags:['群像','奇幻'],seasons:8,tiers:[0,0,0,0,0,null,2,2],counts:[10,10,10,10,10,10,7,6],related:['wukong']},
{id:'prison',cat:'drama',type:'tv',name:'越狱',en:'Prison Break',sub:'THERE IS ALWAYS A WAY OUT',colors:['#527e77','#182d2e'],note:'计划与意外不断交锋。喜欢那种走到绝境，仍然能找到另一条路的感觉。',noteEn:'Plans meet the unexpected. There is always another way out.',tags:['悬疑','逃脱'],seasons:5,tiers:[0,null,null,null,null],counts:[22,22,13,24,9],related:[]},
{id:'lost',cat:'drama',type:'tv',name:'迷失',en:'Lost',sub:'EVERY ANSWER IS ANOTHER QUESTION',colors:['#698e78','#162b27'],note:'比岛上的谜题更让我挂念的，是这些人的过去，以及他们如何彼此改变。',noteEn:'Beyond the mysteries of the island, I care about the people and how they change each other.',tags:['悬疑','群像'],seasons:6,tiers:[1,1,1,null,null,null],counts:[25,24,23,14,17,18],related:['outer']},
{id:'edge',cat:'scifi',type:'tv',name:'赛博朋克：边缘行者',en:'Cyberpunk: Edgerunners',sub:'A SMALL DREAM IN A BIG CITY',colors:['#97733c','#3e224c'],note:'霓虹之下，仍然是一个关于愿望与代价的故事。',noteEn:'Under the neon, a story of dreams and their cost.',tags:['动画','赛博朋克'],seasons:1,tiers:[1],counts:[10],related:['cyber']},
{id:'wukong',cat:'action',type:'games',name:'黑神话：悟空',en:'Black Myth: Wukong',sub:'A JOURNEY INTO THE UNKNOWN',colors:['#93754e','#272d24'],note:'山石、古寺和风声，让这趟旅程有一种可以慢慢感受的厚度。',noteEn:'Stone, temples and wind give this journey a texture worth lingering over.',tags:['国产','动作'],tiers:[0],chapters:6,related:['got']},
{id:'cyber',cat:'action',type:'games',name:'赛博朋克 2077',en:'Cyberpunk 2077',sub:'NIGHT CITY NEVER SLEEPS',colors:['#957235','#382146'],note:'在夜之城漫游，偶尔比赶往下一个任务更有趣。',noteEn:'Wandering Night City can be more interesting than the next mission.',tags:['角色扮演','赛博朋克'],tiers:[1],chapters:3,related:['edge']},
{id:'outer',cat:'adventure',type:'games',name:'星际拓荒',en:'Outer Wilds',sub:'CURIOSITY IS THE ONLY COMPASS',colors:['#bc824c','#293541'],note:'知识就是进度。每一次发现，都改变了我看这片宇宙的方式。',noteEn:'Knowledge is progress. Every discovery changes this universe.',tags:['探索','宇宙'],tiers:[0],chapters:5,related:['lost']},
{id:'photo',cat:'life',type:'life',name:'散步与摄影',en:'Walking & photography',sub:'NOTICE THE LITTLE THINGS',colors:['#89a48a','#29464c'],note:'走慢一点，光和树影就会给出新的线索。',noteEn:'Slow down, and the light will offer something new.',tags:['光影','日常'],related:[]},
{id:'coffee',cat:'life',type:'life',name:'手冲咖啡',en:'Pour-over coffee',sub:'A SMALL RITUAL, EVERY MORNING',colors:['#ad8e6a','#493a30'],note:'磨豆子的声音，和等待水流过咖啡粉的几分钟。',noteEn:'The sound of grinding beans, and a few quiet minutes.',tags:['日常','仪式感'],related:[]}];
let lang=(navigator.language||'zh').startsWith('zh')?'zh':'en',category='drama',selected='got',expanded=false,owner=true,view='map',table='tv',tiers={tv:5,games:3},globalPrivacy='private',categoryPrivacy={tv:'inherit',games:'inherit',life:'inherit'},selectedRating='got:0',groups=new Set(),nodes=[],links=[],mouse={x:-999,y:-999};
const records={},progress={},seasonChoice={},likes={},provisional=new Set(['wukong:0']),goals={},reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
items.forEach(i=>{records[i.id]=[{text:i.type==='life'?'今天留了一点时间给自己。':'记住这个让我停下来的一刻。',privacy:'inherit',date:'示例记录'},{text:'一条只留给自己的随手记录。',privacy:'private',date:'单独私密'}];goals[i.id]=[{text:'给这份爱好留一个周末',done:false},{text:'完成一次新的尝试',done:true}];});
const t=(zh,en)=>lang==='zh'?zh:en,name=o=>lang==='zh'?o.name:o.en,item=()=>items.find(i=>i.id===selected),cat=id=>cats.find(c=>c.id===id),root=id=>cat(id).parent?root(cat(id).parent):id,collection=()=>items.filter(i=>i.cat===category);
const tagEnglish={'群像':'Ensemble','奇幻':'Fantasy','悬疑':'Mystery','逃脱':'Escape','动画':'Animation','赛博朋克':'Cyberpunk','国产':'Made in China','动作':'Action','角色扮演':'Role-playing','探索':'Exploration','宇宙':'Cosmos','光影':'Light & shadow','日常':'Everyday','仪式感':'Ritual'};
items.forEach(i=>{
 records[i.id].forEach((r,k)=>{r.sample=true;r.date='2026-10-28';r.en=k?'A field note kept just for myself.':i.type==='life'?'A little time for myself today.':'Remembering a moment that made me pause.'});
 goals[i.id].forEach((g,k)=>g.en=k?'Try something new':'Save a weekend for this interest');
});
const drafts={},goalDrafts={};
function recordText(r){return lang==='en'&&r.en?r.en:r.text}
function privacyText(i,value){
 const actual=visible(i,value)?t('公开','public'):t('私密','private');
 if(value==='public'&&categoryPrivacy[root(i.cat)]==='private')return t('已设公开 · 被“','Set public · hidden by “')+name(cat(root(i.cat)))+t('”私密开关隐藏','” privacy gate');
 return value==='inherit'?t('跟随默认 · 当前','Follow default · currently ')+actual:t('单独设置 · ','Override · ')+actual;
}
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
function button(text,fn,cls){const b=el('button',text,cls);b.onclick=fn;return b}
let tipSequence=0;
function closeTips(){document.querySelectorAll('.info-tip').forEach(n=>{n.hidden=true;n.previousElementSibling.setAttribute('aria-expanded','false');n.parentElement.classList.remove('pinned')})}
function positionTip(trigger,tip){const b=trigger.getBoundingClientRect(),width=Math.min(290,innerWidth-24);tip.style.width=width+'px';tip.style.left=Math.max(12,Math.min(b.left,innerWidth-width-12))+'px';tip.style.top='0px';const height=tip.getBoundingClientRect().height;tip.style.top=Math.max(12,b.bottom+height+12<innerHeight?b.bottom+8:b.top-height-8)+'px'}
function infoTip(label,text){
 const wrap=el('span',undefined,'info'),trigger=button('ⓘ',()=>{},'info-button'),tip=el('span',text,'info-tip');
 trigger.type='button';trigger.setAttribute('aria-label',label);trigger.setAttribute('aria-expanded','false');
 tip.id='info-'+(++tipSequence);tip.setAttribute('role','tooltip');tip.hidden=true;trigger.setAttribute('aria-describedby',tip.id);trigger.setAttribute('aria-controls',tip.id);
 wrap.append(trigger,tip);
 function show(){closeTips();tip.hidden=false;trigger.setAttribute('aria-expanded','true');positionTip(trigger,tip)}
 function hide(){if(!wrap.classList.contains('pinned')&&!wrap.contains(document.activeElement)&&!wrap.matches(':hover')){tip.hidden=true;trigger.setAttribute('aria-expanded','false')}}
 trigger.onfocus=show;wrap.onmouseenter=show;wrap.onmouseleave=()=>setTimeout(hide,150);wrap.onfocusout=()=>setTimeout(hide,0);
 trigger.onclick=()=>{if(wrap.classList.contains('pinned')){closeTips()}else{show();wrap.classList.add('pinned')}};
 wrap.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();closeTips()}};
 return wrap;
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.info'))closeTips()});
window.addEventListener('scroll',()=>document.querySelectorAll('.info-tip:not([hidden])').forEach(tip=>positionTip(tip.previousElementSibling,tip)),true);
function score(i){const rated=i.tiers?.filter(x=>x!==null)||[];return rated.length?rated.reduce((a,k)=>a+10*(tiers[i.type]-k)/tiers[i.type],0)/rated.length:null}
function visible(i,privacy='inherit',g=globalPrivacy,c=categoryPrivacy){const parent=c[root(i.cat)];if(parent==='private')return false;return (privacy==='inherit'?(parent==='inherit'?g:parent):privacy)==='public'}
function state(){} // Reserved for non-sensitive demo diagnostics.

let toastTimer;function toast(s){$('toast').textContent=s;$('toast').style.opacity=1;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.opacity=0,2600)}
function selectItem(id){selected=id;category=item().cat;render()}
function selectCategory(id){category=id;selected=collection()[0]?.id||null;render()}
function switchCard(delta){const list=collection();if(!list.length)return;selected=list[(Math.max(0,list.findIndex(i=>i.id===selected))+delta+list.length)%list.length].id;render()}
function artwork(i){const art=el('div',undefined,'art');art.style.setProperty('--c1',i.colors[0]);art.style.setProperty('--c2',i.colors[1]);const c=el('div',undefined,'cover-text');c.append(el('h3',name(i)));art.append(c);return art}
// Keep cover elements alive so transforms interpolate from their previous positions.
const covers = new Map();
function renderDeck(){
 const list=collection(),deck=$('deck');
 deck.classList.toggle('expanded',expanded);
 $('collectionTitle').textContent=name(cat(category));
 $('expand').textContent=expanded?t('收拢卡片 ↙','Stack cards ↙'):t('展开全部 ↗','Spread all ↗');
 $('counter').textContent=list.length?`${list.findIndex(i=>i.id===selected)+1} / ${list.length}`:'—';
 $('next').disabled=$('previous').disabled=!list.length;
 covers.forEach((b,id)=>{b.hidden=!list.some(i=>i.id===id)});
 deck.querySelector('.deck-empty')?.remove();
 if(!list.length){const choices=el('div',undefined,'deck-empty category-choices');(cat(category).children||[]).forEach(id=>choices.append(button(name(cat(id))+' ↗',()=>selectCategory(id))));deck.append(choices);$('detail').replaceChildren();return}
 const width=deck.clientWidth, cardWidth=Math.min(192,width*.53),step=(width-cardWidth-12)/Math.max(1,list.length-1);
 list.forEach((i,j)=>{
  let b=covers.get(i.id);
  if(!b){b=button('',()=>selectItem(i.id),'sleeve');b.dataset.item=i.id;b.append(artwork(i));covers.set(i.id,b);deck.append(b)}
  b.hidden=false;b.querySelector('h3').textContent=name(i);b.setAttribute('aria-label',name(i));b.setAttribute('aria-pressed',i.id===selected);
  b.style.width=cardWidth+'px';b.style.zIndex=String(10+j);
  b.classList.toggle('current',i.id===selected);
  b.style.transform=`translate(${6+j*step}px,${expanded?10+(j%2)*19:30+j*13}px) rotate(${expanded?(j-(list.length-1)/2)*5:0}deg) scale(${i.id===selected?1:.95})`;
 });
 renderDetail();
}

function privacySelect(value){const select=el('select');['inherit','public','private'].forEach((v,k)=>{const option=el('option',[t('跟随默认','Follow default'),t('公开','Public'),t('私密','Private')][k]);option.value=v;select.append(option)});select.value=value;return select}
const progressUndo=new Map();
function setTVProgress(key,count){
 const next=new Set(Array.from({length:count},(_,n)=>n)),before=progress[key];
 if(before.size===next.size&&[...before].every(n=>next.has(n)))return;
 progressUndo.set(key,new Set(before));progress[key]=next;
}
function progressControls(key,count){
 const row=el('div',undefined,'progress-controls');
 
 row.append(button(t('清空本季','Clear season'),()=>{if(!owner)return;setTVProgress(key,0);renderDetail()}));
 const undo=button(t('撤销','Undo'),()=>{if(!owner||!progressUndo.has(key))return;progress[key]=progressUndo.get(key);progressUndo.delete(key);renderDetail()});undo.setAttribute('aria-label',t('撤销本季上次操作','Undo last season change'));undo.disabled=!progressUndo.has(key);row.append(undo);return row;
}
function renderDetail(){const i=item(),d=$('detail');d.replaceChildren();if(!i)return;const top=el('div',undefined,'detail-top'),tags=el('div',undefined,'tags');i.tags.forEach(s=>tags.append(el('span',lang==='en'?tagEnglish[s]||s:s,'tag')));const s=score(i),sc=el('div',s===null?t('未评级','Unrated'):s.toFixed(2),'score');sc.append(el('small',s===null?'':' / 10'));top.append(tags,sc);d.append(top,el('p',lang==='zh'?i.note:i.noteEn,'note'));if(i.tiers)d.append(el('p',`${t('已评','Rated')} ${i.tiers.filter(v=>v!==null).length}/${i.tiers.length} ${t(i.type==='tv'?'季':'项',i.type==='tv'?'seasons':'game')}${i.tiers.some((_,k)=>provisional.has(i.id+':'+k))?' · '+t('含暂评','Includes provisional'):''}`,'progress-caption'));
 const canSee=owner||visible(i);if(canSee){const head=el('div',undefined,'section-title');head.append(el('span',t(i.type==='life'?'目标清单':'进度',i.type==='life'?'Checklist':'Progress')));if(i.type==='tv')head.append(infoTip(t('进度操作说明','Progress controls'),t('点击某集即标记看到该集；点击较早集会回退，可用撤销恢复。','Click an episode to mark watched through it. Earlier episodes reduce progress; Undo restores the previous state.')));if(i.type==='tv'){const select=el('select');select.setAttribute('aria-label',t('选择季','Select season'));for(let k=0;k<i.seasons;k++){const o=el('option',t('第 '+(k+1)+' 季','Season '+(k+1)));o.value=k;select.append(o)}select.value=seasonChoice[i.id]||0;select.onchange=()=>{seasonChoice[i.id]=+select.value;renderDetail()};head.append(select)}head.append(el('small',visible(i)?t('公开','Public'):t('仅自己','Private'),'muted'));d.append(head);if(i.type==='life'){goals[i.id].forEach(g=>{const label=el('label',undefined,'life-goal'),check=el('input');check.type='checkbox';check.checked=g.done;check.disabled=!owner;check.onchange=()=>{g.done=check.checked;state()};label.append(check,el('span',lang==='en'&&g.en?g.en:g.text));d.append(label)});if(owner){const row=el('form',undefined,'comment-row'),input=el('input');input.placeholder=t('添加目标','Add goal');input.setAttribute('aria-label',input.placeholder);input.value=goalDrafts[i.id]||'';input.oninput=()=>goalDrafts[i.id]=input.value;input.required=true;const add=el('button',t('添加','Add'));row.append(input,add);row.onsubmit=e=>{e.preventDefault();goals[i.id].push({text:input.value,done:false});goalDrafts[i.id]='';renderDetail();state()};d.append(row)}}else{const k=seasonChoice[i.id]||0,key=i.id+':'+k,count=i.type==='tv'?i.counts[k]:i.chapters;if(!progress[key])progress[key]=new Set(Array.from({length:i.id==='got'?Math.min(4,count):Math.min(2,count)},(_,n)=>n));const grid=el('div',undefined,'episodes');for(let n=0;n<count;n++){const b=button(String(n+1).padStart(2,'0'),()=>{if(!owner)return;if(i.type==='tv')setTVProgress(key,n+1);else{progress[key].has(n)?progress[key].delete(n):progress[key].add(n)}renderDetail();state()},'episode'+(progress[key].has(n)?' checked':''));b.disabled=!owner;b.setAttribute('aria-label',(i.type==='tv'?t('标记看到第 ','Mark watched through episode '):t('切换进度 ','Toggle progress '))+(n+1)+(i.type==='tv'?t(' 集',''):''));b.setAttribute('aria-pressed',progress[key].has(n));grid.append(b)}d.append(grid,el('p',`${progress[key].size} / ${count} ${t(i.type==='tv'?'已看':'已完成',i.type==='tv'?'watched':'complete')}`,'progress-caption'));if(owner&&i.type==='tv')d.append(progressControls(key,count))}}
 const shown=records[i.id].filter(r=>owner||visible(i,r.privacy));
 d.append(el('div',t('随手记','Field notes'),'section-title'));
 if(!shown.length)d.append(el('p',t('暂无可显示的记录。','No notes to display.'),'muted'));
 shown.forEach(r=>{
  const card=el('article',undefined,'record-note');card.append(el('p',recordText(r)),el('small',r.date+' · '+(visible(i,r.privacy)?t('公开','Public'):t('私密','Private'))));
  if(owner){card.append(infoTip(t('记录可见性说明','Note visibility details'),privacyText(i,r.privacy)));const sel=privacySelect(r.privacy);sel.setAttribute('aria-label',t('记录可见性','Note visibility'));sel.onchange=()=>{r.privacy=sel.value;renderDetail()};card.append(sel)}d.append(card);
 });
 if(owner){
  d.append(el('div',t('新增随手记','New field note'),'section-title'));
  const draft=drafts[i.id]||(drafts[i.id]={text:'',privacy:'inherit'}),form=el('form',undefined,'note-form'),inp=el('input'),privacy=privacySelect(draft.privacy);
  inp.placeholder=t('写随手记','Write a note');inp.setAttribute('aria-label',t('新增随手记','New field note'));inp.value=draft.text;inp.oninput=()=>draft.text=inp.value;inp.required=true;inp.maxLength=500;
  privacy.setAttribute('aria-label',t('新记录可见性','New note visibility'));privacy.onchange=()=>draft.privacy=privacy.value;
  form.append(inp,privacy,el('button',t('添加随手记','Add note')));form.onsubmit=e=>{e.preventDefault();if(!owner)return;records[i.id].push({text:inp.value,privacy:privacy.value,date:new Date().toLocaleDateString('sv-SE')});drafts[i.id]={text:'',privacy:'inherit'};renderDetail()};d.append(form);
 }
 const actions=el('div',undefined,'actions');actions.append(button((likes[i.id]?'♥':'♡')+' '+t('我也喜欢','Me too')+' · '+(12+(likes[i.id]?1:0)),()=>{likes[i.id]=!likes[i.id];renderDetail()},likes[i.id]?'liked':''));if(i.type!=='life')actions.append(button(t('查看评级 ↗','View rating ↗'),()=>openRatings(i.type,i.id+':0')));d.append(actions);if(i.related.length){const rel=el('div',t('相关','Related'),'related');i.related.forEach(id=>rel.append(button(name(items.find(x=>x.id===id))+' ↗',()=>selectItem(id))));d.append(rel)}}
const graphNodes=new Map(),graphEdges=new Map();
function renderGraph(){
 const graph=$('graph'),w=graph.clientWidth,h=graph.clientHeight,small=w<450,currentRoot=root(category),activeRoot=cat(currentRoot),childCats=(activeRoot.children||[]).map(cat);
 const targets=new Map(),r=small?25:37;
 cats.filter(c=>!c.parent).forEach((c,k)=>targets.set(c.id,{o:c,x:w*(.16+k*.34),y:h*.16,r,kind:'root'+(c.id!==currentRoot?' dim':''),caption:''}));
 childCats.forEach((c,k)=>{
  const focused=category===c.id,x=focused?w*.36:w*(k===0?.23:.78),y=h*.43;
  targets.set(c.id,{o:c,x,y,r:small?28:40,kind:focused?'center':'',caption:focused?'':String(items.filter(i=>i.cat===c.id).length)});
 });
 const rootItems=items.filter(i=>root(i.cat)===currentRoot);
 rootItems.forEach(i=>{
  const siblings=items.filter(x=>x.cat===i.cat),j=siblings.indexOf(i),parent=targets.get(i.cat),open=category===i.cat;
  const x=open?w*(.15+(siblings.length===1?.35:j*.70/Math.max(1,siblings.length-1))):parent.x+(j-(siblings.length-1)/2)*(small?17:23);
  const y=open?h*.80:parent.y+parent.r+(small?17:23)+j*3;
  targets.set(i.id,{o:i,x,y,r:open?(small?30:45):(small?12:16),kind:open?'':'preview',delay:open?j*70:0,caption:open&&score(i)!==null?score(i).toFixed(2)+' / 10':''});
 });
 targets.forEach(v=>{if(h<200)v.r*=.70;
  let p=graphNodes.get(v.o.id);
  if(!p){const b=button('',()=>v.o.type?selectItem(v.o.id):selectCategory(v.o.id),'node');b.append(el('span',v.o.glyph||'✧','glyph'),el('strong'),el('small'));b.dataset.node=v.o.id;$('nodes').append(b);const parent=graphNodes.get(v.o.cat||v.o.parent);p={o:v.o,b,x:parent?.x??v.x,y:parent?.y??v.y,r:v.r};graphNodes.set(v.o.id,p)}
  if(p.b.classList.contains('preview')&&v.kind!=='preview')p.startAt=performance.now()+(v.delay||0);else if(v.kind==='preview')p.startAt=0;
  p.active=true;p.b.hidden=false;p.ax=v.x;p.ay=v.y;p.r=v.r;p.b.style.setProperty('--size',v.r*2+'px');p.b.className='node '+v.kind+(v.o.id===selected?' selected':'');p.b.querySelector('strong').textContent=name(v.o);p.b.querySelector('small').textContent=v.caption;p.b.setAttribute('aria-label',name(v.o));p.b.setAttribute('aria-pressed',String(v.o.id===selected||v.o.id===category));
  if(reduce){p.x=v.x;p.y=v.y}
 });
 graphNodes.forEach((p,id)=>{if(!targets.has(id)){p.active=false;p.b.hidden=true}});
 nodes=[...graphNodes.values()].filter(p=>p.active);links=[];
 const edgeKeys=new Set();
 function connect(a,b,related=false){if(!targets.has(a)||!targets.has(b))return;const key=a+'-'+b;edgeKeys.add(key);let line=graphEdges.get(key);if(!line){line=document.createElementNS('http://www.w3.org/2000/svg','line');graphEdges.set(key,line);$('edges').append(line)}line.style.display='';line.classList.toggle('selected',b===selected||related);links.push({a:graphNodes.get(a),b:graphNodes.get(b),line})}
 childCats.forEach(c=>connect(currentRoot,c.id));rootItems.forEach(i=>connect(i.cat,i.id));
 if(item())item().related.forEach(id=>connect(selected,id,true));
 graphEdges.forEach((line,key)=>{if(!edgeKeys.has(key))line.style.display='none'});
 $('breadcrumbs').replaceChildren();if(cat(category).parent)$('breadcrumbs').append(button(name(activeRoot)+' / ',()=>selectCategory(currentRoot)));$('breadcrumbs').append(el('span',name(cat(category))));
}

function animate(time){nodes.forEach((p,k)=>{if(!reduce&&time<(p.startAt||0))return;const dx=mouse.x-p.ax,dy=mouse.y-p.ay,dist=Math.hypot(dx,dy),f=!reduce&&dist<150?(1-dist/150)*.13:0,tx=p.ax+dx*f+(reduce?0:Math.sin(time*.0007+k)*3),ty=p.ay+dy*f+(reduce?0:Math.cos(time*.0008+k)*4);p.x=reduce?tx:p.x+(tx-p.x)*.09;p.y=reduce?ty:p.y+(ty-p.y)*.09;p.b.style.transform=`translate(${p.x-p.r}px,${p.y-p.r}px)`});links.forEach(({a,b,line})=>{line.setAttribute('x1',a.x);line.setAttribute('y1',a.y);line.setAttribute('x2',b.x);line.setAttribute('y2',b.y)});requestAnimationFrame(animate)}
const uiCopy=[
 ['#mapTitle','兴趣星图','Interest constellation'],
 ['#mobileHeight','调整详情 ↕','Resize details ↕'],
 ['.rating-head h1','豆瓣拒绝评分','Douban Refuses to Rate'],
 ['#closeRank','返回星图 ↗','Back to constellation ↗'],['#tvRank','剧集','TV series'],['#gameRank','游戏','Games'],
 ['#unrate','移至未评级','Move to unrated'],['#reset','重置演示','Reset demo'],
 ['#settingsTitle','记录可见性','Record visibility'],['#previewPrivacy','预览变化','Preview changes']
];
function translateUI(){
 closeTips();
 $('ratingHelp').replaceChildren(infoTip(t('评级操作与计分','Rating controls and scoring'),t('选择季或整组，再点“移到此档”；也可拖动。档间 ＋ 新建空档。空档计入赋分，未评级不参与平均。','Select a season or group, then Move here, or drag it. The + between tiers adds an empty tier. Empty tiers count toward scores; unrated entries are excluded from averages.')));
 $('privacyHelp').replaceChildren(infoTip(t('可见性规则','Visibility rules'),t('跟随默认的记录随上级设置变化。类别私密会暂时隐藏所有下级记录，但保留各条单独设置。兴趣、心得和评级始终展示。','Inherited records follow their parent setting. A private category hides all its records without erasing individual choices. Interests, personal introductions and ratings stay visible.')));
 $('prototypeHelp').replaceChildren(infoTip(t('关于此原型','About this prototype'),t('示例内容，模拟站主；修改仅在当前页面内存，刷新或重置会丢失。没有真实登录、数据保存或付费调用。','Sample content and a simulated owner. Changes live only in page memory and are lost on reload or reset. No real login, persistence or paid calls.')));
 document.querySelector('.map-panel').setAttribute('aria-label',t('兴趣星图','Interest constellation'));
 $('language').setAttribute('aria-label',t('切换为英文','Switch to Chinese'));

 uiCopy.forEach(([selector,zh,en])=>document.querySelector(selector).textContent=t(zh,en));
 const labels=[['ratingObject','归档对象','Entry'],['provisional','状态','Status'],['globalPrivacy','全站记录默认值','Site record default'],['categoryPrivacy','当前顶层类别的记录','Current top-level category records']];
 labels.forEach(([id,zh,en])=>{const l=$(id).parentElement;l.firstChild.textContent=t(zh,en)+' '});
 [['provisional',['正式评级','暂评'],['Final','Provisional']],['globalPrivacy',['私密','公开'],['Private','Public']],['categoryPrivacy',['继承全站','私密总闸','默认公开'],['Follow site default','Private gate','Public default']]].forEach(([id,zh,en])=>[...$(id).options].forEach((o,k)=>o.textContent=t(zh[k],en[k])));
 [['settings','展示设置','Visibility settings'],['deck','兴趣卡片，左右方向键切换','Interest cards, use left and right arrow keys'],['previous','上一张','Previous card'],['next','下一张','Next card']].forEach(([id,zh,en])=>$(id).setAttribute('aria-label',t(zh,en)));
 document.querySelector('.close').setAttribute('aria-label',t('关闭','Close'));
 document.title=t('Chris / 兴趣星图 · 交互原型','Chris / Constellation · Interactive prototype');
}
function render(){translateUI();document.documentElement.lang=lang==='zh'?'zh-CN':'en';$('language').textContent=lang==='zh'?'EN':'中文';$('role').textContent=owner?t('站主体验','Owner demo'):t('访客视角','Visitor');$('explore').textContent=t('兴趣星图','Explore');$('ranking').textContent=t('豆瓣拒绝评分 ↗','Douban Refuses to Rate ↗');$('prototypeNotice').textContent=t('本地原型','Local prototype');$('universe').hidden=view!=='map';$('ratings').hidden=view!=='ratings';$('explore').classList.toggle('active',view==='map');$('ranking').classList.toggle('active',view==='ratings');if(view==='map'){renderDeck();renderGraph()}else renderRatings();state()}
function ratingEntries(){return items.filter(i=>i.type===table).flatMap(i=>i.tiers.map((tier,k)=>({i,k,tier,key:i.id+':'+k})))}
function entryLabel(e){return name(e.i)+(e.i.type==='tv'?' · S'+(e.k+1):'')}
function openRatings(type='tv',key){selectedGroup=[];table=type;view='ratings';selectedRating=key||ratingEntries()[0].key;groups.clear();render()}
let selectedGroup=[];
function validKeys(keys){const allowed=new Set(ratingEntries().map(e=>e.key));return keys.filter(k=>allowed.has(k))}
function place(keys,tier){
 if(!owner)return;
 keys=validKeys(Array.isArray(keys)?keys:[keys]);
 keys.forEach(key=>{const [id,k]=key.split(':');items.find(i=>i.id===id).tiers[+k]=tier});
 selectedGroup=[];renderRatings();toast(t('已移动 ','Moved ')+keys.length+t(' 项',' entries'));state();
}
function insertTier(at,keys=[]){
 if(!owner)return;
 items.filter(i=>i.type===table).forEach(i=>i.tiers=i.tiers.map(k=>k===null?null:k>=at?k+1:k));
 tiers[table]++;groups.clear();
 if(keys.length)place(keys,at);else renderRatings();state();
}
function dragSource(b,keys){
 b.draggable=owner;
 b.ondragstart=e=>{if(!owner){e.preventDefault();return}e.dataTransfer.setData('text/plain',JSON.stringify(keys));e.dataTransfer.effectAllowed='move';b.classList.add('dragging')};
 b.ondragend=()=>{document.querySelectorAll('.dragover,.dragging').forEach(n=>n.classList.remove('dragover','dragging'))};
}
function dropTarget(node,action){
 node.ondragover=e=>{if(owner){e.preventDefault();e.dataTransfer.dropEffect='move';node.classList.add('dragover')}};
 node.ondragleave=e=>{if(!node.contains(e.relatedTarget))node.classList.remove('dragover')};
 node.ondrop=e=>{e.preventDefault();node.classList.remove('dragover');if(!owner)return;try{const value=JSON.parse(e.dataTransfer.getData('text/plain'));if(Array.isArray(value)){const keys=validKeys(value);if(keys.length)action(keys)}}catch{/* Ignore unrelated drag payloads. */}};
}
function chip(e){
 const b=button((owner?'⠿ ':'')+entryLabel(e)+(provisional.has(e.key)?' · '+t('暂评','Provisional'):''),()=>{selectedRating=e.key;selectedGroup=[];renderRatings()},'season-chip'+(selectedRating===e.key?' selected':''));
 b.dataset.key=e.key;b.setAttribute('aria-label',entryLabel(e)+(owner?t('，拖动或点击选择','; drag or select'):''));dragSource(b,[e.key]);return b;
}
function renderRatings(){
 const entries=ratingEntries();if(!entries.some(e=>e.key===selectedRating))selectedRating=entries[0].key;
 $('ratingObject').replaceChildren();entries.forEach(e=>{const o=el('option',entryLabel(e));o.value=e.key;$('ratingObject').append(o)});
 $('ratingObject').value=selectedRating;$('provisional').value=String(provisional.has(selectedRating));
 $('provisional').disabled=$('unrate').disabled=!owner||selectedGroup.length>0;
 $('tvRank').classList.toggle('active',table==='tv');$('gameRank').classList.toggle('active',table==='games');
 const rows=$('tierRows');rows.replaceChildren();
 function insertion(k){
  const ins=button('＋',()=>insertTier(k),'insert');ins.dataset.at=k;ins.setAttribute('aria-label',t('在第 '+(k+1)+' 档位置新增空档','Insert an empty tier at position '+(k+1)));ins.title=t('新增空档','Insert empty tier');
  dropTarget(ins,keys=>insertTier(k,keys));rows.append(ins);
  if(selectedGroup.length){const move=button(t('＋ 新档并移入整组','＋ New tier for group'),()=>insertTier(k,selectedGroup),'insert group-insert');rows.append(move)}
 }
 for(let k=0;k<tiers[table];k++){
  if(owner)insertion(k);
  const row=el('div',undefined,'tier'),label=el('div',undefined,'tier-label');row.dataset.tier=k;
  label.append(el('b',t('第 '+(k+1)+' 档','Tier '+(k+1))),el('small',(10*(tiers[table]-k)/tiers[table]).toFixed(2)+' / 10'));row.append(label);
  const content=el('div',undefined,'tier-items'),at=entries.filter(e=>e.tier===k);
  if(!at.length)content.append(el('span','—','empty'));
  [...new Set(at.map(e=>e.i.id))].forEach(id=>{
   const es=at.filter(e=>e.i.id===id),gkey=k+':'+id;
   if(es.length===1){content.append(chip(es[0]));return}
   const group=el('section',undefined,'rating-group'),header=el('div',undefined,'group-head'),isOpen=groups.has(gkey);
   group.dataset.group=gkey;
   const title=el('div',undefined,'group');title.append(el('strong',name(es[0].i)),el('small',es.map(e=>'S'+(e.k+1)+(provisional.has(e.key)?' *':'')).join(' · ')));
   if(es.some(e=>provisional.has(e.key)))title.append(el('small',t('* 暂评','* Provisional')));
   if(owner){const handle=button('⠿ '+t('选择整组','Select group'),()=>{selectedGroup=es.map(e=>e.key);renderRatings()},'group-handle');handle.setAttribute('aria-label',name(es[0].i)+t('，选择或拖动当前同档整组','; select or drag group in this tier'));dragSource(handle,es.map(e=>e.key));title.append(handle);dragSource(title,es.map(e=>e.key))}
   const toggle=button(isOpen?t('收起','Collapse'):t('展开','Expand'),()=>{isOpen?groups.delete(gkey):groups.add(gkey);renderRatings()},'group-toggle');toggle.setAttribute('aria-expanded',String(isOpen));
   header.append(title,toggle);group.append(header);
   if(isOpen){const list=el('div',undefined,'group-seasons');es.forEach(e=>list.append(chip(e)));group.append(list)}content.append(group);
  });
  row.append(content);
  if(owner){row.append(button(selectedGroup.length?t('移入整组','Move group here'):t('移到此档','Move here'),()=>place(selectedGroup.length?selectedGroup:selectedRating,k),'place'));
   if(!at.length&&tiers[table]>1)row.append(button(t('删除空档','Remove empty tier'),()=>{if(!confirm(t('删除这个空档会重新计算本表所有分数，且无法撤销。继续删除？','Deleting this empty tier recalculates every score in this table and cannot be undone. Delete it?')))return;items.filter(i=>i.type===table).forEach(i=>i.tiers=i.tiers.map(x=>x!==null&&x>k?x-1:x));tiers[table]--;groups.clear();renderRatings()},'delete-tier'));
  }
  dropTarget(row,keys=>place(keys,k));rows.append(row);
 }
 if(owner)insertion(tiers[table]);
 if(owner&&selectedGroup.length)rows.prepend(button(t('取消整组选择','Cancel group selection'),()=>{selectedGroup=[];renderRatings()},'group-selection'));
 const ur=$('unrated');ur.replaceChildren();ur.className='unrated';ur.append(el('p',t('未评级','Unrated')));entries.filter(e=>e.tier===null).forEach(e=>ur.append(chip(e)));
 $('scoreSummary').replaceChildren();items.filter(i=>i.type===table).forEach(i=>{const text=el('span',name(i));text.append(el('b',score(i)===null?'—':score(i).toFixed(2)),el('small',' / 10'));$('scoreSummary').append(text)});
}

$('ratingObject').onchange=()=>{selectedGroup=[];selectedRating=$('ratingObject').value;renderRatings()};$('provisional').onchange=()=>{if(!owner)return;if($('provisional').value==='true')provisional.add(selectedRating);else provisional.delete(selectedRating);renderRatings();state()};$('unrate').onclick=()=>place(selectedRating,null);$('tvRank').onclick=()=>openRatings('tv');$('gameRank').onclick=()=>openRatings('games');$('ranking').onclick=()=>openRatings(item()?.type==='games'?'games':'tv');$('closeRank').onclick=$('explore').onclick=()=>{view='map';render()};$('home').onclick=e=>{e.preventDefault();view='map';selectCategory('tv')};$('expand').onclick=()=>{expanded=!expanded;renderDeck();state()};$('previous').onclick=()=>switchCard(-1);$('next').onclick=()=>switchCard(1);$('role').onclick=()=>{owner=!owner;selectedGroup=[];render()};$('language').onclick=()=>{lang=lang==='zh'?'en':'zh';clearTimeout(toastTimer);$('toast').textContent='';$('toast').style.opacity=0;render();if($('settingsDialog').open&&$('privacyPreview').childElementCount)$('previewPrivacy').click()};$('reset').onclick=()=>{if(confirm(t('重置将丢失本次全部修改，恢复示例数据，且无法撤销。继续重置？','Reset discards all changes from this session and restores sample data. This cannot be undone. Reset?')))location.reload()};$('mobileHeight').onclick=()=>{document.body.classList.toggle('tall');renderGraph()};
let touchX,touchY,suppressCardClick=false;$('deck').addEventListener('click',e=>{if(suppressCardClick){e.preventDefault();e.stopImmediatePropagation();suppressCardClick=false}},true);$('deck').addEventListener('pointerdown',e=>{touchX=e.clientX;touchY=e.clientY});$('deck').addEventListener('pointerup',e=>{if(Math.abs(e.clientX-touchX)>45&&Math.abs(e.clientX-touchX)>Math.abs(e.clientY-touchY)){suppressCardClick=true;switchCard(e.clientX<touchX?1:-1);setTimeout(()=>suppressCardClick=false,0)}});$('deck').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();switchCard(e.key==='ArrowRight'?1:-1)}});$('graph').onpointermove=e=>{const b=$('graph').getBoundingClientRect();mouse={x:e.clientX-b.left,y:e.clientY-b.top}};$('graph').onpointerleave=()=>mouse={x:-999,y:-999};window.onresize=()=>{if(view==='map'){renderGraph();renderDeck()}};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('settingsDialog').open){view='map';render()}});
$('settings').onclick=()=>{if(!owner){toast(t('请切换至站主体验以调整设置','Switch to owner demo to edit settings'));return}$('globalPrivacy').value=globalPrivacy;$('categoryPrivacy').value=categoryPrivacy[root(category)];$('privacyPreview').replaceChildren();$('settingsDialog').showModal()};
$('previewPrivacy').onclick=()=>{const g=$('globalPrivacy').value,c={...categoryPrivacy,[root(category)]:$('categoryPrivacy').value},p=$('privacyPreview');p.replaceChildren();let changes=0;items.forEach(i=>{if(visible(i,'inherit')!==visible(i,'inherit',g,c)){changes++;p.append(el('p',name(i)+' · '+t('进度／目标清单 → ','Progress / checklist → ')+(visible(i,'inherit',g,c)?t('公开','Public'):t('私密','Private'))))}records[i.id].forEach(r=>{if(visible(i,r.privacy)!==visible(i,r.privacy,g,c)){changes++;p.append(el('p',name(i)+' · '+recordText(r).slice(0,18)+' → '+(visible(i,r.privacy,g,c)?t('公开','Public'):t('私密','Private'))))}})});const exceptions=[];if(categoryPrivacy[root(category)]==='private'&&c[root(category)]==='public'){p.append(el('p',t('以下单独私密记录将继续隐藏，可勾选公开：','These private overrides stay hidden; select to publish:')));items.filter(i=>root(i.cat)===root(category)).forEach(i=>records[i.id].filter(r=>r.privacy==='private').forEach(r=>{const label=el('label'),check=el('input');check.type='checkbox';label.append(check,el('span',name(i)+' · '+recordText(r)));p.append(label);exceptions.push({r,check})}))}if(!changes)p.append(el('p',t('当前没有继承记录的可见性变化。','No inherited records change visibility.')));p.append(button(t('确认应用','Confirm changes'),()=>{globalPrivacy=g;categoryPrivacy=c;exceptions.forEach(({r,check})=>{if(check.checked)r.privacy='public'});$('settingsDialog').close();render();toast(t('设置已应用，仅影响本次演示','Applied to this demo session'))},'primary'))};
let panelStart=0;const collectionHead=document.querySelector('.collection-head');collectionHead.addEventListener('touchstart',e=>panelStart=e.touches[0].clientY,{passive:true});collectionHead.addEventListener('touchend',e=>{const delta=e.changedTouches[0].clientY-panelStart;if(Math.abs(delta)>35){document.body.classList.toggle('tall',delta<0);renderGraph()}},{passive:true});
render();requestAnimationFrame(animate);



