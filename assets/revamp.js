/* AUX KORD revamp preview. No network, no storage of personal data. */
(function () {
  "use strict";
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var toastTimer;
  function toast(message) {
    var el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 3200);
  }

  /* ---------------- router ---------------- */
  var titles = {
    home: "AUX KORD",
    discover: "Discover | AUX KORD",
    surfing: "Surfing | AUX KORD",
    library: "Library | AUX KORD",
    release: "Release | AUX KORD",
    tides: "Tides | AUX KORD",
    creators: "Creators | AUX KORD",
    live: "Live | AUX KORD",
    booth: "Booth | AUX KORD",
    you: "You | AUX KORD"
  };
  var views = $$("[data-view]");
  var navs = $$("[data-nav]");

  function current() {
    var name = (location.hash || "#/home").replace(/^#\/?/, "");
    return titles[name] ? name : "home";
  }

  function show(name, push, moveFocus) {
    views.forEach(function (v) { v.hidden = v.getAttribute("data-view") !== name; });
    navs.forEach(function (a) {
      if (a.getAttribute("data-nav") === name) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    document.title = titles[name];
    if (push && location.hash !== "#/" + name) history.pushState({ view: name }, "", "#/" + name);
    var head = $('[data-view="' + name + '"] h1');
    if (moveFocus && head) {
      head.setAttribute("tabindex", "-1");
      head.focus({ preventScroll: true });
    }
    window.scrollTo(0, 0);
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest("[data-nav]");
    if (!link) return;
    event.preventDefault();
    var name = link.getAttribute("data-nav");
    show(name, true, true);
    var sheet = $("#moreSheet");
    if (sheet && sheet.open) sheet.close();
  });

  window.addEventListener("popstate", function () { show(current(), false, true); });
  show(current(), false, false);
  function startTop() { window.scrollTo(0, 0); }
  requestAnimationFrame(startTop);
  setTimeout(startTop, 0);
  window.addEventListener("load", startTop);
  window.addEventListener("pageshow", startTop);

  /* ---------------- audio ---------------- */
  var TRACKS = {
    1: { title: "MAD 4", artist: "Bla$toff", code: "WAV-0001", duration: 153, bpm: 132, root: 55, scale: [0, 3, 5, 7, 10], bright: 1800 },
    2: { title: "DOING ME", artist: "Bla$toff", code: "WAV-0004", duration: 155, bpm: 118, root: 49, scale: [0, 2, 3, 7, 9], bright: 1200 }
  };

  var ctx = null, master = null, lookahead = null, step = 0, nextTime = 0;
  var state = { id: 1, playing: false, elapsed: 0, started: 0 };

  function audio() {
    if (ctx) return ctx;
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    master = ctx.createGain();
    master.gain.value = 0.5 * (state.volume == null ? 0.4 : state.volume);
    if (state.muted) master.gain.value = 0;
    master.connect(ctx.destination);
    return ctx;
  }

  function note(freq, at, dur, type, gain) {
    var osc = ctx.createOscillator(), amp = ctx.createGain(), filter = ctx.createBiquadFilter();
    osc.type = type;
    osc.frequency.value = freq;
    filter.type = "lowpass";
    filter.frequency.value = TRACKS[state.id].bright;
    amp.gain.setValueAtTime(0.0001, at);
    amp.gain.linearRampToValueAtTime(gain, at + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(filter).connect(amp).connect(master);
    osc.start(at);
    osc.stop(at + dur + 0.03);
  }

  function drum(kind, at) {
    if (kind === "kick") {
      var osc = ctx.createOscillator(), amp = ctx.createGain();
      osc.frequency.setValueAtTime(150, at);
      osc.frequency.exponentialRampToValueAtTime(45, at + 0.16);
      amp.gain.setValueAtTime(0.7, at);
      amp.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
      osc.connect(amp).connect(master);
      osc.start(at);
      osc.stop(at + 0.24);
    } else {
      var len = ctx.sampleRate * 0.06;
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var src = ctx.createBufferSource(), amp2 = ctx.createGain(), hp = ctx.createBiquadFilter();
      src.buffer = buf;
      hp.type = "highpass";
      hp.frequency.value = kind === "snare" ? 900 : 6000;
      amp2.gain.value = kind === "snare" ? 0.16 : 0.06;
      src.connect(hp).connect(amp2).connect(master);
      src.start(at);
    }
  }

  function schedule() {
    var track = TRACKS[state.id];
    var rate = ((state.rpm || 33.333) / 33.333) * (1 + (state.pitch || 0) / 100);
    var eighth = 60 / (track.bpm * rate) / 2;
    while (nextTime < ctx.currentTime + 0.12) {
      var at = nextTime;
      var bar = Math.floor(step / 8) % 4;
      if (step % 8 === 0) drum("kick", at);
      if (step % 8 === 5 && bar % 2 === 1) drum("kick", at);
      if (step % 2 === 1) drum("hat", at);
      if (step % 8 === 4) drum("snare", at);
      if (step % 2 === 0) {
        var degree = track.scale[(step / 2 + bar) % track.scale.length];
        note(track.root * Math.pow(2, degree / 12) * rate, at, eighth * 1.6, "triangle", 0.22);
      }
      if (bar === 3 && step % 2 === 1) {
        var lead = track.scale[(step + 2) % track.scale.length];
        note(track.root * 4 * Math.pow(2, lead / 12) * rate, at, eighth * 0.7, "sine", 0.05);
      }
      step++;
      nextTime += eighth;
    }
    lookahead = setTimeout(schedule, 25);
  }

  function paint() {
    var track = TRACKS[state.id];
    document.body.classList.toggle("has-player", state.playing || state.elapsed > 0);
    $("#pbar").classList.toggle("is-playing", state.playing);
    $("#pbPlay").setAttribute("aria-label", state.playing ? "Pause" : "Play");
    document.body.classList.toggle("is-playing", state.playing);
    $("#pbTitle").textContent = track.title;
    $("#pbArtist").textContent = track.artist + ", demo audio";
    $("#pbCode").textContent = track.code;
    $("#pbDur").textContent = clock(track.duration);
    $("#pbSeek").max = String(track.duration);
    $("#pbSeek").setAttribute("aria-valuetext", clock(state.elapsed) + " of " + clock(track.duration));
    syncMedia();
    $$("[data-track]").forEach(function (el) {
      el.classList.toggle("is-current", Number(el.getAttribute("data-track")) === state.id && state.playing);
    });
    document.querySelectorAll(".vinyl-wrap").forEach(function (el) { el.classList.toggle("is-playing", state.playing); });
  }

  function clock(seconds) {
    var s = Math.max(0, Math.floor(seconds));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  function announce(text) {
    var el = $("#pbAnnounce");
    if (el) el.textContent = text;
  }

  function syncMedia() {
    if (!("mediaSession" in navigator)) return;
    var track = TRACKS[state.id];
    try {
      if (typeof MediaMetadata !== "undefined") {
        navigator.mediaSession.metadata = new MediaMetadata({ title: track.title, artist: track.artist, album: "AUX KORD" });
      }
      navigator.mediaSession.playbackState = state.playing ? "playing" : "paused";
    } catch (e) {}
  }

  function mediaHandlers() {
    if (!("mediaSession" in navigator)) return;
    var ms = navigator.mediaSession;
    function set(action, fn) { try { ms.setActionHandler(action, fn); } catch (e) {} }
    set("play", function () { play(); });
    set("pause", function () { pause(); });
    set("previoustrack", function () { prev(); });
    set("nexttrack", function () { next(); });
    set("seekbackward", function (details) { seekTo(state.elapsed - ((details && details.seekOffset) || 10)); });
    set("seekforward", function (details) { seekTo(state.elapsed + ((details && details.seekOffset) || 10)); });
    set("seekto", function (details) { if (details && typeof details.seekTime === "number") seekTo(details.seekTime); });
  }

  function seekTo(seconds) {
    var track = TRACKS[state.id];
    state.elapsed = Math.max(0, Math.min(track.duration, Number(seconds) || 0));
    state.offset = state.elapsed;
    state.started = ctx ? ctx.currentTime : 0;
    $("#pbSeek").value = String(state.elapsed);
    $("#pbPos").textContent = clock(state.elapsed);
    $("#pbSeek").setAttribute("aria-valuetext", clock(state.elapsed) + " of " + clock(track.duration));
  }

  function tick() {
    if (!state.playing) return;
    var now = ctx ? ctx.currentTime : 0;
    state.elapsed = Math.min(TRACKS[state.id].duration, now - state.started + state.offset);
    $("#pbPos").textContent = clock(state.elapsed);
    var seek = $("#pbSeek");
    seek.value = String(state.elapsed);
    var seekText = clock(state.elapsed) + " of " + clock(TRACKS[state.id].duration);
    if (seek.getAttribute("aria-valuetext") !== seekText) seek.setAttribute("aria-valuetext", seekText);
    if (state.elapsed >= TRACKS[state.id].duration) next();
    else requestAnimationFrame(tick);
  }

  function play(id) {
    if (!audio()) { toast("This browser has no audio support."); return; }
    if (ctx.state === "suspended") {
      var resumed = ctx.resume();
      if (resumed && resumed.catch) resumed.catch(function () {});
      setTimeout(function () {
        if (state.playing && ctx && ctx.state === "suspended") {
          state.playing = false;
          clearTimeout(lookahead);
          paint();
          toast("Audio is blocked by the browser. Press Play to start it.");
        }
      }, 600);
    }
    if (id && id !== state.id) {
      state.id = id;
      state.elapsed = 0;
      state.offset = 0;
    }
    if (state.playing) return;
    state.playing = true;
    state.started = ctx.currentTime;
    state.offset = state.elapsed || 0;
    step = 0;
    nextTime = ctx.currentTime + 0.06;
    schedule();
    paint();
    requestAnimationFrame(tick);
    announce("Playing " + TRACKS[state.id].title + " by " + TRACKS[state.id].artist + ".");
  }

  function pause() {
    if (!state.playing) return;
    state.playing = false;
    clearTimeout(lookahead);
    state.offset = state.elapsed;
    paint();
    announce("Paused.");
  }

  function next() {
    var wasPlaying = state.playing;
    state.playing = false;
    clearTimeout(lookahead);
    state.id = state.id === 1 ? 2 : 1;
    state.elapsed = 0;
    state.offset = 0;
    $("#pbPos").textContent = "0:00";
    $("#pbSeek").value = "0";
    paint();
    if (wasPlaying) play();
    else announce("Ready: " + TRACKS[state.id].title + " by " + TRACKS[state.id].artist + ".");
  }

  function prev() {
    if (state.elapsed > 3) { seekTo(0); return; }
    var wasPlaying = state.playing;
    state.playing = false;
    clearTimeout(lookahead);
    state.id = state.id === 1 ? 2 : 1;
    state.elapsed = 0;
    state.offset = 0;
    $("#pbPos").textContent = "0:00";
    $("#pbSeek").value = "0";
    paint();
    if (wasPlaying) play();
    else announce("Ready: " + TRACKS[state.id].title + " by " + TRACKS[state.id].artist + ".");
  }

  function toggle() { if (state.playing) pause(); else play(); }

  $("#pbPlay").addEventListener("click", toggle);
  $("#pbNext").addEventListener("click", next);
  $("#pbPrev").addEventListener("click", prev);
  $("#pbSeek").addEventListener("input", function () { seekTo(Number(this.value)); });

  document.addEventListener("click", function (event) {
    if (event.target.closest("a[href]")) return;
    if (event.target.closest(".row-like")) return;
    var hit = event.target.closest("[data-play]");
    if (hit) {
      event.preventDefault();
      var id = Number(hit.getAttribute("data-play"));
      if (state.playing && id === state.id) pause();
      else play(id);
      return;
    }
    var card = event.target.closest("[data-track]");
    if (!card) return;
    event.preventDefault();
    var track = Number(card.getAttribute("data-track"));
    if (state.playing && track === state.id) pause();
    else play(track);
  });

  document.addEventListener("click", function (event) {
    var like = event.target.closest(".row-like");
    if (!like) return;
    event.stopPropagation();
    var on = like.getAttribute("aria-pressed") === "true";
    like.setAttribute("aria-pressed", on ? "false" : "true");
  });

  var deck = $("#surfDeck");
  if (deck) deck.addEventListener("dblclick", function (event) {
    if (event.target.closest("button, a")) return;
    next();
    play();
  });

  mediaHandlers();
  paint();

  /* ---------------- discover filters ---------------- */
  var search = $("#trackSearch");
  var pills = $$("#filters [data-filter]");
  var grid = $("#trackGrid");
  var count = $("#resultCount");
  var empty = $("#emptyState");
  var filter = "all";

  function apply() {
    if (!grid) return;
    var term = (search.value || "").trim().toLowerCase();
    var visible = 0;
    $$("[data-genre]", grid).forEach(function (card) {
      var genre = card.getAttribute("data-genre") || "";
      var text = (card.getAttribute("data-title") + " " + card.getAttribute("data-artist") + " " + genre).toLowerCase();
      var okGenre = filter === "all" || genre === filter;
      var okTerm = !term || text.indexOf(term) > -1;
      var ok = okGenre && okTerm;
      card.hidden = !ok;
      if (ok) visible++;
    });
    count.textContent = visible + (visible === 1 ? " track" : " tracks");
    empty.hidden = visible > 0;
  }

  if (search) {
    search.addEventListener("input", apply);
    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        filter = pill.getAttribute("data-filter");
        pills.forEach(function (p) { p.setAttribute("aria-pressed", p === pill ? "true" : "false"); });
        apply();
      });
    });
    apply();
  }

  var appSearch = $("#appSearchForm");
  if (appSearch) {
    appSearch.addEventListener("submit", function (event) {
      event.preventDefault();
      var value = $("#appSearchInput").value;
      show("discover", true);
      if (search) {
        search.value = value;
        apply();
        search.focus();
      }
    });
  }

  /* ---------------- KORD ---------------- */
  var kord = $("#kordSvg");
  if (kord && kord.childElementCount <= 1) {
    var seed = 7;
    for (var y = 0; y < 21; y++) {
      for (var x = 0; x < 21; x++) {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        var on = ((seed >> 16) & 1) || (x < 7 && y > 13) || (y < 7 && x > 13);
        if (!on) continue;
        var r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        r.setAttribute("x", String(x));
        r.setAttribute("y", String(y));
        r.setAttribute("width", "1");
        r.setAttribute("height", "1");
        r.setAttribute("fill", "#121210");
        kord.appendChild(r);
      }
    }
  }

  var copy = $("#kordCopy");
  if (copy) copy.addEventListener("click", function () {
    if (!navigator.clipboard) { toast("Copy is not available in this browser."); return; }
    navigator.clipboard.writeText(location.href).then(function () {
      toast("Preview link copied. The live KORD opens a real profile.");
    }, function () {
      toast("Copy is not available in this browser.");
    });
  });

  /* ---------------- release form ---------------- */
  var form = $("#releaseForm");
  if (form) form.addEventListener("submit", function (event) {
    event.preventDefault();
    var status = $("#releaseStatus");
    var artist = $("#relArtist").value.trim();
    var track = $("#relTrack").value.trim();
    var email = $("#relEmail").value.trim();
    var date = $("#relDate").value;
    if (!artist || !track || !email || !date) {
      status.textContent = "Fill in the artist, the track, an email and a date. Nothing is sent either way.";
      return;
    }
    status.textContent = "Ready for " + artist + " and " + track + " on " + date + ". This preview has no server, so nothing was sent. On the live site this opens the Release desk with these details.";
  });

  /* ---------------- sheets ---------------- */
  function openMore() {
    var sheet = $("#moreSheet");
    if (!sheet) return;
    if (typeof sheet.showModal === "function") sheet.showModal();
    else sheet.setAttribute("open", "");
  }
  ["#moreBtn", "#moreBtn2"].forEach(function (sel) {
    var btn = $(sel);
    if (btn) btn.addEventListener("click", openMore);
  });
  var sheet = $("#moreSheet");
  if (sheet) {
    sheet.addEventListener("click", function (event) {
      if (event.target.closest("[data-close]")) sheet.close();
      if (event.target === sheet) sheet.close();
    });
  }
/* ---------------- new screen controls ---------------- */
  document.addEventListener("click", function (event) {
    var close = event.target.closest("[data-close]");
    if (!close) return;
    var dlg = close.closest("dialog");
    if (dlg) dlg.close();
  });

  $$("[data-show]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var dlg = $("#ticketSheet");
      if (!dlg) return;
      $("#tkTitle").textContent = btn.getAttribute("data-show");
      $("#tkMeta").textContent = btn.getAttribute("data-meta");
      $("#tkNote").textContent = "This preview has no ticket server. Nothing will be charged.";
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    });
  });

  var tkBuy = $("#tkBuy");
  if (tkBuy) tkBuy.addEventListener("click", function () {
    $("#tkNote").textContent = "Nothing was charged and no ticket was issued. On the live site this opens checkout.";
  });

  var newTide = $("#newTide");
  if (newTide) newTide.addEventListener("click", function () {
    var dlg = $("#tideSheet");
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  });

  var tideCreate = $("#tideCreate");
  if (tideCreate) tideCreate.addEventListener("click", function () {
    var name = ($("#tideName").value || "").trim();
    var note = $("#tideNote");
    if (!name) { note.textContent = "Give the Tide a name first. Nothing is saved."; return; }
    note.textContent = name + " is ready in this preview. Tides are not saved here; the live app stores them in your account.";
  });

  var pitch = $("#boothPitch");
  if (pitch) pitch.addEventListener("input", function () {
    var v = Number(pitch.value);
    $("#boothPitchOut").textContent = (v > 0 ? "+" : "") + v.toFixed(1) + "%";
  });

  var s33 = $("#speed33"), s45 = $("#speed45");
  if (s33 && s45) {
    s33.addEventListener("click", function () { s33.setAttribute("aria-pressed", "true"); s45.setAttribute("aria-pressed", "false"); });
    s45.addEventListener("click", function () { s45.setAttribute("aria-pressed", "true"); s33.setAttribute("aria-pressed", "false"); });
  }

  var stop = $("#boothStop");
  if (stop) stop.addEventListener("click", function () { pause(); });

  ["#tipBtn", "#signIn"].forEach(function (sel) {
    var btn = $(sel);
    if (btn) btn.addEventListener("click", function () {
      toast(sel === "#tipBtn" ? "Tips are not connected in this preview." : "Log in is not connected in this preview.");
    });
  });

  var motion = $("#motionToggle");
  if (motion) motion.addEventListener("click", function () {
    var on = motion.getAttribute("aria-pressed") === "true";
    motion.setAttribute("aria-pressed", on ? "false" : "true");
    document.documentElement.setAttribute("data-motion", on ? "auto" : "reduce");
    motion.textContent = on ? "Reduce motion" : "Use motion";
  });
  /*__REFINE_JS__*/
})();
