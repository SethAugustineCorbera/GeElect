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
  var mini = document.querySelector('#bottomNav .mini-disc');
  if (mini) mini.addEventListener('click', function () { var m = document.getElementById('music'); if (m) m.scrollIntoView({ behavior: 'smooth' }); });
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
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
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
      u.mute.setAttribute('aria-pressed', String(silent));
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

    /* volume + equalizer row */
    var volRow = document.createElement('div');
    volRow.className = 'player-vol';

    var volCtrl = document.createElement('div');
    volCtrl.className = 'vol-ctrl';

    var mute = document.createElement('button');
    mute.type = 'button';
    mute.className = 'vol-btn';

    var slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'player-seek player-volume';
    slider.min = 0; slider.max = 100; slider.step = 1;
    slider.setAttribute('aria-label', 'Volume');

    var volText = document.createElement('span');
    volText.className = 'vol-text';
    volText.textContent = 'Volume';

    volCtrl.appendChild(mute);
    volCtrl.appendChild(slider);
    volCtrl.appendChild(volText);

    var eq = document.createElement('span');
    eq.className = 'eq';
    eq.setAttribute('aria-hidden', 'true');
    eq.innerHTML = '<i></i><i></i><i></i><i></i>';

    volRow.appendChild(volCtrl);
    volRow.appendChild(eq);

    box.appendChild(btn);
    box.appendChild(bar);
    box.appendChild(volRow);

    all.push(audio);
    ui.push({ slider: slider, mute: mute });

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
      /* phone nav: show a small spinning disc with this song's cover */
      var bn = document.getElementById('bottomNav');
      var cover = row.querySelector('.track-art');
      var mini = bn && bn.querySelector('.mini-disc img');
      if (mini && cover) { mini.src = cover.getAttribute('src'); bn.classList.add('is-playing'); }
      /* "now playing" chip in the header (desktop) and label by the disc (phone) */
      var label = title + (artist ? ' \u2013 ' + artist : '');
      var chip = document.getElementById('npChip');
      if (chip && cover) {
        chip.querySelector('img').src = cover.getAttribute('src');
        document.getElementById('npTitle').textContent = label;
        chip.hidden = false;
        document.body.classList.add('is-playing');
      }
      var mt = document.getElementById('miniTitle');
      if (mt) mt.textContent = title;
      /* once anyone has pressed play, stop the attention pulse everywhere */
      document.querySelectorAll('.player.is-fresh').forEach(function (b) { b.classList.remove('is-fresh'); });
    });
    function stopped() {
      row.classList.remove('is-playing');
      var bn2 = document.getElementById('bottomNav');
      if (bn2) bn2.classList.remove('is-playing');
      var chip2 = document.getElementById('npChip');
      if (chip2) chip2.hidden = true;
      document.body.classList.remove('is-playing');
      setButton(false);
    }
    audio.addEventListener('pause', stopped);
    audio.addEventListener('ended', function () { stopped(); audio.currentTime = 0; paint(); });
    audio.addEventListener('timeupdate', paint);
    audio.addEventListener('loadedmetadata', paint);
    audio.addEventListener('error', function () { stopped(); box.classList.add('is-error'); });
  });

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


document.addEventListener('DOMContentLoaded', function () {
  setupMobileMenu();
  setupProgress();
  setupActiveLink();
  setupImageSlots();
  setupTabs();
  setupPlayers();
  setupSources();
  setupBottomNav();
  setupReveal();
});
