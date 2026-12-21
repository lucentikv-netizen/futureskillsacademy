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

  /* Brand film: plays muted while on screen; respects reduced motion and Save-Data */
  const film = $(".film-video");
  if (film) {
    const filmBtn = $(".film-toggle");
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    let userPaused = false;
    const setBtn = playing => {
      filmBtn.classList.toggle("paused", !playing);
      filmBtn.setAttribute("aria-label", playing ? "Pause video" : "Play video");
    };
    const play = () => { const p = film.play(); if (p) p.catch(() => setBtn(false)); };
    film.addEventListener("play", () => setBtn(true));
    film.addEventListener("pause", () => setBtn(false));
    filmBtn.addEventListener("click", () => {
      if (film.paused) { userPaused = false; play(); } else { userPaused = true; film.pause(); }
    });
    if (reduceMotion || saveData) {
      film.controls = true;
      filmBtn.hidden = true;
    } else if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => {
        if (en.intersectionRatio >= 0.4) { if (!userPaused) play(); }
        else if (!film.paused) film.pause();
      }, { threshold: [0, 0.4] }).observe(film);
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

  /* How a machine learns: four steps, each with its own picture */
  const ico = n => `<svg class="i" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const C = ico("cat"), D = ico("dog");
  const chip = (e, label, i) => `<div class="chip ${label}" style="--d:${i * 45}ms"><span class="em">${e}</span><span class="tag">${label}</span></div>`;
  const row = (e, guess, conf, state, i) => `<div class="pred ${state}" style="--d:${i * 90}ms">
      <span class="em">${e}</span>
      <span class="guess ${guess}">${guess}</span>
      <span class="bar"><i style="--w:${conf}%"></i></span>
      <span class="conf">${conf}%</span>
      <span class="mark">${state === "wrong" ? "✕" : state === "fixed" ? "✓ fixed" : "✓"}</span>
    </div>`;
  const stepData = [
    { title: "Collect labelled examples",
      text: "We show the computer thousands of photos, each with a label a person added: this is a cat, this is a dog.",
      stage: () => `<div class="samples">${[C,D,C,C,D,D,C,D].map((e, i) => chip(e, e === C ? "cat" : "dog", i)).join("")}</div>` },
    { title: "Find the patterns",
      text: "The computer finds features that tend to go together. Nobody wrote those rules; it found them in the examples.",
      stage: () => `<div class="clusters">
        <div class="cluster cat" style="--d:0ms"><div class="cl-em">${C.repeat(4)}</div><p>Cats</p><ul><li>pointy ears</li><li>whiskers</li><li>small nose</li></ul></div>
        <div class="cluster dog" style="--d:120ms"><div class="cl-em">${D.repeat(4)}</div><p>Dogs</p><ul><li>longer snout</li><li>floppy ears</li><li>bigger nose</li></ul></div>
      </div>` },
    { title: "Make predictions",
      text: "Now it sees new photos it has never seen and makes a guess with a confidence score. Most are right, but one dog was called a cat.",
      stage: () => `<div class="preds">${row(C,"cat",96,"ok",0)}${row(D,"dog",91,"ok",1)}${row(D,"cat",58,"wrong",2)}${row(C,"cat",88,"ok",3)}</div>
        <p class="score">Correct: <b>3 of 4</b></p>` },
    { title: "Learn from mistakes",
      text: "We tell it about the mistake and it adjusts its patterns a little. Repeat this millions of times and it becomes very accurate. That is machine learning.",
      stage: () => `<div class="preds">${row(C,"cat",97,"ok",0)}${row(D,"dog",93,"ok",1)}${row(D,"dog",89,"fixed",2)}${row(C,"cat",90,"ok",3)}</div>
        <p class="score up">Correct: <b>4 of 4</b> after the update</p>` }
  ];
  const stepBtns = $$(".stepper button");
  const stage = $(".stage");
  const stepTitle = $(".step-title");
  const stepText = $(".step-text");
  const stepCount = $(".demo-count");
  const prevBtn = $(".prev-step"), nextBtn = $(".next-step");
  let step = 0;
  function showStep(n) {
    step = n;
    stepBtns.forEach((b, i) => {
      b.setAttribute("aria-selected", String(i === n));
      b.tabIndex = i === n ? 0 : -1;
      b.classList.toggle("done", i < n);
    });
    $(".stepper").style.setProperty("--progress", n / (stepBtns.length - 1));
    const d = stepData[n];
    stage.innerHTML = d.stage();
    stage.dataset.step = n;
    stepTitle.textContent = d.title;
    stepText.textContent = d.text;
    stepCount.textContent = `Step ${n + 1} of ${stepData.length}`;
    prevBtn.disabled = n === 0;
    nextBtn.textContent = n === stepData.length - 1 ? "Start again" : "Next step";
  }
  stepBtns.forEach((b, i) => b.addEventListener("click", () => showStep(i)));
  arrowNav($(".stepper"), showStep);
  nextBtn.addEventListener("click", () => showStep((step + 1) % stepData.length));
  prevBtn.addEventListener("click", () => { if (step > 0) showStep(step - 1); });
  showStep(0);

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
  const autoBtn = $(".auto-toggle");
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
    if (autoBtn) {
      autoBtn.classList.toggle("is-off", auto.stopped);
      $(".at-txt", autoBtn).textContent = auto.stopped ? "Play" : "Pause";
      autoBtn.setAttribute("aria-label", auto.stopped ? "Play: move through the areas automatically" : "Pause automatic change");
    }
  }
  function stopAuto() { if (!auto.stopped) { auto.stopped = true; syncAuto(); } }
  sectorList.addEventListener("animationend", e => {
    if (e.animationName !== "secFill" || auto.stopped) return;
    const n = (sectorNow + 1) % sectors.length;
    showSector(n, true); centreTab(n);
  });
  if (autoBtn) autoBtn.addEventListener("click", () => { auto.stopped = !auto.stopped; auto.focus = false; syncAuto(); });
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

  /* Quiz game: AI or not AI? */
  const questions = [
    ["calc", "A calculator adding two numbers", false, "A calculator follows fixed rules written by people. It never learns."],
    ["music", "A music app suggesting songs you might like", true, "It learns from what you and millions of others listen to."],
    ["clock", "A timer that turns on a light at 7 pm", false, "It just follows one rule: at 7 pm, switch on."],
    ["phone", "Unlocking your phone with your face", true, "It learned to recognise faces from huge numbers of examples."],
    ["mail", "Your email moving scam messages to spam", true, "Spam filters learn from millions of messages people marked as junk."],
    ["microwave", "The popcorn button on a microwave", false, "It runs a preset time and power level. No learning involved."],
    ["mic", "A voice assistant answering a spoken question", true, "It uses AI to turn speech into text, understand it and reply."],
    ["sheet", "A spreadsheet adding up a column of numbers", false, "That is a simple formula. Useful, but not AI."]
  ];
  const game = $("#game");
  const g = sel => game.querySelector(sel);
  const track = g(".game-track"), play = g(".game-play"), end = g(".game-end");
  const card = g(".game-card"), emoji = g(".game-emoji"), qText = g(".game-q"), floatPts = g(".game-float");
  const choices = [...game.querySelectorAll(".choice")];
  const result = g(".game-result"), resHead = g(".res-head"), resWhy = g(".res-why"), gNext = g(".game-next");
  const hudRound = g(".hud-round"), hudPoints = g(".hud-points"), hudStreak = g(".hud-streak-n"), hudStreakBox = g(".hud-streak");
  let qi = 0, points = 0, correct = 0, streak = 0, bestStreak = 0, answered = false;
  let best = 0;
  try { best = Number(localStorage.getItem("fsa-quiz-best")) || 0; } catch (e) {}

  track.innerHTML = questions.map((_, i) => `<li><span class="sr-only">Round ${i + 1}</span></li>`).join("");
  const dots = [...track.children];

  function countTo(el, to) {
    const from = Number(el.textContent) || 0;
    if (reduceMotion || from === to) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 500;
    (function tick(t) {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }
  function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  function showRound() {
    const [em, text] = questions[qi];
    answered = false;
    emoji.innerHTML = ico(em);
    qText.textContent = text;
    hudRound.textContent = qi + 1;
    dots.forEach((d, i) => d.classList.toggle("now", i === qi));
    card.classList.remove("good", "bad");
    choices.forEach(c => { c.disabled = false; c.classList.remove("picked", "right"); });
    result.hidden = true;
    if (!reduceMotion) replay(card, "enter");
  }

  function answer(saysAI) {
    if (answered) return;
    answered = true;
    const [, , isAI, why] = questions[qi];
    const right = saysAI === isAI;
    let gained = 0;
    if (right) { correct++; streak++; bestStreak = Math.max(bestStreak, streak); gained = 100 + (streak - 1) * 25; points += gained; }
    else streak = 0;
    choices.forEach(c => {
      c.disabled = true;
      if ((c.dataset.answer === "yes") === saysAI) c.classList.add("picked");
      if ((c.dataset.answer === "yes") === isAI) c.classList.add("right");
    });
    dots[qi].classList.add(right ? "ok" : "no");
    card.classList.add(right ? "good" : "bad");
    if (!reduceMotion) replay(card, right ? "pop" : "shake");
    countTo(hudPoints, points);
    hudStreak.textContent = streak;
    hudStreakBox.classList.toggle("hot", streak >= 2);
    if (right && !reduceMotion) { floatPts.textContent = `+${gained}`; replay(floatPts, "show"); }
    resHead.innerHTML = right
      ? `<span class="tag-ok">Correct!</span> +${gained} points${streak >= 2 ? ` · ${streak} in a row` : ""}`
      : `<span class="tag-no">Not quite.</span> ${isAI ? "This uses AI." : "This is not AI."}`;
    resWhy.textContent = why;
    gNext.textContent = qi === questions.length - 1 ? "See results" : "Next round";
    result.hidden = false;
    gNext.focus({ preventScroll: true });
  }

  function finish() {
    play.hidden = true; end.hidden = false;
    const stars = correct >= 8 ? 3 : correct >= 6 ? 2 : correct >= 4 ? 1 : 0;
    const newBest = points > best;
    if (newBest) { best = points; try { localStorage.setItem("fsa-quiz-best", String(best)); } catch (e) {} }
    g(".end-stars").innerHTML = [0, 1, 2].map(i => `<span class="${i < stars ? "on" : ""}">★</span>`).join("");
    g(".end-rank").textContent = ["AI Explorer", "AI Apprentice", "AI Spotter", "AI Detective"][stars];
    g(".end-msg").textContent = stars === 3 ? "Perfect round. You can spot AI anywhere."
      : stars === 2 ? "Great work. Key idea: AI learns from data, normal programs follow fixed rules."
      : "Good start. Remember: if it learns from examples, it is probably AI.";
    g(".st-correct").textContent = `${correct}/${questions.length}`;
    g(".st-streak").textContent = bestStreak;
    g(".st-points").textContent = points;
    g(".st-best").textContent = newBest ? `${best} · new!` : best;
    g(".game-again").focus({ preventScroll: true });
  }

  function restart() {
    qi = 0; points = 0; correct = 0; streak = 0; bestStreak = 0;
    hudPoints.textContent = 0; hudStreak.textContent = 0; hudStreakBox.classList.remove("hot");
    dots.forEach(d => d.classList.remove("ok", "no"));
    end.hidden = true; play.hidden = false;
    showRound();
    choices[0].focus({ preventScroll: true });
  }

  choices.forEach(c => c.addEventListener("click", () => answer(c.dataset.answer === "yes")));
  gNext.addEventListener("click", () => { qi++; if (qi >= questions.length) finish(); else { showRound(); choices[0].focus({ preventScroll: true }); } });
  g(".game-again").addEventListener("click", restart);
  document.addEventListener("keydown", e => {
    if (!game.contains(document.activeElement) || play.hidden || answered || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === "a") answer(true); else if (k === "n") answer(false);
  });
  showRound();

  /* Neural-network background in the hero: pauses off-screen, lighter on phones, still frame for reduced motion */
  const canvas = $(".hero-net");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const hero = canvas.parentElement;
    let w = 0, h = 0, nodes = [], running = false, raf = 0;
    const mouse = { x: -9999, y: -9999 };
    function setup() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
    const start = () => { if (!running && !reduceMotion && !document.hidden) { running = true; raf = requestAnimationFrame(tick); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    setup(); draw();
    let resizeTimer;
    window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { setup(); draw(); }, 200); });
    hero.addEventListener("pointermove", e => { const r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => en.isIntersecting ? start() : stop()).observe(hero);
    } else start();
  }

  /* Section headings decode like a computer resolving text */
  if (!reduceMotion && "IntersectionObserver" in window) {
    const glyphs = "01<>/{}[]#*+=~ABCDEFXYZ";
    const esc = c => c === "<" ? "&lt;" : c === ">" ? "&gt;" : c === "&" ? "&amp;" : c;
    const decode = el => {
      const text = el.textContent;
      el.setAttribute("aria-label", text);
      el.classList.add("decode");
      const total = 22; let frame = 0;
      const run = () => {
        const shown = Math.floor((frame / total) * text.length);
        let html = "";
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (i < shown || ch === " ") html += esc(ch);
          else html += `<span class="glyph">${esc(glyphs[(Math.random() * glyphs.length) | 0])}</span>`;
        }
        el.innerHTML = `<span aria-hidden="true">${html}</span>`;
        if (frame++ < total) requestAnimationFrame(() => setTimeout(run, 28));
        else { el.textContent = text; el.removeAttribute("aria-label"); el.classList.remove("decode"); }
      };
      run();
    };
    const hObs = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { hObs.unobserve(en.target); decode(en.target); }
    }), { rootMargin: "0px 0px -15% 0px" });
    $$("main h2").forEach(h => { if (!h.children.length) hObs.observe(h); });
  }

  /* Timeline: the centre line fills and each milestone lights up as the line reaches it */
  const tl = $(".timeline");
  if (tl && !reduceMotion) {
    const wrap = document.createElement("div");
    wrap.className = "timeline-wrap";
    const bar = document.createElement("div");
    bar.className = "timeline-progress";
    bar.setAttribute("aria-hidden", "true");
    tl.before(wrap); wrap.append(bar, tl);
    tl.classList.add("js-progress");
    const items = $$("li", tl);
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = tl.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.62 - r.top) / r.height));
      bar.style.setProperty("--p", p.toFixed(4));
      items.forEach(li => li.classList.toggle("lit", (li.getBoundingClientRect().top - r.top + 30) / r.height <= p));
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener("resize", update);
    update();
  }

  /* Current section in nav */
  const navLinks = $$('.site-nav a[href^="#"]:not(.btn)');
  const watched = navLinks.map(a => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const navObs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        navLinks.forEach(a => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + en.target.id));
        navLinks.forEach(a => { if (a.hasAttribute("aria-current")) a.setAttribute("aria-current", "true"); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    watched.forEach(s => navObs.observe(s));

    /* Gentle reveal on scroll */
    if (!reduceMotion) {
      const items = $$(".section-head, .intro-head, .feature, .day li, .horizons article, .path, .job, .skill, .every-job, .kinds div");
      items.forEach(el => el.classList.add("reveal"));
      const revObs = new IntersectionObserver(entries => entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add("in"); revObs.unobserve(en.target); }
      }), { rootMargin: "0px 0px -8% 0px" });
      items.forEach(el => revObs.observe(el));
    }
  }
})();
