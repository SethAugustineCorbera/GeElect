/* =========================================================
   Corbera-GELECT  -  portfolio behaviour
   ========================================================= */

document.documentElement.classList.add('js');


/* ---------- 1. MOBILE MENU ---------- */
function setupMobileMenu() {
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  if (!toggle || !links) return;

  function setMenu(isOpen) {
    links.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  }

  toggle.addEventListener('click', function () {
    setMenu(!links.classList.contains('open'));
  });

  links.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  document.addEventListener('click', function (e) {
    if (!links.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });
}


/* ---------- 2. READING PROGRESS BAR ---------- */
function setupProgress() {
  var bar = document.querySelector('#progress span');
  if (!bar) return;

  var ticking = false;
  function update() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    bar.style.transform = 'scaleX(' + ratio + ')';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
}


/* ---------- 3. HIGHLIGHT CURRENT SECTION ---------- */
/* sliding bubble of the phone nav bar */
var bubbleFromScroll = '0';
function setBubble(i) {
  var nav = document.getElementById('bottomNav');
  if (nav) nav.style.setProperty('--i', i);
}

/* the footer is short, so it never reaches the middle of the screen: at the very bottom of the page, treat it as "About" */
function atPageBottom() {
  return window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 6;
}

function setupBottomNav() {
  window.addEventListener('scroll', function () {
    setBubble(atPageBottom() ? '4' : bubbleFromScroll);
  }, { passive: true });
  document.querySelectorAll('.bottom-nav a[data-i]').forEach(function (a) {
    a.addEventListener('click', function () { setBubble(a.getAttribute('data-i')); });
  });
}

function setupActiveLink() {
  var links = document.querySelectorAll('.nav-links a, .bottom-nav a');
  var sections = document.querySelectorAll('main > section[id], footer[id]');
  if (!links.length || !sections.length || !('IntersectionObserver' in window)) return;

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      /* the header and progress bar take on the look of the section on screen */
      var theme = entry.target.getAttribute('data-theme');
      if (theme) document.body.setAttribute('data-theme', theme);
      links.forEach(function (a) {
        var current = a.getAttribute('href') === '#' + entry.target.id;
        if (current && a.hasAttribute('data-i')) { bubbleFromScroll = a.getAttribute('data-i'); if (!atPageBottom()) setBubble(bubbleFromScroll); }
        a.classList.toggle('is-active', current);
        if (current) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  sections.forEach(function (s) { observer.observe(s); });
}


/* ---------- 4b. AUTO REVEAL ----------
   Gives the cover, contents cards and footer the same scroll entrance as the
   rest of the page, with a small stagger between neighbours. */
function setupAutoReveal() {
  var groups = [
    '.cover-meta, .cover-title .line, .cover-sub, .cover-actions, .cover-figure',
    '.contents-head, .toc-card',
    '.credits-photo, .credits > div:last-child > *, .footer-bar'
  ];
  groups.forEach(function (sel) {
    var n = 0, lastParent = null;
    document.querySelectorAll(sel).forEach(function (el) {
      if (el.classList.contains('reveal') || el.closest('.reveal')) return;
      if (el.parentNode !== lastParent) { n = 0; lastParent = el.parentNode; }
      el.classList.add('reveal');
      el.style.setProperty('--d', Math.min(n, 6) * 0.09 + 's');
      n++;
    });
  });
}


/* ---------- 4. REVEAL ON SCROLL ---------- */
function setupReveal() {
  var items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      /* play the entrance every time the block scrolls into view, and reset
         once it is off screen so it can play again on the way back */
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
      } else {
        entry.target.classList.remove('is-in');
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

  items.forEach(function (el) { observer.observe(el); });
}


/* ---------- 5. IMAGE SLOTS ----------
   Each figure.shot expects a picture in assets/images/.
   If the file is not there yet, show a clear "add your picture" slot. */
function setupImageSlots() {
  document.querySelectorAll('.shot').forEach(function (fig) {
    var img = fig.querySelector('img');
    if (!img) return;

    function markEmpty() { fig.classList.add('is-empty'); }

    if (img.complete && img.naturalWidth === 0) markEmpty();
    img.addEventListener('error', markEmpty);
    img.addEventListener('load', function () { fig.classList.remove('is-empty'); });
  });
}


/* ---------- 6. TABS (Panabo analysis) ---------- */
function setupTabs() {
  document.querySelectorAll('[data-tabs]').forEach(function (group) {
    var tabs = Array.prototype.slice.call(group.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });

    function select(index, focus) {
      tabs.forEach(function (tab, i) {
        var on = i === index;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        if (panels[i]) panels[i].hidden = !on;
      });
      if (focus) tabs[index].focus();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { group.classList.add('is-touched'); select(i, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') next = 0;
        if (e.key === 'End') next = tabs.length - 1;
        if (next !== null) { e.preventDefault(); group.classList.add('is-touched'); select(next, true); }
      });
    });

    select(0, false);
  });
}


/* ---------- 7. AUDIO PLAYERS (Music) ----------
   Each [data-player] holds a plain <audio controls>. Without JS that is
   what people see. With JS it becomes a custom player: play/pause button,
   seek bar, a shared volume control, and the record on the left spins
   while the song plays. Only one song plays at a time. */
function setupPlayers() {
  var boxes = document.querySelectorAll('[data-player]');
  if (!boxes.length) return;

  var ICON_PLAY = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  var ICON_PAUSE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';
  var ICON_VOL = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var ICON_MUTE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  var all = [];      /* audio elements */
  var ui = [];       /* per-player controls that follow the shared volume */
  var volume = 0.8;
  var muted = false;

  try {
    var saved = parseFloat(window.localStorage.getItem('portfolio-volume'));
    if (saved >= 0 && saved <= 1) volume = saved;
  } catch (e) { /* storage blocked: keep the default */ }

  /* iPhones ignore volume set from a page (they use the hardware buttons),
     so the volume control is hidden there instead of doing nothing. */
  var canSetVolume = (function () {
    try { var t = new Audio(); t.volume = 0.5; return t.volume === 0.5; } catch (e) { return false; }
  })();

  function fmt(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var m = Math.floor(t / 60), sec = Math.floor(t % 60);
    return m + ':' + (sec < 10 ? '0' : '') + sec;
  }

  function applyVolume() {
    var pct = Math.round(volume * 100);
    var silent = muted || volume === 0;
    all.forEach(function (a) { a.volume = volume; a.muted = silent; });
    ui.forEach(function (u) {
      u.slider.value = pct;
      u.slider.style.setProperty('--pct', (silent ? 0 : pct) + '%');
      u.slider.setAttribute('aria-valuetext', silent ? 'Muted' : pct + ' percent');
      u.mute.innerHTML = silent ? ICON_MUTE : ICON_VOL;
      u.mute.setAttribute('aria-label', silent ? 'Unmute' : 'Mute');
      if (u.btn) u.btn.innerHTML = silent ? ICON_MUTE : ICON_VOL;
      u.pct.textContent = silent ? 'Muted' : pct + '%';
    });
  }

  function saveVolume() {
    try { window.localStorage.setItem('portfolio-volume', String(volume)); } catch (e) { /* ignore */ }
  }

  boxes.forEach(function (box) {
    var audio = box.querySelector('audio');
    if (!audio) return;
    var title = box.getAttribute('data-title') || 'song';
    var artist = (box.getAttribute('data-artist') || '').replace(/&[a-z]+;/g, '');
    var guess = parseFloat(box.getAttribute('data-duration')) || 0;
    var row = box.closest('li') || box;
    var disc = row.querySelector('.disc');

    audio.removeAttribute('controls');
    audio.preload = 'none';
    box.classList.add('is-custom', 'is-fresh');
    if (!canSetVolume) box.classList.add('no-volume');

    /* play / pause */
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'player-btn';

    function setButton(playing) {
      btn.innerHTML = (playing ? ICON_PAUSE : ICON_PLAY) + '<span class="lbl">' + (playing ? 'Pause' : 'Play') + '</span>';
      btn.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + title + (artist ? ' by ' + artist : ''));
    }
    setButton(false);

    /* seek bar + time */
    var bar = document.createElement('div');
    bar.className = 'player-bar';

    var seek = document.createElement('input');
    seek.type = 'range';
    seek.className = 'player-seek';
    seek.min = 0; seek.max = 1000; seek.value = 0; seek.step = 1;
    seek.setAttribute('aria-label', 'Seek ' + title);

    var time = document.createElement('span');
    time.className = 'player-time';
    time.textContent = '0:00 / ' + fmt(guess);

    bar.appendChild(seek);
    bar.appendChild(time);

    /* volume: a small speaker button on the right that opens a slider.
       It only shows while this song is playing. */
    var volWrap = document.createElement('div');
    volWrap.className = 'vol-wrap';

    var volBtn = document.createElement('button');
    volBtn.type = 'button';
    volBtn.className = 'vol-toggle';
    volBtn.setAttribute('aria-label', 'Volume');
    volBtn.setAttribute('aria-expanded', 'false');

    var pop = document.createElement('div');
    pop.className = 'vol-pop';
    pop.hidden = true;

    var mute = document.createElement('button');
    mute.type = 'button';
    mute.className = 'vol-mute';

    var slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'player-seek player-volume';
    slider.min = 0; slider.max = 100; slider.step = 1;
    slider.setAttribute('aria-label', 'Volume');

    var pctText = document.createElement('span');
    pctText.className = 'vol-pct';

    pop.appendChild(mute);
    pop.appendChild(slider);
    pop.appendChild(pctText);
    volWrap.appendChild(volBtn);
    volWrap.appendChild(pop);
    bar.appendChild(volWrap);

    function closePop() { pop.hidden = true; volBtn.setAttribute('aria-expanded', 'false'); }
    volBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = pop.hidden;
      document.querySelectorAll('.vol-pop').forEach(function (p) { p.hidden = true; });
      document.querySelectorAll('.vol-toggle').forEach(function (b2) { b2.setAttribute('aria-expanded', 'false'); });
      pop.hidden = !open;
      volBtn.setAttribute('aria-expanded', String(open));
    });
    pop.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', closePop);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePop(); });

    box.appendChild(btn);
    box.appendChild(bar);

    all.push(audio);
    ui.push({ slider: slider, mute: mute, btn: volBtn, pct: pctText });

    function total() { return isFinite(audio.duration) && audio.duration > 0 ? audio.duration : guess; }
    function paint() {
      var d = total();
      var ratio = d ? Math.min(1, audio.currentTime / d) : 0;
      seek.value = Math.round(ratio * 1000);
      seek.style.setProperty('--pct', (ratio * 100).toFixed(1) + '%');
      time.textContent = fmt(audio.currentTime) + ' / ' + fmt(d);
    }

    function toggle() {
      box.classList.remove('is-error');
      if (audio.paused) {
        all.forEach(function (o) { if (o !== audio) o.pause(); });
        var p = audio.play();
        if (p && p.catch) p.catch(function () { box.classList.add('is-error'); });
      } else {
        audio.pause();
      }
    }

    btn.addEventListener('click', toggle);
    if (disc) {
      disc.addEventListener('click', toggle);
      disc.setAttribute('title', 'Click the record to play or pause');
    }

    seek.addEventListener('input', function () {
      var d = total();
      if (d) { audio.currentTime = (seek.value / 1000) * d; paint(); }
    });

    slider.addEventListener('input', function () {
      volume = slider.value / 100;
      if (volume > 0) muted = false;
      applyVolume();
      saveVolume();
    });
    mute.addEventListener('click', function () {
      if ((muted || volume === 0)) { muted = false; if (volume === 0) volume = 0.5; }
      else { muted = true; }
      applyVolume();
      saveVolume();
    });

    audio.addEventListener('play', function () {
      row.classList.add('is-playing');
      setButton(true);
      current = audio;
      currentInfo = { title: title, artist: artist, cover: row.querySelector('.track-art') };
      nowShow(true);
      /* once anyone has pressed play, stop the attention pulse everywhere */
      document.querySelectorAll('.player.is-fresh').forEach(function (b) { b.classList.remove('is-fresh'); });
    });
    function stopped(ended) {
      closePop();
      row.classList.remove('is-playing');
      setButton(false);
      if (audio !== current) return;
      /* a paused song keeps its disc so it can be resumed; a finished one is dismissed */
      if (ended) nowHide(); else nowShow(false);
    }
    audio.addEventListener('pause', function () { stopped(audio.ended); });
    audio.addEventListener('ended', function () { stopped(true); audio.currentTime = 0; paint(); });
    audio.addEventListener('timeupdate', function () { paint(); if (audio === current) panelPaint(); });
    audio.addEventListener('loadedmetadata', function () { paint(); if (audio === current) panelPaint(); });
    audio.addEventListener('error', function () { stopped(true); box.classList.add('is-error'); });
  });

  /* ---- now-playing disc: click it to open a small control panel ---- */
  var current = null;
  var currentInfo = null;
  var bn = document.getElementById('bottomNav');
  var chip = document.getElementById('npChip');
  var mini = bn && bn.querySelector('.mini-disc');
  var panel = document.getElementById('npPanel');

  var pSeek, pTime, pPlay, pMute, pVol, pPct, pTitle, pArtist, pCover;
  if (panel) {
    pSeek = document.getElementById('npSeek');
    pTime = document.getElementById('npTime');
    pPlay = document.getElementById('npPlay');
    pMute = document.getElementById('npMute');
    pVol = document.getElementById('npVol');
    pPct = document.getElementById('npPct');
    pTitle = document.getElementById('npPTitle');
    pArtist = document.getElementById('npPArtist');
    pCover = document.getElementById('npPCover');
    ui.push({ slider: pVol, mute: pMute, btn: null, pct: pPct });
    if (!canSetVolume) panel.classList.add('no-volume');
  }

  function panelPaint() {
    if (!panel || !current) return;
    var d = isFinite(current.duration) && current.duration > 0 ? current.duration : 0;
    var ratio = d ? Math.min(1, current.currentTime / d) : 0;
    pSeek.value = Math.round(ratio * 1000);
    pSeek.style.setProperty('--pct', (ratio * 100).toFixed(1) + '%');
    pTime.textContent = fmt(current.currentTime) + ' / ' + fmt(d);
  }
  function panelButton() {
    var playing = current && !current.paused;
    pPlay.innerHTML = (playing ? ICON_PAUSE : ICON_PLAY) + '<span class="lbl">' + (playing ? 'Pause' : 'Play') + '</span>';
    pPlay.setAttribute('aria-label', playing ? 'Pause' : 'Play');
  }
  function nowShow(playing) {
    if (!currentInfo) return;
    var cover = currentInfo.cover ? currentInfo.cover.getAttribute('src') : '';
    var label = currentInfo.title + (currentInfo.artist ? ' \u2013 ' + currentInfo.artist : '');
    if (bn) {
      if (cover && mini) mini.querySelector('img').src = cover;
      bn.classList.add('is-playing');
      bn.classList.toggle('is-paused', !playing);
      var mt = document.getElementById('miniTitle');
      if (mt) mt.textContent = currentInfo.title;
    }
    if (chip) {
      if (cover) chip.querySelector('img').src = cover;
      document.getElementById('npTitle').textContent = label;
      chip.querySelector('.np-k').textContent = playing ? 'Now playing' : 'Paused';
      chip.classList.toggle('is-paused', !playing);
      chip.hidden = false;
    }
    document.body.classList.add('is-playing');
    if (panel) {
      if (cover) pCover.src = cover;
      pTitle.textContent = currentInfo.title;
      pArtist.textContent = currentInfo.artist;
      panelButton();
      panelPaint();
    }
  }
  function nowHide() {
    if (bn) bn.classList.remove('is-playing', 'is-paused');
    if (chip) chip.hidden = true;
    document.body.classList.remove('is-playing');
    closePanel();
  }
  function closePanel() {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    [chip, mini].forEach(function (t) { if (t) t.setAttribute('aria-expanded', 'false'); });
  }
  function togglePanel(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!panel) return;
    var open = panel.hidden;
    panel.hidden = !open;
    [chip, mini].forEach(function (t) { if (t) t.setAttribute('aria-expanded', String(open)); });
    if (open) { panelButton(); panelPaint(); }
  }

  if (panel) {
    [chip, mini].forEach(function (t) {
      if (!t) return;
      t.setAttribute('aria-expanded', 'false');
      t.setAttribute('aria-controls', 'npPanel');
      t.addEventListener('click', togglePanel);
    });
    if (mini) {
      mini.setAttribute('role', 'button');
      mini.setAttribute('tabindex', '0');
      mini.setAttribute('aria-label', 'Open player controls');
      mini.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') togglePanel(e); });
    }
    panel.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', closePanel);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });
    document.getElementById('npClose').addEventListener('click', closePanel);

    pPlay.addEventListener('click', function () {
      if (!current) return;
      if (current.paused) {
        all.forEach(function (o) { if (o !== current) o.pause(); });
        var p = current.play();
        if (p && p.catch) p.catch(function () {});
      } else { current.pause(); }
    });
    pSeek.addEventListener('input', function () {
      if (!current) return;
      var d = isFinite(current.duration) && current.duration > 0 ? current.duration : 0;
      if (d) { current.currentTime = (pSeek.value / 1000) * d; panelPaint(); }
    });
    pVol.addEventListener('input', function () {
      volume = pVol.value / 100;
      if (volume > 0) muted = false;
      applyVolume();
      saveVolume();
    });
    pMute.addEventListener('click', function () {
      if (muted || volume === 0) { muted = false; if (volume === 0) volume = 0.5; } else { muted = true; }
      applyVolume();
      saveVolume();
    });
    all.forEach(function (a) {
      a.addEventListener('play', panelButton);
      a.addEventListener('pause', panelButton);
    });
  }

  applyVolume();
}


/* ---------- 8. SOURCES (collapsed until asked for) ----------
   Links that point to #references open the list, so it never lands on a
   closed box. */
function setupSources() {
  var box = document.getElementById('sources-box');
  if (!box) return;

  function openIfHash() { if (window.location.hash === '#references' || window.location.hash === '#sources-box') box.open = true; }

  document.querySelectorAll('a[href="#references"]').forEach(function (a) {
    a.addEventListener('click', function () { box.open = true; });
  });
  window.addEventListener('hashchange', openIfHash);
  openIfHash();
}


/* ---------- 9. AMBIENT BACKGROUNDS ----------
   Adds slow, decorative moving shapes behind each part. They are hidden
   from screen readers and switched off when reduced motion is requested. */
function setupAmbient() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var STAR = '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" fill="#ffc424" stroke="#16130f" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  var BOLT = '<svg viewBox="0 0 24 24"><path d="M13.5 2 5 13.5h6L9.5 22 19 10h-6z" fill="#d5362c" stroke="#16130f" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  var DOTS = '<svg viewBox="0 0 24 24"><g fill="#2b6fd6" stroke="#16130f" stroke-width="1.2"><circle cx="6" cy="6" r="3"/><circle cx="17" cy="9" r="3.6"/><circle cx="8" cy="17" r="3.2"/></g></svg>';
  var RING = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="#ffc424" stroke-width="3"/><circle cx="12" cy="12" r="8" fill="none" stroke="#16130f" stroke-width="1" /></svg>';
  var comic = [STAR, BOLT, DOTS, RING, STAR, BOLT, DOTS, STAR, RING, BOLT, STAR, DOTS];

  var N = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">';
  var retro = [
    N + '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
    N + '<path d="M12 3 22 20H2z"/></svg>',
    N + '<circle cx="12" cy="12" r="8"/></svg>',
    N + '<path d="M12 4v16M4 12h16"/></svg>',
    N + '<rect x="4" y="4" width="16" height="16" rx="2"/></svg>',
    N + '<path d="M12 21s-8-4.9-8-10.7A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8c0 5.8-8 10.7-8 10.7z"/></svg>',
    N + '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
    N + '<path d="M12 3 22 20H2z"/></svg>'
  ];
  var neon = ['#19d3e6', '#ff3d8b', '#ffd23f', '#9b6bff'];

  /* fixed "random" positions so the layout is the same every visit */
  var xs = [6, 17, 29, 41, 53, 64, 75, 86, 94, 12, 36, 70];
  function pick(a, i) { return a[i % a.length]; }

  function layer(host, kind) {
    var box = document.createElement('div');
    box.className = 'ambient ambient-' + kind;
    box.setAttribute('aria-hidden', 'true');
    host.insertBefore(box, host.firstChild);
    return box;
  }
  function add(box, cls, html, style) {
    var el = document.createElement('span');
    el.className = cls;
    if (html) el.innerHTML = html;
    el.style.cssText = style;
    box.appendChild(el);
  }

  var cartoons = document.getElementById('cartoons');
  if (cartoons) {
    var b1 = layer(cartoons, 'comic');
    for (var i = 0; i < 18; i++) {
      add(b1, 'amb-rise', pick(comic, i),
        'left:' + pick(xs, i) + '%;top:' + ((i * 37 + 8) % 90 + 3) + '%;--s:' + (26 + (i * 7) % 26) + 'px;--dur:' + (20 + (i * 3) % 14) + 's;--delay:-' + (i * 2.3).toFixed(1) + 's;--sway:' + ((i % 2 ? 1 : -1) * (24 + i * 4)) + 'px;--r0:' + (i * 23 % 60 - 30) + 'deg;--o:.85');
    }
  }

  var music = document.getElementById('music');
  if (music) {
    var b2 = layer(music, 'retro');
    for (var k = 0; k < 14; k++) {
      add(b2, 'amb-rise', pick(retro, k),
        'left:' + pick(xs, k + 3) + '%;top:' + ((k * 41 + 6) % 88 + 4) + '%;--s:' + (28 + (k * 9) % 30) + 'px;--c:' + pick(neon, k) + ';--dur:' + (24 + (k * 4) % 16) + 's;--delay:-' + (k * 3.1).toFixed(1) + 's;--sway:' + ((k % 2 ? 1 : -1) * (30 + k * 5)) + 'px;--r0:' + (k * 31 % 50 - 25) + 'deg;--o:.7');
    }
  }

  var pan = document.getElementById('panabo');
  if (pan) {
    var b3 = layer(pan, 'vintage');
    add(b3, 'leak', '', 'left:-8vw;top:4%;--delay:0s');
    add(b3, 'leak', '', 'right:-10vw;top:46%;--delay:-9s');
    for (var m = 0; m < 22; m++) {
      add(b3, 'mote amb-rise', '',
        'left:' + pick(xs, m + 5) + '%;top:' + ((m * 29 + 5) % 92 + 3) + '%;--s:' + (3 + (m * 5) % 5) + 'px;--dur:' + (30 + (m * 5) % 22) + 's;--delay:-' + (m * 4.7).toFixed(1) + 's;--sway:' + ((m % 2 ? 1 : -1) * (14 + m * 3)) + 'px;--o:.55');
    }
  }

  var toc = document.getElementById('contents');
  if (toc) {
    var b5 = layer(toc, 'comic');
    for (var t = 0; t < 8; t++) {
      add(b5, 'amb-rise', pick(comic, t + 2),
        'left:' + pick(xs, t + 1) + '%;top:' + ((t * 43 + 10) % 84 + 6) + '%;--s:' + (30 + (t * 9) % 26) + 'px;--dur:' + (18 + (t * 3) % 12) + 's;--delay:-' + (t * 2.1).toFixed(1) + 's;--sway:' + ((t % 2 ? 1 : -1) * (22 + t * 4)) + 'px;--r0:' + (t * 29 % 60 - 30) + 'deg;--o:.8');
    }
  }

  var refs = document.getElementById('references');
  if (refs) {
    var b6 = layer(refs, 'vintage');
    for (var r = 0; r < 12; r++) {
      add(b6, 'mote amb-rise', '',
        'left:' + pick(xs, r + 2) + '%;top:' + ((r * 31 + 7) % 90 + 3) + '%;--s:' + (3 + (r * 5) % 5) + 'px;--dur:' + (28 + (r * 5) % 20) + 's;--delay:-' + (r * 4.1).toFixed(1) + 's;--sway:' + ((r % 2 ? 1 : -1) * (14 + r * 3)) + 'px;--o:.5');
    }
  }

  var foot = document.getElementById('author');
  if (foot) {
    var b7 = layer(foot, 'cover');
    add(b7, 'blob', '', 'left:-6%;top:-10%;--s:340px;--c:rgba(255,196,36,.3);--delay:0s');
    add(b7, 'blob', '', 'right:-6%;bottom:-14%;--s:360px;--c:rgba(213,54,44,.2);--delay:-8s');
  }

  var cover = document.querySelector('.cover');
  if (cover) {
    var b4 = layer(cover, 'cover');
    add(b4, 'blob', '', 'left:-6%;top:8%;--s:380px;--c:rgba(255,196,36,.38);--delay:0s');
    add(b4, 'blob', '', 'right:-4%;top:40%;--s:320px;--c:rgba(213,54,44,.26);--delay:-7s');
    add(b4, 'blob', '', 'left:38%;bottom:-8%;--s:300px;--c:rgba(43,111,214,.22);--delay:-12s');
  }
}


document.addEventListener('DOMContentLoaded', function () {
  setupMobileMenu();
  setupProgress();
  setupActiveLink();
  setupImageSlots();
  setupTabs();
  setupPlayers();
  setupSources();
  setupAmbient();
  setupBottomNav();
  setupAutoReveal();
  setupReveal();
});
