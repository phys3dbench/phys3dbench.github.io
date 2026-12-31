/* One camera pair is shown at a time. All photos are web derivatives. */
(() => {
  const base = new URL('media/', document.currentScript.src);
  const frames = [
    ['wide',    '全屋', 'Home', '三居室', 'Three bedrooms'],
    ['balcony', '阳台', 'Balcony', '晾晒 · 火车', 'Drying · Trains'],
    ['lounge',  '客厅', 'Lounge', '叠衣 · 积木', 'Folding · Blocks'],
    ['guest',   '客卧', 'Bedroom', '熨衣 · 阅读', 'Ironing · Books'],
    ['dining',  '餐厅', 'Dining', '分类 · 下棋', 'Sorting · Chess']
  ];
  // Coordinates are percentages of the shared 16:9 camera.
  const spots = {balcony:[18.1,85], lounge:[25.7,62], guest:[52.4,38.1], dining:[43.7,66]};
  const actions = ['laundry','compare','play'];
  const icons = {
    mark:'<path d="M2 9 12 3l10 6v8l-10 5-10-5Zm0 0 10 5 10-5M12 14v8M7 11.5V6m10 5.5V6M7 6l10 5.5"/>',
    laundry:'<path d="M3 10h18l-2 10H5ZM7 10l3-6m7 6-3-6m-5 10v2m6-2v2"/>',
    play:'<path d="M3 13h8v8H3Zm11 0h7v8h-7Zm-7-3 5-7 5 7Z"/>',
    compare:'<path d="M12 2v20M9 5H4v14h5m6-14h5v14h-5"/>',
    handle:'<path d="m8 8-4 4 4 4m8-8 4 4-4 4"/>',
    auto:'<path d="M3 10V5m0 0h5M3 5l3 2a8 8 0 0 1 14 2M21 14v5m0 0h-5m5 0-3-2a8 8 0 0 1-14-2"/>',
    pause:'<path d="M8 5v14m8-14v14" stroke-width="3"/>',
    film:'<path d="M7 4.4a1 1 0 0 1 1.5-.9l12 7.6a1 1 0 0 1 0 1.8l-12 7.6a1 1 0 0 1-1.5-.9Z" fill="currentColor"/>',
    stop:'<rect x="5" y="5" width="14" height="14" rx="1.4" fill="currentColor"/>',
    open:'<path d="M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5"/>',
    close:'<path d="M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4"/>',
    globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>'
  };
  const icon = key => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+icons[key]+'</svg>';
  const clamp = x => Math.max(0, Math.min(100, x));
  const valid = key => frames.some(([id]) => id===key);

  // Use the benchmark's language and URL writer. The standalone view has its own URL.
  window.mountStyledScene = (host,lang,writeState) => {
    const params = new URLSearchParams(location.search);
    const widget = window.mountStyledHome(host,{
      lang,compact:true,video:true,
      view:params.get('styleView'),mode:params.get('layout'),
      onChange:({view,mode})=>writeState({
        styleView:view==='wide'?'':view,
        layout:mode==='compare'?'':mode
      })
    });
    return widget.destroy;
  };

  window.mountStyledHome = (host, options={}) => {
    const root = document.createElement('section');
    const files = options.media ? new URL(String(options.media).replace(/\/?$/, '/'),document.baseURI) : base;
    const videoURL = options.video===true ? new URL('tour.mp4',files) : options.video;
    const cameraPoints = options.spots || spots;
    const src = (scene,key) => new URL(scene+'-'+key+'.webp',files).href;
    const abort = new AbortController();
    const on = (target,type,fn) => target.addEventListener(type,fn,{signal:abort.signal});
    const notify = () => options.onChange?.({lang,view,mode:inFilm?'film':mode});
    let lang = options.lang==='en'?'en':'zh';
    let view = valid(options.view) ? options.view : 'wide';
    let mode = actions.includes(options.mode) ? options.mode : 'compare';
    let position = view==='wide'?35:50;
    let frameId=0, request=0, pointer=null, playing=false, inFilm=false;
    const t=(zh,en)=>lang==='zh'?zh:en;
    const modeText=key=>({laundry:t('洗衣日','Laundry day'), compare:t('对照','Compare'),play:t('亲子游戏','Family play')})[key];
    root.className='psh';
    root.toggleAttribute('data-compact',!!options.compact);
    root.innerHTML=`
      <div class="psh-bar">
        <h3 class="psh-title">${icon('mark')}<b>PhysHome</b><i></i><span></span></h3>
        <select class="psh-camera">
          ${frames.map(([key])=>`<option value="${key}"></option>`).join('')}
        </select>
        <div class="psh-modes" role="group">
          ${actions.map(key=>`<button type="button" data-mode="${key}">${icon(key)}<span></span></button>`).join('')}
        </div>
        <div class="psh-tools">
          <button type="button" class="psh-auto"></button>
          <button type="button" class="psh-video" ${videoURL?'':'hidden'}></button>
          <button type="button" class="psh-zoom"></button>
          <button type="button" class="psh-lang" ${options.compact?'hidden':''}></button>
        </div>
      </div>
      <div class="psh-body">
        <div class="psh-stage">
          <div class="psh-pair"></div>
          <div class="psh-slider" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="100">
            <div class="psh-seam"><span>${icon('handle')}</span></div>
          </div>
          <div class="psh-tag" data-side="laundry"></div>
          <div class="psh-tag" data-side="play"></div>
          <div class="psh-dots">${frames.slice(1).map(([key])=>`<button type="button" data-spot="${key}" class="psh-dot"><span></span></button>`).join('')}</div>
          <video hidden playsinline muted controls preload="none" controlslist="nodownload"></video>
          <div class="psh-status" role="status" hidden></div>
        </div>
        <div class="psh-rail" role="group">${frames.map(([key])=>`
          <button type="button" data-view="${key}" class="psh-view">
            <span class="psh-thumb"><img alt="" loading="lazy" decoding="async"></span>
            <span class="psh-name"><b></b><small></small></span>
          </button>`).join('')}
        </div>
      </div>`;
    host.replaceChildren(root);
    const find=selector=>root.querySelector(selector);
    const pair=find('.psh-pair'),slider=find('.psh-slider'),dots=find('.psh-dots');
    const stage=find('.psh-stage'),film=find('video'),status=find('.psh-status');
    const camera=find('.psh-camera'),auto=find('.psh-auto'),video=find('.psh-video'),zoom=find('.psh-zoom'),language=find('.psh-lang');
    const views=Array.from(root.querySelectorAll('.psh-view'));
    const buttons=Array.from(root.querySelectorAll('[data-mode]'));
    const tags=Array.from(root.querySelectorAll('.psh-tag'));
    const expanded=()=>document.fullscreenElement===root || root.classList.contains('psh-expand');

    function updateZoom(){
      zoom.innerHTML=icon(expanded()?'close':'open');
      zoom.setAttribute('aria-label',expanded()?t('退出全屏','Exit full screen'):t('全屏','Full screen'));
    }
    function updatePosition(x){
      const ratio=clamp(x);
      root.style.setProperty('--mix',ratio+'%');
      slider.setAttribute('aria-valuenow',Math.round(ratio));
      slider.setAttribute('aria-valuetext',modeText('laundry')+' '+Math.round(ratio)+'%, '+modeText('play')+' '+(100-Math.round(ratio))+'%');
      tags[0].hidden = inFilm || mode!=='compare' || ratio<13;
      tags[1].hidden = inFilm || mode!=='compare' || ratio>87;
    }
    function updateButtons(){
      buttons.forEach(btn=>btn.setAttribute('aria-pressed',!inFilm && mode===btn.dataset.mode));
      camera.value=view;
      views.forEach(btn=>{
        btn.setAttribute('aria-pressed',!inFilm && view===btn.dataset.view);
        const thumb=btn.querySelector('img');
        const url=src(mode==='laundry'?'laundry':'play',btn.dataset.view);
        if(thumb.src!==url)thumb.src=url;
      });
      auto.innerHTML=icon(playing?'pause':'auto')+'<span>'+(playing?t('暂停','Pause'):t('自动','Auto'))+'</span>';
      auto.setAttribute('aria-label',playing?t('暂停对照','Pause comparison'):t('自动对照','Auto compare'));
      auto.setAttribute('aria-pressed',String(playing));
      video.innerHTML=icon(inFilm?'stop':'film')+'<span>'+(inFilm?t('返回','Back'):t('短片','Film'))+'</span>';
      video.setAttribute('aria-label',inFilm?t('返回对照','Return to images'):t('播放短片','Play film'));
      video.setAttribute('aria-pressed',String(inFilm));
      slider.hidden=inFilm || mode!=='compare';
      dots.hidden=inFilm || view!=='wide' || playing;
      film.hidden=!inFilm;
      camera.disabled=inFilm;
      pair.hidden=inFilm;
      updatePosition(mode==='compare'?position:mode==='laundry'?100:0);
    }
    function setLanguage(next, emit=true){
      lang=next==='en'?'en':'zh';
      root.lang=lang==='en'?'en':'zh-CN';
      const title=t('一宅两景','One home, two days');
      root.setAttribute('aria-label','PhysHome · '+title);
      find('.psh-title span').textContent=title;
      find('.psh-modes').setAttribute('aria-label',t('场景布置','Arrangement'));
      find('.psh-rail').setAttribute('aria-label',t('机位','Camera'));
      camera.setAttribute('aria-label',t('机位','Camera'));
      slider.setAttribute('aria-label',t('场景分界','Split position'));
      film.setAttribute('aria-label','PhysHome · '+title);
      language.innerHTML=icon('globe')+t('English','中文');
      for (const button of buttons) button.querySelector('span').textContent=modeText(button.dataset.mode);
      for (const tag of tags) tag.innerHTML=icon(tag.dataset.side)+modeText(tag.dataset.side);
      frames.forEach(([key,zh,en,descZh,descEn],i)=>{
        const label=t(zh,en),btn=views[i],dot=find('[data-spot="'+key+'"]');
        btn.querySelector('b').textContent=label;
        camera.options[i].textContent=label;
        btn.querySelector('small').textContent=t(descZh,descEn);
        if(dot){
          dot.querySelector('span').textContent=label;
          const xy=cameraPoints[key];
          dot.hidden=!xy;
          if(xy){dot.style.setProperty('--x',xy[0]+'%');dot.style.setProperty('--y',xy[1]+'%');}
        }
      });
      for(const img of pair.children) img.alt=getAlt(img.dataset.scene);
      updateButtons();updateZoom();if(emit)notify();
    }
    function getAlt(scene){
      const row=frames.find(([key])=>key===view);
      return t(row[1],row[2])+' · '+modeText(scene);
    }
    function pause(){
      cancelAnimationFrame(frameId);
      if (playing){playing=false;updateButtons()}
    }
    function begin(){
      if(playing){pause();return}
      select('compare');
      playing=true;updateButtons();
      const start=performance.now()-Math.acos((50-position)/55)*1350;
      function step(time) {
        position=clamp(50-55*Math.cos((time-start)/1350));
        updatePosition(position);
        frameId=requestAnimationFrame(step);
      }
      frameId=requestAnimationFrame(step);
    }
    function stopMovie(){
      if(!inFilm)return;
      inFilm=false;
      film.pause();status.hidden=true;
    }
    function toggleFilm(){
      openFilmOnEntry=false;
      if(!videoURL)return;
      pause();
      if(inFilm)stopMovie();
      else {
        inFilm=true;status.hidden=true;
        if(!film.src||film.error)film.src=videoURL;
        film.play().catch(()=>{ if(inFilm && film.error) showFailure(toggleFilm) });
      }
      updateButtons();notify();
    }
    function showFailure(retry){
      status.hidden=false;
      status.innerHTML='<button type="button">'+t('重新加载','Reload')+'</button>';
      status.querySelector('button').onclick=()=>{status.hidden=true;retry()};
    }
    function select(next){
      if(!actions.includes(next))return;
      openFilmOnEntry=false;
      pause();stopMovie();
      if((mode===next && mode==='compare') || position<8 || position>92)position=view==='wide'?35:50;
      mode=next;
      updateButtons();notify();
    }
    async function setView(key,emit=true){
      if(!valid(key))return;
      if(emit)openFilmOnEntry=false;
      pause();stopMovie();
      if(view!==key)position=key==='wide'?35:50;
      view=key;
      const ticket=++request;
      const images=['play','laundry'].map(scene=>{
        const img=new Image();
        img.dataset.scene=scene;
        img.src=src(scene,key);
        img.alt=getAlt(scene);
        img.draggable=false;
        return img;
      });
      updateButtons();if(emit)notify();
      stage.setAttribute('aria-busy','true');status.hidden=true;
      try{
        await Promise.all(images.map(img=>img.decode()));
        if(request!==ticket)return;
        stage.dataset.view=key;
        pair.replaceChildren(...images);
      }catch{
        if(request===ticket && !inFilm)showFailure(()=>setView(key));
      }finally{
        if(request===ticket)stage.setAttribute('aria-busy','false');
      }
    }
    function move(ev){
      const r=slider.getBoundingClientRect();
      position=clamp(100*(ev.clientX-r.left)/r.width);
      updatePosition(position);
    }
    on(slider,'pointerdown',ev=>{
      if(!ev.isPrimary||ev.button!==0)return;
      pause();
      pointer=ev.pointerId;
      slider.setPointerCapture(pointer);
      move(ev);
    });
    on(slider,'pointermove',ev=>{if(pointer===ev.pointerId)move(ev)});
    on(slider,'lostpointercapture',()=>{pointer=null});
    on(slider,'keydown',ev=>{
      const keys={Home:0,End:100,ArrowRight:position+2,ArrowLeft:position-2,ArrowUp:position+2,ArrowDown:position-2};
      if(Object.hasOwn(keys,ev.key)){ev.preventDefault();pause();position=clamp(keys[ev.key]);updatePosition(position)}
    });
    on(camera,'change',()=>setView(camera.value));
    on(auto,'click',begin);
    on(video,'click',toggleFilm);
    on(language,'click',()=>setLanguage(lang==='en'?'zh':'en'));
    on(film,'ended',toggleFilm);
    on(film,'error',()=>{if(inFilm)showFailure(()=>{stopMovie();toggleFilm()})});
    on(document,'visibilitychange',()=>{if(document.hidden){pause();film.pause()}});
    on(zoom,'click',async()=>{
      if(document.fullscreenElement===root){await document.exitFullscreen();return}
      if(!expanded()&&document.fullscreenEnabled){
        try{await root.requestFullscreen();return}catch{}
      }
      root.classList.toggle('psh-expand');updateZoom();
    });
    on(document,'fullscreenchange',updateZoom);
    on(document,'keydown',ev=>{if(ev.key==='Escape'&&root.classList.contains('psh-expand')){root.classList.remove('psh-expand');updateZoom()}});
    for(const btn of buttons)on(btn,'click',()=>select(btn.dataset.mode));
    views.forEach(btn=>{
      const key=btn.dataset.view;
      const dot=find('[data-spot="'+key+'"]');
      on(btn,'click',()=>setView(key));
      if(!dot)return;
      on(dot,'click',()=>{
        setView(key);
        (expanded()?camera:btn).focus({preventScroll:true});
        btn.classList.remove('psh-lit');
      });
      for(const [a,b] of [[btn,dot],[dot,btn]]){
        on(a,'pointerenter',()=>b.classList.add('psh-lit'));
        on(a,'pointerleave',()=>b.classList.remove('psh-lit'));
      }
    });
    // The host scrolls to #scenes after mounting. Start a shared film link
    // only on first entry, so the page's offscreen pause cannot cancel it.
    let openFilmOnEntry=options.mode==='film' && !!videoURL;
    const observer=new IntersectionObserver(entries=>{
      const entry=entries[entries.length-1];
      if(!entry.isIntersecting){pause();film.pause();return}
      if(openFilmOnEntry)toggleFilm();
    });
    setLanguage(lang,false);
    setView(view,false);
    if(!openFilmOnEntry)notify();
    observer.observe(root);
    return {
      setLanguage,setView,setMode:select,
      destroy(){
        request++;pause();stopMovie();observer.disconnect();abort.abort();
        if(document.fullscreenElement===root)document.exitFullscreen();
        film.removeAttribute('src');film.load();root.remove();
      }
    };
  };
})();
