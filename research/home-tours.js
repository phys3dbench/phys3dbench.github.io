(() => {
  const mounted = new WeakMap();
  const rooms = {
    living: ['客厅', 'Living room'],
    dining: ['餐厅', 'Dining room'],
    kitchen: ['厨房', 'Kitchen'],
    bedroom: ['卧室', 'Bedroom'],
    bathroom: ['浴室', 'Bathroom']
  };
  const base = 'research/room-films/';

  window.mountHomeTours = function (host, clips, lang) {
    mounted.get(host)?.();
    const tours = clips.filter(clip => clip.method === 'PhysHome' && clip.src && clip.poster);
    if (!tours.length) return () => {};

    const english = lang === 'en';
    const roomName = clip => rooms[clip.room]?.[english ? 1 : 0] || clip.room;
    const root = document.createElement('div');
    root.className = 'home-tours';
    root.innerHTML = `
      <div class="home-tour-frame">
        <video controls playsinline preload="none"></video>
        <span class="rf-source"><strong>PhysHome</strong><span></span></span>
      </div>
      <div class="home-tour-rooms" role="group"></div>`;
    const video = root.querySelector('video');
    const label = root.querySelector('.rf-source span');
    const list = root.querySelector('.home-tour-rooms');
    list.setAttribute('aria-label', english ? 'Choose a room' : '选择房间');
    let current;

    function select(clip) {
      if (clip === current) return;
      video.pause();
      current = clip;
      label.textContent = roomName(clip);
      video.setAttribute('aria-label', 'PhysHome · ' + roomName(clip));
      video.poster = base + clip.poster;
      video.src = base + clip.src;
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', tours[i] === clip));
    }

    const buttons = tours.map(clip => {
      const button = document.createElement('button');
      button.type = 'button';
      const preview = document.createElement('img');
      preview.alt = '';
      preview.loading = 'lazy';
      preview.src = base + clip.poster;
      button.append(preview, roomName(clip));
      button.addEventListener('click', () => select(clip));
      list.append(button);
      return button;
    });
    select(tours[0]);
    host.replaceChildren(root);

    const pause = () => video.pause();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause();
    });
    observer.observe(video);
    const events = new AbortController();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pause();
    }, { signal: events.signal });
    window.addEventListener('pagehide', pause, { signal: events.signal });

    function dispose() {
      if (mounted.get(host) !== dispose) return;
      mounted.delete(host);
      events.abort();
      observer.disconnect();
      pause();
      video.removeAttribute('src');
      video.load();
      root.remove();
    }
    mounted.set(host, dispose);
    return dispose;
  };
})();
