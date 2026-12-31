// Panel bounds are in the coordinate system of the published paper figures.
// Use the same raster for the overview, a selected panel and the zoom view.
window.mountPaperMethod = function ({project, name, text:t}) {
  const home=project==='physhome';
  const panelId=i=>'('+String.fromCharCode(97+i)+')';
  const width=1300, height=home?560:407;
  const steps=home ? [
    [[0,0,307,363],t('家具布局','Furniture layout'),
     t('根据户型尺寸和家具用途选择候选物体。把家具放入 USD 场景后，检查尺寸与朝向，排除挡住门口的摆法。',
       'Match furniture to the floor plan by size and function. Check each pose in USD and reject placements that obstruct a doorway.')],
    [[326,0,356,363],t('住宅复用','Reusable homes'),
     t('固定家具和常驻物品，让同一套住宅承载多种活动。图中的住宅 A 保留 68 件固定资产和 3 件常驻物品，住宅 B 保留 57 件和 16 件。',
       'Keep furniture and persistent items fixed as routines change. Home A has 68 fixed assets and 3 persistent items. Home B has 57 and 16, respectively.')],
    [[701,0,574,363],t('活动布置','Activity placement'),
     t('先确定房间和支撑面，再按依赖关系摆放物件。例如布置早餐时，先把篮子放在桌上，再把面包放进篮子。',
       'Choose a room and a support surface, then place objects in dependency order. For breakfast, put the basket on the table before putting bread in it.')],
    [[0,392,496,168],t('通行检查','Access checks'),
     t('在摆放全部物件后检查各个出入口是否仍然连通。下方单独以住宅 B 的打包活动为例，按 0.60 米的通行宽度检测新增阻塞。',
       'Check whether all openings remain connected after placement. A separate packing example in Home B tests a passage width of 0.60 m.')],
    [[514,392,761,168],t('阻塞定位','Blockage diagnosis'),
     t('每次从完整布局出发，临时移除一组物件。移除两本书后通道仍被堵住，移除篮子和箱子后通道恢复。虚线表示活动物件可重新规划的路径，本例只完成了阻塞定位。',
       'Start each check from the full layout. Removing two books leaves the passage blocked. Removing the basket and box restores access. The dashed path is a possible replan for activity groups. This example stops at diagnosis.')]
  ] : [
    [[0,0,294,407],t('部件表示','Part representation'),
     t('从照片和用途出发，用 USDCraft v2 构建手推车。握把和车架属于同一刚体，但握把有独立标识，可以单独调整它的外形和碰撞面。',
       'Build a trolley with USDCraft v2 from a photo and its intended use. The grip and frame move as one rigid body. A feature ID lets the grip’s visible and collision surfaces change together.')],
    [[312,0,384,407],t('问题定位','Failure diagnosis'),
     t('从两个视角检查握把间隙，拉伸布袋以检查形变，并让车轮每转 5° 检查一次轮销与车架的重叠。静止时有间隙的轮销也可能在转动时碰到车架。',
       'Inspect the grip from two views, measure bag stretch and check pin–frame overlap every 5° of wheel rotation. A pin that clears the frame at rest may collide during rotation.')],
    [[713,0,350,407],t('局部修订','Constrained edits'),
     t('同步收窄握把外形和碰撞面，保留两个安装点。仅布袋拉伸测试失败时才调整材料。按理想圆柱模型计算，轮销外伸从 23 毫米缩至 10 毫米，72 个采样角度中发生干涉的从 7 个降至 0 个。',
       'Narrow the grip and its contact surface while keeping both mounts fixed. Vary the bag material only for an isolated stretch failure. In the cylinder model, reducing pin overhang from 23 to 10 mm clears all 7 blocked angles out of 72 sampled.')],
    [[1079,0,221,407],t('整机复测','Whole-asset retest'),
     t('将修改后的部件装回整车，按流程在 PhysX 中复测轮组响应，并检查导出结果。只有全部通过才交付 USDZ。图中展示的是测试设计，未报告这辆手推车的实测结果。',
       'Reassemble the trolley, retest wheel response in PhysX and audit the export. Release the USDZ only if all checks pass. The diagram illustrates the test design. No measured PhysX outcome is reported for this trolley.')]
  ];
  const caption=home ?
    t('住宅 A 展示早餐和观影，住宅 B 展示洗衣和亲子游戏。四个示例均为人工布置，未计入评测。',
      'Home A shows breakfast and movie night. Home B shows laundry and family play. These hand-staged scenes are excluded from evaluation.') :
    t('手推车示例展示握把间隙、布袋拉伸和车轮转动三项检查。轮销干涉量来自几何计算，整车姿态仅示意 PhysX 复测流程。',
      'The trolley illustrates grip clearance, bag stretch and wheel rotation. Pin overlap is calculated from idealized geometry. The figure shows no measured PhysX result for this trolley.');
  const overview=[[0,0,width,height],t('方法全图','Full method'),caption];
  const poster=document.querySelector('.method-poster');
  const image=poster.querySelector('img');
  const rail=document.querySelector('.method-steps');
  const enlarge=document.querySelector('.method-enlarge');
  const alt=name+' · '+steps.map(step=>step[1]).join(' → ');
  image.alt=alt;
  document.querySelector('.method-caption').textContent=caption;
  rail.setAttribute('aria-label',t('分步查看方法图','Explore method steps'));
  const icon=paths=>'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths+'"/></svg>';
  const expand=icon('M9 4H4v5m11-5h5v5M9 20H4v-5m11 0v5h-5');
  enlarge.innerHTML=expand+t('放大方法图','Expand figure');
  const dialog=document.createElement('dialog');
  dialog.className='method-reader';
  dialog.setAttribute('aria-labelledby','method-heading');
  dialog.innerHTML=`
    <header>
      <h2 id="method-heading"></h2>
      <div class="reader-controls">
        <button class="fit-map" type="button">${t('全图','Overview')}</button>
        <button class="less" type="button" aria-label="${t('缩小','Zoom out')}">${icon('M5 12h14')}</button>
        <button class="more" type="button" aria-label="${t('放大','Zoom in')}">${icon('M5 12h14M12 5v14')}</button>
        <button class="exit-map" type="button" autofocus aria-label="${t('关闭','Close')}">${icon('M6 6l12 12M18 6 6 18')}</button>
      </div>
    </header>
    <div class="reader-scroll" tabindex="0" role="region" aria-label="${t('方法图细节','Figure detail')}">
      <div class="reader-panel"><img draggable="false" alt=""></div>
    </div>
    <div class="reader-foot">
      <button type="button" class="before" aria-label="${t('上一步','Previous step')}">${icon('m15 6-6 6 6 6')}</button>
      <p aria-live="polite"></p>
      <button type="button" class="after" aria-label="${t('下一步','Next step')}">${icon('m9 6 6 6-6 6')}</button>
    </div>`;
  document.body.append(dialog);
  const find=selector=>dialog.querySelector(selector);
  const viewport=find('.reader-scroll'),panel=find('.reader-panel'),large=panel.querySelector('img');
  let current=0,zoom=1,drag;
  const list=[overview,...steps];
  function fit(){
    if(!dialog.open)return;
    const [x,y,w,h]=list[current][0];
    const size=Math.min((viewport.clientWidth-28)/w,(viewport.clientHeight-28)/h)*zoom;
    panel.style.width=w*size+'px';
    panel.style.height=h*size+'px';
    large.style.width=width*size+'px';
    large.style.height=height*size+'px';
    large.style.left=-x*size+'px';
    large.style.top=-y*size+'px';
    find('.less').disabled=zoom<=1;
    find('.more').disabled=zoom>=5;
    viewport.classList.toggle('can-pan',zoom>1);
  }
  function show(index){
    current=(index+list.length)%list.length;
    const [bounds,label,description]=list[current];
    dialog.style.setProperty('--panel-ratio',String(bounds[3]/bounds[2]));
    find('h2').textContent=(current ? panelId(current-1) : name)+' · '+label;
    find('p').textContent=description;
    find('.fit-map').hidden=!current;
    large.alt=current?label:alt;
    if(!large.hasAttribute('src'))large.src=image.src.replace('-1600.webp','-3200.webp');
    if(!dialog.open)dialog.showModal();
    zoom=1;
    fit();
    viewport.scrollTo(0,0);
  }
  function scale(factor){
    const dx=(viewport.scrollLeft+viewport.clientWidth/2)/viewport.scrollWidth;
    const dy=(viewport.scrollTop+viewport.clientHeight/2)/viewport.scrollHeight;
    zoom=Math.min(5,Math.max(1,zoom*factor));
    fit();
    viewport.scrollTo(dx*viewport.scrollWidth-viewport.clientWidth/2,dy*viewport.scrollHeight-viewport.clientHeight/2);
  }
  new ResizeObserver(fit).observe(viewport);
  find('.exit-map').onclick=()=>dialog.close();
  find('.fit-map').onclick=()=>show(0);
  find('.less').onclick=()=>scale(1/1.5);
  find('.more').onclick=()=>scale(1.5);
  find('.before').onclick=()=>show(current-1);
  find('.after').onclick=()=>show(current+1);
  dialog.addEventListener('keydown',ev=>{
    if(ev.key==='+' || ev.key==='=')scale(1.5);
    else if(ev.key==='-')scale(1/1.5);
    else if(zoom===1 && ['ArrowRight','ArrowLeft'].includes(ev.key))show(current+(ev.key==='ArrowRight'?1:-1));
    else return;
    ev.preventDefault();
  });
  dialog.onclick=ev=>{
    if(ev.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dialog.close();
  };
  viewport.onpointerdown=ev=>{
    if(zoom<=1||ev.pointerType!=='mouse'||ev.button!==0)return;
    viewport.setPointerCapture(ev.pointerId);
    drag=[ev.clientX+viewport.scrollLeft,ev.clientY+viewport.scrollTop];
  };
  viewport.onpointermove=ev=>{
    if(drag)viewport.scrollTo(drag[0]-ev.clientX,drag[1]-ev.clientY);
  };
  viewport.onlostpointercapture=()=>{drag=null};
  enlarge.onclick=()=>show(0);
  poster.onclick=ev=>{
    const rect=poster.getBoundingClientRect();
    const px=width*(ev.clientX-rect.left)/rect.width,py=height*(ev.clientY-rect.top)/rect.height;
    show(steps.findIndex(([[x,y,w,h]])=>px>=x&&py>=y&&px<=x+w&&py<=y+h)+1);
  };
  steps.forEach(([,label],i)=>{
    const b=document.createElement('button');
    b.type='button';
    b.setAttribute('aria-haspopup','dialog');
    b.innerHTML=`<span>${panelId(i)}</span>${label}${icon('m9 6 6 6-6 6')}`;
    b.onclick=()=>show(i+1);
    rail.append(b);
  });
};
