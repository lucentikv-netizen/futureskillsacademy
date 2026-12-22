(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile menu */
  const toggle = $(".menu-toggle");
  const nav = $("#site-nav");
  const closeMenu = () => { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); toggle.textContent = "Menu"; };
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
  });
  nav.addEventListener("click", e => { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { closeMenu(); toggle.focus(); } });

  /* Clean address bar: in-page links scroll to their section without adding
     "#section" to the URL, and an incoming link like /#careers is tidied once
     the page has scrolled there. Smooth scrolling and the header offset come
     from the CSS (scroll-behavior, scroll-padding-top). */
  const cleanUrl = () => { if (location.hash) history.replaceState(history.state, "", location.pathname + location.search); };
  document.addEventListener("click", e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href");
    const id = a.classList.contains("brand") ? "top" : href.startsWith("#") ? href.slice(1) : "";
    const target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    if (id === "top") scrollTo(0, 0); else target.scrollIntoView();
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    cleanUrl();
  });
  if (location.hash) addEventListener("load", () => {
    let id = "";
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { /* malformed link such as /#% */ }
    const t = document.getElementById(id);
    if (t) t.scrollIntoView({ behavior: "instant" });
    cleanUrl();
  }, { once: true });

  /* Brand film: plays muted while on screen; click, tap, Space or Enter pauses it.
     Respects reduced motion and Save-Data. */
  const film = $(".film-video");
  if (film) {
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    let userPaused = false;
    const play = () => { const p = film.play(); if (p) p.catch(() => {}); };
    const toggleFilm = () => {
      if (film.paused) { userPaused = false; play(); } else { userPaused = true; film.pause(); }
    };
    if (reduceMotion || saveData) {
      film.controls = true;
    } else {
      film.addEventListener("click", toggleFilm);
      film.addEventListener("keydown", e => {
        if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggleFilm(); }
      });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(([en]) => {
          if (en.intersectionRatio >= 0.4) { if (!userPaused) play(); }
          else if (!film.paused) film.pause();
        }, { threshold: [0, 0.4] }).observe(film);
      }
    }
  }

  /* Keyboard arrows for any tablist */
  function arrowNav(list, onPick) {
    list.addEventListener("keydown", e => {
      const tabs = $$('[role="tab"]', list);
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      let n = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % tabs.length;
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + tabs.length) % tabs.length;
      if (e.key === "Home") n = 0;
      if (e.key === "End") n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); tabs[n].focus(); onPick(n); }
    });
  }

  /* Benefits explorer */
  const icon = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const sectors = [
    { name: "Health", icon: '<path d="M12 21s-7-4.5-9-9.5C1.6 7.8 4 4 7.5 4c2 0 3.4 1.1 4.5 2.6C13.1 5.1 14.5 4 16.5 4 20 4 22.4 7.8 21 11.5c-2 5-9 9.5-9 9.5z"/><path d="M8 12h2l1.5-3 2 6 1.5-3h2"/>',
      intro: "AI helps doctors spot disease earlier and gives more people access to care.",
      today: ["Reading X-rays, eye scans and skin photos to flag problems for a doctor to check.", "Speeding up the search for new medicine candidates.", "Warning hospital staff when a patient may be getting worse.", "Writing up doctors' notes so they spend more time with patients."],
      next: ["Treatment matched to each person's genes and history.", "Cancer and heart disease caught years earlier.", "Health helpers on a basic phone for places with few doctors."] },
    { name: "Education", icon: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>',
      intro: "AI can give every learner patient, personal help, at any hour.",
      today: ["Tutors that explain a problem step by step instead of giving the answer.", "Practice that gets harder or easier depending on how you are doing.", "Translating lessons into a student's home language.", "Helping teachers plan lessons and give feedback faster."],
      next: ["A personal tutor for every child, rich or poor.", "Lessons that adapt to how each student learns best.", "More teacher time for the human side of teaching."] },
    { name: "Farming and food", icon: '<path d="M12 22V10"/><path d="M12 14c-4 0-6-3-6-7 4 0 6 3 6 7z"/><path d="M12 11c0-4 2-7 6-7 0 4-2 7-6 7z"/>',
      intro: "AI helps farmers grow more food with less water, land and chemicals.",
      today: ["Phone apps that identify crop diseases from a photo of a leaf.", "Satellites and drones showing which parts of a field need water or care.", "Local weather and market-price forecasts sent to farmers."],
      next: ["Robots that remove weeds without spraying chemicals.", "New crop varieties that handle heat and drought, developed faster.", "Less food wasted between farm and plate."] },
    { name: "Climate and nature", icon: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
      intro: "AI helps us measure, predict and reduce damage to the planet.",
      today: ["Faster, more accurate weather and flood forecasts.", "Satellite images that track forest loss and gas leaks.", "Balancing power grids that run on changing sun and wind.", "Counting and tracking wildlife from camera traps and sounds."],
      next: ["New materials for better batteries and solar panels.", "Buildings and factories that waste far less energy.", "Detailed local plans for heatwaves, floods and droughts."] },
    { name: "Accessibility", icon: '<circle cx="12" cy="4.5" r="2"/><path d="M5 8.5l7 1.5 7-1.5M12 10v5l-3 6M12 15l3 6"/>',
      intro: "AI is opening up the world for people with disabilities.",
      today: ["Apps that describe photos and surroundings for blind and low-vision people.", "Live captions on calls, videos and in classrooms.", "Voice control for people who cannot use a keyboard or touch screen.", "Recreated voices for people who are losing the ability to speak."],
      next: ["Real-time sign language translation.", "Smart glasses that read signs and recognise faces on request.", "Learning tools tailored to dyslexia and other needs."] },
    { name: "Science", icon: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>',
      intro: "AI is becoming a research partner that can sift huge amounts of data.",
      today: ["Predicting the 3D shapes of proteins, a key step in understanding life and disease.", "Finding planets, galaxies and signals in telescope data.", "Searching millions of possible materials for useful new ones."],
      next: ["AI that suggests experiments and helps scientists test ideas faster.", "Progress on hard problems such as clean fusion energy.", "Discoveries shared openly so every country benefits."] },
    { name: "Transport", icon: '<path d="M5 17h14M6 17l1.5-6h9L18 17"/><circle cx="8" cy="18" r="1.5"/><circle cx="16" cy="18" r="1.5"/><path d="M8 11l1-4h6l1 4"/>',
      intro: "AI is making travel safer, cleaner and easier to plan.",
      today: ["Maps that predict traffic and suggest faster routes.", "Cars that brake automatically to avoid a crash.", "Self-driving taxis operating in some cities.", "Smarter timing of traffic lights and public transport."],
      next: ["Fewer road deaths, since most crashes involve human error.", "Shared self-driving transport for people who cannot drive.", "Less congestion and pollution in cities."] },
    { name: "Safety and disasters", icon: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
      intro: "AI helps protect people from disasters, fraud and online attacks.",
      today: ["Early warnings for floods and wildfires.", "Banks spotting fraud on your card within seconds.", "Detecting cyberattacks and scam messages.", "Drones and image analysis helping search-and-rescue teams."],
      next: ["Warnings that reach every phone in time to act.", "Faster damage maps after earthquakes and storms.", "Stronger defences against online scams aimed at older people and children."] },
    { name: "Work and business", icon: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
      intro: "AI takes on repetitive tasks so people can focus on harder, more human work.",
      today: ["Assistants that draft emails, summarise meetings and write code.", "Small shops selling worldwide with instant translation.", "Forecasting demand so businesses waste less stock.", "Customer help available around the clock."],
      next: ["New jobs and businesses that do not exist yet.", "Anyone with an idea able to build an app or service.", "Shorter, safer working days if gains are shared fairly."] },
    { name: "Arts and culture", icon: '<path d="M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.5 0-1.5-1.5-1.5-1.5-3 0-1 .8-1.5 2-1.5h2a5 5 0 0 0 5-5C21 6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>',
      intro: "AI is a new creative tool, and it raises new questions about creativity.",
      today: ["Restoring old photos, films and damaged recordings.", "Tools that help musicians, designers and filmmakers try ideas quickly.", "Translating books, films and games into more languages.", "Rebuilding damaged historical sites and texts in 3D."],
      next: ["New art forms mixing human and machine ideas.", "Fair rules so artists are credited and paid when their work trains AI.", "Saving endangered languages with speech and text tools."] }
  ];
  const sectorList = $(".sector-list");
  const sectorPanel = $("#sector-panel");
  const tick = icon('<path d="M5 12.5l4.5 4.5L19 7.5"/>');
  const spark = icon('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>');
  sectorList.innerHTML = sectors.map((s, i) =>
    `<button role="tab" id="sector-tab-${i}" aria-controls="sector-panel" aria-selected="false" tabindex="-1"><span class="sec-ic">${icon(s.icon)}</span><span>${s.name}</span><span class="sec-progress" aria-hidden="true"><i></i></span></button>`).join("");
  const sectorBtns = $$("button", sectorList);
  const explorer = $(".explorer");
  let sectorNow = 0, swapToken = 0;
  function sectorHTML(n) {
    const s = sectors[n], prev = sectors[(n + sectors.length - 1) % sectors.length], next = sectors[(n + 1) % sectors.length];
    return `
      <header class="sp-head">
        <span class="sp-ic" aria-hidden="true">${icon(s.icon)}</span>
        <div><p class="sp-kicker">${n + 1} of ${sectors.length}</p><h3>AI in ${s.name.toLowerCase()}</h3><p class="intro">${s.intro}</p></div>
      </header>
      <div class="sector-cols">
        <div class="sp-today"><h4>Helping today</h4><ul>${s.today.map((t, k) => `<li style="--i:${k}"><span class="sp-mark" aria-hidden="true">${tick}</span>${t}</li>`).join("")}</ul></div>
        <div class="sp-next"><h4>What could come next</h4><ul>${s.next.map((t, k) => `<li style="--i:${k + 1}"><span class="sp-mark" aria-hidden="true">${spark}</span>${t}</li>`).join("")}</ul></div>
      </div>
      <footer class="sp-nav">
        <button type="button" class="sp-prev" data-go="-1"><span aria-hidden="true">←</span> ${prev.name}</button>
        <button type="button" class="sp-next-btn" data-go="1">${next.name} <span aria-hidden="true">→</span></button>
      </footer>`;
  }
  /* smooth: fade the old content out first (used by auto-play); user picks swap at once */
  function showSector(n, smooth = false) {
    sectorNow = n;
    sectorBtns.forEach((b, i) => { b.setAttribute("aria-selected", String(i === n)); b.tabIndex = i === n ? 0 : -1; });
    sectorPanel.setAttribute("aria-labelledby", `sector-tab-${n}`);
    const t = ++swapToken;
    const render = () => {
      if (t !== swapToken) return;
      sectorPanel.innerHTML = sectorHTML(n);
      if (!reduceMotion) { sectorPanel.classList.remove("leaving", "swap"); void sectorPanel.offsetWidth; sectorPanel.classList.add("swap"); }
    };
    if (smooth && !reduceMotion && sectorPanel.firstElementChild) { sectorPanel.classList.add("leaving"); setTimeout(render, 180); }
    else render();
  }
  function centreTab(i) {
    if (!matchMedia("(max-width: 860px)").matches) return;
    const b = sectorBtns[i];
    sectorList.scrollTo({ left: b.offsetLeft - (sectorList.clientWidth - b.offsetWidth) / 2, behavior: reduceMotion ? "auto" : "smooth" });
  }
  function pickSector(i) { stopAuto(); showSector(i); centreTab(i); }

  /* Keep the panel at the height of its tallest area, so the page below never jumps */
  function lockHeight() {
    const probe = sectorPanel.cloneNode(false);
    ["id", "role", "aria-live", "aria-labelledby", "tabindex"].forEach(a => probe.removeAttribute(a));
    probe.setAttribute("aria-hidden", "true");
    probe.classList.remove("swap", "leaving");
    probe.style.cssText = `position:absolute;left:-9999px;top:0;visibility:hidden;min-height:0;width:${sectorPanel.offsetWidth}px`;
    document.body.appendChild(probe);
    let max = 0;
    sectors.forEach((_, i) => { probe.innerHTML = sectorHTML(i); max = Math.max(max, probe.offsetHeight); });
    probe.remove();
    sectorPanel.style.minHeight = max + "px";
  }
  let lastW = 0;
  const relock = () => { if (sectorPanel.offsetWidth !== lastW) { lastW = sectorPanel.offsetWidth; lockHeight(); } };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(relock);
  let rT; addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(relock, 200); });

  /* Auto-play: the progress bar on the active tab is the timer; when it fills, move on */
  const auto = { stopped: reduceMotion, hover: false, focus: false, inView: false, hidden: document.hidden };
  function syncAuto() {
    const running = !auto.stopped && !auto.hover && !auto.focus && auto.inView && !auto.hidden;
    explorer.classList.toggle("is-paused", !running);
    explorer.classList.toggle("auto-off", auto.stopped);
    sectorPanel.setAttribute("aria-live", auto.stopped ? "polite" : "off");
  }
  function stopAuto() { if (!auto.stopped) { auto.stopped = true; syncAuto(); } }
  sectorList.addEventListener("animationend", e => {
    if (e.animationName !== "secFill" || auto.stopped) return;
    const n = (sectorNow + 1) % sectors.length;
    showSector(n, true); centreTab(n);
  });
  explorer.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { auto.hover = true; syncAuto(); } });
  explorer.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { auto.hover = false; syncAuto(); } });
  explorer.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) { auto.focus = true; syncAuto(); } });
  explorer.addEventListener("focusout", e => { if (!explorer.contains(e.relatedTarget)) { auto.focus = false; syncAuto(); } });
  document.addEventListener("visibilitychange", () => { auto.hidden = document.hidden; syncAuto(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => { auto.inView = en.intersectionRatio >= 0.3; syncAuto(); }, { threshold: [0, 0.3, 0.6, 1] }).observe(sectorList);
  } else auto.inView = true;

  sectorBtns.forEach((b, i) => b.addEventListener("click", () => pickSector(i)));
  sectorPanel.addEventListener("click", e => {
    const go = e.target.closest("[data-go]");
    if (!go) return;
    const n = (sectorNow + Number(go.dataset.go) + sectors.length) % sectors.length;
    pickSector(n);
    sectorPanel.querySelector(go.dataset.go === "1" ? ".sp-next-btn" : ".sp-prev").focus({ preventScroll: true });
  });
  arrowNav(sectorList, i => { stopAuto(); showSector(i); });
  showSector(0);
  syncAuto();

  /* Neural-network background in the hero: pauses off-screen, lighter on phones, still frame for reduced motion */
  const canvas = $(".hero-net");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const hero = canvas.parentElement;
    let w = 0, h = 0, nodes = [], running = false, inView = true, raf = 0;
    const mouse = { x: -9999, y: -9999 };
    function setup() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const keepDots = nodes.length > 0 && hero.clientWidth === w;
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (keepDots) return;
      const count = Math.round(Math.min(90, (w * h) / (w < 700 ? 16000 : 13000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
        r: Math.random() * 1.6 + .6, p: Math.random() * Math.PI * 2
      }));
    }
    function draw(t = 0) {
      ctx.clearRect(0, 0, w, h);
      const max = w < 700 ? 95 : 135;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
          if (d < max) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - d / max) * .35})`;
            ctx.lineWidth = .7;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 170) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - md / 170) * .6})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
      for (const n of nodes) {
        const pulse = .55 + .45 * Math.sin(t / 900 + n.p);
        ctx.fillStyle = `rgba(255, 255, 255, ${.45 + pulse * .45})`;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r + pulse * .6, 0, Math.PI * 2); ctx.fill();
      }
    }
    function tick(t) {
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < -10) n.x = w + 10; else if (n.x > w + 10) n.x = -10;
        if (n.y < -10) n.y = h + 10; else if (n.y > h + 10) n.y = -10;
      }
      draw(t);
      if (running) raf = requestAnimationFrame(tick);
    }
    const start = () => { if (!running && inView && !reduceMotion && !document.hidden) { running = true; raf = requestAnimationFrame(tick); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    setup(); draw();
    /* phones fire resize when the address bar hides: only react if the hero really changed size,
       and only place new dots when its width changed */
    const refit = () => { if (hero.clientWidth !== w || hero.clientHeight !== h) { setup(); draw(); } };
    if (document.fonts) document.fonts.ready.then(refit);
    let resizeTimer;
    window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(refit, 200); });
    hero.addEventListener("pointermove", e => { const r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => { inView = en.isIntersecting; if (inView) start(); else stop(); }).observe(hero);
    } else start();
  }

  /* Section headings: each word rises into place, one after another */
  if (!reduceMotion && "IntersectionObserver" in window) {
    const esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const heads = $$("main h2").filter(h => !h.children.length);
    heads.forEach(h => {
      const text = h.textContent.trim();
      const words = text.split(/\s+/);
      h.dataset.text = text;
      h.setAttribute("aria-label", text);
      h.classList.add("words");
      h.innerHTML = `<span aria-hidden="true">${words.map((w, i) => `<span class="hw"><span style="--d:${i * 70}ms">${esc(w)}</span></span>`).join(" ")}</span>`;
    });
    const hObs = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      const h = en.target;
      hObs.unobserve(h);
      h.classList.add("words-on");
      const n = h.querySelectorAll(".hw").length;
      /* when the last word has landed, put the plain heading back */
      setTimeout(() => { h.textContent = h.dataset.text; h.removeAttribute("aria-label"); h.classList.remove("words", "words-on"); }, (n - 1) * 70 + 900);
    }), { rootMargin: "0px 0px -12% 0px" });
    heads.forEach(h => hObs.observe(h));
  }

  /* Current section in nav */
  const navLinks = $$('.site-nav a[href^="#"]:not(.btn)');
  const watched = navLinks.map(a => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const onScreen = new Set();
    const navObs = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) onScreen.add(en.target); else onScreen.delete(en.target); });
      const current = watched.filter(s => onScreen.has(s)).pop();
      navLinks.forEach(a => {
        if (current && a.getAttribute("href") === "#" + current.id) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    watched.forEach(s => navObs.observe(s));

    /* Gentle reveal on scroll */
    if (!reduceMotion) {
      const items = $$(".section-head > p, .horizons article, .path, .skill-group, .skill-next, .every-job");
      items.forEach(el => el.classList.add("reveal"));
      const revObs = new IntersectionObserver(entries => entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        revObs.unobserve(en.target);
        /* once it has faded in, drop the classes so they do not override the card's own hover effect */
        setTimeout(() => en.target.classList.remove("reveal", "in"), 1000);
      }), { rootMargin: "0px 0px -8% 0px" });
      items.forEach(el => revObs.observe(el));
    }
  }

  /* Jobs row: clone the list once so it can loop; pause while off-screen or the tab is hidden */
  const jobsBox = document.getElementById("jobs-marquee");
  if (jobsBox && !reduceMotion) {
    const list = jobsBox.querySelector(".jobs");
    const copy = list.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.inert = true;
    list.after(copy);
    jobsBox.classList.add("is-running");
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => jobsBox.classList.toggle("is-paused", !e.isIntersecting)).observe(jobsBox);
    }
  }
})();
