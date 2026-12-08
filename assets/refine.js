/* Press 26. The live site's vinyl behaviours, wired to the player's functions. */

var store = {
  get: function (key, fallback) {
    try {
      var raw = localStorage.getItem("auxkord." + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  },
  set: function (key, value) {
    try { localStorage.setItem("auxkord." + key, JSON.stringify(value)); } catch (e) {}
  }
};

TRACKS[1].lyrics = {
  note: "Sample lyrics written for this preview, not the recorded words.",
  lines: ["MAD 4, and the room goes wide", "One more lap before the light", "I keep the frequency beside me", "Oregon rain on the ride"]
};
TRACKS[2].lyrics = {
  note: "Sample lyrics written for this preview, not the recorded words.",
  lines: ["Doing me, doing me, doing me", "Same town, new frequency", "Turn the platter, let it run", "Side A fading into sun"]
};

state.rpm = 33.333;
state.pitch = 0;
state.volume = 0.4;
state.muted = false;

var liked = {};
store.get("likes", [1, 2]).forEach(function (id) { liked[id] = true; });
var followed = {};
store.get("follows", []).forEach(function (name) { followed[name] = true; });
var recent = store.get("recent", []);
var collected = {};
store.get("collected", [1, 2]).forEach(function (id) { collected[id] = true; });
var np = $("#npSheet");

function rpmLabel() { return state.rpm > 40 ? "45 RPM" : "33⅓ RPM"; }
function spinSeconds() { return (60 / state.rpm) / (1 + state.pitch / 100); }

function saveLikes() {
  var ids = Object.keys(liked).filter(function (key) { return liked[key]; }).map(Number);
  store.set("likes", ids);
}
function saveFollows() {
  store.set("follows", Object.keys(followed).filter(function (key) { return followed[key]; }));
}

function renderLikes() {
  $$(".row-like").forEach(function (btn) {
    var row = btn.closest("[data-track]");
    if (!row) return;
    var id = Number(row.getAttribute("data-track"));
    var on = !!liked[id];
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.setAttribute("aria-label", (on ? "Remove " : "Save ") + (row.getAttribute("data-title") || "track") + (on ? " from saved" : ""));
  });
  var savedRows = $("#savedRows");
  if (savedRows) {
    var shown = 0;
    $$(".row", savedRows).forEach(function (row) {
      var on = !!liked[Number(row.getAttribute("data-track"))];
      row.hidden = !on;
      if (on) shown++;
    });
    var empty = $("#savedEmpty");
    if (empty) empty.hidden = shown > 0;
    var count = $("#savedCount");
    if (count) count.textContent = String(shown);
  }
}

function renderFollows() {
  $$("[data-follow]").forEach(function (btn) {
    var name = btn.getAttribute("data-follow");
    var on = !!followed[name];
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.textContent = on ? "Following" : "Follow";
  });
}

function renderRecent() {
  var list = $("#recentList");
  if (!list) return;
  if (!recent.length) {
    list.innerHTML = '<li class="small">Nothing played in this browser yet.</li>';
    return;
  }
  list.innerHTML = recent.map(function (id) {
    var t = TRACKS[id];
    if (!t) return "";
    return '<li><button type="button" data-play="' + id + '"><span><b>' + t.title + '</b><span>' + t.artist + '</span></span><span class="n">' + t.code + "</span></button></li>";
  }).join("");
}

function renderQueue() {
  var list = $("#npQueue");
  if (!list) return;
  list.innerHTML = [1, 2].map(function (id) {
    var t = TRACKS[id];
    var now = id === state.id;
    return '<li><button type="button" data-play="' + id + '"' + (now ? ' class="now"' : "") + '><span class="n">' + (now && state.playing ? "On" : "0" + id) + '</span><span><b>' + t.title + "</b><span>" + t.artist + '</span></span><span class="n">' + clock(t.duration) + "</span></button></li>";
  }).join("");
}

function syncPress() {
  var track = TRACKS[state.id];
  var spin = spinSeconds().toFixed(2) + "s";
  document.documentElement.style.setProperty("--spin", spin);

  var npTitle = $("#npTitle");
  if (npTitle) npTitle.textContent = track.title;
  var npArtist = $("#npArtist");
  if (npArtist) npArtist.textContent = track.artist + ", " + track.code + ". Demo audio.";
  var npLabel = $("#npLabelTitle");
  if (npLabel) npLabel.textContent = track.title;
  var npSpeed = $("#npLabelSpeed");
  if (npSpeed) npSpeed.textContent = "Side A, " + rpmLabel();
  var npLike = $("#npLike");
  if (npLike) {
    npLike.setAttribute("aria-pressed", liked[state.id] ? "true" : "false");
    npLike.textContent = liked[state.id] ? "Saved" : "Save";
  }
  var lyrics = $("#npLyrics");
  if (lyrics) lyrics.innerHTML = track.lyrics.lines.map(function (line) { return "<p>" + line + "</p>"; }).join("");
  var lyricNote = $("#npLyricNote");
  if (lyricNote) lyricNote.textContent = track.lyrics.note;

  var rpm = $("#boothRpm");
  if (rpm) rpm.textContent = rpmLabel();

  var vol = $("#pbVol");
  if (vol) {
    if (document.activeElement !== vol) vol.value = String(state.volume);
    vol.setAttribute("aria-valuetext", state.muted ? "Muted" : Math.round(state.volume * 100) + "%");
  }
  var mute = $("#pbMute");
  if (mute) {
    mute.setAttribute("aria-pressed", state.muted ? "true" : "false");
    mute.setAttribute("aria-label", state.muted ? "Unmute" : "Mute");
  }

  renderLikes();
  renderFollows();
  renderRecent();
  renderQueue();
  renderCollect();
  renderPressings();
}

var paintBase = paint;
paint = function () {
  paintBase();
  syncPress();
};

var playBase = play;
play = function (id) {
  playBase(id);
  if (!state.playing) return;
  recent = [state.id].concat(recent.filter(function (x) { return x !== state.id; })).slice(0, 6);
  store.set("recent", recent);
  renderRecent();
};

/* now playing sheet */
function openNp() {
  if (!np) return;
  syncPress();
  if (np.showModal) np.showModal();
  else np.setAttribute("open", "");
}
var pbDeck = $("#pbDeck");
if (pbDeck) pbDeck.addEventListener("click", openNp);

var npLike = $("#npLike");
if (npLike) npLike.addEventListener("click", function () {
  var id = state.id;
  liked[id] = !liked[id];
  saveLikes();
  syncPress();
  toast(liked[id] ? TRACKS[id].title + " saved in this browser." : TRACKS[id].title + " removed from saved.");
});

var shareBtn = $("#npShare");
if (shareBtn) shareBtn.addEventListener("click", function () {
  var track = TRACKS[state.id];
  var data = { title: track.title + " by " + track.artist, text: "AUX KORD preview", url: location.href };
  if (navigator.share) {
    navigator.share(data).catch(function () {});
    return;
  }
  if (navigator.clipboard) {
    navigator.clipboard.writeText(location.href).then(function () {
      toast("Link copied.");
    }, function () {
      toast("Copy is not available in this browser.");
    });
    return;
  }
  toast("Sharing is not available in this browser.");
});

/* likes, everywhere */
document.addEventListener("click", function (event) {
  var like = event.target.closest(".row-like");
  if (!like) return;
  var row = like.closest("[data-track]");
  if (!row) return;
  var id = Number(row.getAttribute("data-track"));
  liked[id] = like.getAttribute("aria-pressed") === "true";
  saveLikes();
  syncPress();
});

/* follows */
$$("[data-follow]").forEach(function (btn) {
  btn.addEventListener("click", function () {
    var name = btn.getAttribute("data-follow");
    followed[name] = !followed[name];
    saveFollows();
    syncPress();
    toast(followed[name] ? "Following " + name + " in this browser." : "Unfollowed " + name + ".");
  });
});

/* volume */
function applyGain() {
  if (!master) return;
  master.gain.value = state.muted ? 0 : 0.5 * state.volume;
}
var vol = $("#pbVol");
if (vol) vol.addEventListener("input", function () {
  state.volume = Number(vol.value);
  state.muted = false;
  applyGain();
  syncPress();
});
function toggleMute() {
  state.muted = !state.muted;
  applyGain();
  syncPress();
  toast(state.muted ? "Muted." : "Sound on.");
}
var muteBtn = $("#pbMute");
if (muteBtn) muteBtn.addEventListener("click", toggleMute);

/* deck speed and pitch */
function setSpeed(rpm) {
  state.rpm = rpm;
  var a = $("#speed33"), b = $("#speed45");
  if (a) a.setAttribute("aria-pressed", rpm < 40 ? "true" : "false");
  if (b) b.setAttribute("aria-pressed", rpm > 40 ? "true" : "false");
  syncPress();
  toast("Deck set to " + rpmLabel() + ". The demo tempo follows.");
}
var s33 = $("#speed33"), s45 = $("#speed45");
if (s33) s33.addEventListener("click", function () { setSpeed(33.333); });
if (s45) s45.addEventListener("click", function () { setSpeed(45); });
var pitch = $("#boothPitch");
if (pitch) pitch.addEventListener("input", function () {
  state.pitch = Number(pitch.value);
  syncPress();
});

/* stop returns the deck to the start and lifts the arm */
var stopBtn = $("#boothStop");
if (stopBtn) stopBtn.addEventListener("click", function () {
  pause();
  state.elapsed = 0;
  state.offset = 0;
  var seek = $("#pbSeek");
  if (seek) seek.value = "0";
  var pos = $("#pbPos");
  if (pos) pos.textContent = "0:00";
  paint();
  toast("Deck stopped. The arm is back.");
});

function seekBy(seconds) {
  var el = $("#pbSeek");
  if (!el) return;
  var max = Number(el.max) || TRACKS[state.id].duration;
  var value = Math.max(0, Math.min(max, Number(el.value) + seconds));
  el.value = String(value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

document.addEventListener("keydown", function (event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  var target = event.target;
  if (target && target.closest && target.closest("input,textarea,select,[contenteditable]")) return;
  var inPlayer = target && target.closest && target.closest("#pbar, #npSheet");
  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    if (!inPlayer) return;
    event.preventDefault();
    seekBy(event.key === "ArrowRight" ? 5 : -5);
    return;
  }
  if (target && target.closest && target.closest("button,a")) return;
  if (event.key === " " || event.code === "Space") {
    event.preventDefault();
    toggle();
  } else if (event.key === "m" || event.key === "M") {
    toggleMute();
  } else if (event.key === "n" || event.key === "N") {
    next();
  } else if (event.key === "p" || event.key === "P") {
    prev();
  } else if (event.key === "/") {
    event.preventDefault();
    var searchInput = $("#appSearchInput");
    if (searchInput) searchInput.focus();
  }
});

syncPress();

/* ---------------- digital vinyls ---------------- */
function renderCollect() {
  $$("[data-collect]").forEach(function (btn) {
    var id = Number(btn.getAttribute("data-collect"));
    var on = !!collected[id];
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.textContent = on ? "Collected" : "Collect";
  });
}

function renderPressings() {
  $$("[data-pressing]").forEach(function (card) {
    var on = Number(card.getAttribute("data-pressing")) === state.id && state.playing;
    card.classList.toggle("is-playing", on);
  });
}

$$("[data-collect]").forEach(function (btn) {
  btn.addEventListener("click", function () {
    var id = Number(btn.getAttribute("data-collect"));
    collected[id] = !collected[id];
    store.set("collected", Object.keys(collected).filter(function (key) { return collected[key]; }).map(Number));
    syncPress();
    toast(collected[id] ? TRACKS[id].title + " collected in this browser." : TRACKS[id].title + " removed from your pressings.");
  });
});

var pattern = store.get("pattern", "classic");
function applyPattern(name, announce) {
  pattern = name;
  $$(".pressing-disc").forEach(function (disc) {
    disc.classList.remove("p-classic", "p-splatter", "p-marble", "p-tide");
    disc.classList.add("p-" + name);
  });
  $$("[data-pattern]").forEach(function (btn) {
    btn.setAttribute("aria-pressed", btn.getAttribute("data-pattern") === name ? "true" : "false");
  });
  store.set("pattern", name);
  if (announce) toast("Pressing pattern set to " + (PATTERN_NAMES[name] || name) + ".");
}
var PATTERN_NAMES = { classic: "Classic", splatter: "Splatter", marble: "Marble", tide: "Tide" };
$$("[data-pattern]").forEach(function (btn) {
  btn.addEventListener("click", function () {
    applyPattern(btn.getAttribute("data-pattern"), true);
  });
});
applyPattern(pattern, false);

/* ---------------- tides you make ---------------- */
var tideList = $("#tideList");
var tideCreate = $("#tideCreate");
if (tideList && tideCreate) tideCreate.addEventListener("click", function () {
  var input = $("#tideName");
  var name = (input.value || "").trim();
  if (!name) return;
  var art = document.createElement("div");
  art.className = "tide-art t3";
  art.setAttribute("aria-hidden", "true");
  for (var i = 0; i < 12; i++) art.appendChild(document.createElement("i"));
  var body = document.createElement("div");
  body.className = "tide-body";
  var title = document.createElement("b");
  title.textContent = name;
  var meta = document.createElement("span");
  meta.className = "small";
  meta.textContent = "Your Tide, 1 track";
  var copy = document.createElement("p");
  copy.className = "small";
  copy.textContent = "Created in this browser for this preview.";
  var foot = document.createElement("div");
  foot.className = "tide-foot";
  var play = document.createElement("button");
  play.className = "btn btn--sm";
  play.type = "button";
  play.setAttribute("data-play", "1");
  play.textContent = "Play";
  var tag = document.createElement("span");
  tag.className = "small";
  tag.textContent = "This browser";
  foot.appendChild(play);
  foot.appendChild(tag);
  body.appendChild(title);
  body.appendChild(meta);
  body.appendChild(copy);
  body.appendChild(foot);
  var card = document.createElement("article");
  card.className = "tide";
  card.appendChild(art);
  card.appendChild(body);
  tideList.appendChild(card);
  var note = $("#tideNote");
  if (note) note.textContent = name + " added below. It stays in this browser for this preview.";
  input.value = "";
});

syncPress();
