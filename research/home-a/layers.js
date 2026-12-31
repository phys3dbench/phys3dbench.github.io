// Keep the styled HomeWorld A layer study separate from the recorded Enrich run.
// Both sources reuse the site's side-by-side view, slider, auto-play and zoom.
window.mountHomeLayers = ({host,t,update,toggle,archive,labels,picture,mount}) => {
  const home = [
    {id:'ha-dining',zh:'餐桌',en:'Dining table'},
    {id:'ha-coffee',zh:'茶几',en:'Coffee table'},
    {id:'ha-living',zh:'客厅',en:'Living room'}
  ];
  const requested = new URLSearchParams(location.search).get('pair');
  const oldId = id => id==='ha-living' ? 'altliving' : id.slice(3);
  const homeId = id => id==='altliving' ? 'ha-living' : 'ha-'+id;
  let dispose;
  function show(id) {
    dispose?.();
    const recorded = archive.some(v=>v.id===id);
    const views = recorded ? home.map(h=>archive.find(v=>v.id===oldId(h.id))) : home;
    const current = views.find(v=>v.id===id) || views[0];
    const captions = recorded ? labels :
      [t('隐藏摆件','Objects hidden'),t('完整布置','Full layout')];
    const url = recorded ? picture :
      (view,right)=>'research/home-a/'+view.id.slice(3)+(right?'-after.webp':'-before.webp');
    dispose = mount(host,views,current,captions,url);
    const toolbar = host.querySelector('.pair-toolbar');
    toolbar.insertAdjacentHTML('afterbegin',toggle('layer-source',[
      ['home',t('新中式 · 物件分层','Home A · Layers')],
      ['run',t('Enrich 原始记录','Enrich · Original run')]
    ],recorded?'run':'home',t('对照来源','Comparison source')));
    toolbar.querySelector('.layer-source').onclick = ev => {
      const choice = ev.target.closest('button[data-key]');
      if (!choice || choice.getAttribute('aria-pressed')==='true') return;
      const from = toolbar.querySelector('.pair-set [aria-pressed=true]').dataset.key;
      const next = recorded ? homeId(from) : oldId(from);
      update({pair:next});
      show(next);
      host.querySelector('.layer-source [aria-pressed=true]').focus({preventScroll:true});
    };
  }
  show(requested);
  return ()=>dispose?.();
};
