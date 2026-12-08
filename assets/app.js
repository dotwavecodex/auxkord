/* =========================================================
   AUX KORD — site behaviour
   No dependencies. Everything degrades without JavaScript.
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function store(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) { return null; }
  }
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------- theme ---------------- */
  function applyTheme(t) {
    root.dataset.theme = t;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0A1512' : '#F5F2E9');
    var btn = $('#themeBtn');
    if (btn) {
      btn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      btn.setAttribute('aria-pressed', String(t === 'dark'));
    }
  }
  var themeBtn = $('#themeBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      store('ak-theme', next);
    });
  }

  /* ---------------- mobile nav ---------------- */
  var menuBtn = $('#menuBtn'), mobileNav = $('#mobileNav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function () {
      var open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      mobileNav.dataset.open = String(!open);
      menuBtn.setAttribute('aria-label', !open ? 'Close menu' : 'Open menu');
    });
    $$('a', mobileNav).forEach(function (a) {
      a.addEventListener('click', function () {
        menuBtn.setAttribute('aria-expanded', 'false');
        mobileNav.dataset.open = 'false';
        menuBtn.setAttribute('aria-label', 'Open menu');
      });
    });
  }

  /* ---------------- reveal on scroll ---------------- */
  var reveals = $$('[data-reveal]');
  if (reveals.length) {
    if (!('IntersectionObserver' in window) || reduceMotion.matches) {
      reveals.forEach(function (el) { el.classList.add('in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
      reveals.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------------- preferences sheet ---------------- */
  var prefs = {
    textsize: store('ak-textsize') || 'normal',
    motion: store('ak-motion') || (reduceMotion.matches ? 'reduce' : 'full'),
    contrast: store('ak-contrast') || 'normal'
  };
  function applyPrefs() {
    root.dataset.textsize = prefs.textsize;
    root.dataset.motion = prefs.motion;
    root.dataset.contrast = prefs.contrast;
  }
  applyPrefs();

  if ($('#a11yBtn')) {
    var dlg = document.createElement('dialog');
    dlg.className = 'sheet';
    dlg.id = 'a11yDialog';
    dlg.setAttribute('aria-label', 'Reading and display settings');
    dlg.innerHTML =
      '<div class="sheet-in">' +
        '<div class="sheet-head"><div><h2>Reading &amp; display</h2>' +
        '<p>Your choices are saved on this device only.</p></div>' +
        '<button type="button" class="sheet-x" data-close aria-label="Close settings">' +
        '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' +
        '</button></div>' +
        '<div class="pref-row"><div><b>Text size</b><span>Scale the whole page up</span></div>' +
          '<div class="seg" role="group" aria-label="Text size">' +
            '<button type="button" data-textsize="normal">A</button>' +
            '<button type="button" data-textsize="large">A+</button>' +
            '<button type="button" data-textsize="xlarge">A++</button>' +
          '</div></div>' +
        '<div class="pref-row"><div><b>Reduce motion</b><span>Pause the record spin and transitions</span></div>' +
          '<button type="button" class="switch" data-motion aria-pressed="false" aria-label="Reduce motion"><span class="visually-hidden">Reduce motion</span></button></div>' +
        '<div class="pref-row"><div><b>High contrast</b><span>Stronger borders and text</span></div>' +
          '<button type="button" class="switch" data-contrast aria-pressed="false" aria-label="High contrast"><span class="visually-hidden">High contrast</span></button></div>' +
        '<p class="sheet-note">AUX KORD is built to work with a keyboard, a screen reader, at 200% zoom, and on slow connections. Audio is generated in your browser for this demo, so it uses no data to stream.</p>' +
        '<div class="btn-row" style="margin-top:1rem"><button type="button" class="btn btn--ghost btn--sm" data-reset>Reset to defaults</button></div>' +
      '</div>';
    document.body.appendChild(dlg);

    var syncPrefs = function () {
      $$('[data-textsize]', dlg).forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.textsize === prefs.textsize));
      });
      $('[data-motion]', dlg).setAttribute('aria-pressed', String(prefs.motion === 'reduce'));
      $('[data-contrast]', dlg).setAttribute('aria-pressed', String(prefs.contrast === 'high'));
    };
    syncPrefs();

    $$('[data-textsize]', dlg).forEach(function (b) {
      b.addEventListener('click', function () {
        prefs.textsize = b.dataset.textsize; applyPrefs(); store('ak-textsize', prefs.textsize); syncPrefs();
      });
    });
    $('[data-motion]', dlg).addEventListener('click', function () {
      prefs.motion = prefs.motion === 'reduce' ? 'full' : 'reduce';
      applyPrefs(); store('ak-motion', prefs.motion); syncPrefs();
    });
    $('[data-contrast]', dlg).addEventListener('click', function () {
      prefs.contrast = prefs.contrast === 'high' ? 'normal' : 'high';
      applyPrefs(); store('ak-contrast', prefs.contrast); syncPrefs();
    });
    $('[data-reset]', dlg).addEventListener('click', function () {
      prefs.textsize = 'normal';
      prefs.motion = reduceMotion.matches ? 'reduce' : 'full';
      prefs.contrast = 'normal';
      applyPrefs();
      ['ak-textsize', 'ak-motion', 'ak-contrast'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
      syncPrefs();
    });
    $('[data-close]', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

    $('#a11yBtn').addEventListener('click', function () {
      if (typeof dlg.showModal === 'function') dlg.showModal();
      else dlg.setAttribute('open', '');
    });
  }

  /* ---------------- demo audio engine ---------------- */
  /* The live catalogue: MAD 4 (2:33) and DOING ME (2:35), both by Bla$toff. */
  var PRESETS = {
    1: { bpm: 94, root: 98.0, scale: [0, 3, 5, 7, 10], dur: 153 },
    2: { bpm: 88, root: 110.0, scale: [0, 2, 3, 5, 7, 8, 10], dur: 155 }
  };

  var Sound = (function () {
    var ctx = null, master = null, filter = null, delay = null, fb = null, wet = null;
    var timer = null, nextBar = 0, startAt = 0, offset = 0, preset = null, playing = false, volume = 0.7;

    function init() {
      if (ctx) return true;
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return false;
      ctx = new C();
      master = ctx.createGain(); master.gain.value = 0;
      filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 2400; filter.Q.value = 0.5;
      delay = ctx.createDelay(1.5); delay.delayTime.value = 0.38;
      fb = ctx.createGain(); fb.gain.value = 0.3;
      wet = ctx.createGain(); wet.gain.value = 0.3;
      filter.connect(master);
      filter.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
      master.connect(ctx.destination);
      return true;
    }

    function voice(time, freq, dur, type, gain, pan) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(gain, time + Math.min(0.7, dur * 0.35));
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      var node = g;
      if (ctx.createStereoPanner) {
        var p = ctx.createStereoPanner(); p.pan.value = pan || 0;
        g.connect(p); node = p;
      }
      o.connect(g); node.connect(filter);
      o.start(time); o.stop(time + dur + 0.08);
    }

    function scheduleBar(t) {
      if (!preset) return;
      var spb = 60 / preset.bpm, bar = spb * 4, sc = preset.scale, base = preset.root;

      [0, 2, 4].forEach(function (d, i) {
        var step = sc[d % sc.length] + (d >= sc.length ? 12 : 0) + (i === 2 ? 12 : 0);
        voice(t, base * Math.pow(2, step / 12), bar * 0.96, 'sine', 0.055, (i - 1) * 0.4);
      });
      voice(t, base / 2, spb * 1.8, 'sine', 0.1, 0);
      voice(t + spb * 2, base / 2 * Math.pow(2, sc[3] / 12), spb * 1.6, 'sine', 0.075, 0);

      for (var i = 0; i < 8; i++) {
        if (i % 2 === 1 && Math.random() < 0.4) continue;
        var deg = sc[Math.floor(Math.random() * sc.length)] + (Math.random() < 0.22 ? 12 : 0);
        voice(t + i * spb / 2, base * 2 * Math.pow(2, deg / 12), spb * 0.85, 'triangle', 0.038, (Math.random() - 0.5) * 0.7);
      }
    }

    function tick() {
      var ahead = ctx.currentTime + 0.6;
      while (nextBar < ahead) { scheduleBar(nextBar); nextBar += (60 / preset.bpm) * 4; }
    }

    return {
      play: function (id, at) {
        if (!init()) return false;
        var p = PRESETS[id];
        if (!p) return false;
        if (ctx.state === 'suspended') ctx.resume();
        preset = p;
        offset = at || 0;
        startAt = ctx.currentTime - offset;
        nextBar = ctx.currentTime + 0.08;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
        master.gain.linearRampToValueAtTime(0.17 * volume, ctx.currentTime + 0.5);
        clearInterval(timer);
        tick();
        timer = setInterval(tick, 140);
        playing = true;
        return true;
      },
      pause: function () {
        if (!ctx) return;
        offset = this.position();
        clearInterval(timer); timer = null; playing = false;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
        master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
      },
      stop: function () {
        if (!ctx) return;
        this.pause(); offset = 0;
      },
      position: function () {
        if (!preset) return 0;
        return playing ? Math.min(preset.dur, ctx.currentTime - startAt) : offset;
      },
      duration: function () { return preset ? preset.dur : 0; },
      setVolume: function (v) {
        volume = v;
        if (ctx && playing) {
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
          master.gain.linearRampToValueAtTime(0.17 * v, ctx.currentTime + 0.1);
        }
      },
      isPlaying: function () { return playing; }
    };
  })();

  /* ---------------- player bar ---------------- */
  var playables = $$('[data-track]');
  var bar = null, currentId = null, currentEl = null, ticker = null;
  var ICON = {
    play: '<svg class="i-play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.6v10.8L13 8z" fill="currentColor"/></svg><svg class="i-pause" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2.5h3.2v11H3.5zM9.3 2.5h3.2v11H9.3z" fill="currentColor"/></svg>',
    prev: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3v10M13 3.2v9.6L5.4 8z" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M12.5 3v10M3 3.2v9.6L10.6 8z" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linejoin="round"/></svg>',
    vol: '<svg class="pb-mute-off" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6h2.4L9 3v10L5.4 10H3z" fill="currentColor"/><path d="M11.4 5.6a3.4 3.4 0 010 4.8" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg><svg class="pb-mute-on" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6h2.4L9 3v10L5.4 10H3z" fill="currentColor"/><path d="M11 6l3 4M14 6l-3 4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>'
  };

  function fmt(s) {
    s = Math.max(0, Math.floor(s || 0));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function buildBar() {
    bar = document.createElement('div');
    bar.className = 'pbar';
    bar.id = 'pbar';
    bar.hidden = true;
    bar.innerHTML =
      '<div class="wrap pbar-in">' +
        '<div class="pb-id"><span class="pb-art" aria-hidden="true"></span>' +
          '<div class="pb-txt"><b id="pbTitle">—</b><span id="pbArtist">—</span></div></div>' +
        '<div class="pb-mid">' +
          '<div class="pb-controls">' +
            '<button type="button" id="pbPrev" aria-label="Previous track">' + ICON.prev + '</button>' +
            '<button type="button" id="pbPlay" class="pb-play" aria-label="Play" aria-pressed="false">' + ICON.play + '</button>' +
            '<button type="button" id="pbNext" aria-label="Next track">' + ICON.next + '</button>' +
          '</div>' +
          '<div class="pb-seek"><span class="t" id="pbPos">0:00</span>' +
            '<input type="range" id="pbSeek" min="0" max="100" value="0" step="0.5" aria-label="Seek within track">' +
            '<span class="t" id="pbDur">0:00</span></div>' +
        '</div>' +
        '<div class="pb-vol"><button type="button" id="pbMute" aria-label="Mute" aria-pressed="false">' + ICON.vol + '</button>' +
          '<input type="range" id="pbVol" min="0" max="100" value="70" aria-label="Volume"></div>' +
      '</div>';
    document.body.appendChild(bar);
    if (typeof ResizeObserver === 'function') new ResizeObserver(syncBarHeight).observe(bar);
    else window.addEventListener('resize', syncBarHeight);
    syncBarHeight();
  }

  function markWave(el, id) {
    var wave = $('.wave', el);
    if (!wave || wave.dataset.ready) return;
    var seed = id * 7919;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var bars = '';
    for (var i = 0; i < 34; i++) {
      var h = 18 + Math.round(rnd() * 78 * (0.5 + Math.sin(i / 5) * 0.35 + 0.5));
      bars += '<i style="--h:' + Math.min(100, Math.max(8, h)) + '"></i>';
    }
    wave.innerHTML = bars;
    wave.dataset.ready = '1';
  }

  function paintWave(el, ratio) {
    if (!el) return;
    var bars = $$('.wave i', el);
    if (!bars.length) return;
    var n = Math.round(bars.length * Math.max(0, Math.min(1, ratio)));
    bars.forEach(function (b, i) { b.classList.toggle('on', i < n); });
  }

  function setCurrent(el) {
    playables.forEach(function (p) { p.classList.remove('is-current'); });
    if (el) { el.classList.add('is-current'); currentEl = el; }
  }

  function syncCardButtons() {
    playables.forEach(function (el) {
      var b = el.querySelector('.play-btn, .track-play');
      if (b) b.setAttribute('aria-pressed', String(el === currentEl && Sound.isPlaying()));
    });
  }

  function syncBarHeight() {
    if (!bar) return;
    document.documentElement.style.setProperty('--pbar-h', bar.offsetHeight + 'px');
  }

  function updateUI() {
    if (!bar) return;
    var dur = Sound.duration() || 0;
    var pos = Sound.position();
    syncCardButtons();
    $('#pbPos').textContent = fmt(pos);
    $('#pbDur').textContent = fmt(dur);
    var seek = $('#pbSeek');
    if (document.activeElement !== seek) seek.value = String(dur ? (pos / dur) * 100 : 0);
    paintWave(currentEl, dur ? pos / dur : 0);
    var btn = $('#pbPlay');
    btn.setAttribute('aria-pressed', String(Sound.isPlaying()));
    btn.setAttribute('aria-label', Sound.isPlaying() ? 'Pause' : 'Play');
  }

  function startTicker() {
    clearInterval(ticker);
    ticker = setInterval(function () {
      if (!Sound.isPlaying()) return;
      if (Sound.position() >= Sound.duration() - 0.2) { nextTrack(); return; }
      updateUI();
    }, 250);
  }

  function playTrack(id, el) {
    if (!PRESETS[id]) return;
    if (!bar) buildBar();
    if (currentId === String(id)) {
      if (Sound.isPlaying()) {
        Sound.pause();
        document.body.classList.remove('is-playing');
      } else {
        Sound.play(Number(id), Sound.position());
        document.body.classList.add('is-playing');
        startTicker();
      }
      updateUI();
      return;
    }
    if (Sound.play(Number(id), 0)) {
      currentId = String(id);
      setCurrent(el || $('[data-track="' + id + '"]'));
      bar.hidden = false;
      document.body.classList.add('has-player', 'is-playing');
      var src = el || $('[data-track="' + id + '"]');
      $('#pbTitle').textContent = src.getAttribute('data-title') || 'Demo track';
      $('#pbArtist').textContent = src.getAttribute('data-artist') || 'AUX KORD';
      $('#pbSeek').value = 0;
      syncBarHeight();
      startTicker();
      updateUI();
      if (currentEl) markWave(currentEl, Number(id));
    }
  }

  function nextTrack(dir) {
    if (!playables.length) return;
    var ids = [];
    playables.forEach(function (el) {
      var id = el.getAttribute('data-track');
      if (id && ids.indexOf(id) === -1) ids.push(id);
    });
    if (!ids.length) return;
    var cur = ids.indexOf(currentEl ? currentEl.getAttribute('data-track') : '');
    if (cur === -1) cur = 0;
    var id = ids[(cur + (dir || 1) + ids.length) % ids.length];
    Sound.stop();
    playTrack(id, $('[data-track="' + id + '"]'));
  }

  if (playables.length) {
    playables.forEach(function (el) { markWave(el, Number(el.getAttribute('data-track'))); });

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-track]');
      if (!btn) return;
      var state = Number(btn.getAttribute('data-state') || 0);
      void state;
      playTrack(btn.getAttribute('data-track'), btn);
      e.preventDefault();
    });

    buildBar();
    $('#pbPlay').addEventListener('click', function () {
      if (!currentEl) { playTrack(playables[0].getAttribute('data-track'), playables[0]); return; }
      if (Sound.isPlaying()) { Sound.pause(); document.body.classList.remove('is-playing'); }
      else { Sound.play(Number(currentId), Sound.position()); document.body.classList.add('is-playing'); startTicker(); }
      syncCardButtons();
      updateUI();
    });
    $('#pbPrev').addEventListener('click', function () {
      if (Sound.position() > 4) { Sound.play(Number(currentId), 0); updateUI(); return; }
      nextTrack(-1);
    });
    $('#pbNext').addEventListener('click', function () { nextTrack(1); });
    $('#pbSeek').addEventListener('input', function (e) {
      var dur = Sound.duration();
      var at = (Number(e.target.value) / 100) * dur;
      if (currentId) { Sound.play(Number(currentId), at); document.body.classList.add('is-playing'); updateUI(); }
    });
    $('#pbVol').addEventListener('input', function (e) {
      var v = Number(e.target.value) / 100;
      Sound.setVolume(v);
      document.body.classList.toggle('is-muted', v === 0);
      $('#pbMute').setAttribute('aria-pressed', String(v === 0));
    });
    $('#pbMute').addEventListener('click', function () {
      var nowMuted = document.body.classList.toggle('is-muted');
      var volInput = $('#pbVol');
      if (nowMuted) { volInput.dataset.prev = volInput.value; volInput.value = '0'; Sound.setVolume(0); }
      else { volInput.value = volInput.dataset.prev || '70'; Sound.setVolume(Number(volInput.value) / 100); }
      this.setAttribute('aria-pressed', String(nowMuted));
    });

    document.addEventListener('keydown', function (e) {
      var t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === 'Space' && currentEl) { e.preventDefault(); $('#pbPlay').click(); }
      if (e.code === 'ArrowRight' && currentEl) { e.preventDefault(); Sound.play(Number(currentId), Math.min(Sound.duration() - 1, Sound.position() + 5)); updateUI(); }
      if (e.code === 'ArrowLeft' && currentEl) { e.preventDefault(); Sound.play(Number(currentId), Math.max(0, Sound.position() - 5)); updateUI(); }
    });

    updateUI();
  }

  /* ---------------- listen filters ---------------- */
  var filterBar = $('#filters');
  if (filterBar) {
    var grid = $('#trackGrid');
    var search = $('#trackSearch');
    var count = $('#resultCount');
    var empty = $('#emptyState');
    var active = 'all';

    function apply() {
      var q = (search && search.value || '').trim().toLowerCase();
      var shown = 0;
      $$('[data-genre]', grid).forEach(function (card) {
        var g = card.getAttribute('data-genre');
        var hay = (card.getAttribute('data-title') + ' ' + card.getAttribute('data-artist') + ' ' + g).toLowerCase();
        var ok = (active === 'all' || g === active) && (!q || hay.indexOf(q) > -1);
        card.hidden = !ok;
        if (ok) shown++;
      });
      if (count) count.textContent = shown + (shown === 1 ? ' track' : ' tracks');
      if (empty) empty.hidden = shown !== 0;
    }

    $$('[data-filter]', filterBar).forEach(function (b) {
      b.addEventListener('click', function () {
        active = b.dataset.filter;
        $$('[data-filter]', filterBar).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        apply();
      });
    });
    if (search) search.addEventListener('input', apply);
    apply();
  }

  /* ---------------- royalty calculator ---------------- */
  var calc = $('#calc');
  if (calc) {
    var streams = $('#calcStreams');
    var outMonth = $('#calcMonth'), outYear = $('#calcYear'), outOther = $('#calcOther');
    var rate = 0.0038;
    function money(n) {
      var d = n < 1000 ? 2 : 0;
      return '$' + n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
    }
    function run() {
      var n = Number(streams.value);
      var month = n * rate;
      outMonth.textContent = money(month);
      outYear.textContent = money(month * 12);
      outOther.textContent = money(month * 0.7 * 12);
      $('#calcStreamsOut').textContent = n.toLocaleString('en-US');
    }
    streams.addEventListener('input', run);
    run();
  }

  /* ---------------- ticket dialogs ---------------- */
  var ticketBtns = $$('[data-show]');
  if (ticketBtns.length) {
    var tdlg = document.createElement('dialog');
    tdlg.className = 'sheet';
    tdlg.setAttribute('aria-label', 'Ticket details');
    tdlg.innerHTML = '<div class="sheet-in"><div class="sheet-head"><div><h2 id="tTitle">Show</h2>' +
      '<p id="tMeta"></p></div><button type="button" class="sheet-x" data-close aria-label="Close">' +
      '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button></div>' +
      '<div class="stack" style="gap:.8rem">' +
        '<div class="pref-row" style="border-bottom:0"><div><b id="tPrice">$0</b><span>General admission · all ages</span></div>' +
          '<div class="seg" role="group" aria-label="Number of tickets"><button type="button" data-qty="1" aria-pressed="true">1</button><button type="button" data-qty="2" aria-pressed="false">2</button><button type="button" data-qty="4" aria-pressed="false">4</button></div></div>' +
        '<button type="button" class="btn btn--signal" id="tBuy">Continue to checkout</button>' +
        '<p class="sheet-note" id="tNote">This is a mockup. No payment is taken and no ticket is issued.</p>' +
      '</div></div>';
    document.body.appendChild(tdlg);

    var qty = 1, price = 0;
    function paint() {
      $('#tPrice').textContent = '$' + (price * qty).toFixed(2);
      $$('[data-qty]', tdlg).forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.qty) === qty)); });
      $('#tNote').textContent = qty + ' × $' + price.toFixed(2) + ' · This is a mockup, so no payment is taken and no ticket is issued.';
    }
    ticketBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        price = Number(b.dataset.price || 0);
        qty = 1;
        $('#tTitle').textContent = b.dataset.show;
        $('#tMeta').textContent = b.dataset.date + ' · ' + b.dataset.venue;
        paint();
        if (typeof tdlg.showModal === 'function') tdlg.showModal(); else tdlg.setAttribute('open', '');
      });
    });
    $$('[data-qty]', tdlg).forEach(function (b) {
      b.addEventListener('click', function () { qty = Number(b.dataset.qty); paint(); });
    });
    $('#tBuy').addEventListener('click', function () {
      var note = $('#tNote');
      note.setAttribute('role', 'status');
      note.textContent = 'Checkout would open here. Nothing was charged.';
    });
    $('[data-close]', tdlg).addEventListener('click', function () { tdlg.close(); });
    tdlg.addEventListener('click', function (e) { if (e.target === tdlg) tdlg.close(); });
  }

  /* ---------------- release form ---------------- */
  var relForm = $('#releaseForm');
  if (relForm) {
    relForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = $('#releaseStatus');
      status.hidden = false;
      status.textContent = 'Nothing was sent — this mockup has no server. On the live site this opens the release desk with your details.';
      relForm.reset();
    });
  }

  /* ---------------- year ---------------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
