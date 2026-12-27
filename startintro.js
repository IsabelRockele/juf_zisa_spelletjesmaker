(() => {
  const board = document.querySelector('.zisa-plank');
  if (!board) return;
  const controls = board.nextElementSibling;
  const [replay, sound] = controls.querySelectorAll('button');
  const music = controls.querySelector('audio');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'zisa-intro-gedempt';
  let muted = false, blocked = false, missing = false, run = 0, started = false;
  try { muted = localStorage.getItem(key) === '1'; } catch {}
  music.volume = 0.68;
  function labels() {
    replay.textContent = reduced.matches ? 'Deuntje afspelen' : 'Opnieuw afspelen';
    replay.hidden = reduced.matches && (muted || missing);
    sound.textContent = missing ? 'Geluid niet beschikbaar' : blocked ? 'Start met geluid' : muted ? 'Geluid uit' : 'Geluid aan';
    sound.disabled = missing;
    sound.setAttribute('aria-pressed',String(!muted && !blocked && !missing));
  }
  function stop() {
    ++run;
    music.pause();
    board.classList.remove('loopt');
  }
  function play() {
    stop();
    started = true;
    const id = run;
    if (!reduced.matches) {
      void board.offsetWidth;
      board.classList.add('loopt');
    }
    if (muted || missing) return;
    music.currentTime = 0;
    music.play().then(() => {
      if (id !== run) return;
      blocked = false;
      labels();
    }).catch(error => {
      if (id !== run) return;
      blocked = error.name === 'NotAllowedError';
      missing = !blocked;
      if (missing) stop();
      labels();
    });
  }
  music.addEventListener('error', () => { missing = true; stop(); labels(); });
  replay.addEventListener('click', play);
  sound.addEventListener('click', () => {
    muted = !(blocked || muted);
    blocked = false;
    try { localStorage.setItem(key, muted ? '1' : '0'); } catch {}
    if (muted) { ++run; music.pause(); } else play();
    labels();
  });
  board.querySelectorAll('i').forEach(letter => {
    for (let z=22;z>=0;--z) {
      const layer=document.createElement('b');
      layer.style.setProperty('--z',z);
      letter.append(layer);
    }
  });
  labels();
  controls.hidden = false;
  reduced.addEventListener('change', () => {stop(); labels();});
  function leave() { started = true; stop(); }
  window.addEventListener('pagehide',leave);
  document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
  document.addEventListener('click', e => {
    if (e.target.closest('.nav-btn, a[href], #logout, #ontdekLogout, .sidebar-help button, .category-back, .favorite-shortcut')) leave();
  }, true);
  document.querySelector('.tool-search')?.addEventListener('input',leave);
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && started) stop();
  }).observe(board);
  const ready = () => {
    if (started || document.hidden || !board.offsetWidth || getComputedStyle(board).visibility !== 'visible') return;
    started = true;
    if (!reduced.matches) play();
  };
  function begin() {
    const watcher = new MutationObserver(() => {
      ready();
      if (started) watcher.disconnect();
    });
    ready();
    if (!started && board.offsetWidth) {
      watcher.observe(document.documentElement,{attributes:true,attributeFilter:['style','class']});
      watcher.observe(document.head,{childList:true});
      setTimeout(()=>watcher.disconnect(),15000);
    }
  }
  if (document.readyState === 'complete') begin();
  else window.addEventListener('load',begin,{once:true});
})();
