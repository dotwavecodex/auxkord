/* AUX KORD / studio polish. Layout, ambient colour and a restrained spotlight. */
(function () {
  var root = document.documentElement;
  var pbar = document.querySelector(".pbar");
  var title = document.querySelector("#pbTitle");

  function syncDock() {
    if (!pbar) return;
    var h = pbar.offsetHeight;
    if (h > 0) root.style.setProperty("--dock-h", h + "px");
  }

  if (pbar) {
    if ("ResizeObserver" in window) new ResizeObserver(syncDock).observe(pbar);
    window.addEventListener("resize", syncDock, { passive: true });
    window.addEventListener("load", syncDock);
    var soon = function () { syncDock(); setTimeout(syncDock, 80); };
    new MutationObserver(soon).observe(pbar, { attributes: true, attributeFilter: ["class", "style"] });
    new MutationObserver(soon).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    syncDock();
  }

  var palettes = {
    "MAD 4": ["rgba(214,242,58,.20)", "rgba(11,29,33,.22)"],
    "DOING ME": ["rgba(249,88,10,.15)", "rgba(178,141,255,.14)"]
  };

  function ambient() {
    var name = title ? title.textContent.trim() : "";
    var pair = palettes[name] || palettes["MAD 4"];
    root.style.setProperty("--ambient-a", pair[0]);
    root.style.setProperty("--ambient-b", pair[1]);
  }

  if (title) {
    new MutationObserver(ambient).observe(title, { childList: true, subtree: true, characterData: true });
    ambient();
  }

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) {
    document.addEventListener("pointermove", function (event) {
      if (innerWidth < 900) return;
      var hero = document.querySelector(".view:not([hidden]) .hero");
      if (!hero) return;
      var r = hero.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) return;
      hero.style.setProperty("--mx", (((event.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
      hero.style.setProperty("--my", (((event.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
    }, { passive: true });
  }
})();
