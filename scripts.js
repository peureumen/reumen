// Carmen site logic: theme, shared header/footer, home page, mod pages.
// Mod data lives in mods.js, which must be loaded first.
(function () {
  "use strict";

  const BASE = document.body.dataset.base || "./";
  const root = document.documentElement;

  // ---------- tiny helpers ----------
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  const ICON = {
    download: '<svg viewBox="0 0 8 8" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 0h2v3H3zM1 3h6v1H1zM2 4h4v1H2zM3 5h2v1H3zM0 6h1v1H0zM7 6h1v1H7zM0 7h8v1H0z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="square" aria-hidden="true"><path d="m4 12 5 5L20 6"/></svg>',
    external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v6H4V6h6"/></svg>',
    discord: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 20l1.1-4.2A8.4 8.4 0 1 1 21 11.5Z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3Z"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
  };

  function withIcon(node, icon, label) {
    node.replaceChildren();
    if (icon) node.insertAdjacentHTML("beforeend", icon);
    node.append(el("span", "", label));
  }

  function formatSize(bytes) {
    if (!bytes) return "";
    return bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(bytes / 1024)) + " KB";
  }
  function formatDate(iso) {
    if (!iso) return "";
    return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  }
  function compact(n) {
    return n >= 1000 ? new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(n) : String(n);
  }

  // ---------- theme (the first paint is handled by a tiny inline script in <head>) ----------
  function currentTheme() {
    return root.dataset.theme === "light" ? "light" : "dark";
  }

  // Images and canvases can't be dragged out of the page (covers ones added later too).
  document.addEventListener("dragstart", (e) => {
    if (e.target instanceof Element && e.target.closest("img, canvas")) e.preventDefault();
  });

  // ---------- shared header + footer ----------
  function buildChrome() {
    const header = el("header", "topbar");
    header.innerHTML =
      '<div class="wrap bar">' +
        '<a class="brand" href="' + BASE + '"><img class="brand-logo" src="' + BASE + 'title/reumen-mods-nav.png" alt="Reumen Mods" width="80" height="34"></a>' +
        '<nav class="nav" aria-label="Main">' +
          '<a href="' + BASE + '#mods"><svg class="nav-ic" viewBox="0 0 8 8" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="M1 1h3v3H1zM5 1h2v3H5zM1 5h3v2H1zM5 5h2v2H5z"/></svg><span>Mods</span></a>' +
          '<a href="' + BASE + '#install"><svg class="nav-ic" viewBox="0 0 8 8" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 0h2v4h2v1H6v1H5v1H3V6H2V5H1V4h2zM1 7h6v1H1z"/></svg><span>Install</span></a>' +
          '<a href="' + BASE + '#faq"><svg class="nav-ic" viewBox="0 0 8 8" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="M2 0h4v1H2zM1 1h2v1H1zM5 1h2v2H5zM4 3h2v1H4zM3 4h2v1H3zM3 6h2v2H3z"/></svg><span>FAQ</span></a>' +
          '<a class="nav-discord" href="' + SITE.discordUrl + '" target="_blank" rel="noopener"><svg class="nav-ic" viewBox="0 0 8 8" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 1h8v5H5v2L3 6H0zM2 3h1v1H2zM5 3h1v1H5z" fill-rule="evenodd"/></svg><span>Discord</span></a>' +
        '</nav>' +
        '<a class="btn btn-pink btn-sm bar-discord" href="' + SITE.discordUrl + '" target="_blank" rel="noopener">' + ICON.discord + '<span>Discord</span></a>' +
        '<button class="icon-btn theme-toggle" type="button"></button>' +
      '</div>';

    const toggle = header.querySelector(".theme-toggle");
    function paintToggle() {
      const dark = currentTheme() === "dark";
      toggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      toggle.innerHTML = dark ? ICON.sun : ICON.moon;
    }
    paintToggle();
    toggle.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      root.classList.add("theme-anim");
      clearTimeout(toggle._t);
      toggle._t = setTimeout(() => root.classList.remove("theme-anim"), 350);
      root.dataset.theme = next;
      try { localStorage.setItem("carmenTheme", next); } catch (e) {}
      paintToggle();
      toggle.classList.remove("spin");
      void toggle.offsetWidth; // restart the animation
      toggle.classList.add("spin");
    });

    const skip = el("a", "skip", "Skip to content");
    skip.href = "#main";

    const footer = el("footer", "footer");
    footer.innerHTML =
      '<div class="wrap">' +
        '<div class="footer-grid">' +
          '<div class="footer-about">' +
            '<a class="brand" href="' + BASE + '"><img src="' + BASE + 'nav-icon.png" alt="" width="32" height="32" loading="lazy"><span>Carmen</span></a>' +
            '<p>Free Minecraft mods for Fabric, made by Carmen.</p>' +
          '</div>' +
          '<nav class="footer-col" aria-label="Explore"><h2>Explore</h2>' +
            '<a href="' + BASE + '#mods">Mods</a><a href="' + BASE + '#install">How to install</a><a href="' + BASE + '#faq">FAQ</a>' +
          '</nav>' +
          '<nav class="footer-col" aria-label="Community"><h2>Community</h2>' +
            '<a href="' + SITE.discordUrl + '" target="_blank" rel="noopener">Discord</a>' +
            '<a href="' + SITE.youtubeUrl + '" target="_blank" rel="noopener">YouTube</a>' +
            '<a href="' + SITE.tiktokUrl + '" target="_blank" rel="noopener">TikTok</a>' +
          '</nav>' +
        '</div>' +
        '<div class="footer-bottom">' +
          '<span>(c) ' + new Date().getFullYear() + ' Carmen</span>' +
          '<span>Independent, unofficial mods. Not affiliated with Mojang or Microsoft.</span>' +
        '</div>' +
      '</div>';

    document.body.prepend(header);
    document.body.prepend(skip);
    document.body.append(footer);
  }

  // ---------- GitHub releases (one request per repo, cached 10 minutes) ----------
  function fetchReleases(repo) {
    const key = "carmenReleases:" + repo;
    try {
      const cached = JSON.parse(sessionStorage.getItem(key));
      if (cached && Date.now() - cached.t < 600000) return Promise.resolve(cached.d);
    } catch (e) {}
    return fetch("https://api.github.com/repos/" + repo + "/releases?per_page=100", {
      headers: { Accept: "application/vnd.github+json" }
    })
      .then(r => {
        if (!r.ok) throw new Error("GitHub API returned HTTP " + r.status);
        return r.json();
      })
      .then(list => {
        const slim = list.map(r => ({
          tag_name: r.tag_name, name: r.name, draft: r.draft, prerelease: r.prerelease,
          published_at: r.published_at, created_at: r.created_at, html_url: r.html_url,
          assets: (r.assets || []).map(a => ({
            name: a.name, size: a.size, download_count: a.download_count, browser_download_url: a.browser_download_url
          }))
        }));
        try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: slim })); } catch (e) {}
        return slim;
      });
  }

  // Accept the exact tag, or versioned tags that start with the mod's tag.
  function releasesFor(releases, tag) {
    return releases
      .filter(r => !r.draft && !r.prerelease &&
        (r.tag_name === tag || r.tag_name.startsWith(tag + "-") || r.tag_name.startsWith(tag + "_")))
      .sort((a, b) => new Date(b.published_at || b.created_at) - new Date(a.published_at || a.created_at));
  }

  function pickJar(release) {
    const jars = (release.assets || []).filter(a =>
      /\.jar$/i.test(a.name) && !/-(sources|dev|javadoc)\.jar$/i.test(a.name));
    return jars.find(a => a.name.includes(SITE.mc)) || jars[0] || null;
  }

  function summarize(releases, mod) {
    const all = releasesFor(releases, mod.tag);
    const latest = all[0] || null;
    const downloads = all.reduce((sum, r) => sum + r.assets.reduce((s, a) => s + (a.download_count || 0), 0), 0);
    return { latest, jar: latest ? pickJar(latest) : null, downloads };
  }

  const releaseCache = {};
  function loadSummary(mod) {
    if (!releaseCache[mod.repo]) releaseCache[mod.repo] = fetchReleases(mod.repo);
    return releaseCache[mod.repo].then(list => summarize(list, mod));
  }


  // ---------- motion helpers ----------
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // After a real download click, say so on the button for a moment.
  function confirmDownload(button) {
    button.addEventListener("click", () => {
      if (button.classList.contains("is-loading") || button.getAttribute("target") === "_blank") return;
      if (!button.classList.contains("is-done")) button._label = button.innerHTML;
      withIcon(button, ICON.check, "Download started");
      button.classList.remove("is-done");
      void button.offsetWidth;
      button.classList.add("is-done");
      clearTimeout(button._t);
      button._t = setTimeout(() => {
        button.innerHTML = button._label;
        button.classList.remove("is-done");
      }, 2600);
    });
  }

  // The thumbnail you click is the one that travels to the mod page (see view-transition in styles.css).
  function travelOnClick(link, art) {
    link.addEventListener("click", () => {
      document.querySelectorAll(".vt-thumb").forEach(n => n.classList.remove("vt-thumb"));
      art.classList.add("vt-thumb");
    });
  }
  window.addEventListener("pageshow", e => {
    if (e.persisted) document.querySelectorAll(".vt-thumb").forEach(n => n.classList.remove("vt-thumb"));
  });

  // Mobile tab bar: highlight the section you're reading.
  function tabSpy() {
    const links = Array.from(document.querySelectorAll(".nav a[href*='#']"));
    if (!links.length || !("IntersectionObserver" in window)) return;
    const map = new Map();
    links.forEach((a) => { const s = document.getElementById(a.hash.slice(1)); if (s) map.set(s, a); });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { const a = map.get(e.target); if (a) a.classList.toggle("is-here", e.isIntersecting); });
    }, { rootMargin: "-35% 0px -55% 0px" });
    map.forEach((_, s) => io.observe(s));
  }

  // Hero title: the letters drop in, MODS slides up, a white flash swaps the pieces for the single finished image.
  // Pieces only load for the animation; if anything fails the finished image simply shows.
  function playTitle() {
    const title = document.querySelector(".logo-title");
    if (!title || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const imgs = Array.from(title.querySelectorAll(".pc img"));
    const ready = Promise.all(imgs.map((i) => (i.decode ? i.decode().catch(() => {}) : Promise.resolve())));
    Promise.race([ready, new Promise((r) => setTimeout(r, 2500))]).then(() => {
      title.classList.add("logo-play");
      // Scroll the title out of view and back: the intro plays again.
      if (!("IntersectionObserver" in window)) return;
      let away = false;
      new IntersectionObserver((entries) => {
        const seen = entries[entries.length - 1].isIntersecting;
        if (!seen) { away = true; return; }
        if (!away) return;
        away = false;
        title.classList.remove("logo-play");
        void title.offsetWidth; // restart every animation
        title.classList.add("logo-play");
      }).observe(title);
    });
  }

  // Hero avatar toy: tilts toward the cursor, squishes when pressed, hops with a burst of pixels on click,
  // and does a full spin on every 5th quick click. Keyboard (Enter/Space) works too.
  function avatarToy() {
    const art = document.querySelector(".hero-art");
    if (!art) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    art.classList.add("toy");
    art.setAttribute("role", "button");
    art.setAttribute("tabindex", "0");
    art.setAttribute("aria-label", "Carmen's avatar. Press to make it hop.");
    if (calm) return;

    const set = (rx, ry, s) => {
      art.style.setProperty("--rx", rx + "deg");
      art.style.setProperty("--ry", ry + "deg");
      art.style.setProperty("--s", s);
    };
    let hover = false, down = false;
    const base = () => (down ? 0.93 : hover ? 1.05 : 1);

    art.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      hover = true;
      const r = art.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      set((-ny * 16).toFixed(2), (nx * 16).toFixed(2), base());
    });
    art.addEventListener("pointerleave", () => { hover = false; down = false; set(0, 0, 1); });
    art.addEventListener("pointerdown", () => { down = true; art.style.setProperty("--s", base()); });
    window.addEventListener("pointerup", () => { if (down) { down = false; art.style.setProperty("--s", base()); } });

    const colors = ["#ff8fc0", "#ffffff", "#ffd1e3", "#ff5fa8", "#c44ac4"];
    function burst() {
      const w = art.clientWidth, h = art.clientHeight;
      for (let i = 0; i < 16; i++) {
        const p = document.createElement("i");
        p.className = "toy-px";
        const size = 6 + Math.floor(Math.random() * 3) * 3;
        p.style.cssText = "width:" + size + "px;height:" + size + "px;background:" + colors[i % colors.length] +
          ";left:" + (w / 2 - size / 2) + "px;top:" + (h * 0.35) + "px";
        art.append(p);
        const ang = (-Math.PI / 2) + (Math.random() - 0.5) * Math.PI * 1.25;
        const dist = 90 + Math.random() * 110;
        const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist;
        p.animate([
          { transform: "translate(0,0) scale(1)", opacity: 1 },
          { transform: "translate(" + dx * 0.7 + "px," + dy + "px) scale(1)", opacity: 1, offset: 0.55 },
          { transform: "translate(" + dx + "px," + (dy + 150) + "px) scale(.4)", opacity: 0 }
        ], { duration: 650 + Math.random() * 350, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => p.remove();
      }
    }

    function pop(spin) {
      burst();
      art.animate([
        { translate: "0 0", scale: "1 1", rotate: "0deg" },
        { translate: "0 4px", scale: "1.1 .88", rotate: "0deg", offset: 0.12 },
        { translate: "0 -34px", scale: ".92 1.1", rotate: spin ? "180deg" : "0deg", offset: 0.45 },
        { translate: "0 0", scale: "1.12 .86", rotate: spin ? "360deg" : "0deg", offset: 0.75 },
        { translate: "0 -6px", scale: ".97 1.04", rotate: spin ? "360deg" : "0deg", offset: 0.88 },
        { translate: "0 0", scale: "1 1", rotate: spin ? "360deg" : "0deg" }
      ], { duration: spin ? 900 : 620, easing: "cubic-bezier(.3,.6,.3,1)" });
    }
    // Block-break cracks (crack.png, 6 frames of 16px over the avatar, like mining a block):
    //  - a tap adds one stage, then the avatar hops;
    //  - holding keeps adding stages until the block breaks;
    //  - the click that finishes the crack, or the hold, makes it roll and the cracks reset.
    // Cracks also heal after a pause.
    const STAGES = 6, HOLD_AFTER = 220, HOLD_STEP = 150;
    let stage = 0, crack = null, heal = 0, holdWait = 0, holdTick = 0, holding = false, pressed = false, heldThisPress = false;
    const clearCrack = () => { clearTimeout(heal); if (crack) crack.remove(); crack = null; stage = 0; };
    function showStage() {
      clearTimeout(heal);
      if (!crack) { crack = document.createElement("i"); crack.className = "crack"; art.append(crack); }
      crack.style.backgroundPosition = (stage / (STAGES - 1)) * 100 + "% 0";
      stage++;
      const broke = stage === STAGES;
      if (!broke) heal = setTimeout(clearCrack, 2500);
      return broke;
    }
    function snap(broke) {
      setTimeout(() => {
        pop(broke);
        if (broke) setTimeout(clearCrack, 260);
      }, 120);
    }
    function tap() { snap(showStage()); }
    function holdStep() {
      if (!holding) return;
      if (showStage()) { holding = false; snap(true); return; }
      holdTick = setTimeout(holdStep, HOLD_STEP);
    }
    function pressStart() {
      if (pressed) return;
      pressed = true; heldThisPress = false;
      holdWait = setTimeout(() => { holding = heldThisPress = true; holdStep(); }, HOLD_AFTER);
    }
    function pressEnd() {
      if (!pressed) return;
      pressed = false;
      clearTimeout(holdWait);
      if (holding) { holding = false; clearTimeout(holdTick); }
    }
    art.addEventListener("pointerdown", (e) => { if (e.button === 0) pressStart(); });
    window.addEventListener("pointerup", pressEnd);
    window.addEventListener("pointercancel", pressEnd);
    art.addEventListener("pointerleave", pressEnd);
    art.addEventListener("contextmenu", (e) => e.preventDefault());
    art.addEventListener("click", () => { if (heldThisPress) { heldThisPress = false; return; } tap(); });
    art.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      if (!e.repeat) pressStart();
    });
    art.addEventListener("keyup", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const wasHeld = heldThisPress;
      pressEnd();
      if (!wasHeld) tap();
    });
  }

  // Hero avatar: starts as a few big blocks and sharpens smoothly, like a world loading in.
  // The block size is eased every frame, so it runs at the screen's full refresh rate.
  function pixelResolve(box) {
    const img = box.querySelector("img");
    const finish = () => box.classList.remove("will-resolve");
    if (!img || calm) return finish();
    const run = () => {
      const size = 256, from = 6, delay = 150, duration = 1000;
      const canvas = el("canvas", "resolve-canvas");
      canvas.width = canvas.height = size;
      canvas.setAttribute("aria-hidden", "true");
      const ctx = canvas.getContext("2d");
      const tmp = document.createElement("canvas");
      const tctx = tmp.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      box.append(canvas);
      let last = 0, start = null;
      const paint = n => {
        tmp.width = tmp.height = n;
        tctx.drawImage(img, 0, 0, n, n);
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(tmp, 0, 0, size, size);
        last = n;
      };
      const frame = now => {
        if (start === null) start = now + delay;
        const t = Math.min(1, Math.max(0, (now - start) / duration));
        const eased = 1 - Math.pow(1 - t, 3);
        // grow exponentially so every doubling of detail takes the same time
        const n = Math.round(from * Math.pow(size / from, eased));
        if (n !== last) paint(n);
        if (t < 1) return requestAnimationFrame(frame);
        finish();
        canvas.style.opacity = "0";
        setTimeout(() => canvas.remove(), 300);
      };
      requestAnimationFrame(frame);
    };
    if (img.complete && img.naturalWidth) run();
    else {
      img.addEventListener("load", run, { once: true });
      img.addEventListener("error", finish, { once: true });
    }
  }

  // ---------- shared pieces ----------
  function chipRow(mod) {
    const row = el("div", "chips");
    row.append(el("span", "chip chip-free", "Free"), el("span", "chip", SITE.loader + " " + SITE.mc));
    (mod.tags || []).forEach(t => row.append(el("span", "chip chip-tag", t)));
    return row;
  }

  function thumb(mod, className, size) {
    const wrap = el("span", className);
    const fallback = () => wrap.replaceChildren(el("span", "thumb-fallback", mod.name.trim().charAt(0).toUpperCase()));
    if (!mod.thumbnail) { fallback(); return wrap; }
    const img = el("img");
    img.src = /^https?:/.test(mod.thumbnail) ? mod.thumbnail : BASE + mod.thumbnail;
    img.alt = "";
    img.width = size;
    img.height = size;
    img.decoding = "async";
    img.addEventListener("error", fallback);
    wrap.append(img);
    return wrap;
  }

  // ---------- HOME ----------
  function renderHome() {
    const heroArt = document.querySelector(".hero-art.will-resolve");
    if (heroArt) pixelResolve(heroArt);
    playTitle();
    avatarToy();
    tabSpy();
    const featuredHost = document.getElementById("featured");
    const grid = document.getElementById("mod-grid");
    if (!grid) return;

    const count = document.getElementById("mod-count");
    if (count) count.textContent = githubMods.length;

    // Featured
    const featured = githubMods.find(m => m.slug === SITE.featured);
    let featuredDownload = null;
    if (featuredHost && featured) {
      const card = el("article", "block featured");
      const art = thumb(featured, "featured-art", 320);
      const body = el("div", "featured-body");
      const name = el("h3", "featured-name");
      const link = el("a", "", featured.name);
      link.href = "mods/" + featured.slug;
      name.append(link);
      const actions = el("div", "actions");
      const more = el("a", "btn btn-quiet", "Details");
      more.href = "mods/" + featured.slug;
      featuredDownload = el("a", "btn btn-go");
      featuredDownload.href = "https://github.com/" + featured.repo + "/releases/tag/" + featured.tag;
      featuredDownload.target = "_blank";
      featuredDownload.rel = "noopener noreferrer";
      withIcon(featuredDownload, ICON.download, "Download .jar");
      actions.append(featuredDownload, more);
      confirmDownload(featuredDownload);
      travelOnClick(link, art);
      travelOnClick(more, art);
      body.append(
        el("p", "featured-flag", "Featured"),
        name,
        el("p", "featured-line", featured.tagline),
        chipRow(featured),
        actions
      );
      card.append(art, body);
      featuredHost.replaceChildren(card);
    }

    // Grid
    const statNodes = {};
    githubMods.forEach(mod => {
      const card = el("a", "block mod");
      card.href = "mods/" + mod.slug;
      const body = el("span", "mod-body");
      const stat = el("span", "mod-stat");
      stat.setAttribute("role", "img");
      stat.hidden = true;
      statNodes[mod.slug] = stat;
      body.append(
        el("span", "mod-name", mod.name),
        el("span", "mod-line", mod.tagline),
        el("span", "mod-foot")
      );
      const foot = body.querySelector(".mod-foot");
      const tagGroup = el("span", "mod-tags");
      (mod.tags || []).forEach(t => tagGroup.append(el("span", "chip chip-tag", t)));
      foot.append(tagGroup, stat);
      const art = thumb(mod, "mod-art", 320);
      card.append(art, body);
      travelOnClick(card, art);
      grid.append(card);
    });

    // Live info from GitHub; the page works fine without it.
    const repos = [...new Set(githubMods.map(m => m.repo))];
    repos.forEach(repo => {
      fetchReleases(repo).then(list => {
        githubMods.filter(m => m.repo === repo).forEach(mod => {
          const s = summarize(list, mod);
          const stat = statNodes[mod.slug];
          if (stat && s.downloads > 0) {
            const label = s.downloads.toLocaleString() + " downloads";
            stat.setAttribute("aria-label", label);
            stat.title = label;
            stat.innerHTML = ICON.download + "<span>" + compact(s.downloads) + "</span>";
            stat.hidden = false;
          }
          if (mod === githubMods.find(m => m.slug === SITE.featured) && featuredDownload && s.jar) {
            featuredDownload.href = s.jar.browser_download_url;
            featuredDownload.removeAttribute("target");
            featuredDownload.removeAttribute("rel");
          }
        });
      }).catch(() => {});
    });

    // Fill in site-wide links
    document.querySelectorAll("[data-site-link]").forEach(a => { a.href = SITE[a.dataset.siteLink] || a.href; });
  }

  // ---------- MOD PAGE ----------
  function renderModPage() {
    const app = document.getElementById("mod-app");
    if (!app) return;
    const index = githubMods.findIndex(m => m.slug === document.body.dataset.mod);
    if (index < 0) {
      app.replaceChildren(el("p", "empty", "That mod page doesn't exist. Pick one from the list."));
      return;
    }
    const mod = githubMods[index];
    const releasesUrl = "https://github.com/" + mod.repo + "/releases";

    // Header
    const back = el("a", "back", "All mods");
    back.href = BASE + "#mods";

    const head = el("section", "mod-head");
    const text = el("div", "mod-head-text");
    const dl = el("div", "dl");
    const button = el("a", "btn btn-go btn-lg is-loading");
    button.href = releasesUrl;
    button.append(el("span", "", "Finding latest version..."));
    const meta = el("p", "dl-meta", "Checking GitHub for the newest file.");
    meta.setAttribute("aria-live", "polite");
    dl.append(button, meta);
    confirmDownload(button);
    text.append(el("h1", "", mod.name), el("p", "mod-tagline", mod.tagline), chipRow(mod), dl);
    head.append(thumb(mod, "mod-hero", 320), text);

    // Main column
    const main = el("div", "mod-main");
    const paragraphs = (mod.about || "").split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
    if (paragraphs.length || mod.banner) {
      const about = el("section", "block prose");
      about.append(el("h2", "", "About"));
      if (mod.banner) {
        const banner = el("img", "banner");
        banner.src = mod.banner;
        banner.alt = "";
        banner.loading = "lazy";
        banner.addEventListener("error", () => banner.remove());
        about.append(banner);
      }
      paragraphs.forEach(p => about.append(el("p", "", p)));
      main.append(about);
    }
    if (mod.features && mod.features.length) {
      const features = el("section", "block prose");
      features.append(el("h2", "", "Features"));
      const ul = el("ul");
      mod.features.forEach(f => ul.append(el("li", "", f)));
      features.append(ul);
      main.append(features);
    }
    (mod.sections || []).forEach(sec => {
      const s = el("section", "block prose");
      s.append(el("h2", "", sec.title));
      s.insertAdjacentHTML("beforeend", sec.html); // authored in mods.js, not user input
      main.append(s);
    });
    if (mod.screenshots && mod.screenshots.length) main.append(buildScreenshots(mod));

    // Side column
    const side = el("div", "mod-side");

    const install = el("section", "block prose");
    install.append(el("h2", "", "Install"));
    const steps = el("ol", "steps");
    [
      ["Set up Fabric.", "Install Minecraft " + SITE.mc + " with the Fabric Loader and Fabric API."],
      ["Download the mod.", "Use the green button above to get the latest .jar."],
      ["Drop it in mods.", "Put the .jar in your Minecraft mods folder and launch the game."]
    ].forEach(([title, body]) => {
      const li = el("li");
      li.append(el("strong", "", title), document.createTextNode(" " + body));
      steps.append(li);
    });
    install.append(steps);
    side.append(install);

    const req = el("section", "block prose");
    req.append(el("h2", "", "Requirements"));
    const reqList = el("ul");
    if (mod.requires) {
      mod.requires.forEach(r => reqList.append(el("li", "", r)));
    } else {
      reqList.append(el("li", "", "Minecraft Java Edition " + SITE.mc));
      const loader = el("li");
      const loaderLink = el("a", "", "Fabric Loader");
      loaderLink.href = SITE.fabricInstallerUrl;
      loaderLink.target = "_blank";
      loaderLink.rel = "noopener";
      loader.append(loaderLink);
      const api = el("li");
      const apiLink = el("a", "", "Fabric API");
      apiLink.href = SITE.fabricApiUrl;
      apiLink.target = "_blank";
      apiLink.rel = "noopener";
      api.append(apiLink);
      reqList.append(loader, api);
    }
    req.append(reqList);
    side.append(req);

    if (mod.credit) {
      const credit = el("section", "block prose");
      credit.append(el("h2", "", "Credit"), el("p", "", mod.credit));
      side.append(credit);
    }

    const help = el("section", "block prose");
    help.append(el("h2", "", "Need help?"));
    const helpText = el("p", "", "Ask in the ");
    const helpLink = el("a", "", "Discord");
    helpLink.href = SITE.discordUrl;
    helpLink.target = "_blank";
    helpLink.rel = "noopener";
    helpText.append(helpLink, document.createTextNode(" and someone will point you the right way."));
    help.append(helpText);
    side.append(help);

    const cols = el("div", "mod-cols" + (main.children.length ? " has-main" : ""));
    if (main.children.length) cols.append(main);
    cols.append(side);

    // Previous / next
    const prev = githubMods[(index - 1 + githubMods.length) % githubMods.length];
    const next = githubMods[(index + 1) % githubMods.length];
    const pager = el("nav", "pager");
    pager.setAttribute("aria-label", "More mods");
    [[prev, "Previous"], [next, "Next"]].forEach(([m, label], i) => {
      const a = el("a", "pager-link" + (i ? " is-next" : ""));
      a.href = BASE + "mods/" + m.slug;
      a.append(el("span", "pager-label", label), el("span", "pager-name", m.name));
      pager.append(a);
    });

    app.replaceChildren(back, head, cols, pager);

    // Download button
    function setButton(o) {
      button.className = "btn btn-lg " + (o.quiet ? "btn-quiet" : "btn-go") + (o.loading ? " is-loading" : "");
      button.href = o.href;
      if (o.external) { button.target = "_blank"; button.rel = "noopener noreferrer"; }
      else { button.removeAttribute("target"); button.removeAttribute("rel"); }
      withIcon(button, o.icon === false ? "" : (o.external ? ICON.external : ICON.download), o.label);
    }

    loadSummary(mod)
      .then(s => {
        if (!s.latest) throw new Error("No published release found.");
        const label = s.latest.name || s.latest.tag_name;
        if (!s.jar) {
          setButton({ label: "Open release page", href: s.latest.html_url, external: true, quiet: true });
          meta.textContent = label + ": open the release page to pick a file.";
          return;
        }
        setButton({ label: "Download .jar", href: s.jar.browser_download_url });
        const bits = [label, formatDate(s.latest.published_at), formatSize(s.jar.size)];
        if (s.downloads > 0) bits.push(s.downloads.toLocaleString() + " downloads");
        meta.textContent = bits.filter(Boolean).join(" · ");
      })
      .catch(() => {
        setButton({ label: "Open GitHub releases", href: releasesUrl, external: true, quiet: true });
        meta.textContent = "Couldn't get the direct link right now. The releases page has the same file.";
      });
  }

  // ---------- screenshots + viewer ----------
  function buildScreenshots(mod) {
    const section = el("section", "block");
    const headRow = el("div", "block-head");
    headRow.append(el("h2", "", "Screenshots"), el("span", "muted", mod.screenshots.length === 1 ? "1 image" : mod.screenshots.length + " images"));
    const strip = el("div", "shots");
    section.append(headRow, strip);

    const dialog = el("dialog", "viewer");
    dialog.setAttribute("aria-label", mod.name + " screenshots");
    const frame = el("div", "viewer-frame");
    const big = el("img");
    big.alt = "";
    const close = el("button", "viewer-close", "X");
    close.type = "button";
    close.setAttribute("aria-label", "Close");
    frame.append(big, close);
    const bar = el("div", "viewer-bar");
    const prev = el("button", "viewer-nav", "<");
    prev.type = "button";
    prev.setAttribute("aria-label", "Previous screenshot");
    const caption = el("p", "viewer-caption");
    caption.setAttribute("aria-live", "polite");
    const next = el("button", "viewer-nav", ">");
    next.type = "button";
    next.setAttribute("aria-label", "Next screenshot");
    bar.append(prev, caption, next);
    dialog.append(frame, bar);
    document.body.append(dialog);

    let i = 0;
    const show = n => {
      i = (n + mod.screenshots.length) % mod.screenshots.length;
      const shot = mod.screenshots[i];
      big.src = shot.src;
      big.alt = shot.caption || "";
      caption.textContent = (i + 1) + " / " + mod.screenshots.length + (shot.caption ? " · " + shot.caption : "");
    };
    prev.addEventListener("click", () => show(i - 1));
    next.addEventListener("click", () => show(i + 1));
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft") show(i - 1);
      if (e.key === "ArrowRight") show(i + 1);
    });

    mod.screenshots.forEach((shot, n) => {
      const figure = el("figure", "shot");
      const open = el("button", "shot-open");
      open.type = "button";
      open.setAttribute("aria-label", "View screenshot " + (n + 1) + (shot.caption ? ": " + shot.caption : ""));
      const img = el("img");
      img.src = shot.src;
      img.alt = shot.caption || "";
      img.width = 480;
      img.height = 270;
      img.loading = "lazy";
      img.decoding = "async";
      open.append(img);
      open.addEventListener("click", () => { show(n); dialog.showModal(); });
      figure.append(open);
      if (shot.caption) figure.append(el("figcaption", "", shot.caption));
      strip.append(figure);
    });
    return section;
  }

  buildChrome();
  renderHome();
  renderModPage();
})();
