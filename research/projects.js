// Stable, relative links work locally and under GitHub Pages repository paths.
window.createProjectPages = function ({project, lang, text, icon}) {
  const q = selector => document.querySelector(selector);
  const documents = {
    benchmark: ['index.html','Phys3DBench'],
    physhome: ['physhome.html','PhysHome'],
    physasset: ['physasset.html','PhysAsset']
  };
  const localized = (page,params={},section='')=>{
    const url = new URL(documents[page][0],location.href);
    if(lang==='en') url.searchParams.set('lang','en');
    for (const [key,value] of Object.entries(params)) url.searchParams.set(key,value);
    url.hash=section;
    return url.href;
  };
  const compare = id=>localized('benchmark',{gallery:'assets',object:id,method:'O01'},'explore');
  const anchor = (label,href,cls='')=>{
    const a=document.createElement('a');
    a.textContent=label;
    a.href=href;
    if(cls)a.className=cls;
    return a;
  };
  // Only forward a legacy demo URL when it actually targets a moved panel.
  // The old single page could retain scene/model parameters on any section.
  function redirectLegacy(){
    const params=new URLSearchParams(location.search);
    const hash=location.hash.slice(1);
    const hasBenchmarkView=['board','gallery','track','activity','atlas'].some(key=>params.has(key));
    const hasScene=['scene','item','styleView','layout'].some(key=>params.has(key));
    let target;
    if((!hash||hash==='explore') && params.get('gallery')==='model') target='physasset';
    if(['scenes','library','findings'].includes(hash) || (!hash&&!hasBenchmarkView&&hasScene)) target='physhome';
    if(!target)return false;
    const next=new URL(documents[target][0],location.href);
    next.search=location.search;
    next.searchParams.delete('gallery');
    if(hash) next.hash=target==='physhome'?'scenes':'models';
    location.replace(next);
    return true;
  }
  function mountHeader(){
    const bar=q('.topbar .bar');
    const nav=document.createElement('nav');
    nav.className='project-nav';
    nav.setAttribute('aria-label',text('选择项目','Projects'));
    const mark=document.createElement('img');
    Object.assign(mark,{src:'research/logo.svg',width:29,height:30,alt:''});
    for(const [key,[,label]] of Object.entries(documents)){
      const a=anchor(label,localized(key));
      if(key==='benchmark')a.prepend(mark);
      if(key===project){
        a.setAttribute('aria-current','page');
        a.href=location.href;
        a.addEventListener('click',ev=>{
          if(ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey)return;
          ev.preventDefault();
          if(project==='benchmark')q('.top-links a[href="#home"]').click();
          else window.scrollTo({top:0});
        });
      }
      nav.append(a);
    }
    bar.querySelector('.brand')?.remove();
    bar.prepend(nav);
    const language=q('#lang');
    const short=document.createElement('span');
    short.className='short-lang';
    short.textContent=text('EN','中');
    if(project!=='benchmark'){
      language.innerHTML=icon('globe',16)+text('English','中文');
      language.setAttribute('aria-label',text('Switch to English','切换到中文'));
      language.onclick=()=>{
        const url=new URL(location.href);
        url.searchParams.set('lang',text('en','zh'));
        location.assign(url);
      };
      document.addEventListener('visibilitychange',()=>{
        if(document.hidden)document.querySelectorAll('video').forEach(video=>video.pause());
      });
    }
    const full=document.createElement('span');
    full.className='full-lang';
    full.append(...language.childNodes);
    language.append(full,short);
  }
  mountHeader();
  window.mountPaperAuthors?.(text);
  window.mountPaperInstitutionMarks?.(text);
  function methodPage({intro,title,sections,board,link}){
    const name=documents[project][1];
    document.title=name+' · '+title;
    q('meta[name=description]').content=intro;
    q('.project-heading p').textContent=intro;
    q('#'+sections[0][0]+' .section-head h2').textContent=sections[0][1];
    window.mountPaperMethod({project,name,text});

    q('.project-collection').previousElementSibling.querySelector('h2').textContent=sections[1][1];
    q('#partners').setAttribute('aria-label',text('机构','Institutions'));
    q('#partners .institution-sdu')?.setAttribute('alt',text('山东大学－乐聚具身交互智能联合实验室','SDU–Leju Joint Lab for Embodied Interactive Intelligence'));
    const nav=q('.top-links');
    nav.setAttribute('aria-label',text('本页导航','On this page'));
    sections=[['method',text('方法概览','Method')],...sections];
    for(const [id,label] of sections)nav.append(anchor(label,'#'+id));
    const result=anchor(link,localized('benchmark',{board,mode:'grid'},'leaderboard'),'project-results');
    result.insertAdjacentHTML('beforeend',icon('arrow-right',15));
    q('.bar .tools').prepend(result);
    const mobileLink=result.cloneNode(true);
    mobileLink.className='textlink mobile-results';
    q('.project-collection').previousElementSibling.append(mobileLink);
    // Keep the header transparent without letting the document scroll under its text.
    const top=q('.topbar'), paper=q('.paper');
    const panels=sections.map(([id])=>document.getElementById(id));
    function scrollState(){
      const cut=Math.max(0,top.offsetHeight-paper.getBoundingClientRect().top);
      paper.style.setProperty('--read-cut',cut+'px');
      const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-2;
      const active=atEnd ? panels.length-1 :
        panels.reduce((last,panel,i)=>panel.getBoundingClientRect().top<=top.offsetHeight+34?i:last,0);
      for (let i=0;i<panels.length;i++){
        if(i===active)nav.children[i].setAttribute('aria-current','location');
        else nav.children[i].removeAttribute('aria-current');
      }
    }
    window.addEventListener('scroll',scrollState,{passive:true});
    new ResizeObserver(scrollState).observe(paper);
    const params=new URLSearchParams(location.search);
    const deepLink = project==='physhome'
      ? ['scene','styleView','layout','pair','home','item'].some(key=>params.has(key))
      : params.has('model');
    const hash=location.hash || (deepLink?'#'+sections[1][0]:'');
    const section=sections.find(([id])=>'#'+id===hash);
    if(section)requestAnimationFrame(()=>document.getElementById(section[0]).scrollIntoView());
    scrollState();
  }

  function home({tabs,mountScenes,clips}){
    methodPage({
      title:text('住宅场景与交互','Residential scenes and interactions'),
      intro:text('固定家具布局，按日常活动布置物件，再检查各房间能否通行。','Keep furniture fixed, place objects for each activity and check that rooms stay connected.'),
      sections:[['scenes',text('场景交互','Scene experiments')],['tours',text('房间漫游','Room tours')]],
      board:'daily',link:text('场景评测','Scene results')
    });
    q('#scenes .section-head').insertAdjacentHTML('beforeend',tabs);
    q('#playground').insertAdjacentHTML('afterend',
      `<div class="under row"><button class="textlink" id="scene-link">${icon('link-2',16)}${text('复制演示链接','Copy demo link')}</button></div>`);
    window.addEventListener('open-activity',evt=>{
      location.assign(localized('benchmark',{activity:evt.detail},'activities'));
    });
    mountScenes();
    window.mountHomeTours(q('#tours .project-collection'),clips,lang);
    const visible=new IntersectionObserver(entries=>{
      for(const e of entries)if(!e.isIntersecting)e.target.querySelectorAll('video').forEach(v=>v.pause());
    });
    visible.observe(q('#playground'));
  }

  function asset({models,actions,picture,outcome,zoom,initialModel,writeQuery,renderModel}){
    methodPage({
      title:text('三维资产与动作','3D assets and actions'),
      intro:text('从照片和用途出发，定位部件的功能问题，局部修订后复测整件资产。','Start from a photo and intended use, isolate the faulty part, then retest the whole object after each edit.'),
      sections:[['models',text('三维模型','3D models')],['actions',text('逐件动作结果','Action results')]],
      board:'shared-geometry',link:text('资产评测','Asset results')
    });
    const host=q('#exhibit');
    const narrow=matchMedia('(max-width:810px)');
    function layout(){
      const playback=q('#exhibit .playbox');
      if(playback)host.querySelector(narrow.matches?'.studio':'.specs').after(playback);
    }
    narrow.addEventListener('change',layout);
    function show(id,initial=false){
      const model=models.find(item=>item.id===id);
      if(!model)return;
      const focus=host.contains(document.activeElement);
      renderModel(host,model,show);
      layout();
      if(!initial)writeQuery({model:id});
      if(focus)host.querySelector('.filmstrip [aria-pressed=true]').focus({preventScroll:true});
      const target=q('#model-actions');
      target.href='#asset-'+id;
      target.textContent=text('查看动作结果','View action results');
      target.insertAdjacentHTML('beforeend',icon('arrow-right',16));
    }
    const results=anchor('','#actions','textlink');
    results.id='model-actions';
    q('#models .section-head').append(results);
    const grid=q('#actions .project-collection');
    grid.classList.add('action-gallery');
    // Read the same per-action outcomes as the benchmark, including untested objects.
    for(const sample of actions.filter(item=>item.slot===1)){
      const id=sample.object;
      const name=sample.name[lang];
      const card=document.createElement('article');
      card.className='action-object';
      card.id='asset-'+id;
      const image=document.createElement('button');
      image.className='action-image';
      image.setAttribute('aria-label',text('放大','Enlarge')+' · '+name);
      const img=new Image();
      Object.assign(img,{loading:'lazy',alt:name,src:picture(id,'O01')});
      image.append(img);
      image.onclick=()=>zoom(img.src,'PhysAsset · '+name);
      const heading=document.createElement('h3');
      const link=anchor(name,compare(id));
      link.setAttribute('aria-label',name+' · '+text('对比各方法','Compare methods'));
      link.insertAdjacentHTML('beforeend',icon('arrow-right',16));
      heading.append(link);
      card.append(image,heading);
      for (const row of actions.filter(item=>item.object===id)){
        const test=document.createElement('div');
        test.className='action-test';
        const label=document.createElement('span');
        label.textContent=row.criterion[lang];
        test.append(label);
        test.insertAdjacentHTML('beforeend',outcome(row.outcomes.O01));
        card.append(test);
      }
      grid.append(card);
    }
    show(initialModel.id,true);
    const target=document.getElementById(location.hash.slice(1));
    if(target?.classList.contains('action-object'))requestAnimationFrame(()=>target.scrollIntoView());
  }
  return {home,asset,compare,redirectLegacy};
};
