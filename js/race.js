/*
 * Zippy's Crown Quest, Part 2: Q9, the castle race. A word problem after the treasure chest (storyboard "The
 * Castle Race … Conclusion", 9 panels, 2026-12-09): Zippy watches two runners, Runner A 1.2 km ahead at the
 * start and running 0.5 km an hour, Runner B 2.4 km ahead and running 0.2 km an hour. The child picks the
 * equation that says when they have covered the same distance, 0.5x + 1.2 = 0.2x + 2.4 (Q5's equation), it is
 * solved together, x = 4 is checked, and the race is run: after 4 hours both are 3.2 km along. Its screens and
 * numbers are in js/content.js (race, with notes on each screen), its words in locales/locales.json (q9…), its
 * place in the story in js/flow.js, its look in race.css.
 * It is built from Q6's pieces (js/carts.js, CQ.wordKit), as Q7 and Q8 are: pictures placed and moved,
 * Zippy's poses and his thought, the rooms of working and their Choose boxes, the hand-over to what comes
 * next. Every beat waits through CQ.run, and each line or turn of the child's is a step of its own (Back and
 * Next: js/flow.js, CQ.beats). Motion is transform and opacity only: things ease out as they come and ease
 * in as they go, and with reduced motion they fade where they stand (the race: the runners are where it
 * ends).
 */
(function () {
  "use strict";
  const CQ = window.CQ;
  const C = () => window.CONTENT;
  const R = () => CQ.run;
  const newStep = () => CQ.beats.mark();
  const T = (id, v) => CQ.T(id, v);
  const say = (id, o) => CQ.say(id, o);
  const wait = (ms) => R().wait(ms);
  const when = (p) => R().when(p);
  // as the voice gets to str in the line (CQ.caption.when: as it begins str's last word)
  const untilSaid = (text, str) => when(CQ.caption.when(text, str));
  const untilEnd = (id) => untilSaid(T(id), T(id));
  let K = null; // Q6's pieces (js/carts.js, CQ.wordKit): taken as the activity begins

  // its pictures load with the game's (js/main.js preloads every picture of window.IMAGES)
  Object.entries(C().race.art).forEach(([k, a]) => (window.IMAGES["q9" + k[0].toUpperCase() + k.slice(1)] = a));

  // ---- where things stand (stage px: x, y the top left; w the width, h a height)
  // (The track has the castle wall across it, its top at y 622 (art.track.wall), and two lanes under it, each
  // runner's feet on its own lane (art.track.lanes). Nothing stands under the buttons at the top or the
  // question bar between them, nor, once Next comes, at the bottom right.)
  const AT = {
    // (Zippy is never taller than 300 px: js/carts.js, ZIPPY_H)
    zippyWall: { x: 130, y: 192, h: 440 }, // 1, 9: Zippy on the wall at the left, watching
    banner: { x: 660, w: 720 }, // 1: on the wall, in the middle (its feet on the wall's top)
    runW: 200, // a runner's width on the track (297 px tall)
    // 1, 9: where each runner stands on the track: the middle of its feet (x), as far from the start line
    // (race.x0) as its head start (race.km px a km); they meet race.km * 3.2 px from it
    race: { x0: 200, km: 400, hourMs: 1200 },
    card: [{ x: 95, y: 150 }, { x: 975, y: 150 }], // 2 on: the runners' cards (850 x 370: race.css)
    cardW: 850,
    cardH: 370,
    inCard: { dx: 64, dy: 100, w: 160 }, // a runner in its card, under the card's name
    zippySmall: { x: 110, y: 620, h: 440 }, // 3, 4: under Runner A's card, at the left
    think: { x: 526, y: 540, k: 1.3 }, // 3: his thought, by his head (k: drawn that much bigger than its 640 x 300)
    tagBig: { x: 1230, y: 830, size: 80 }, // 4: "Time = x hours" (its middle), beside Zippy
    tagTop: { x: 960, y: 578, size: 46 }, // 5: under the cards, between them
    // the rooms of the working: x, y, w, h, and the biggest its rows are drawn (max). Each leaves room under
    // its lowest Choose box for its tiles (123 px tall, 40 px under it: js/part2.js, CQ.choose).
    // (5: its tiles a little smaller than the others, so the three equations fit side by side: race.css)
    roomAsk: { x: 95, y: 640, w: 1730, h: 156, max: 104 }, // 5: the Choose box of the three equations
    roomA: { x: 95, y: 560, w: 850, h: 300, max: 84 }, // 6: Runner A's distance, under its card
    roomB: { x: 975, y: 560, w: 850, h: 300, max: 84 }, // 6: Runner B's
    roomEq: { x: 95, y: 600, w: 1730, h: 300, max: 140 }, // 6: the equation, made of the two distances
    zippySolve: { x: 44, y: 600, h: 440 }, // 7: Zippy beside the working, at the left
    roomSolve: { x: 470, y: 130, w: 1410, h: 740, max: 130 }, // 7: the equation and its working
    roomAns: { x: 660, y: 150, w: 600, h: 150, max: 120 }, // 8: x = 4, at the top, over the checks
    check: [{ x: 140, y: 320 }, { x: 1020, y: 320 }], // 8: (760 x 480: race.css)
    clock: { x: 960, y: 230 }, // 9: the clock of the race (its middle)
    flagH: 420, // 9: the finish flag, on the wall (its top well under Back and Next)
    flagDx: 140, // (its pole just past where they meet, not over Runner A's head: the finish line marks the place)
  };

  // ------------------------------------------------------------------ the scene
  // Everything is made at once, unseen (but the track), and comes on the words that name it.
  function build(Q) {
    const A = Q.art;
    const root = CQ.el("div", "activity q6 q9", CQ.ui.overlay);
    const S = { root, art: A };
    CQ.el("div", "nb-dim", root); // (the dark behind the solve, under the track: js/carts.js, darkBehind)
    S.bg = K.backdrop(A.track, root);
    // "Castle Race" on its banner
    S.banner = thing(A.banner, "q9-banner", root, T("q9Title"));
    S.banner.txt = onCloth(S.banner, A.banner.cloth, "q9-banner-txt", T("q9Title"));
    S.banner.fs = 0.1; // (its words a tenth of its width)
    K.put(S.banner, { x: AT.banner.x, y: A.track.wall - AT.banner.w * S.banner.k, w: AT.banner.w });
    // the finish flag, the place they meet on its sign
    S.flag = thing(A.flag, "q9-flag", root, null);
    S.flag.sign = onCloth(S.flag, A.flag.sign, "q9-flag-sign", T("q9Km", { n: Q.meet }));
    S.flag.fs = 0.18;
    const fw = AT.flagH / S.flag.k;
    K.put(S.flag, { x: meetX(Q) + AT.flagDx - fw * A.flag.pole, y: A.track.wall - AT.flagH, w: fw });
    // the start and finish lines, across both lanes
    const laneTop = A.track.wall + 164;
    S.start = CQ.pos(CQ.el("div", "q9-line q9-start", root), AT.race.x0, laneTop);
    S.finish = CQ.pos(CQ.el("div", "q9-line q9-finish", root), meetX(Q), laneTop);
    [S.start, S.finish].forEach((l) => l.setAttribute("aria-hidden", "true"));
    S.zippy = thing(A.zippyTalk, "q6-zippy", root, C().names.zippy);
    S.zippy.pose = "zippyTalk";
    K.put(S.zippy, K.zAt(S.zippy, AT.zippyWall));
    // the cards' lights (behind them), the cards, the runners (over their cards), the veils over both
    S.cardGlow = Q.runners.map((r, i) => {
      const g = CQ.el("div", "q6-glow q9-card-glow", root);
      Object.assign(g.style, { left: AT.card[i].x - 50 + "px", top: AT.card[i].y - 50 + "px", width: AT.cardW + 100 + "px", height: AT.cardH + 100 + "px" });
      return g;
    });
    S.cards = Q.runners.map((r, i) => card(r, i, root));
    S.runners = Q.runners.map((r, i) => runner(r, i, A, root));
    S.veils = Q.runners.map((r, i) => {
      const v = CQ.el("div", "q6-veil q9-veil", root);
      Object.assign(v.style, { width: AT.cardW + 8 + "px", height: AT.cardH + 8 + "px" });
      return CQ.pos(v, AT.card[i].x - 4, AT.card[i].y - 4);
    });
    // his thought: Runner A = Runner B?
    const th = (S.think = CQ.el("div", "q6-think", root));
    th.setAttribute("aria-hidden", "true");
    th.puffs = [CQ.el("i", "q6-puff p1", th), CQ.el("i", "q6-puff p2", th)];
    th.cloud = CQ.el("div", "q6-cloud", th);
    K.pic(A.runnerARun1, "", th.cloud);
    th.eq = CQ.el("span", "q6-eqs", th.cloud, "=");
    K.pic(A.runnerBRun1, "", th.cloud);
    CQ.el("span", "q6-qm", th.cloud, "?");
    const ta = K.thinkAt(S.zippy, AT.zippySmall, AT.think);
    CQ.pos(th, ta.x, ta.y);
    th.style.transformOrigin = "0 0";
    th.style.scale = String(AT.think.k);
    // "Time = x hours", with a stopwatch
    S.tag = CQ.el("div", "q6-tag q9-tag", root);
    CQ.el("span", "q9-watch", S.tag);
    S.tag.txt = CQ.el("span", "q6-tag-txt", S.tag, CQ.richEq(T("q9TimeIsX")));
    placeTag(S.tag, AT.tagBig);
    // the checks
    S.checks = Q.runners.map((r, i) => check(r, i, Q, root));
    // the clock of the race
    S.clock = CQ.el("div", "q9-clock", root);
    CQ.el("span", "q9-watch", S.clock);
    S.clock.txt = CQ.el("span", "q9-clock-txt", S.clock);
    S.clock.setAttribute("aria-live", "polite");
    setClock(S, 0);
    CQ.pos(S.clock, AT.clock.x, AT.clock.y);
    // the working's rooms: each runner's distance, and the equation's
    S.rooms = { A: K.room(root, AT.roomA), B: K.room(root, AT.roomB), C: K.room(root, AT.roomAsk) };
    CQ.hideNow([S.banner, S.flag, S.start, S.finish, S.zippy, ...S.cards, ...S.runners, th, S.tag, ...S.checks, S.clock]);
    return S;
  }
  // a picture in a box of its own (to move it, and its height from its picture's shape: el.k)
  function thing(a, cls, root, label) {
    const el = CQ.el("div", cls, root);
    el.pic = K.pic(a, "", el);
    el.k = a.h / a.w;
    if (label) {
      el.setAttribute("role", "img");
      el.setAttribute("aria-label", label);
    } else el.setAttribute("aria-hidden", "true");
    return el;
  }
  // words on a picture's cloth or sign (box: its x, y, x, y as shares of the picture)
  function onCloth(el, box, cls, text) {
    const t = CQ.el("span", cls, el);
    t.textContent = text;
    Object.assign(t.style, { left: box[0] * 100 + "%", top: box[1] * 100 + "%", width: (box[2] - box[0]) * 100 + "%", height: (box[3] - box[1]) * 100 + "%" });
    return t;
  }
  // A runner (r: content.js race.runners), its four poses on one canvas (race.css), its light behind it
  function runner(r, i, A, root) {
    const el = CQ.el("div", "q9-runner", root);
    el.glow = CQ.el("div", "q6-glow q9-glow", el);
    el.body = CQ.el("div", "q9-body", el);
    ["Ready", "Run1", "Run2", "Cheer"].forEach((p) => K.pic(A["runner" + r.id + p], "p-" + p.toLowerCase(), el.body));
    el.k = A["runner" + r.id + "Ready"].h / A["runner" + r.id + "Ready"].w;
    el.feet = A["runner" + r.id + "Ready"].feet / A["runner" + r.id + "Ready"].h;
    el.lane = A.track.lanes[i];
    // (a slower runner's strides come slower)
    el.style.setProperty("--stride", (0.22 / Number(r.speed) + 0.06).toFixed(2) + "s");
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", T(r.name));
    pose(el, "ready");
    return el;
  }
  const pose = (el, p) => (el.dataset.pose = p);
  // runner el on its lane, the middle of its feet at x, w wide (by default as on the track)
  const onLane = (el, x, w) => {
    w = w || AT.runW;
    const h = w * el.k;
    return { x: x - w / 2, y: el.lane - h * el.feet, w };
  };
  // where a runner stands, km from the start line
  const atKm = (km) => AT.race.x0 + AT.race.km * Number(km);
  const meetX = (Q) => atKm(Q.meet);
  // A runner's card (2): its name on a pill, the runner under it (placed over the card), and its head start
  // and its speed, each with its picture, its number in a gold pill
  function card(r, i, root) {
    const el = CQ.el("div", `q6-card q9-card q9-card-${i}`, root);
    el.nameEl = CQ.el("div", "q6-card-name", el);
    el.nameEl.textContent = T(r.name);
    const rows = CQ.el("div", "q9-card-rows", el);
    const row = (cls, key, val) => {
      const rw = CQ.el("div", "q9-crow q9-row-" + cls, rows);
      CQ.el("span", "q9-ico q9-ico-" + cls, rw);
      const t = CQ.el("span", "q9-txt", rw);
      // the sentence is one key ("Starts {v} ahead"): its words before the number on a line of their own,
      // the number in a pill of its own and the words after it on the next ("Starts" / "1.2 km ahead")
      const [before, after] = T(key, { v: "\u0001" }).split("\u0001");
      if (before.trim()) CQ.el("span", "q9-note", t).textContent = before.trim();
      const line = CQ.el("span", "q9-amount", t);
      CQ.el("b", "q9-val", line).textContent = val;
      if (after) line.appendChild(document.createTextNode(after));
      return rw;
    };
    el.start = row("start", "q9StartRow", T("q9Km", { n: r.start }));
    el.speed = row("speed", "q9SpeedRow", T("q9Km", { n: r.speed }));
    // (screen readers: the card in one go)
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", [T(r.name), T("q9StartRow", { v: T("q9Km", { n: r.start }) }), T("q9SpeedRow", { v: T("q9Km", { n: r.speed }) })].join(", "));
    return CQ.pos(el, AT.card[i].x, AT.card[i].y);
  }
  // A check (8): the runner's name, and its distance in 4 hours worked out, a row at a time (each = under
  // the one before: 0.5(4) + 1.2, = 2.0 + 1.2, = 3.2 km)
  function check(r, i, Q, root) {
    const el = CQ.el("div", `q9-check q9-check-${i}`, root);
    el.nameEl = CQ.el("div", "q9-check-name", el);
    el.nameEl.textContent = T(r.name);
    const rows = CQ.el("div", "q9-check-rows", el);
    const eqs = () => CQ.el("span", "q9-eqs", rows, '<span class="op">=</span>');
    el.rows = [
      [CQ.el("span", "q9-eqs", rows), CQ.el("span", "q9-sum", rows, CQ.richEq(r.check[0]))],
      [eqs(), CQ.el("span", "q9-sum", rows, CQ.richEq(r.check[1]))],
      [eqs(), CQ.el("span", "q9-is", rows, CQ.richEq(T("q9Km", { n: Q.meet })))],
    ];
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", [T(r.name), r.check[0], "= " + r.check[1], "= " + T("q9Km", { n: Q.meet })].join(", "));
    return CQ.pos(el, AT.check[i].x, AT.check[i].y);
  }
  // the tag, its middle at p, its words p.size px
  function placeTag(tag, p) {
    tag.style.left = p.x + "px";
    tag.style.top = p.y + "px";
    tag.style.fontSize = p.size + "px";
  }
  // it glides there, growing or shrinking on the way
  function glideTag(tag, p) {
    const k = CQ.stage.scale || 1;
    const a = tag.getBoundingClientRect();
    placeTag(tag, p);
    const b = tag.getBoundingClientRect();
    if (!a.width || !b.width) return Promise.resolve();
    const dx = (a.left + a.width / 2 - (b.left + b.width / 2)) / k;
    const dy = (a.top + a.height / 2 - (b.top + b.height / 2)) / k;
    return CQ.anim(tag, [{ transform: `translate(${dx}px, ${dy}px) scale(${a.width / b.width})` }, { transform: "translate(0px, 0px) scale(1)" }], {
      duration: 800,
      easing: CQ.EASE.inOut,
      keep: false,
      essential: true,
    });
  }
  // the clock's hours
  const hoursText = (h) => T(h === 1 ? "q9Hour" : "q9Hours", { n: h });
  function setClock(S, h) {
    S.clock.txt.textContent = hoursText(h);
  }
  // the light behind card i; card i (with its runner) faded back under its veil while the working is about
  // the other runner; a row of a card lit (the one lit before put out; null: none)
  const lightCard = (S, i, on) => S.cardGlow[i].classList.toggle("q6-on", !!on);
  const aside = (S, i, on) => S.veils[i].classList.toggle("q6-on", !!on);
  function lightRow(S, r) {
    S.root.querySelectorAll(".q9-crow.q9-lit").forEach((e) => e !== r && e.classList.remove("q9-lit"));
    if (r) r.classList.add("q9-lit");
  }
  const lightRunners = (S, on) => S.runners.forEach((r) => r.glow.classList.toggle("q6-on", !!on));

  // On a screen of another shape the stage leaves bands at its sides, where the scene carries on, blurred
  // (styles.css, #viewport::before). While the track is up they carry on the track (p2.css, .q6-band),
  // fading in and out with it (as Q6's castle: js/carts.js, castleBand).
  function trackBand(S, on) {
    const vp = document.getElementById("viewport");
    if (!vp) return Promise.resolve();
    if (!S.band) {
      S.band = CQ.el("div", "q6-band");
      S.band.style.backgroundImage = `url("${S.art.track.src}")`;
      S.band.style.opacity = "0";
      vp.insertBefore(S.band, vp.firstChild);
    }
    return CQ.anim(S.band, [{ opacity: on ? 1 : 0 }], { duration: 600, easing: on ? CQ.EASE.out : CQ.EASE.in, essential: true });
  }

  // ------------------------------------------------------------------ moves
  // The runners run in from the left along their lanes to x (the middle of their feet), Runner A first and
  // Runner B just after, their strides in turn, slowing as they come (ease-out), and stand ready (reduced
  // motion: they fade in where they stand).
  async function runIn(S, xs) {
    const go = (el, i) => {
      K.put(el, onLane(el, xs[i]));
      if (CQ.motion.reduced) return K.fadeIn(el, 400);
      pose(el, "run");
      const dx = -(el.g.x + el.g.w + 80);
      return CQ.anim(el, [{ opacity: 1, transform: `translateX(${dx}px)` }, { opacity: 1, transform: "translateX(0px)" }], {
        duration: 2300,
        easing: CQ.EASE.out,
        essential: true,
      }).then(() => pose(el, "ready"));
    };
    CQ.audio.play("ui.swoosh", { volume: 0.6 });
    const a = go(S.runners[0], 0);
    await wait(320);
    const b = go(S.runners[1], 1);
    await when(Promise.all([a, b]));
    CQ.audio.play("bar.place", { volume: 0.5 });
  }
  // The banner rises on the wall (1), from its feet, with a little sway as it stands
  function bannerIn(S) {
    CQ.audio.play("scroll.open", { volume: 0.7 });
    return K.popIn(S.banner, { dy: 40, from: 0.4, ms: 700 });
  }
  // A runner goes into its card (2): the card opens round it as it glides there from the track, shrinking
  // (ready), under the card's name; then the card's name, then its head start and its speed, one by one
  async function intoCard(S, i) {
    const cd = S.cards[i];
    const el = S.runners[i];
    const parts = [cd.nameEl, cd.start, cd.speed];
    CQ.hideNow(parts);
    CQ.audio.play("scroll.open", { volume: 0.7 });
    const at = AT.card[i];
    await when(
      Promise.all([
        CQ.anim(cd, CQ.motion.reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "scale(.92)" }, { opacity: 1, transform: "scale(1)" }], {
          duration: 650,
          easing: CQ.EASE.out,
          essential: true,
        }),
        K.glideTo(el, { x: at.x + AT.inCard.dx, y: at.y + AT.inCard.dy, w: AT.inCard.w }, 850),
      ])
    );
    CQ.audio.play("ui.pop", { volume: 0.6 });
    await when(K.popIn(cd.nameEl, { from: 0.5, ms: 520 }));
    for (const [k, r] of [cd.start, cd.speed].entries()) {
      await wait(K.TEMPO.look);
      CQ.audio.play("coin.clink", { index: k + 2, volume: 0.55 });
      await when(
        CQ.anim(r, CQ.motion.reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "translateY(0px)" }], {
          duration: K.TEMPO.in,
          easing: CQ.EASE.out,
          essential: true,
        })
      );
    }
    await wait(K.TEMPO.look);
  }
  // What a line names in the working lit as it is said (content.js: lit, [{ on, what, in }]), as CQ.lit.along,
  // and a term by itself too ("0.2x": that term, not every x term). in "eq": the equation's row, otherwise
  // the newest row.
  function find(root, what) {
    if (/^[\d.]+x$/.test(what)) return [...root.querySelectorAll(".xt")].filter((t) => t.textContent === what);
    return CQ.lit.find(root, what);
  }
  function lightAlong(id, beats, w) {
    const text = T(id);
    const gen = CQ.gen;
    (beats || []).forEach((bt) =>
      CQ.caption.when(text, bt.on).then(() => {
        if (gen !== CQ.gen) return;
        const rows = K.rowsOf(w);
        const root = bt.in === "eq" ? rows[0] : rows[rows.length - 1];
        if (!root) return;
        CQ.lit.on(find(root, bt.what));
      })
    );
  }
  // The equation solved together, a row at a time, in room w (content.js: solve): each step's line said,
  // what it names lit as it is said, then its row with a blank a Choose box; the last answer's confetti
  async function solveTogether(w, steps) {
    for (const st of steps) {
      await newStep();
      if (st.say) {
        say(st.say, { advance: "none" });
        lightAlong(st.say, st.lit, w);
        await untilEnd(st.say);
        await K.litOff();
      } else CQ.caption.hide();
      const ch = await K.askRow(w, st.ask, st.options, st.answer);
      await when(ch.promise);
      if (st.final) {
        ch.row.classList.replace("p2-now", "final");
        const c = CQ.centerOf(ch.row.cells[2] || ch.row.cells[0]);
        CQ.fx.confetti(CQ.ui.layer, c ? c.x : 960, c ? c.y : 420, 44);
        CQ.audio.play("confetti");
      }
      await wait(500);
    }
  }
  // A check's rows written in, one after another (8)
  async function writeCheck(ck) {
    for (const [k, cells] of ck.rows.entries()) {
      if (k) await wait(K.TEMPO.apart);
      cells.forEach((c) => (c.style.opacity = ""));
      CQ.audio.play("ui.pop", { volume: 0.5 });
      let at = 0;
      cells.forEach((c) => (at = CQ.writeIn(c, at, 70) + 80));
      await wait(at);
    }
    CQ.audio.play("coin.clink", { index: 4, volume: 0.6 });
  }
  // The race (9): both runners run at once, each at its own speed (the same time, each its own way along:
  // from its head start to where they meet), the clock counting the hours as they go; they stop together, at
  // the finish (reduced motion: they are there at once, the clock at its last hour)
  async function race(S, Q) {
    const ms = AT.race.hourMs * Q.hours;
    const X = meetX(Q);
    if (CQ.motion.reduced) {
      await when(Promise.all(S.runners.map((el) => K.fadeOut(el, 250))));
      S.runners.forEach((el) => K.put(el, onLane(el, X)));
      setClock(S, Q.hours);
      await when(Promise.all(S.runners.map((el) => K.fadeIn(el, 350))));
      return;
    }
    CQ.audio.play("ui.swoosh", { volume: 0.6 });
    S.runners.forEach((el) => {
      const from = el.g.x;
      K.put(el, onLane(el, X));
      pose(el, "run");
      CQ.anim(el, [{ transform: `translateX(${from - el.g.x}px)` }, { transform: "translateX(0px)" }], { duration: ms, easing: "linear", keep: false, essential: true });
    });
    for (let h = 1; h <= Q.hours; h++) {
      await wait(AT.race.hourMs);
      setClock(S, h);
      CQ.audio.play("ui.tap", { volume: 0.55 });
      CQ.anim(S.clock.txt, [{ transform: "scale(1)" }, { transform: "scale(1.15)" }, { transform: "scale(1)" }], { duration: 300, easing: CQ.EASE.out, keep: false });
    }
    S.runners.forEach((el) => pose(el, "ready"));
    CQ.audio.play("bar.place", { volume: 0.5 });
  }

  // ------------------------------------------------------------------ the story
  CQ.activityRace = async function () {
    K = CQ.wordKit;
    const Q = C().race;
    const on = Q.on;
    CQ.next.showNext(false);
    // the treasure room, handed over (the child tapped Next in it): it goes as the track comes
    const handed = CQ.ui.overlay.querySelector(".activity.handover");
    if (handed) handed.classList.remove("handover");
    const S = build(Q);
    const rooms = S.rooms;
    // (the question bar's wider room, as on the equations' board: no Zippy on his vine at the top left)
    CQ.soft.set("activity", [], 0);
    CQ.zippy.setVisible(false);
    // behind the track the jungle, blurred, with no balance, Grumble or bars, as behind the equations'
    // board: under the dark when the track goes from behind the equation (7: js/carts.js, darkBehind)
    CQ.world.root.classList.add("eq-only");
    R().onCancel(() => S.band && S.band.remove()); // (a jump to another screen)
    if (handed) K.fadeOut(handed, 500).then(() => handed.remove());
    CQ.audio.play("ui.swoosh", { volume: 0.6 });
    trackBand(S, true);
    await when(CQ.anim(S.root, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: CQ.EASE.out, essential: true }));

    // ---- 1. The race: Zippy pops up on the wall on "Zippy"; the "Castle Race" banner rises on the wall on
    // "race"; on "two runners" they run in along their lanes, each stopping at its head start
    {
      const t = T("q9Race");
      const said = say("q9Race", { advance: "auto", pause: 600 });
      await untilSaid(t, on.zippy);
      CQ.audio.play("zippy.whee", { volume: 0.7 });
      K.zippyIn(S, AT.zippyWall, "zippyTalk");
      await untilSaid(t, on.race);
      await when(bannerIn(S));
      await untilSaid(t, on.runners);
      await runIn(S, Q.runners.map((r) => atKm(r.start)));
      await said;
    }

    // ---- 2. The runners: Zippy and the banner make way, and on "two runners" each runner goes into its
    // card, Runner A, then Runner B: its name, then its head start and its speed. The screen stays a while
    // after the line, to read them.
    await newStep();
    {
      const t = T("q9Runners");
      const said = say("q9Runners", { advance: "hold", hold: 2400 });
      await untilSaid(t);
      [S.zippy, S.banner].forEach((e) => K.fadeOut(e, 420));
      await untilSaid(t, on.cards);
      for (const i of [0, 1]) {
        if (i) await wait(K.TEMPO.side);
        await intoCard(S, i);
      }
      await said;
    }

    // ---- 3. The question: Zippy wonders under the cards; both cards lit on "both runners", one after the
    // other; his thought, Runner A = Runner B, on "same distance", its = lit
    await newStep();
    {
      const t = T("q9Question");
      const said = say("q9Question", { advance: "auto", pause: 700 });
      await untilSaid(t);
      CQ.audio.play("zippy.hmm", { volume: 0.8 });
      K.zippyIn(S, AT.zippySmall, "zippyThink");
      await untilSaid(t, on.both);
      await K.oneByOne([0, 1], (i) => lightCard(S, i, true), K.TEMPO.side);
      await untilSaid(t, on.same);
      [0, 1].forEach((i) => lightCard(S, i, false));
      await K.thinkIn(S);
      CQ.lit.on([S.think.eq]);
      await said;
      CQ.lit.off();
    }

    // ---- 4. The variable: his thought goes and he points; on "x hours" the tag "Time = x hours" beside him,
    // its x lit
    await newStep();
    {
      const t = T("q9Variable");
      const said = say("q9Variable", { advance: "auto", pause: 700 });
      await untilSaid(t);
      K.fadeOut(S.think, 300);
      K.pose(S, "zippyPoint");
      await untilSaid(t, on.x);
      CQ.audio.play("ui.pop");
      placeTag(S.tag, AT.tagBig);
      K.popIn(S.tag, { from: 0.4, ms: 650 });
      CQ.lit.on(S.tag.querySelectorAll(".v"));
      await said;
      CQ.lit.off();
    }

    // ---- 5. Form the equation: Zippy makes way and the tag goes up under the cards as the line begins; the
    // line said, its Choose box (the three equations), a first try
    await newStep();
    let eqRow = null; // (the equation's row, in the room C)
    {
      const t = T("q9Form");
      say("q9Form", { advance: "none" });
      await untilSaid(t);
      K.fadeOut(S.zippy, 380);
      glideTag(S.tag, AT.tagTop);
      await untilEnd("q9Form");
      S.root.classList.add("q9-eqtiles");
      const ch = await K.askRow(rooms.C, "□", Q.formChoices, Q.eq, { once: true, cls: "p2-eq" });
      const res = await when(ch.promise);
      const smallTiles = () => S.root.classList.remove("q9-eqtiles"); // (once the tiles have faded)
      if (res.ok) {
        eqRow = ch.row;
        await wait(700);
        smallTiles();
      } else {
        // ---- 6. Understand (as the storyboard: the box went red and shook its head, and the distances are
        // written): both cards lit on "each runner"; then each runner's distance under its card, the other
        // card faded back: its speed lit and "In x hours: □ km", then its head start lit and "Distance = □"
        CQ.track("hint_shown", { level: Q.id, tier: 1, step: "form" });
        await wait(600);
        smallTiles();
        await K.dropRows(rooms.C, [ch.row]);
        await newStep();
        K.fadeOut(S.tag, 300); // (the working under the cards takes its place)
        {
          const t2 = T("q9Understand");
          const said = say("q9Understand", { advance: "auto", pause: 300 });
          await untilSaid(t2, on.each);
          await K.oneByOne([0, 1], (i) => lightCard(S, i, true), K.TEMPO.side);
          await said;
          [0, 1].forEach((i) => lightCard(S, i, false));
        }
        const dists = [];
        for (const i of [0, 1]) {
          const r = Q.runners[i];
          const w = i ? rooms.B : rooms.A;
          // "In x hours: □ km", its speed lit
          await newStep();
          CQ.caption.hide();
          aside(S, 1 - i, true);
          aside(S, i, false);
          lightRow(S, S.cards[i].speed);
          const ch1 = await K.askRow(w, T("q9RowInX", { v: "□" }), r.inXChoices, r.inX);
          await when(ch1.promise);
          await wait(500);
          // "Distance = □", its head start lit
          await newStep();
          lightRow(S, S.cards[i].start);
          const ch2 = await K.askRow(w, T("q9RowDistance", { v: "□" }), r.distanceChoices, r.distance);
          await when(ch2.promise);
          lightRow(S, null);
          ch2.row.classList.replace("p2-now", "final");
          await wait(700);
          // "In x hours" goes; the distance stays, as big as its room lets it be
          await K.dropRows(w, K.rowsOf(w).filter((x) => x !== ch2.row));
          dists.push(ch2.row);
        }
        aside(S, 0, false);
        aside(S, 1, false);
        // "Their distances are equal. So, the equation is 0.5x + 1.2 = 0.2x + 2.4.": both cards lit on
        // "distances are equal"; on "equation is" Runner A's distance flies in, then the = as it is said, then
        // Runner B's ("Distance =" going as each leaves it: what it named is in the equation now)
        await newStep();
        const t3 = T("q9Same");
        const said3 = say("q9Same", { advance: "auto", pause: 600 });
        await untilSaid(t3, on.equal);
        await K.oneByOne([0, 1], (i) => lightCard(S, i, true), K.TEMPO.side);
        await untilSaid(t3, on.equation);
        [0, 1].forEach((i) => lightCard(S, i, false));
        const label = (j) => () => Promise.all(dists[j].cells.slice(0, 2).map((c) => K.fadeOut(c, 300))).then(() => dists[j].remove());
        eqRow = await K.formEquation(rooms.C, AT.roomEq, Q.eq, dists.map((r) => r.querySelector(".p2-ans") || r.cells[2]), {
          equals: untilSaid(t3, on.equals),
          left: label(0),
          right: label(1),
        });
        await said3;
        await wait(K.TEMPO.look);
        CQ.lit.off();
      }
    }

    // ---- 7. Solve: the cards, the runners, the tag and the track go, leaving the dark fade (the
    // equation by itself, as Q1 to Q8), and the equation glides up and grows; Zippy beside it as
    // "Now, let's solve it together." begins; then it is solved together, a row at a time, each row with a
    // blank a Choose box
    await newStep();
    const W = rooms.C;
    {
      if (eqRow && eqRow.cells.length === 1) eqRow = K.asEquation(W, eqRow, Q.eq); // (chosen at 5: one piece until now)
      eqRow.classList.remove("p2-now", "p2-done");
      CQ.lit.off();
      await when(Promise.all([...S.cards, ...S.runners, S.tag].map((e) => K.fadeOut(e, 550))));
      K.darkBehind(S, true);
      await when(Promise.all([K.fadeOut(S.bg, 700), trackBand(S, false)]));
      await K.moveRoom(W, AT.roomSolve);
      await wait(K.TEMPO.beat);
      const t = T("q9Solve");
      const said = say("q9Solve", { advance: "auto", pause: 300 });
      await untilSaid(t);
      CQ.audio.play("zippy.giggle", { volume: 0.5 });
      K.zippyIn(S, AT.zippySolve, "zippyTalk");
      await said;
      await solveTogether(W, Q.solve);
      await wait(700);
    }

    // ---- 8. Check: the working goes but x = 4, which glides up, and the track comes back; a check card for
    // each runner on "each runner", one after the other; the 4 of x = 4 lit on "4 hours"; then each check
    // written in, a row at a time
    await newStep();
    {
      CQ.caption.hide();
      CQ.lit.off();
      const rows = K.rowsOf(W);
      const last = rows[rows.length - 1];
      K.fadeOut(S.zippy, 380);
      await K.dropRows(W, rows.slice(0, -1));
      last.classList.remove("p2-now", "p2-done");
      last.classList.add("final");
      K.darkBehind(S, false);
      await when(Promise.all([K.fadeIn(S.bg, 700), trackBand(S, true), K.moveRoom(W, AT.roomAns)]));
      const t = T("q9Check");
      const said = say("q9Check", { advance: "auto", pause: 400 });
      await untilSaid(t, on.checkEach);
      await K.oneByOne(
        S.checks,
        (ck) => {
          ck.rows.forEach((cells) => CQ.hideNow(cells));
          CQ.audio.play("scroll.open", { volume: 0.6 });
          K.popIn(ck, { from: 0.85, dy: 20, ms: 550, easing: CQ.EASE.out });
        },
        K.TEMPO.side
      );
      await untilSaid(t, on.four);
      const four = last.querySelector(".p2-ans") || last.cells[last.cells.length - 1];
      CQ.lit.on(CQ.lit.find(four, Q.x).length ? CQ.lit.find(four, Q.x) : [four]);
      await said;
      await K.litOff();
      for (const i of [0, 1]) {
        await newStep();
        CQ.caption.hide();
        await writeCheck(S.checks[i]);
        await wait(K.TEMPO.look);
      }
    }

    // ---- 9. The race: the checks and x = 4 go; as "Let's watch the race!" begins Zippy pops up on the wall
    // to watch; on "race" the start line, the runners at their head starts and the clock (0 hours) come; then
    // the race is run, the clock counting the hours
    await newStep();
    {
      CQ.lit.off();
      await when(Promise.all([...S.checks, ...K.cellsOf(W)].map((e) => K.fadeOut(e, 450))));
      K.rowsOf(W).forEach((r) => r.remove());
      const t = T("q9Watch");
      const said = say("q9Watch", { advance: "auto", pause: 400 });
      await untilSaid(t);
      CQ.audio.play("zippy.whee", { volume: 0.6 });
      K.zippyIn(S, AT.zippyWall, "zippyTalk");
      await untilSaid(t, on.watch);
      setClock(S, 0);
      S.runners.forEach((el) => {
        pose(el, "ready");
        K.put(el, onLane(el, atKm(Q.runners[S.runners.indexOf(el)].start)));
      });
      CQ.audio.play("ui.pop", { volume: 0.6 });
      K.popIn(S.start, { from: 0.2, ms: 500, easing: CQ.EASE.out });
      await K.oneByOne(S.runners, (el) => K.popIn(el, { dy: 30, from: 0.8, ms: 600 }), K.TEMPO.beat);
      await wait(K.TEMPO.beat);
      K.popIn(S.clock, { from: 0.5, ms: 600 });
      await said;
      await wait(K.TEMPO.look);
      await race(S, Q);
      await wait(K.TEMPO.look);
    }

    // ---- 9. "Both runners cover the same distance of 3.2 km!": both runners lit on "Both runners"; on
    // "3.2 km" the finish line and the flag come where they stand, its sign lit
    await newStep();
    {
      const t = T("q9Equal");
      const said = say("q9Equal", { advance: "auto", pause: 600 });
      await untilSaid(t, on.bothMeet);
      lightRunners(S, true);
      await untilSaid(t, on.meet);
      lightRunners(S, false);
      CQ.audio.play("crown.sparkle", { volume: 0.5 });
      K.popIn(S.finish, { from: 0.2, ms: 500, easing: CQ.EASE.out });
      await when(K.popIn(S.flag, { dy: 40, from: 0.5, ms: 700 }));
      CQ.lit.on([S.flag.sign]);
      await said;
      await K.litOff();
    }

    // ---- 9. The conclusion: the clock's 4 hours lit on "After 4 hours"; both runners lit on "both runners";
    // the crown is won: the runners cheer, Zippy cheers, with a shower of confetti
    await newStep();
    {
      const t = T("q9Done");
      const said = say("q9Done", { advance: "auto", pause: 900 });
      await untilSaid(t, on.after);
      CQ.lit.on([S.clock.txt]);
      await untilSaid(t, on.bothDone);
      CQ.lit.off();
      lightRunners(S, true);
      await said;
      lightRunners(S, false);
      CQ.audio.play("crown.sparkle");
      CQ.audio.play("correct");
      CQ.hud.crowns++;
      S.runners.forEach((el) => pose(el, "cheer"));
      K.pose(S, "zippyCheer");
      CQ.audio.play("zippy.giggle");
      CQ.fx.confetti(CQ.ui.layer, 960, 420, 60);
      CQ.audio.play("confetti");
      await wait(1400);
    }
    CQ.track("level_complete", { level: Q.id });

    // ---- Next: the finale, the track handed over to it
    await K.handOn(S, Q.id);
  };
})();
