// The local r128 OrbitControls instance owns rotation, pan, dolly and touch gestures.
// Galaxy discs use homogeneous CSS projection so local file textures also work offline.
function createInterestUniverse({categories, items, name, score, text, pick, readSelection, restoreSelection}) {
  const graph = document.getElementById('graph');
  const world = document.getElementById('skyWorld');
  const canvas = document.getElementById('skyObjects');
  const ctx = canvas.getContext('2d');
  const deepCanvas=document.getElementById('deepSky');
  const deep=deepCanvas.getContext('2d');
  const zoomLabel=document.getElementById('skyZoom');
  const BASE_OVERVIEW_DISTANCE = 395; // ~200% visual scale vs the earlier 790-unit overview, auto-expanding if new galaxies are added.
  const MOON_ZOOM = 290;
  let overviewDistance = BASE_OVERVIEW_DISTANCE;
  const nodes = document.getElementById('nodes');
  const camera = new THREE.PerspectiveCamera(55, 1, .5, 5000);
  const controls = new THREE.OrbitControls(camera, graph);
  controls.mouseButtons.LEFT=THREE.MOUSE.PAN;
  controls.mouseButtons.MIDDLE=THREE.MOUSE.ROTATE;
  controls.enableDamping = true;
  controls.dampingFactor = .08;
  controls.minDistance = 5;
  controls.maxDistance = 1600;
  const v = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
  const homeDirection = v(0,529,715).normalize();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const matrix = new THREE.Matrix4();
  const catalog = new Map();

  // Retired smaller nebula asset preserved as a reusable preset for future categories.
  const standbyModules = {
    andromeda: {
      id: 'andromeda',
      name: '仙女座备用星云',
      texture: 'andromeda.webp',
      texturePixels: 2048,
      span: 205,
      tilt: .52,
      period: 89,
      color: '#ffe3bf',
      starCloud: { count: 650, radiusRatio: .39, arms: 2, winding: 8 }
    }
  };

  // Film & TV scaled down 50% in the center; Games and Life scaled up 50% outside its spiral disc.
  const roots = {
    tv: {
      pos: [0, 0, 0], texture: 'milky-way.webp', texturePixels: 4096,
      span: 250, visualRadius: 98, color: '#ffe3bf', isCentral: true,
      period: 483, starCloud: { count: 1600, radius: 104, arms: 4, winding: 5.34 }
    },
    games: {
      pos: [152, 56, -166], texture: 'triangulum.webp', texturePixels: 2048,
      span: 248, visualRadius: 78, color: '#cbd6ff', tilt: -.37,
      period: 76, starCloud: { count: 900, radius: 96, arms: 2, winding: 4.5 }
    },
    life: {
      pos: [-152, 36, -142], texture: 'm87.webp', texturePixels: 2048,
      span: 203, visualRadius: 57, color: '#ffdfa7', tilt: .1,
      period: 76, starCloud: { count: 720, radius: 78, arms: 2, winding: 8 }
    }
  };

  const starOffsets = {
    films: v(-54, 2, 34),
    drama: v(56, -2, 18),
    scifi: v(-14, 2, -52),
    action: v(-51, 9, 27),
    adventure: v(54, -6, -33)
  };

  let w=0,h=0,highlight=null, flight=null, down=null, dragged=false, moved=false;
  let seed=8721;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const backdrop=Array.from({length:2200},()=>v((random()-.5)*2800,(random()-.5)*1800,(random()-.5)*2800));
  const farMaps=['andromeda.webp','triangulum.webp','m87.webp'].map(file=>{
    const img=new Image();img.src='assets/'+file;return img;
  });
  const remoteGalaxies=Array.from({length:126},(_,i)=>{
    const az=random()*Math.PI*2, y=random()*2-1, flat=Math.sqrt(1-y*y);
    return {pos:v(flat*Math.cos(az),y,flat*Math.sin(az)).multiplyScalar(1900+random()*1150),
      radius:14+random()*55, tilt:.24+random()*.61, angle:random()*Math.PI, img:farMaps[i%3]};
  });
  let meteor=null, nextMeteor=performance.now()+4000;
  const up = v(0,1,0);
  let phase = 0, previousFrame = null, tracking = null;
  function makeDisc(texture) {
    const disc=document.createElement('div');disc.className='sky-disc';
    const img=document.createElement('img');img.alt='';img.src='assets/'+texture;
    disc.append(img);world.append(disc);
    return disc;
  }
  // Sample a spiral in its disc frame, with finite thickness and a thicker bulge.
  function starCloud(count,radius,arms,winding){
    return Array.from({length:count},(_,i)=>{
      const r=radius*Math.pow(random(),.62);
      const a=i%arms*Math.PI*2/arms+r/radius*winding+(random()-.5)*1.3;
      const height=(random()+random()+random()-1.5)*radius*(.10+.16*(1-r/radius));
      return {x:r*Math.cos(a),z:r*Math.sin(a),height,phase:random()*6.28,
        speed:.7+random()*1.6, power:Math.pow(random(),5), warm:random()<.27};
    });
  }
  function register(object,kind,pos,parent=null) {
    const b=document.createElement('button');
    b.type='button'; b.hidden=true; b.className='sky-target'; b.dataset.node=object.id; b.dataset.kind=kind;
    b.append(document.createElement('span'));nodes.append(b);
    const entry={object,kind,pos,rest:pos.clone(),parent,b,color:parent?.color || roots[object.id]?.color || standbyModules.andromeda.color};
    catalog.set(object.id,entry);
    b.addEventListener('click',e=>{if(e.detail===0)activate(entry)});
    return entry;
  }
  for(const object of categories.filter(c=>!c.parent)){
    const spec=roots[object.id] || {
      pos:[220,20,0], ...standbyModules.andromeda, visualRadius:62,
      starCloud:{count:standbyModules.andromeda.starCloud.count,
        radius:standbyModules.andromeda.span*standbyModules.andromeda.starCloud.radiusRatio,
        arms:standbyModules.andromeda.starCloud.arms,
        winding:standbyModules.andromeda.starCloud.winding}
    };
    const [x,y,z]=spec.pos;
    const entry=register(object,'galaxy',v(x,y,z));
    entry.disc=makeDisc(spec.texture);
    entry.span=spec.span;
    entry.visualRadius=spec.visualRadius || spec.span*.32;
    entry.isCentral=Boolean(spec.isCentral);
    if(entry.isCentral){
      entry.disc.classList.add('central-galaxy');
      entry.u=v(1,0,0);entry.axis=v(0,0,-1);entry.normal=up.clone();
    }else{
      const tilt=spec.tilt ?? .2;
      entry.u=v(1,tilt,.2).normalize();entry.normal=v(-tilt,1,.18).normalize();
      entry.axis=v().crossVectors(entry.normal,entry.u).normalize();
      entry.normal.crossVectors(entry.u,entry.axis).normalize();
    }
    entry.baseU=entry.u.clone();entry.baseAxis=entry.axis.clone();
    entry.spin=new THREE.Quaternion();
    entry.period=spec.period || 76;
    entry.texturePixels=spec.texturePixels || 2048;
    entry.disc.style.width=entry.disc.style.height=entry.texturePixels+'px';
    const cloud=spec.starCloud;
    entry.stars=starCloud(cloud.count,cloud.radius,cloud.arms,cloud.winding);
  }
  // Life has no stored subcategories. Use its existing category as one stellar system.
  const life=catalog.get('life');
  const daily=register({id:'life-system',name:'日常生活',en:'Daily life'},'star',life.pos.clone().add(v(-39,7,-15)),life);
  for(const object of categories.filter(c=>c.parent)){
    const parent=catalog.get(object.parent);
    const first=parent.object.children[0]===object.id;
    const offset=(starOffsets[object.id] || (first?v(-42,7,22):v(44,-5,-26))).clone();
    if(parent.isCentral){
      const height=offset.dot(parent.normal);
      offset.addScaledVector(parent.normal,THREE.MathUtils.clamp(height,-3,3)-height);
    }
    register(object,'star',parent.pos.clone().add(offset),parent);
  }
  const systems=new Map();
  for(const object of items){
    const parent=object.cat==='life'?daily:catalog.get(object.cat);
    if(!systems.has(parent))systems.set(parent,[]);
    const moon=register(object,'moon',parent.pos.clone(),parent);
    systems.get(parent).push(moon);
    moon.radius=1.05+random()*.55;
    moon.layoutBias=(random()-.5)*3.6;
  }
  function arrangeItems(){
    for(const [parent,moons] of systems){
      parent.orbitRadius=moons.length>30?42:moons.length>8?24:15;
      const innerClearance=Math.max(9,parent.orbitRadius*.25);
      const ranked=moons.map(moon=>({moon,priority:(score(moon.object)??-2)+moon.layoutBias}));
      ranked.sort((a,b)=>b.priority-a.priority);
      const tilt=Math.atan2(3,parent.orbitRadius);
      const goldenAngle=Math.PI*(3-Math.sqrt(5));
      ranked.forEach(({moon},index)=>{
        // Equal-area annulus keeps items clear of the central star label while staying evenly spaced.
        const radialFraction=Math.sqrt((index+.5)/ranked.length);
        const distance=innerClearance+(parent.orbitRadius-innerClearance)*radialFraction;
        const angle=.45+index*goldenAngle+.14*Math.sin(index*7)/Math.sqrt(index+1);
        const along=Math.sin(angle)*distance;
        moon.rest.set(distance*Math.cos(angle),along*Math.sin(tilt),along*Math.cos(tilt)).add(parent.rest);
      });
    }
  }
  // Keep 200% default framing for the current 3 galaxies and auto-expand if new outer galaxies are added.
  function computeOverviewDistance(){
    const aspect=Math.max(.5,camera.aspect||1);
    const base=BASE_OVERVIEW_DISTANCE/Math.min(1,aspect);
    const tanV=Math.tan(camera.fov*Math.PI/360);
    const tanH=tanV*aspect;
    const camRight=v(1,0,0);
    const camUp=v().crossVectors(homeDirection,camRight).normalize();
    let needed=base;
    for(const e of catalog.values()){
      if(e.kind!=='galaxy'||e.isCentral)continue;
      const r=e.visualRadius*.86;
      const depthShift=e.rest.dot(homeDirection);
      const rx=Math.abs(e.rest.dot(camRight))+r;
      const ry=Math.abs(e.rest.dot(camUp))+r*.8;
      const fitX=rx/(tanH*.88)+depthShift;
      const fitY=ry/(tanV*.82)+depthShift;
      needed=Math.max(needed,fitX,fitY);
    }
    return Math.min(controls.maxDistance,Math.round(needed));
  }
  const skyLabel=document.createElement('button');skyLabel.type='button';
  skyLabel.onclick=()=>home(true);document.getElementById('breadcrumbs').replaceChildren(skyLabel);
  const strip=document.getElementById('galaxyStrip');
  const shortcuts=Array.from(catalog.values()).filter(e=>e.kind==='galaxy').map(entry=>{
    const b=document.createElement('button');b.type='button';
    b.style.setProperty('--star-color',entry.color);
    b.onclick=()=>activate(entry);
    strip.append(b);return {entry,b};
  });
  function choose(entry){
    highlight?.b.setAttribute('aria-pressed','false');
    highlight=entry;
    entry?.b.setAttribute('aria-pressed','true');
    if(entry)pick(entry===daily?life.object:entry.object);
  }
  function resize(){
    const width=graph.clientWidth,height=graph.clientHeight;
    if(!width||!height||width===w&&height===h)return;
    w=width;h=height;camera.aspect=w/h;camera.updateProjectionMatrix();
    const dpr=Math.min(devicePixelRatio||1,2);
    for(const surface of [canvas,deepCanvas]){
      surface.width=Math.round(w*dpr);surface.height=Math.round(h*dpr);
      surface.getContext('2d').setTransform(dpr,0,0,dpr,0,0);
    }
    if(!moved&&!flight&&!tracking){
      overviewDistance=computeOverviewDistance();
      camera.position.copy(homeDirection).multiplyScalar(overviewDistance);
      controls.update();
    }
  }
  let returnViews=[];
  function homeView(){
    const dist=computeOverviewDistance();
    return {eye:homeDirection.clone().multiplyScalar(dist),target:v(),tracking:null,
      highlight:null,moved:false,anchor:null,selection:readSelection()};
  }
  function rememberView(){
    const eye=flight?flight.end.clone():camera.position.clone();
    const target=flight?flight.b.clone():controls.target.clone();
    return {eye,target,tracking,highlight,moved,
      anchor:tracking?.pos.clone()||null,selection:readSelection()};
  }
  function flyTo(targetPos,eyePos,nextTracking=null){
    tracking=nextTracking;
    flight={
      start:performance.now(),
      a:controls.target.clone(),
      b:targetPos.clone(),
      eye:camera.position.clone(),
      end:eyePos.clone()
    };
  }
  function activate(hit){
    if(!hit){choose(null);return}
    if(hit.kind==='moon'){choose(hit);return}
    const top=returnViews[returnViews.length-1];
    if(top && top.id===hit.object.id){
      returnViews.pop();
      const saved=top.view;
      const delta=saved.tracking&&saved.anchor?saved.tracking.pos.clone().sub(saved.anchor):v();
      highlight=saved.highlight;
      moved=saved.moved;
      flyTo(saved.target.clone().add(delta),saved.eye.clone().add(delta),saved.tracking);
      restoreSelection(saved.selection);
      return;
    }
    const view=top&&top.kind===hit.kind?returnViews.pop().view:rememberView();
    returnViews.push({id:hit.object.id,kind:hit.kind,view});
    choose(hit);
    visit(hit.object.id,hit.object.id,true);
  }
  function home(animate=true){
    returnViews=[];
    highlight=null;moved=false;
    overviewDistance=computeOverviewDistance();
    const destEye=homeDirection.clone().multiplyScalar(overviewDistance);
    if(animate && !motion.matches && w && h){
      flyTo(v(),destEye,null);
    }else{
      flight=null;tracking=null;controls.reset();
      controls.target.set(0,0,0);
      camera.position.copy(destEye);
      controls.update();
    }
  }
  function visit(id,selectedId,preserveStack=false){
    const center=catalog.get(id);if(!center)return;
    const target=id==='life' && selectedId!=='life'?daily:center;
    if(!preserveStack){
      returnViews=[{id:target.object.id,kind:target.kind,view:homeView()}];
    }
    highlight=catalog.get(selectedId)||target;
    const direction=camera.position.clone().sub(controls.target).normalize();
    const baseDist=target.kind==='galaxy'
      ? (target.isCentral ? 165 : target.object.id==='games' ? 175 : 155)
      : Math.max(48, (target.orbitRadius || 15) * 2.15);
    const distance=baseDist/Math.min(1,camera.aspect);
    flyTo(target.pos,target.pos.clone().addScaledVector(direction,distance),target);
    moved=true;
  }
  function itemStarColor(value){
    if(value===null)return '#a6a9ad';
    if(value>=9)return '#e0cdab';
    if(value>=7)return '#bdcfc1';
    if(value>=5)return '#aabfd1';
    return '#b6a9bd';
  }
  function refresh(){
    arrangeItems();
    resize();skyLabel.textContent=text('全星图','All galaxies');
    document.getElementById('skyHelpTitle').textContent=text('操作说明','Controls');
    const help=document.querySelector('.sky-help');
    function updateFoldLabel(){
      help.querySelector('.sky-help-fold').textContent=help.open?text('收起','Hide'):text('展开','Show');
    }
    help.ontoggle=updateFoldLabel;
    updateFoldLabel();
    const touchHelp=matchMedia('(pointer: coarse), (max-width: 700px)').matches;
    const rows=touchHelp?[
      [text('浏览','Browse'),text('单指拖动平移或环绕','Drag with one finger')],
      [text('缩放','Zoom'),text('双指捏合缩放','Pinch to zoom')],
      [text('展开','Expand'),text('轻点星系或恒星，再轻点平滑返回','Tap a galaxy or star; tap again to return')],
      [text('选中','Select'),text('轻点条目查看详情，点空白取消','Tap an entry for details; tap space to clear')]
    ]:[
      [text('环绕','Orbit'),text('按住中键拖动','Middle-drag')],
      [text('平移','Pan'),text('左键拖动','Left-drag')],
      [text('缩放','Zoom'),text('滚轮或双指捏合','Scroll or pinch')],
      [text('展开','Expand'),text('单击星系或恒星，再单击平滑返回','Click a galaxy or star; click again to return')],
      [text('选中','Select'),text('点条目查看详情，点空白取消','Click an entry for details; click space to clear')]
    ];
    document.getElementById('skyHelpBody').replaceChildren(...rows.map(([label,gesture])=>{
      const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent=label;dd.textContent=gesture;row.append(dt,dd);return row;
    }));
    zoomLabel.title=text('相对全星图的缩放比例','Zoom relative to the overview');
    strip.setAttribute('aria-label',text('星系导航','Galaxy navigation'));
    shortcuts.forEach(({entry,b})=>b.textContent=name(entry.object));
    for(const e of catalog.values()){
      const label=name(e.object);
      e.b.firstChild.textContent=label;
      let description=label;
      if(e.kind==='moon'){
        const value=score(e.object);
        e.color=itemStarColor(value);
        description+=' · '+(value===null?text('未评级','Unrated'):value.toFixed(2)+' / 10');
        e.b.title=description;
      }
      e.b.setAttribute('aria-label',description);
    }
  }
  function project(pos){
    const p=pos.clone().applyMatrix4(matrix);
    return {x:(p.x+1)*w/2,y:(1-p.y)*h/2,front:p.z>=-1&&p.z<=1};
  }
  function discTransform(e){
    // Convert three basis points into the homogeneous pixel-space plane matrix.
    const span=e.span, pixels=e.texturePixels || 256;
    const origin=e.pos.clone().addScaledVector(e.u,-span/2).addScaledVector(e.axis,-span/2);
    function column(p,weight){
      const c=new THREE.Vector4(p.x,p.y,p.z,weight).applyMatrix4(matrix);
      return [(c.x+c.w)*w/2,(c.w-c.y)*h/2,0,c.w];
    }
    const o=column(origin,1),u=column(e.u.clone().multiplyScalar(span/pixels),0),a=column(e.axis.clone().multiplyScalar(span/pixels),0);
    e.disc.style.transform='matrix3d('+[...u,...a,0,0,1,0,...o].map(n=>n/Math.max(.1,Math.abs(o[3]))).join(',')+')';
  }
  function glow(x,y,r,color){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#ffffff');g.addColorStop(.12,color);g.addColorStop(.36,color+'88');g.addColorStop(1,color+'00');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  const localStar=v(), projectedStar=v();
  function paintStars(host,time,strength){
    const m=matrix.elements;
    for(const star of host.stars){
      localStar.copy(host.pos).addScaledVector(host.u,star.x)
        .addScaledVector(host.axis,star.z).addScaledVector(host.normal,star.height);
      const depth=m[3]*localStar.x+m[7]*localStar.y+m[11]*localStar.z+m[15];
      if(depth<1)continue;
      projectedStar.copy(localStar).applyMatrix4(matrix);
      const x=(projectedStar.x+1)*w/2,y=(1-projectedStar.y)*h/2;
      if(x<0||x>w||y<0||y>h)continue;
      const pulse=.5+.5*Math.sin(time*star.speed+star.phase);
      const size=Math.max(.55,Math.min(3.8,h/depth*(.32+star.power*.85)));
      ctx.globalAlpha=Math.min(1,strength*(.23+.67*star.power)*(.45+.55*pulse));
      ctx.fillStyle=star.warm?'#ffe4c4':'#d2e6ff';
      ctx.fillRect(x-size/2,y-size/2,size,size);
      if(star.power>.91&&pulse>.82){
        ctx.globalAlpha*=.45;ctx.fillRect(x-size*2,y-.45,size*4,.9);ctx.fillRect(x-.45,y-size*2,.9,size*4);
      }
    }
    ctx.globalAlpha=1;
  }
  function paintDeepSky(now,time){
    deep.clearRect(0,0,w,h);
    deep.fillStyle='#d0daef';
    for(let i=0;i<backdrop.length;i++){
      const p=project(backdrop[i]);if(!p.front||p.x<0||p.x>w||p.y<0||p.y>h)continue;
      deep.globalAlpha=.24+(i%6)*.075+.11*Math.sin(i+time);
      const s=i%13===0?1.65:.9;deep.fillRect(p.x,p.y,s,s);
    }
    for(const galaxy of remoteGalaxies){
      const p=project(galaxy.pos);
      if(!p.front||p.x<0||p.x>w||p.y<0||p.y>h||!galaxy.img.naturalWidth)continue;
      const size=Math.max(4,galaxy.radius*h/camera.position.distanceTo(galaxy.pos));
      deep.save();deep.translate(p.x,p.y);deep.rotate(galaxy.angle);deep.scale(1,galaxy.tilt);
      deep.globalAlpha=.62;deep.globalCompositeOperation='screen';deep.drawImage(galaxy.img,-size/2,-size/2,size,size);deep.restore();
    }
    deep.globalAlpha=1;
    if(motion.matches){meteor=null;nextMeteor=now+4000;return}
    if(now>=nextMeteor){
      const x=random()*.9-.45,y=.1+random()*.75,dx=random()<.5?-.55:.55;
      meteor={a:v(x,y,.9995).unproject(camera),b:v(x+dx,y-.42,.9995).unproject(camera),born:now};
      nextMeteor=now+7000+random()*10500;
    }
    if(!meteor)return;
    const t=(now-meteor.born)/780;
    if(t>=1){meteor=null;return}
    const head=project(v().lerpVectors(meteor.a,meteor.b,t));
    const tail=project(v().lerpVectors(meteor.a,meteor.b,Math.max(0,t-.26)));
    if(!head.front||!tail.front||t<=0)return;
    const trail=deep.createLinearGradient(tail.x,tail.y,head.x,head.y);
    trail.addColorStop(0,'#9fbfff00');trail.addColorStop(1,'#f1f7ff');
    deep.globalAlpha=Math.sin(Math.PI*t);deep.strokeStyle=trail;deep.lineWidth=1.4;
    deep.beginPath();deep.moveTo(tail.x,tail.y);deep.lineTo(head.x,head.y);deep.stroke();deep.globalAlpha=1;
  }
  let zoomPercent=100;
  function visible(e){
    if(!e.parent || e.kind==='star')return true;
    return zoomPercent>MOON_ZOOM;
  }
  function renderFrame(now){
    requestAnimationFrame(renderFrame);
    if(!graph.clientWidth||document.hidden)return;
    resize();
    const dt=previousFrame===null?0:Math.min((now-previousFrame)/1000,.1);
    previousFrame=now;
    if(!motion.matches)phase+=dt*.013;
    const previousTarget=tracking?.pos.clone();
    for(const e of catalog.values()){
      const host=e.parent?(e.parent.host||e.parent):e;
      e.host=host;
      if(e===host){
        if(e.isCentral){
          e.pos.copy(e.rest);
          e.spin.setFromAxisAngle(up,phase);
        }else{
          e.pos.copy(e.rest).applyAxisAngle(up,phase*.45);
          e.spin.setFromAxisAngle(e.normal,phase/.013*2*Math.PI/e.period);
        }
        e.u.copy(e.baseU).applyQuaternion(e.spin);
        e.axis.copy(e.baseAxis).applyQuaternion(e.spin);
      }else{
        e.pos.copy(e.rest).sub(e.parent.rest);
        if(e.kind==='star')e.pos.applyQuaternion(host.spin);
        e.pos.add(e.parent.pos);
      }
    }
    if(tracking && previousTarget){
      const delta=tracking.pos.clone().sub(previousTarget);
      if(flight){flight.b.add(delta);flight.end.add(delta)}
      else if(camera.position.distanceTo(tracking.pos)<310){controls.target.add(delta);camera.position.add(delta)}
      else tracking=null;
    }
    if(flight){
      const t=motion.matches?1:Math.min(1,(now-flight.start)/680);
      const k=t*t*(3-2*t);
      controls.target.lerpVectors(flight.a,flight.b,k);camera.position.lerpVectors(flight.eye,flight.end,k);
      if(t===1)flight=null;
    }
    controls.update();camera.updateMatrixWorld();matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    zoomPercent=Math.round(100*overviewDistance/camera.position.distanceTo(controls.target));
    const zoom=zoomPercent+'%';
    if(zoomLabel.textContent!==zoom)zoomLabel.textContent=zoom;
    ctx.clearRect(0,0,w,h);
    const time=phase/.013;
    paintDeepSky(now,time);
    for(const e of catalog.values()){
      const p=project(e.pos);e.screen=p;
      const dist=camera.position.distanceTo(e.pos);
      e.pixels=h/(2*Math.tan(55*Math.PI/360)*Math.max(1,dist));
      if(e.disc){
        discTransform(e);
        if(e.isCentral){
          e.disc.hidden=!p.front&&dist>220;
          const fade=Math.min(1,Math.max(0,(dist-65)/200));
          e.disc.style.opacity=(.58+.34*fade).toFixed(3);
          e.disc.style.filter='brightness(1.08)';
          if(p.front){
            const halo=Math.min(w*.12,h*18/Math.max(35,dist));
            ctx.globalAlpha=.62;glow(p.x,p.y,halo,'#ffddb5');ctx.globalAlpha=1;
          }
          paintStars(e,time,.78);
        }else{
          e.disc.hidden=!p.front&&dist>200;
          const blend=Math.min(1,Math.max(0,(dist-75)/260));
          const gain=1.45*(.22+.78*blend);
          e.disc.style.opacity=Math.min(1,gain);
          e.disc.style.filter='brightness('+Math.max(1,gain)+')';
          paintStars(e,time,1.02);
        }
      }
      const shown=visible(e)&&p.front&&p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h;
      e.b.hidden=!shown;
      if(!shown)continue;
      e.b.style.transform='translate('+(p.x-22)+'px,'+(p.y-22)+'px)';
      e.b.setAttribute('aria-pressed',String(e===highlight));
      if(e.kind==='star'){
        if(zoomPercent>MOON_ZOOM){
          ctx.beginPath();let connected=false;
          for(let i=0;i<=96;i++){
            const angle=i*Math.PI/48;
            const tilt=Math.atan2(3,e.orbitRadius);
            const along=e.orbitRadius*Math.sin(angle);
            const q=project(e.pos.clone().add(v(e.orbitRadius*Math.cos(angle),along*Math.sin(tilt),along*Math.cos(tilt))));
            if(q.front){if(connected)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y)}
            connected=q.front;
          }
          ctx.strokeStyle=e.color+'36';ctx.lineWidth=.8;ctx.stroke();
        }
        glow(p.x,p.y,Math.max(4,Math.min(28,4.6*e.pixels)),e.color);
      }
      if(e.kind==='moon'){
        const r=0.5*Math.max(3,Math.min(20,e.radius*e.pixels));
        glow(p.x,p.y,r*3.2,e.color);
        ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle=e.color;ctx.globalAlpha=.9;
        ctx.beginPath();ctx.moveTo(0,-1.9*r);ctx.quadraticCurveTo(.08*r,-.1*r,1.5*r,0);
        ctx.quadraticCurveTo(.08*r,.1*r,0,1.9*r);ctx.quadraticCurveTo(-.08*r,.1*r,-1.5*r,0);
        ctx.quadraticCurveTo(-.08*r,-.1*r,0,-1.9*r);ctx.fill();ctx.restore();
      }
      if(e===highlight){
        const pulse=motion.matches?0:Math.sin(now*.003);
        const r=Math.max(12,Math.min(56,e.pixels*(e.kind==='galaxy'?24:e.kind==='star'?5:2.4)))*(1+.22*pulse);
        ctx.save();ctx.globalAlpha=motion.matches?.9:.775+.175*pulse;ctx.shadowColor=e.color;ctx.shadowBlur=7;
        ctx.strokeStyle=e.color;ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(p.x,p.y,r,0,2*Math.PI);ctx.stroke();ctx.restore();
      }
    }
    shortcuts.forEach(({entry,b})=>b.setAttribute('aria-pressed',String(highlight?.host===entry)));
    skyLabel.hidden=!moved&&!highlight;
  }
  function at(event){
    const direct=catalog.get(event.target.closest('[data-node]')?.dataset.node);
    if(direct&&!direct.b.hidden)return direct;
    const rect=graph.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;
    let best=null,lowest=Infinity;
    for(const e of catalog.values()){
      if(e.b.hidden||!e.screen)continue;
      const radius=e.kind==='galaxy'?Math.max(18,Math.min(84,56*e.pixels)):16;
      const d=Math.hypot(x-e.screen.x,y-e.screen.y)/radius;
      if(d<1&&d<lowest){best=e;lowest=d}
    }
    return best;
  }
  graph.addEventListener('pointerdown',e=>{
    flight=null;if(down){dragged=true;return}
    down={x:e.clientX,y:e.clientY};dragged=false;
  },true);
  graph.addEventListener('pointermove',e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>5){dragged=true;moved=true}});
  window.addEventListener('pointerup',()=>{down=null});
  graph.addEventListener('pointercancel',()=>{down=null;dragged=true});
  graph.addEventListener('click',e=>{if(e.detail&&!dragged)activate(at(e))});
  // Keep the stock dolly step while anchoring inward zoom on the pointed object.
  let anchor=null;
  graph.addEventListener('wheel',e=>{
    flight=null;moved=true;anchor=null;
    const hit=at(e)||highlight;
    if(e.deltaY>=0||!hit||!visible(hit))return;
    const direction=camera.getWorldDirection(v());
    const depth=hit.pos.clone().sub(camera.position).dot(direction);
    if(depth<=controls.minDistance)return;
    tracking=hit;
    controls.target.copy(camera.position).addScaledVector(direction,depth);
    anchor={offset:hit.pos.clone().sub(controls.target),depth};
  },{capture:true,passive:true});
  graph.addEventListener('wheel',()=>{
    if(!anchor)return;
    const delta=anchor.offset.multiplyScalar(1-camera.position.distanceTo(controls.target)/anchor.depth);
    controls.target.add(delta);camera.position.add(delta);anchor=null;
  },{passive:true});
  resize();home(false);refresh();requestAnimationFrame(renderFrame);
  return {visit,home,refresh,standbyModules,getOverviewDistance:()=>overviewDistance,isFlying:()=>Boolean(flight)};
}
