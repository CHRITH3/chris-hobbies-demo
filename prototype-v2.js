const $=id=>document.getElementById(id);
const cats=[{id:'tv',name:'影视',en:'Film & TV',glyph:'▣',children:['drama','scifi','films']},{id:'drama',parent:'tv',name:'剧情与悬疑',en:'Drama & mystery',glyph:'◈'},{id:'scifi',parent:'tv',name:'科幻',en:'Science fiction',glyph:'✧'},{id:'films',parent:'tv',name:'电影',en:'Films',glyph:'◉'},{id:'games',name:'游戏',en:'Games',glyph:'⌘',children:['action','adventure']},{id:'action',parent:'games',name:'动作游戏',en:'Action',glyph:'◇'},{id:'adventure',parent:'games',name:'探索与冒险',en:'Adventure',glyph:'△'},{id:'life',name:'生活',en:'Life',glyph:'☀'}];
const items=[
{id:'got',cat:'drama',type:'tv',name:'权力的游戏',en:'Game of Thrones',sub:'FIRE, ICE & THE HUMAN HEART',colors:['#647b8b','#172b43'],tags:['群像','奇幻'],seasons:8,tiers:[0,0,0,0,0,null,2,2],counts:[10,10,10,10,10,10,7,6],related:['wukong']},
{id:'prison',cat:'drama',type:'tv',name:'越狱',en:'Prison Break',sub:'THERE IS ALWAYS A WAY OUT',colors:['#527e77','#182d2e'],tags:['悬疑','逃脱'],seasons:5,tiers:[0,null,null,null,null],counts:[22,22,13,24,9],related:[]},
{id:'lost',cat:'drama',type:'tv',name:'迷失',en:'Lost',sub:'EVERY ANSWER IS ANOTHER QUESTION',colors:['#698e78','#162b27'],tags:['悬疑','群像'],seasons:6,tiers:[1,1,1,null,null,null],counts:[25,24,23,14,17,18],related:['outer']},
{id:'edge',cat:'scifi',type:'tv',name:'赛博朋克：边缘行者',en:'Cyberpunk: Edgerunners',sub:'A SMALL DREAM IN A BIG CITY',colors:['#97733c','#3e224c'],tags:['动画','赛博朋克'],seasons:1,tiers:[1],counts:[10],related:['cyber']},
{id:'wukong',cat:'action',type:'games',name:'黑神话：悟空',en:'Black Myth: Wukong',sub:'A JOURNEY INTO THE UNKNOWN',colors:['#93754e','#272d24'],tags:['国产','动作'],tiers:[0],chapters:6,related:['got']},
{id:'cyber',cat:'action',type:'games',name:'赛博朋克 2077',en:'Cyberpunk 2077',sub:'NIGHT CITY NEVER SLEEPS',colors:['#957235','#382146'],tags:['角色扮演','赛博朋克'],tiers:[1],chapters:3,related:['edge']},
{id:'outer',cat:'adventure',type:'games',name:'星际拓荒',en:'Outer Wilds',sub:'CURIOSITY IS THE ONLY COMPASS',colors:['#bc824c','#293541'],tags:['探索','宇宙'],tiers:[0],chapters:5,related:['lost']},
{id:'photo',cat:'life',type:'life',name:'散步与摄影',en:'Walking & photography',sub:'NOTICE THE LITTLE THINGS',colors:['#89a48a','#29464c'],tags:['光影','日常'],related:[]},
{id:'coffee',cat:'life',type:'life',name:'手冲咖啡',en:'Pour-over coffee',sub:'A SMALL RITUAL, EVERY MORNING',colors:['#ad8e6a','#493a30'],tags:['日常','仪式感'],related:[]}];
const watchedTargets = new Map();
const seasonNumbers = '一二三四五六七八九十';
for (const record of watchedEntries) {
  const season = record.type === 'tv' && record.title.match(/\s+第([一二三四五六七八九十])季$/);
  const title = season ? record.title.slice(0, season.index) : record.title;
  const number = season ? seasonNumbers.indexOf(season[1]) + 1 : 1;
  let work = items.find(i => i.type === record.type && i.name === title);
  if (!work) {
    work = {id:'douban-'+record.id, cat:record.type==='movie'?'films':'drama',
      type:record.type, name:title, en:title, colors:['#647b8b','#172b43'],
      tiers:[], watched:[], tags:[], related:[]};
    items.push(work);
  }
  work.watched ??= [];
  const k = work.id === 'got' ? number - 1 : work.watched.length;
  work.watched[k] = record;
  work.tiers[k] = record.stars === null ? null : 5 - record.stars;
  watchedTargets.set(record.id, {work,k});
}
let lang=(navigator.language||'zh').startsWith('zh')?'zh':'en',category='drama',selected='got',expanded=false,owner=true,view='map',table='tv',tiers={tv:5,movie:5,games:3},globalPrivacy='private',categoryPrivacy={tv:'inherit',games:'inherit',life:'inherit'},selectedRating='got:0',groups=new Set();
const records={},progress={},seasonChoice={},likes={},provisional=new Set(['wukong:0']),goals={};
items.forEach(i=>{
 records[i.id]=[];
 goals[i.id]=i.watched?[]:[{text:'给这份爱好留一个周末',done:false},{text:'完成一次新的尝试',done:true}];
});
const t=(zh,en)=>lang==='zh'?zh:en,name=o=>lang==='zh'?o.name:o.en,item=()=>items.find(i=>i.id===selected),cat=id=>cats.find(c=>c.id===id),root=id=>cat(id).parent?root(cat(id).parent):id,collection=()=>items.filter(i=>i.cat===category);
const tagEnglish={'群像':'Ensemble','奇幻':'Fantasy','悬疑':'Mystery','逃脱':'Escape','动画':'Animation','赛博朋克':'Cyberpunk','国产':'Made in China','动作':'Action','角色扮演':'Role-playing','探索':'Exploration','宇宙':'Cosmos','光影':'Light & shadow','日常':'Everyday','仪式感':'Ritual'};
items.forEach(i=>{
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
function selectItem(id){selected=id;category=item().cat;interestSky.visit(category,id);render()}
function selectCategory(id){interestSky.visit(id,id);category=id;selected=collection()[0]?.id||null;render()}
function switchCard(delta){const list=collection();if(!list.length)return;selected=list[(Math.max(0,list.findIndex(i=>i.id===selected))+delta+list.length)%list.length].id;interestSky.visit(category,selected);render()}
function artwork(i) {
 const art=el('div',undefined,'art');
 art.style.setProperty('--c1',i.colors[0]);
 art.style.setProperty('--c2',i.colors[1]);
 const caption=el('div',undefined,'cover-text');
 const alternate=el('span',undefined,'cover-subtitle');
 caption.append(el('h3'),alternate);
 art.append(caption);
 return art;
}
function updatePoster(card, work) {
 if (work.type === 'life') return;
 const key = work.watched?.[seasonChoice[work.id] || 0]?.id || work.id;
 const art = card.querySelector('.art');
 if (art.dataset.poster === key) return;
 art.dataset.poster = key;
 art.querySelector('img')?.remove();
 const image = new Image();
 image.alt = '';
 image.className = 'work-poster';
 image.onload = () => { if (art.dataset.poster === key) art.prepend(image); };
 image.src = 'assets/posters/' + key + '.webp';
}
// Logical slots stay fixed while the jackets move around the pointer.
const covers = new Map();
const shelfTrack = el('div', undefined, 'shelf-track');
$('deck').append(shelfTrack);
const shelf = {cards: [], step: 0, first: 0, width: 0, cover: 0, active: -1,
  category: null, pointer: null, touchBrowsing: false, frame: 0};

function paintShelf() {
  shelf.frame = 0;
  if (!shelf.cards.length) return;
  const deck = $('deck');
  const scroll = deck.scrollLeft;
  let focus = null;
  if (shelf.pointer !== null || shelf.touchBrowsing) {
    const x = shelf.pointer ?? shelf.width / 2;
    focus = Math.max(0, Math.min(shelf.cards.length - 1, (x + scroll - shelf.first) / shelf.step));
  } else if (expanded || shelf.cards.length === 1 || deck.matches(':focus-visible') ||
             deck.querySelector('.sleeve:focus-visible')) {
    focus = shelf.active;
  }
  shelf.cards.forEach((card, index) => {
    const x = shelf.first + index * shelf.step - scroll;
    if (x < -shelf.cover || x > shelf.width + shelf.cover) return;
    const distance = focus === null ? Infinity : index - focus;
    // Both neighbors receive equal weight halfway between two resting spines.
    const weight = Math.exp(-distance * distance / 1.18);
    const angle = 43 - weight * 36;
    const along = Math.max(0, Math.min(1, x / shelf.width));
    const scale = 1 - along * .13 + weight * .035;
    const spread = focus === null ? 0 : Math.tanh(distance) * shelf.cover * .35;
    const projected = Math.cos(angle * Math.PI / 180) * shelf.cover * scale;
    const lift = index === shelf.active && focus === null ? -3 : 0;
    const body = card.firstElementChild;
    body.style.transform = 'translateX(' + (spread - projected / 2) + 'px) perspective(850px) ' +
      'translateY(' + (-along * 9 - weight * 4 + lift) + 'px) scale(' + scale + ') rotateY(' + angle + 'deg)';
    card.style.zIndex = String(100 + Math.round(weight * 1000) + Math.round(along * 30));
    card.style.setProperty('--caption-width', (shelf.step / Math.cos(angle * Math.PI / 180) + weight * shelf.cover * .6 - 14) + 'px');
  });
}

function queueShelfPaint() {
  if (!shelf.frame) shelf.frame = requestAnimationFrame(paintShelf);
}

function renderDeck(updateDetail = true) {
  const deck = $('deck'), list = collection();
  const active = list.findIndex(work => work.id === selected);
  const changed = shelf.category !== category || shelf.active !== active;
  const width = deck.clientWidth || shelf.width || 320;
  const resized = width !== shelf.width || deck.classList.contains('expanded') !== expanded;
  shelf.category = category;
  shelf.active = active;
  shelf.width = width;
  shelf.cover = Math.min(176, Math.max(116, width * .35));
  shelf.step = shelf.cover * (expanded ? .588 : .444);
  const pad = matchMedia('(max-width:700px), (pointer:coarse)').matches
    ? (width - shelf.step) / 2 : shelf.cover * .22;
  const trackWidth = Math.max(width, 2 * pad + list.length * shelf.step);
  shelf.first = (trackWidth - (list.length - 1) * shelf.step) / 2;
  shelfTrack.style.width = trackWidth + 'px';
  shelfTrack.style.setProperty('--slot', shelf.step + 'px');
  shelfTrack.style.setProperty('--cover-width', shelf.cover + 'px');
  deck.classList.toggle('expanded', expanded);
  deck.dataset.galaxy = list[0]?.type || category;
  $('collectionTitle').textContent = name(cat(category));
  $('expand').textContent = expanded ? t('收拢唱片','Close shelf') : t('展开唱片','Spread sleeves');
  $('expand').setAttribute('aria-pressed', String(expanded));
  $('expand').disabled = list.length < 2;
  $('counter').textContent = list.length ? (active + 1) + ' / ' + list.length : '—';
  $('next').disabled = $('previous').disabled = list.length < 2;
  deck.querySelector('.deck-empty')?.remove();
  shelfTrack.hidden = !list.length;
  const visibleIds = new Set(list.map(work => work.id));
  covers.forEach((card, id) => {
    if (visibleIds.has(id)) return;
    card.hidden = true;
    card.classList.remove('current');
    card.tabIndex = -1;
    card.setAttribute('aria-pressed', 'false');
  });
  shelf.cards = list.map((work, index) => {
    let card = covers.get(work.id);
    if (!card) {
      card = button('', () => selectItem(work.id), 'sleeve');
      card.dataset.item = work.id;
      const body = el('div', undefined, 'shelf-jacket');
      const spine = el('span', undefined, 'shelf-spine');
      spine.setAttribute('aria-hidden', 'true');
      body.append(artwork(work), spine);
      card.append(body);
      covers.set(work.id, card);
      shelfTrack.append(card);
    }
    card.hidden = false;
    card.style.left = (shelf.first + (index - .5) * shelf.step) + 'px';
    card.style.setProperty('--spine-color', work.colors[0]);
    card.querySelector('h3').textContent = name(work);
    const alternate = card.querySelector('.cover-subtitle');
    alternate.textContent = work.en === work.name ? '' : lang === 'zh' ? work.en : work.name;
    alternate.lang = lang === 'zh' ? 'en' : 'zh-CN';
    card.setAttribute('aria-label', name(work));
    card.setAttribute('aria-pressed', String(index === active));
    card.tabIndex = index === active ? 0 : -1;
    card.classList.toggle('current', index === active);
    updatePoster(card, work);
    return card;
  });
  if (changed) {
    shelf.pointer = null;
    shelf.touchBrowsing = false;
  }
  if (changed || resized) {
    const center = shelf.first + active * shelf.step;
    const inset = Math.min(shelf.cover * .7, width / 3);
    if (resized || center < deck.scrollLeft + inset || center > deck.scrollLeft + width - inset)
      deck.scrollLeft = center - width / 2;
  }
  if (!list.length) {
    const choices = el('div', undefined, 'deck-empty category-choices');
    for (const id of cat(category).children || []) choices.append(button(name(cat(id)) + ' ↗', () => selectCategory(id)));
    deck.append(choices);
  }
  paintShelf();
  if (updateDetail) renderDetail();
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
function seasonSelector(work) {
  const select = el('select');
  select.setAttribute('aria-label', t('选择季','Select season'));
  const labels = work.seasons
    ? Array.from({length:work.seasons}, (_,k) => t('第 '+(k+1)+' 季','Season '+(k+1)))
    : work.watched.map(record => record.title);
  labels.forEach((label,k) => select.add(new Option(label,String(k))));
  select.value = String(seasonChoice[work.id] || 0);
  select.onchange = () => { seasonChoice[work.id] = Number(select.value); renderDeck(); };
  return select;
}

function renderDetailHead(i, d, k, record, episodes) {
  const head = el('div', undefined, 'detail-head');
  const titleRow = el('div', undefined, 'detail-title-row');
  titleRow.append(el('strong', record?.title || name(i)));
  if (i.type === 'tv' && (i.seasons || i.watched?.length || 0) > 1) titleRow.append(seasonSelector(i));
  head.append(titleRow);

  const meta = el('div', undefined, 'detail-meta');
  const left = el('div', undefined, 'meta-left');
  if (i.tags?.length) {
    const tags = el('div', undefined, 'tags');
    i.tags.forEach(s => tags.append(el('span', lang === 'en' ? tagEnglish[s] || s : s, 'tag')));
    left.append(tags);
  }
  if (record) {
    const metaLine = el('div', undefined, 'meta-line');
    metaLine.append(el('p', t('豆瓣标记看过 · ', 'Marked watched on Douban · ') + record.date, 'progress-caption'));
    if (episodes) {
      const source = el('a', t('全 ' + episodes.count + ' 集', 'Total episodes: ' + episodes.count), 'meta-link');
      source.href = episodes.source;
      source.title = t('查看集数来源', 'View episode count source');
      source.setAttribute('aria-label', source.textContent + ' · ' + source.title);
      metaLine.append(source);
    }
    left.append(metaLine);
  }
  if (left.childElementCount) meta.append(left);

  if (i.type !== 'life') {
    const scores = el('div', undefined, 'score-cluster');
    if (!i.watched || i.counts) {
      const s = score(i);
      const sc = el('div', s === null ? t('未评级', 'Unrated') : s.toFixed(2), s === null ? 'score unrated-label' : 'score');
      if (s !== null) sc.append(el('small', ' / 10'));
      scores.append(sc);
      if (i.tiers) {
        const sub = t('已评', 'Rated') + ' ' + i.tiers.filter(v => v !== null).length + '/' + i.tiers.length + ' ' +
          t(i.type === 'tv' ? '季' : '项', i.type === 'tv' ? 'seasons' : 'game') +
          (i.tiers.some((_, idx) => provisional.has(i.id + ':' + idx)) ? ' · ' + t('含暂评', 'Includes provisional') : '');
        scores.append(el('p', sub, 'score-sub'));
      }
    }
    if (record) {
      const stars = record.stars === null ? t('待定', 'Pending') : record.stars + ' / 5';
      const badge = el('div', undefined, 'douban-score');
      badge.append(el('span', t('豆瓣', 'Douban')), el('strong', stars));
      scores.append(badge);
    }
    if (scores.childElementCount) meta.append(scores);
  }
  if (meta.childElementCount) head.append(meta);
  d.append(head);

  if (record?.comment) {
    const label = el('div', t('豆瓣短评', 'Douban review'), 'section-title');
    if (record.commentCreatedAt) {
      const published = el('time', record.commentCreatedAt, 'muted');
      published.dateTime = record.commentCreatedAt.replace(' ', 'T');
      label.append(published);
    }
    d.append(label, el('p', record.comment, 'note'));
  }
}

function renderProgressGrid(work, panel, count) {
  const isSeries = work.type === 'tv';
  const key = work.id + ':' + (seasonChoice[work.id] || 0);
  if (!progress[key]) {
    let initialCount = Math.min(2, count);
    if (work.watched) initialCount = work.watched[seasonChoice[work.id] || 0] ? count : 0;
    progress[key] = new Set(Array.from({length: initialCount}, (_, n) => n));
  }
  const grid = el('div', undefined, 'episodes');
  for (let n = 0; n < count; n++) {
    const checked = progress[key].has(n);
    const control = button(String(n + 1).padStart(2, '0'), () => {
      if (!owner) return;
      if (isSeries) setTVProgress(key, n + 1);
      else if (checked) progress[key].delete(n);
      else progress[key].add(n);
      renderDetail();
      state();
    }, 'episode' + (checked ? ' checked' : ''));
    control.disabled = !owner;
    control.setAttribute('aria-label', (isSeries ? t('标记看到第 ', 'Mark watched through episode ') : t('切换进度 ', 'Toggle progress ')) + (n + 1) + (isSeries ? t(' 集', '') : ''));
    control.setAttribute('aria-pressed', String(checked));
    grid.append(control);
  }
  panel.append(grid, el('p', progress[key].size + ' / ' + count + ' ' + t(isSeries ? '已看' : '已完成', isSeries ? 'watched' : 'complete'), 'progress-caption'));
  if (owner && isSeries) panel.append(progressControls(key, count));
}

function renderFieldNotes(i, d) {
  const shown = records[i.id].filter(r => owner || visible(i, r.privacy));
  d.append(el('div', t('随手记', 'Field notes'), 'section-title'));
  if (!shown.length) d.append(el('p', t('暂无可显示的记录。', 'No notes to display.'), 'muted'));
  shown.forEach(r => {
    const card = el('article', undefined, 'record-note');
    card.append(el('p', recordText(r)), el('small', r.date + ' · ' + (visible(i, r.privacy) ? t('公开', 'Public') : t('私密', 'Private'))));
    if (owner) {
      card.append(infoTip(t('记录可见性说明', 'Note visibility details'), privacyText(i, r.privacy)));
      const sel = privacySelect(r.privacy);
      sel.setAttribute('aria-label', t('记录可见性', 'Note visibility'));
      sel.onchange = () => { r.privacy = sel.value; renderDetail(); };
      card.append(sel);
    }
    d.append(card);
  });
  if (owner) {
    d.append(el('div', t('新增随手记', 'New field note'), 'section-title'));
    const draft = drafts[i.id] || (drafts[i.id] = {text: '', privacy: 'inherit'});
    const form = el('form', undefined, 'note-form');
    const inp = el('input');
    const privacy = privacySelect(draft.privacy);
    inp.placeholder = t('写随手记', 'Write a note');
    inp.setAttribute('aria-label', t('新增随手记', 'New field note'));
    inp.value = draft.text;
    inp.oninput = () => draft.text = inp.value;
    inp.required = true;
    inp.maxLength = 500;
    privacy.setAttribute('aria-label', t('新记录可见性', 'New note visibility'));
    privacy.onchange = () => draft.privacy = privacy.value;
    form.append(inp, privacy, el('button', t('添加随手记', 'Add note')));
    form.onsubmit = e => {
      e.preventDefault();
      if (!owner) return;
      records[i.id].push({text: inp.value, privacy: privacy.value, date: new Date().toLocaleDateString('sv-SE')});
      drafts[i.id] = {text: '', privacy: 'inherit'};
      renderDetail();
    };
    d.append(form);
  }
}

function renderDetail() {
  const i = item(), d = $('detail');
  d.replaceChildren();
  if (!i) return;
  const k = seasonChoice[i.id] || 0;
  const record = i.watched?.[k];
  const episodes = record && watchedEpisodeInfo[record.id];
  renderDetailHead(i, d, k, record, episodes);
  const count = episodes?.count ?? i.counts?.[k] ?? i.chapters;
  if ((owner || visible(i)) && (i.type === 'life' || Number.isInteger(count))) {
    const head = el('div', undefined, 'section-title');
    head.append(el('span', t(i.type === 'life' ? '目标清单' : '进度', i.type === 'life' ? 'Checklist' : 'Progress')));
    if (i.type === 'tv') {
      head.append(infoTip(t('进度操作说明', 'Progress controls'), t('点击某集即标记看到该集；点击较早集会回退，可用撤销恢复。', 'Click an episode to mark watched through it. Earlier episodes reduce progress; Undo restores the previous state.')));
    }
    head.append(el('small', visible(i) ? t('公开', 'Public') : t('仅自己', 'Private'), 'muted'));
    d.append(head);
    if (i.type === 'life') {
      goals[i.id].forEach(g => {
        const label = el('label', undefined, 'life-goal');
        const check = el('input');
        check.type = 'checkbox';
        check.checked = g.done;
        check.disabled = !owner;
        check.onchange = () => { g.done = check.checked; state(); };
        label.append(check, el('span', lang === 'en' && g.en ? g.en : g.text));
        d.append(label);
      });
      if (owner) {
        const row = el('form', undefined, 'comment-row');
        const input = el('input');
        input.placeholder = t('添加目标', 'Add goal');
        input.setAttribute('aria-label', input.placeholder);
        input.value = goalDrafts[i.id] || '';
        input.oninput = () => goalDrafts[i.id] = input.value;
        input.required = true;
        row.append(input, el('button', t('添加', 'Add')));
        row.onsubmit = e => {
          e.preventDefault();
          goals[i.id].push({text: input.value, done: false});
          goalDrafts[i.id] = '';
          renderDetail();
          state();
        };
        d.append(row);
      }
    } else renderProgressGrid(i, d, count);
  }
  renderFieldNotes(i, d);
  const actions = el('div', undefined, 'actions');
  if (i.type !== 'life') {
    actions.append(button(t('查看评级 ↗', 'View rating ↗'), () => openRatings(i.type, i.id + ':' + k)));
  }
  if (record) {
    const source = el('a', t('豆瓣条目 ↗', 'Douban ↗'), 'action-link');
    source.href = 'https://movie.douban.com/subject/' + record.id + '/';
    actions.append(source);
  }
  if (!i.watched || i.counts) {
    actions.append(button((likes[i.id] ? '♥' : '♡') + ' ' + t('我也喜欢', 'Me too') + ' · ' + (12 + (likes[i.id] ? 1 : 0)), () => {
      likes[i.id] = !likes[i.id];
      renderDetail();
    }, likes[i.id] ? 'liked' : ''));
  }
  if (actions.childElementCount) d.append(actions);
  if (i.related.length) {
    const rel = el('div', t('相关', 'Related'), 'related');
    i.related.forEach(id => rel.append(button(name(items.find(x => x.id === id)) + ' ↗', () => selectItem(id))));
    d.append(rel);
  }
}
const interestSky = createInterestUniverse({
  categories: cats, items, name, score,
  text: t,
  readSelection:()=>({category,selected}),
  restoreSelection(previous){category=previous.category;selected=previous.selected;render()},
  pick(object) {
    if (!object) return;
    category = object.type ? object.cat : object.id;
    selected = object.type ? object.id : collection()[0]?.id || null;
    render();
  }
});
function renderGraph() { interestSky.refresh(); }
const uiCopy=[
 ['#mapTitle','兴趣星图','Interest constellation'],
 ['#mobileHeight','调整详情 ↕','Resize details ↕'],
 ['.rating-head h1','豆瓣拒绝评分','Douban Refuses to Rate'],
 ['#closeRank','返回星图 ↗','Back to constellation ↗'],['#tvRank','剧集','TV series'],['#movieRank','电影','Films'],['#gameRank','游戏','Games'],
 ['#unrate','移至未评级','Move to unrated'],['#reset','重置演示','Reset demo'],
 ['#settingsTitle','记录可见性','Record visibility'],['#previewPrivacy','预览变化','Preview changes']
];
function translateUI(){
 const divider=$('detailDivider');divider.title=t('左右拖动调整详情宽度','Drag horizontally to resize details');
 divider.setAttribute('aria-label',t('详情宽度','Details width'));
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
 document.getElementById('watchedLibrary').textContent=t('看过','Watched');
 document.title=t('Chris / 兴趣星图 · 交互原型','Chris / Constellation · Interactive prototype');
}
function render(){translateUI();document.documentElement.lang=lang==='zh'?'zh-CN':'en';$('language').textContent=lang==='zh'?'EN':'中文';$('role').textContent=owner?t('站主体验','Owner demo'):t('访客视角','Visitor');$('explore').textContent=t('兴趣星图','Explore');$('ranking').textContent=t('豆瓣拒绝评分 ↗','Douban Refuses to Rate ↗');$('prototypeNotice').textContent=t('本地原型','Local prototype');$('universe').hidden=view!=='map';$('ratings').hidden=view!=='ratings';$('explore').classList.toggle('active',view==='map');$('ranking').classList.toggle('active',view==='ratings');if(view==='map'){renderDeck();renderGraph()}else renderRatings();state()}
function ratingEntries(){return items.filter(i=>i.type===table).flatMap(i=>i.tiers.map((tier,k)=>({i,k,tier,key:i.id+':'+k})))}
function entryLabel(e){if(e.i.watched?.[e.k])return e.i.watched[e.k].title;return name(e.i)+(e.i.type==='tv'?' · S'+(e.k+1):'')}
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
$('movieRank').onclick=()=>openRatings('movie');
function renderRatings(){
 $('movieRank').classList.toggle('active',table==='movie');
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
 const ur=$('unrated');ur.replaceChildren();ur.className='unrated';ur.append(el('p',t('待定（未评级）','Pending (unrated)')));entries.filter(e=>e.tier===null).forEach(e=>ur.append(chip(e)));
 $('scoreSummary').replaceChildren();items.filter(i=>i.type===table).forEach(i=>{const text=el('span',name(i));text.append(el('b',score(i)===null?'—':score(i).toFixed(2)),el('small',' / 10'));$('scoreSummary').append(text)});
}

$('ratingObject').onchange=()=>{selectedGroup=[];selectedRating=$('ratingObject').value;renderRatings()};$('provisional').onchange=()=>{if(!owner)return;if($('provisional').value==='true')provisional.add(selectedRating);else provisional.delete(selectedRating);renderRatings();state()};$('unrate').onclick=()=>place(selectedRating,null);$('tvRank').onclick=()=>openRatings('tv');$('gameRank').onclick=()=>openRatings('games');$('ranking').onclick=()=>openRatings(item()?.tiers?item().type:'tv');$('closeRank').onclick=$('explore').onclick=()=>{view='map';render()};$('home').onclick=e=>{e.preventDefault();view='map';interestSky.home();render()};$('expand').onclick=()=>{expanded=!expanded;renderDeck();state()};$('previous').onclick=()=>switchCard(-1);$('next').onclick=()=>switchCard(1);$('role').onclick=()=>{owner=!owner;selectedGroup=[];render()};$('language').onclick=()=>{lang=lang==='zh'?'en':'zh';clearTimeout(toastTimer);$('toast').textContent='';$('toast').style.opacity=0;render();if($('settingsDialog').open&&$('privacyPreview').childElementCount)$('previewPrivacy').click()};$('reset').onclick=()=>{if(confirm(t('重置将丢失本次全部修改，恢复示例数据，且无法撤销。继续重置？','Reset discards all changes from this session and restores sample data. This cannot be undone. Reset?')))location.reload()};$('mobileHeight').onclick=()=>{document.body.classList.toggle('tall');renderGraph()};
function enableShelfBrowsing() {
  const deck = $('deck');
  let drag = null, suppressClick = false;
  deck.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || !shelf.cards.length) return;
    suppressClick = false;
    shelf.touchBrowsing = event.pointerType === 'touch';
    drag = {id: event.pointerId, x: event.clientX, scroll: deck.scrollLeft, moved: false};
  });
  deck.addEventListener('pointermove', event => {
    if (!event.isPrimary || !shelf.cards.length) return;
    if (drag && event.pointerId === drag.id && Math.abs(event.clientX - drag.x) > 7) {
      drag.moved = true;
      if (event.pointerType !== 'touch') {
        deck.setPointerCapture(event.pointerId);
        deck.scrollLeft = drag.scroll + drag.x - event.clientX;
      }
    }
    shelf.pointer = event.pointerType === 'touch' ? null : event.clientX - deck.getBoundingClientRect().left;
    shelf.touchBrowsing = event.pointerType === 'touch';
    queueShelfPaint();
  });
  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    suppressClick = drag.moved;
    drag = null;
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  deck.addEventListener('click', event => {
    if (suppressClick && event.detail) {
      event.stopImmediatePropagation();
      event.preventDefault();
    }
    suppressClick = false;
  }, true);
  deck.addEventListener('pointerleave', () => { shelf.pointer = null; queueShelfPaint(); });
  deck.addEventListener('focusin', queueShelfPaint);
  deck.addEventListener('focusout', queueShelfPaint);
  deck.addEventListener('scroll', queueShelfPaint, {passive: true});
  deck.addEventListener('wheel', event => {
    if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY) || !shelf.cards.length) return;
    const max = deck.scrollWidth - deck.clientWidth;
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? deck.clientWidth : 1;
    const next = Math.max(0, Math.min(max, deck.scrollLeft + event.deltaY * units));
    if (Math.abs(next - deck.scrollLeft) < .5) return;
    event.preventDefault();
    deck.scrollLeft = next;
  }, {passive: false});
  deck.addEventListener('keydown', event => {
    if (!shelf.cards.length || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    switchCard(event.key === 'ArrowRight' ? 1 : -1);
    shelf.cards[shelf.active]?.focus({preventScroll: true});
  });
}
enableShelfBrowsing();
window.onresize=()=>{if(view==='map'){renderGraph();renderDeck()}};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('settingsDialog').open){view='map';render()}});
$('settings').onclick=()=>{if(!owner){toast(t('请切换至站主体验以调整设置','Switch to owner demo to edit settings'));return}$('globalPrivacy').value=globalPrivacy;$('categoryPrivacy').value=categoryPrivacy[root(category)];$('privacyPreview').replaceChildren();$('settingsDialog').showModal()};
$('previewPrivacy').onclick=()=>{const g=$('globalPrivacy').value,c={...categoryPrivacy,[root(category)]:$('categoryPrivacy').value},p=$('privacyPreview');p.replaceChildren();let changes=0;items.forEach(i=>{if(visible(i,'inherit')!==visible(i,'inherit',g,c)){changes++;p.append(el('p',name(i)+' · '+t('进度／目标清单 → ','Progress / checklist → ')+(visible(i,'inherit',g,c)?t('公开','Public'):t('私密','Private'))))}records[i.id].forEach(r=>{if(visible(i,r.privacy)!==visible(i,r.privacy,g,c)){changes++;p.append(el('p',name(i)+' · '+recordText(r).slice(0,18)+' → '+(visible(i,r.privacy,g,c)?t('公开','Public'):t('私密','Private'))))}})});const exceptions=[];if(categoryPrivacy[root(category)]==='private'&&c[root(category)]==='public'){p.append(el('p',t('以下单独私密记录将继续隐藏，可勾选公开：','These private overrides stay hidden; select to publish:')));items.filter(i=>root(i.cat)===root(category)).forEach(i=>records[i.id].filter(r=>r.privacy==='private').forEach(r=>{const label=el('label'),check=el('input');check.type='checkbox';label.append(check,el('span',name(i)+' · '+recordText(r)));p.append(label);exceptions.push({r,check})}))}if(!changes)p.append(el('p',t('当前没有继承记录的可见性变化。','No inherited records change visibility.')));p.append(button(t('确认应用','Confirm changes'),()=>{globalPrivacy=g;categoryPrivacy=c;exceptions.forEach(({r,check})=>{if(check.checked)r.privacy='public'});$('settingsDialog').close();render();toast(t('设置已应用，仅影响本次演示','Applied to this demo session'))},'primary'))};
let panelStart=0;const collectionHead=document.querySelector('.collection-head');collectionHead.addEventListener('touchstart',e=>panelStart=e.touches[0].clientY,{passive:true});collectionHead.addEventListener('touchend',e=>{const delta=e.changedTouches[0].clientY-panelStart;if(Math.abs(delta)>35){document.body.classList.toggle('tall',delta<0);renderGraph()}},{passive:true});
function enableDetailResize(){
  const layout=$('universe'),panel=$('collectionPanel'),divider=$('detailDivider');
  const narrow=matchMedia('(max-width:700px)');
  let drag=null;
  function limits(){
    const width=layout.clientWidth;
    return narrow.matches ? [Math.min(265,width),width] : [300,width-280];
  }
  function setWidth(value){
    const [min,max]=limits();
    const width=Math.min(max,Math.max(min,value));
    layout.style.setProperty(narrow.matches?'--mobile-detail-width':'--desktop-detail-width',width+'px');
  }
  divider.onpointerdown=e=>{
    if(drag||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,width:panel.getBoundingClientRect().width};
    divider.setPointerCapture(e.pointerId);
    divider.classList.add('dragging');
  };
  divider.onpointermove=e=>{
    if(drag?.id===e.pointerId)setWidth(drag.width+drag.x-e.clientX);
  };
  divider.onlostpointercapture=()=>{drag=null;divider.classList.remove('dragging')};
  divider.onkeydown=e=>{
    const width=panel.getBoundingClientRect().width;
    const [min,max]=limits();
    const values={ArrowLeft:width+16,ArrowRight:width-16,Home:min,End:max};
    if(Object.hasOwn(values,e.key)){e.preventDefault();setWidth(values[e.key])}
  };
  let lastWidth=0;
  const observer=new ResizeObserver(()=>{
    const width=panel.clientWidth;
    if(!width)return;
    const [min,max]=limits();
    divider.setAttribute('aria-valuemin',min);
    divider.setAttribute('aria-valuemax',max);
    divider.setAttribute('aria-valuenow',width);
    if(width!==lastWidth){lastWidth=width;renderDeck(false)}
  });
  observer.observe(panel);observer.observe(layout);
}
function openWatchedLink() {
  if (location.hash === '#ratings') { openRatings('tv'); return; }
  const target = watchedTargets.get(location.hash.replace(/^#douban-/, ''));
  if (!target) return;
  view='map';
  seasonChoice[target.work.id]=target.k;
  selectItem(target.work.id);
}
window.addEventListener('hashchange',openWatchedLink);
enableDetailResize();
openWatchedLink();
render();
