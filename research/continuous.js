// One page, one comparison state. The static benchmark bundle supplies the
// interactive panels and their data. Hash navigation never re-mounts them.
window.createBenchmarkPage = function ({
  query, translate, links:navigationLinks, icon, dialog:openDialog, filters:filterPanel, setFilters,
  renderOverview, comparison, renderAssetPreviews,
  sectionChanged, englishTitle, params, defaultSection
}) {
  let currentId;
  const home = query('#home');
  const heroCopy=query('.cover-copy');
  const paper = query('.paper');
  const topbar = query('.topbar');
  const topLinks = query('.top-links');
  const byId = id => document.getElementById(id);
  const barMenu = byId('intro-menu');
  const small = matchMedia('(max-width:900px)');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  const titles = new Map([
    ...navigationLinks.map(link=>[link.hash.slice(1),link.textContent.trim()]),
    ['home',translate('首页','Home')],
    ['home-lab',translate('评测概览','Overview')],
    ['compare',translate('方法对比','Method comparison')],
    ['atlas',translate('全部房间与活动组合','Room and activity combinations')],
    ['activities',translate('150 项日常活动','150 daily activities')],
    ['explore',translate('场景与资产对照','Scenes and assets')]
  ]);
  const navText = {compare:translate('方法对比','Methods'),
                   atlas:translate('房间与活动','Room atlas'),activities:translate('日常活动','Activities'),
                   explore:translate('场景与资产','Scenes & assets')};
  // The document, navigation, keyboard order and scroll tracking share this order.
  const ids = ['home','home-lab','leaderboard','compare','explore','atlas','activities'];
  const compareRoutes = new Set(['compare','apis','api-selection','asset-previews']);
  let comparisonView, showComparison;
  const sections = new Map();
  const make = (tag,cls,txt) => {
    const el = document.createElement(tag);
    if(cls) el.className=cls;
    if(txt) el.textContent=txt;
    return el;
  };
  const makeLink = id=>{
    const link=make('a','',navText[id]||titles.get(id));
    link.href='#'+id;
    return link;
  };
  // Native lazy loading also fetches distant columns in a nested scroll box.
  // Keep full resolution, but only request tiles near the visible part of it.
  function watchTiles(container) {
    const selector='img[data-preview-src]';
    const pending=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries) {
        if(!isIntersecting || !target.isConnected || !target.dataset.previewSrc)continue;
        pending.unobserve(target);
        target.src=target.dataset.previewSrc;
        delete target.dataset.previewSrc;
      }
    },{rootMargin:'320px 0px',scrollMargin:'72px'});
    function visit(node,add) {
      if(node.nodeType!==Node.ELEMENT_NODE)return;
      const update=img=>add ? pending.observe(img) : pending.unobserve(img);
      if(node.matches(selector))update(node);
      node.querySelectorAll(selector).forEach(update);
    }
    visit(container,true);
    new MutationObserver(changes=>{
      for(const change of changes) {
        change.removedNodes.forEach(node=>visit(node,false));
        change.addedNodes.forEach(node=>visit(node,true));
      }
    }).observe(container,{subtree:true,childList:true});
  }
  function mountSections(){
    // Keep a single main landmark and all the original anchors. The desktop
    // filter rail is now scoped to the one comparison it actually controls.
    const workspace=query('.workspace');
    const compare=byId('compare');
    const arena=byId('arena');
    const table=make('div','comparison-frame');
    const head=make('div','section-head');
    const switcher=make('div','seg one-mode');
    const heading=make('h2','',titles.get('compare'));
    const api=byId('apis');
    const previews=make('div','asset-previews');
    previews.id='asset-previews';
    previews.hidden=true;
    previews.setAttribute('role','region');
    previews.setAttribute('aria-label',translate('资产预览','Asset previews'));
    api.replaceChildren(byId('api-results'));
    api.className='api-panel';
    api.setAttribute('aria-label',titles.get('apis'));
    table.id='comparison-table';
    switcher.role='group';
    switcher.setAttribute('aria-label',translate('选择对比类型','Comparison type'));
    const modes=[
      ['compare',translate('生成方法','Methods'),table.id],
      ['apis',translate('模型 API 对比','Model APIs'),'apis comparison-table'],
      ['asset-previews',translate('资产预览','Asset previews'),previews.id]
    ].map(([id,label,controls])=>{
      const btn=make('button','',label);
      btn.type='button';
      btn.dataset.mode=id;
      btn.setAttribute('aria-controls',controls);
      btn.onclick=()=>{if(comparisonView!==id) go(id,true,true)};
      switcher.append(btn);
      return btn;
    });
    // The API tab has both a per-object gallery and a custom side-by-side
    // view. Only the latter needs the same filters/table used by Methods.
    showComparison=view=>{
      if(view===comparisonView)return;
      comparisonView=view;
      compare.dataset.view=view;
      table.hidden=view!=='compare' && view!=='api-selection';
      api.hidden=view!=='apis';
      previews.hidden=view!=='asset-previews';
      if(!previews.hidden && !previews.childElementCount)renderAssetPreviews(previews);
      // Record links and "add to comparison" use the matrix state, including
      // when the per-object API gallery is visible instead of the matrix.
      const mode=view==='api-selection'?'apis':view;
      comparison(mode);
      modes.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.mode===mode)));
      if(currentId==='compare') sectionChanged(view);
    };
    head.append(heading,switcher);
    table.append(filterPanel,arena);
    compare.replaceChildren(head,table,api,previews);
    watchTiles(previews);
    filterPanel.querySelector('.side-block').hidden=true;
    byId('study-index').hidden=true;
    byId('hamb').hidden=true;
    byId('show-filters').setAttribute('aria-controls','filters');
    query('.tabs-frame').hidden=true;
    const scope=query('.masthead .scope');
    // The original masthead duplicated the three leaderboard controls.
    // Keep its data-driven counts on the actual domain buttons.
    const groups={asset:'matched',api:'api-mean',scene:'basic'};
    for(const button of byId('leaderboard').querySelectorAll('.domain [data-key]')){
      const info=query('[data-results="'+groups[button.dataset.key]+'"] small',scope)?.textContent;
      const count=info?.match(/\d[\d,]*/)?.[0];
      if(count){
        const tag=make('span','domain-count',count);
        tag.setAttribute('aria-hidden','true');
        button.setAttribute('aria-label',button.textContent.trim()+' · '+info);
        button.append(tag);
      }
    }
    query('.masthead').remove();
    home.append(paper);
    workspace.remove();
    const lab=byId('lab-title');
    const labHeading=make('h2','',titles.get('home-lab'));
    labHeading.id=lab.id;
    lab.replaceWith(labHeading);
    // Tier selection belongs to the activity heading, like the other panel switches.
    const activityHead=query('#activities .section-head');
    activityHead.append(query('#catalog .ac-tier'));
    const footer=query('footer',paper);
    for (const id of ids){
      const section=byId(id);
      if(section!==home && section!==footer) footer.before(section);
      section.hidden=false;
      section.tabIndex=-1;
      sections.set(id,section);
    }
    renderOverview();
    // Preserve shared comparison links generated by the earlier tabbed view.
    showComparison(location.hash==='#asset-previews' ? 'asset-previews'
      : params.get('track')==='e2' || location.hash==='#api-selection' ? 'api-selection'
      : location.hash==='#apis' ? 'apis' : 'compare');
    [arena,byId('apis'),byId('atlas')].forEach(watchTiles);
    // A movie started in one section should not keep playing underneath the next.
    const playback=new IntersectionObserver(entries=>{
      for (const item of entries) if(!item.isIntersecting)
        item.target.querySelectorAll('video').forEach(v=>v.pause());
    });
    playback.observe(byId('explore'));
  }
  const sectionRail=make('nav','section-rail');
  function mountHeroActions(){
    const buttons=make('div','hero-actions');
    const explore=query('.cover-enter');
    explore.before(buttons);
    buttons.append(explore);
  }
  function mountNav(){
    mountHeroActions();
    sectionRail.setAttribute('aria-label',translate('章节导航','Section navigation'));
    sectionRail.hidden=true;
    ids.slice(1).forEach((id,index)=>{
      const link=makeLink(id);
      const title=titles.get(id);
      link.setAttribute('aria-label',title);
      link.replaceChildren(make('span','rail-number',String(index+1).padStart(2,'0')),make('span','rail-label',title));
      sectionRail.append(link);
    });
    topbar.parentElement.append(sectionRail);
    topLinks.setAttribute('role','navigation');
    topLinks.setAttribute('aria-label',translate('首页导航','Primary'));
    topLinks.replaceChildren(...ids.map(makeLink));
    byId('hamb').hidden=true;
    barMenu.hidden=false;
    barMenu.title=translate('全部栏目','Contents');
    barMenu.setAttribute('aria-label',barMenu.title);
    barMenu.onclick=()=>{
      const dialog=openDialog(barMenu.title,'<nav class="one-menu"></nav>','one-contents');
      const list=query('.one-menu',dialog);
      for(const id of ids){
        const link=makeLink(id);
        link.textContent=titles.get(id);
        link.insertAdjacentHTML('beforeend',icon('arrow-right',16));
        if(id===currentId) link.setAttribute('aria-current','location');
        link.addEventListener('click',()=>dialog.close());
        list.append(link);
      }
    };
    query('.cover-enter').onclick=()=>go('home-lab');
    query('.skip').onclick=()=>go('home-lab');
    const progress=make('div','reading-line');
    progress.setAttribute('aria-hidden','true');
    topbar.append(progress);
    // The brand leads home. Secondary links remain in the complete contents menu.
    const secondary=new Set(['home']);
    const priority=ids.slice(1).reverse();
    const links=new Map([...topLinks.children].map(el=>[el.hash.slice(1),el]));
    function fit(){
      if(small.matches){setFilters(false);return}
      for(const [id,link] of links)link.hidden=secondary.has(id);
      for(const id of priority){
        if(topLinks.scrollWidth<=topLinks.clientWidth+1)break;
        links.get(id).hidden=true;
      }
    }
    new ResizeObserver(fit).observe(query('.bar'));
    document.fonts.ready.then(fit);
    fit();
  }
  let scheduled=false;
  let inFlight=false;
  function focusLink(id){
    if(currentId===id)return;
    currentId=id;
    sectionRail.hidden=id==='home';
    sectionChanged(id==='compare'?comparisonView:id);
    byId('route').value=id;
    for(const link of [...navigationLinks,...topLinks.children,...sectionRail.children]){
      if(link.hash==='#'+id)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    barMenu.classList.toggle('in-index',id!=='home' && !!query('a[href="#'+id+'"]',topLinks)?.hidden);
  }
  function observeScroll(){
    if(scheduled)return;
    scheduled=true;
    requestAnimationFrame(()=>{
      scheduled=false;
      const barHeight=topbar.offsetHeight;
      const limit=barHeight+Math.min(innerHeight*.05,32);
      let current='home';
      for(const [id,section] of sections){
        const box=section.getBoundingClientRect();
        if(box.top<=limit && (id==='home'||box.bottom>barHeight+1))current=id;
        else if(box.bottom<=barHeight+1)continue;
        else break;
      }
      const max=document.documentElement.scrollHeight-innerHeight;
      if(scrollY>=max-2)current=ids.at(-1);
      // Keep the header transparent. Clip only the text that has scrolled
      // above the reading area so it never collides with the navigation.
      const paperTop=paper.getBoundingClientRect().top;
      const coverCut=Math.max(0,barHeight-heroCopy.getBoundingClientRect().top);
      topbar.classList.toggle('on-cover',paperTop>barHeight+1);
      heroCopy.style.clipPath=coverCut ? 'inset('+Math.min(coverCut,heroCopy.offsetHeight)+'px -10vw 0)' : '';
      paper.style.setProperty('--read-cut',Math.max(0,barHeight-paperTop)+'px');
      topbar.style.setProperty('--progress',String(Math.min(1,Math.max(0,scrollY/(max||1)))));
      focusLink(current);
    });
  }
  function go(id,write=true,fromSwitch=false){
    if(id==='rules'||id==='principles') id='partners';
    if(['scenes','library','findings'].includes(id)) { window.location.assign(new URL('physhome.html'+location.search+'#scenes',location.href)); return; }
    if(id==='partners'){
      byId(id).scrollIntoView({behavior:'instant',block:'center'});
      observeScroll();
      return;
    }
    if(!sections.has(id)&&!compareRoutes.has(id)) id='home';
    setFilters(false);
    if(write&&location.hash!=='#'+id){
      const u=new URL(location.href);
      if(id==='compare' && u.searchParams.get('track')==='e2'){
        for(const key of ['track','lineup','inspect','family','complete'])u.searchParams.delete(key);
      }
      u.hash=id;
      history.pushState(null,'',u);
    }
    if(compareRoutes.has(id))showComparison(id);
    const target=compareRoutes.has(id)?sections.get('compare'):byId(id);
    if(write&&!fromSwitch)target.focus({preventScroll:true});
    if(fromSwitch){observeScroll();return}
    const behavior=write&&!reduce.matches?'smooth':'instant';
    if(id==='home')window.scrollTo({top:0,behavior});
    else target.scrollIntoView({behavior,block:'start'});
    observeScroll();
  }
  function start(){
    // Old asset links sometimes also contain an explicit, unrelated section.
    if(params.get('atlas')==='assets'){
      const url=new URL(location.href);
      url.searchParams.delete('atlas');
      params.delete('atlas');
      if(!url.hash || url.hash==='#atlas')url.hash='asset-previews';
      history.replaceState(history.state,'',url);
    }
    mountSections();
    mountNav();
    document.title=translate('Phys3DBench · 三维资产与场景评测',englishTitle);
    window.addEventListener('scroll',observeScroll,{passive:true});
    window.addEventListener('resize',observeScroll,{passive:true});
    new ResizeObserver(observeScroll).observe(home);
    if('scrollRestoration' in history)history.scrollRestoration='manual';
    function restore(){
      if(inFlight)return;
      inFlight=true;
      requestAnimationFrame(()=>{inFlight=false;go(location.hash.slice(1)||'home',false)});
    }
    window.addEventListener('popstate',restore);
    window.addEventListener('hashchange',restore);
    let initial=location.hash.slice(1)||(params.has('atlas')?'atlas':defaultSection);
    if(params.get('track')==='e2' && (!location.hash||initial==='compare'||(initial==='apis'&&params.has('inspect')))) initial='api-selection';
    observeScroll();
    document.fonts.ready.then(()=>requestAnimationFrame(()=>go(initial,false)));
  }
  return {go,start};
};

// The montage changes source partway through playback. Use the presented
// frame's timestamp, and refresh immediately when the source or playhead moves.
window.mountTourSource = function(frame, video, clipAt, roomLabel) {
  const label = document.createElement('span');
  label.className = 'rf-source';
  const method = document.createElement('strong');
  const room = document.createElement('span');
  label.append(method,room);
  frame.append(label);
  const listeners = new AbortController();
  let pending = null;
  let current = null;
  label.hidden = true;
  function show(seconds) {
    const clip = clipAt(seconds);
    if (clip === current) return;
    current = clip;
    label.hidden = !clip?.method;
    if (label.hidden) return;
    method.textContent = clip.method;
    room.textContent = roomLabel(clip);
  }
  function cancel() {
    if (pending !== null) video.cancelVideoFrameCallback(pending);
    pending = null;
  }
  function refresh() { show(video.currentTime); }
  function request() {
    if (!video.requestVideoFrameCallback || pending !== null || video.paused) return;
    pending = video.requestVideoFrameCallback((_,meta)=>{
      pending = null;
      show(meta.mediaTime);
      request();
    });
  }
  function listen(event,handler) { video.addEventListener(event,handler,{signal:listeners.signal}); }
  listen('playing',request);
  listen('pause',()=>{cancel();refresh()});
  listen('seeking',refresh);
  listen('seeked',()=>{refresh();request()});
  listen('loadedmetadata',refresh);
  if (!video.requestVideoFrameCallback) listen('timeupdate',refresh);
  return {
    reset(){ cancel();show(0); },
    dispose(){ listeners.abort();cancel(); }
  };
};
