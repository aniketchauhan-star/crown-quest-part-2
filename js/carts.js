/*
 * Zippy's Crown Quest, Part 2: Q6, the delivery carts. The first word problem, straight after the balances
 * (storyboard "Two Delivery Carts", 2026-12-08: "this is the 6th question"; review of 2026-12-10: "Add the
 * word problems instead of simple equations"): Zippy has treasure boxes to move across the castle, two
 * carts charge differently, and the child picks the equation that says both cost the same, then solves it. Its screens and numbers are in js/content.js (carts, with notes on each screen), its words
 * in locales/locales.json (q6…), its place in the story in js/flow.js.
 * It is made of the game's own pieces: the question bar and the voice (CQ.say), the Choose box and its
 * tiles (js/part2.js, CQ.choose), Part 1's rows of working written in by hand (CQ.writeIn), what the voice
 * names lit (CQ.lit), right and wrong (CQ.answer), confetti for the last answer. Every beat waits through
 * CQ.run, and each line or turn of the child's is a step of its own (Back and Next: js/flow.js, CQ.beats).
 * Motion is transform and opacity only: things ease out as they come and ease in as they go, and with
 * reduced motion they fade where they stand.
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

  // its pictures load with the game's (js/main.js preloads every picture of window.IMAGES)
  Object.entries(C().carts.art).forEach(([k, a]) => (window.IMAGES["q6" + k[0].toUpperCase() + k.slice(1)] = a));

  // ---- where things stand (stage px: x, y the top left; w the width, h a height)
  // (Everything stands between the torches, x 205 to 1715, clear of them and of their light: asked 2026-12-08,
  // "should not overlap with each other"; below them, from y 665, the whole floor is free.)
  // Zippy's height beside the treasure (Q6's boxes, Q8's chest): taller than ZIPPY_H, the treasure small
  // beside him (asked 2026-12-09: "monkey is too small and the treasure is too big… the size should seem
  // natural"). zAt draws him this tall where a place says max: ZIPPY_TALL.
  const ZIPPY_TALL = 400;
  // the room of an equation solved together, in Q6 to Q9 alike: the middle of the screen, under the
  // question bar (its foot at y 133), down to where its lowest Choose box still has its tiles (123 px)
  // under it, ending by y 1056 (asked 2026-12-12: "utilize the negative space… equation big": every pixel
  // of height it can have). Its rows are drawn at SIZE.work, and when they fill it the oldest steps under
  // the equation make way (workSize, rollFor)
  const SOLVE = { x: 60, y: 140, w: 1800, h: 760, max: 150 };
  const AT = {
    // (Zippy is never taller than ZIPPY_H, 300 px, by zAt, but here, beside the treasure boxes: ZIPPY_TALL)
    zippy: { x: 327, y: 500, h: 440, max: ZIPPY_TALL }, // 1: Zippy at the left, on the flagstones
    zippySmall: { x: 314, y: 590, h: 440, max: ZIPPY_TALL }, // 4, 5: under the cards, at the left
    zippyCheer: { x: 818, y: 640, h: 420, max: ZIPPY_TALL }, // 10: between the two checks
    box: 160, // a treasure box's width (1: the pile, bottom row first, on the flagstones), a box he could carry
    // (a box is 160 x 123: each row 115 px over the one under it, its flat bottom on their lids; the pile no
    // taller than Zippy, its foot where the boxes' foot was when they were 240 wide)
    pile: [[1060, 847], [1220, 847], [1380, 847], [1140, 732], [1300, 732], [1220, 617]],
    // 2: Cart A at the left, Cart B at the right, each one's body (its picture's 23% to 98.5%, the handle
    // reaching left of it) as far from its edge of the screen as the other's
    cartBig: [{ x: 170, y: 400, w: 700 }, { x: 1010, y: 400, w: 700 }],
    // 3 on: the charge cards (730 x 350: p2.css), under the caption (its foot at y 133), not touching it
    // (asked 2026-12-09: "the panel is overlap with the question template")
    card: [{ x: 205, y: 150 }, { x: 985, y: 150 }],
    intoCard: { dx: 245, dy: 110, w: 240 }, // a cart, at its smallest, in its card's middle as it fades (3)
    cartDone: [{ x: 200, y: 190, w: 600 }, { x: 1110, y: 190, w: 600 }], // 10: the carts, each one's body over its check
    check: [{ x: 315, y: 665 }, { x: 1225, y: 665 }], // (500 x 300: p2.css)
    tagBig: { x: 1290, y: 860, size: 80 }, // 5: "Number of boxes = x" (its middle), beside Zippy
    tagTop: { x: 960, y: 542, size: 38 }, // 6 on: under the cards (their foot at y 500), between them, clear of the panels (y 584)
    think: { x: 730, y: 500, k: 1.3 }, // 4: Zippy's thought, by his head (k: drawn that much bigger than its 640 x 300)
    // the rooms of the working: x, y, w, h, and the biggest its rows are drawn (max). Each leaves room
    // under its lowest Choose box for its tiles (123 px tall, 40 px under it: js/part2.js, CQ.choose).
    // 7A, 7B: each cart's calculation panel, under its card, as wide as it (its notch under the card's
    // middle; panel: its padding and its look, p2.css), clear of the tag over it
    panel: [{ x: 205, y: 584, w: 730, h: 290 }, { x: 985, y: 584, w: 730, h: 290 }],
    roomAsk: { x: 205, y: 610, w: 1510, h: 150, max: 104 }, // 6: the Choose box of the three equations
    roomEq: { x: 205, y: 640, w: 1510, h: 280, max: 150 }, // 7C: the equation, made of the two totals (under them)
    // 8, 9: the equation by itself, and its working, in the middle of the screen (SIZE: hero, then work);
    // its lowest Choose box's tiles end by y 1056
    roomSolve: SOLVE,
  };
  const BASE = 80; // px: the working is measured at this size, then drawn as big as its room lets it
  const MIN = 34;
  const GLIDE = 650; // ms: rows glide to their new places
  const FADE = 420; // ms: what goes fades out first
  // The word problems' tempo (Q6, Q7, Q8; asked 2026-12-08: "the things should come slow and show equations
  // easily user can understand"): one thing at a time, each coming in no faster than a concept reveal
  // (in: 600 ms), with a moment to be looked at before the next comes (apart, between the things of a group;
  // side, between the two sides; look, after a thing that matters lands), the working written in letter by
  // letter (write: ms a letter), and things going a little slower than before (out).
  const TEMPO = { in: 600, out: 500, apart: 520, side: 800, look: 700, beat: 360, write: 62, fly: 900, move: 900 };
  // One size for each kind of text in the word problems' working, Q6 to Q9 alike (review of 2026-12-11:
  // "Check the font size throughout the game. It should be consistent"): an equation by itself (hero: Q6's
  // and Q7's first try), every working solved together (work: its one size, in all four; its rows never
  // shrink as more come: workSize), and every calculation panel's expressions (panel; its instructions a
  // size smaller: p2.css, .p2-note). The panels are planned once in each word problem, as big as their rows
  // fit them (panelPlan), between panel and panelMax.
  // The working solved together (asked 2026-12-15, of Q8's (x − 1)/3 = (x + 3)/5 at 54 px: "font size is
  // small in let's do it together for all 4"): 112 px in Q6 to Q9 alike, the most at which Q9's widest
  // row (0.5x + 1.2 − 0.2x = 0.2x + 2.4 − 0.2x) fits across the screen. From 2026-12-12 to 12-15 each was
  // as big as its whole set of rows fitted the room's height (Q6 and Q9 86 px, Q7 75, Q8 54); now its rows
  // are this big, the equation stays at the top, and when the room is full the oldest steps under it
  // slide up and fade (the user's choice, 2026-12-15: "Big, newest steps": rollFor, solveSteps).
  const SIZE = { hero: 150, work: 112, panel: 42, panelMax: 84 };

  // ------------------------------------------------------------------ small pieces
  function pic(a, cls, parent) {
    const i = CQ.el("img", cls || "", parent);
    i.src = a.src;
    i.alt = "";
    i.draggable = false;
    return i;
  }
  // The room's painted wall, its torches burning (asked 2026-12-08: "the fire should burn"): over each painted
  // flame (a.torches: where it meets its cup, how wide) a flame of its own, its three layers flickering out of
  // step round its foot, the light it throws on the wall breathing, a few embers rising (p2.css, .q6-torch:
  // CSS loops, transform and opacity only; with reduced motion they burn still). The wall and its fires are
  // one piece, so a fade takes the fires with it.
  function backdrop(a, root) {
    const bg = CQ.el("div", "q6-bg", root);
    bg.setAttribute("aria-hidden", "true");
    pic(a, "", bg);
    (a.torches || []).forEach((t, i) => {
      const el = CQ.el("div", "q6-torch", bg);
      Object.assign(el.style, { left: t.x + "px", top: t.y + "px" });
      el.style.setProperty("--w", t.w + "px");
      el.style.setProperty("--d", (-0.45 * i - Math.random() * 0.6).toFixed(2) + "s"); // (each out of step with the other)
      CQ.el("i", "q6-tglow", el);
      CQ.el("i", "q6-flame", el, '<b class="f1"></b><b class="f2"></b><b class="f3"></b>');
      for (let k = 0; k < 3; k++) CQ.el("i", "q6-ember e" + k, el);
    });
    return bg;
  }
  // fn for each of list in turn, gap ms apart (one by one: TEMPO, CQ.PACE)
  async function oneByOne(list, fn, gap) {
    for (let i = 0; i < list.length; i++) {
      if (i) await wait(gap);
      fn(list[i], i);
    }
  }
  // el at g (x, y, w): its height from its picture's shape (el.k = h / w), its words' size with its width
  // (el.fs: px of type per px of width)
  function put(el, g) {
    el.g = { x: g.x, y: g.y, w: g.w, h: g.w * (el.k || 0) };
    el.style.left = g.x + "px";
    el.style.top = g.y + "px";
    el.style.width = g.w + "px";
    if (el.fs) el.style.fontSize = el.fs * g.w + "px";
    return el;
  }
  // Zippy's height in the word problems' scenes (Q6, Q7, Q8 and whatever uses these pieces), at most (asked
  // 2026-12-09: "why monkey is too big… monkey should small… where this type of things come"; he stood
  // 640 to 730 px tall, a third of the screen and more): a place that asks for him taller gets him this
  // tall, on the same spot (his feet where they were, his middle too). 440 until asked again the same day,
  // "monkey is too big… monkey should small like a normal": now 300, a little under his size on the
  // balance screens
  const ZIPPY_H = 300;
  // A place beside the treasure may let him be taller (g.max: Q6's treasure boxes and Q8's chest, where the
  // treasure was drawn smaller so he stands taller than it, as he would: asked 2026-12-09, "monkey is too
  // small and the treasure is too big… the size should seem natural")
  const zippyH = (g) => Math.min(g.h, g.max || ZIPPY_H);
  // Zippy at g, by his height
  const zAt = (z, g) => {
    const h = zippyH(g);
    const w = h / z.k;
    return { x: g.x + (g.h / z.k - w) / 2, y: g.y + g.h - h, w };
  };
  // Zippy's thought, set at `at` beside him at g as g.h asked for him: drawn in toward his feet as much as
  // zAt draws him smaller, so its first puff (about 230 px under its top) still touches his head
  const thinkAt = (z, g, at) => {
    const s = zippyH(g) / g.h;
    const fx = g.x + g.h / z.k / 2;
    const fy = g.y + g.h;
    return { x: fx + (at.x - fx) * s, y: fy + (at.y + 230 - fy) * s - 230 };
  };
  // el glides to g from where it stands, growing or shrinking on the way (set there at once, then drawn
  // from where it was: transform only)
  function glideTo(el, g, ms, easing) {
    const a = el.g;
    put(el, g);
    const b = el.g;
    const dx = a.x + a.w / 2 - (b.x + b.w / 2);
    const dy = a.y + a.h / 2 - (b.y + b.h / 2);
    return CQ.anim(el, [{ transform: `translate(${dx}px, ${dy}px) scale(${a.w / b.w})` }, { transform: "translate(0px, 0px) scale(1)" }], {
      duration: ms || 800,
      easing: easing || CQ.EASE.inOut,
      keep: false,
      essential: true,
    });
  }
  // it comes in: from a little smaller (o.from), o.dy px lower, with a landing pop (reduced motion: a fade)
  function popIn(el, o) {
    o = o || {};
    const kf = CQ.motion.reduced
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [
          { opacity: 0, transform: `translateY(${o.dy || 0}px) scale(${o.from != null ? o.from : 0.6})` },
          { opacity: 1, transform: "translateY(0px) scale(1)" },
        ];
    return CQ.anim(el, kf, { duration: o.ms || TEMPO.in, easing: o.easing || CQ.EASE.back, essential: true });
  }
  // it goes (leaving: ease-in), from however it looks now
  const fadeOut = (el, ms) => CQ.anim(el, [{ opacity: 0 }], { duration: ms || TEMPO.out, easing: CQ.EASE.in, essential: true });
  const fadeIn = (el, ms) => CQ.anim(el, [{ opacity: 0 }, { opacity: 1 }], { duration: ms || TEMPO.out, easing: CQ.EASE.out, essential: true });

  // ------------------------------------------------------------------ the scene
  // Everything is made at once, unseen (but the castle), and comes on the words that name it.
  function build(Q) {
    const A = Q.art;
    const root = CQ.el("div", "activity q6", CQ.ui.overlay);
    const S = { root };
    CQ.el("div", "nb-dim", root); // (the dark behind the solve, under the castle: darkBehind)
    S.bg = backdrop(A.castle, root);
    // the cards' lights (behind them), the cards; the carts are drawn over their cards
    S.cardGlow = Q.carts.map((c) => CQ.el("div", `q6-glow q6-card-glow q6-glow-${c.id.toLowerCase()}`, root));
    S.cards = Q.carts.map((c) => card(c, A, root));
    S.pile = AT.pile.map(([x, y]) => {
      const b = pic(A.box, "q6-pbox", root);
      b.k = A.box.h / A.box.w;
      return put(b, { x, y, w: AT.box });
    });
    S.carts = Q.carts.map((c, i) => {
      const a = A["cart" + c.id];
      const el = CQ.el("div", "q6-cart", root);
      el.glow = CQ.el("div", "q6-glow", el);
      el.pic = pic(a, "", el);
      el.name = CQ.el("div", "q6-name", el);
      el.name.textContent = T(c.name);
      if (a.name) Object.assign(el.name.style, { left: a.name[0] * 100 + "%", top: a.name[1] * 100 + "%" }); // (on its planks)
      el.k = a.h / a.w;
      el.fs = 44 / 720; // (its name 44 px on a cart 720 px wide, and in step with it)
      el.setAttribute("role", "img");
      el.setAttribute("aria-label", T(c.name));
      return put(el, AT.cartBig[i]);
    });
    // a veil over each card, for while the other cart is being worked out (7A, 7B): the
    // card fades back but stays solid (at a lower opacity the castle's banners and torches showed through it)
    S.veils = Q.carts.map((c, i) => CQ.pos(CQ.el("div", "q6-veil q6-veil-cart", root), AT.card[i].x - 4, AT.card[i].y - 4));
    S.zippy = CQ.el("div", "q6-zippy", root);
    S.zippy.pic = pic(A.zippyTalk, "", S.zippy);
    S.zippy.k = A.zippyTalk.h / A.zippyTalk.w;
    S.zippy.pose = "zippyTalk";
    S.zippy.setAttribute("role", "img");
    S.zippy.setAttribute("aria-label", C().names.zippy);
    put(S.zippy, zAt(S.zippy, AT.zippy));
    // Zippy's thought: Cart A = Cart B?
    const th = (S.think = CQ.el("div", "q6-think", root));
    th.setAttribute("aria-hidden", "true");
    th.puffs = [CQ.el("i", "q6-puff p1", th), CQ.el("i", "q6-puff p2", th)];
    th.cloud = CQ.el("div", "q6-cloud", th);
    pic(A.cartA, "", th.cloud);
    th.eq = CQ.el("span", "q6-eqs", th.cloud, "=");
    pic(A.cartB, "", th.cloud);
    CQ.el("span", "q6-qm", th.cloud, "?");
    const ta = thinkAt(S.zippy, AT.zippySmall, AT.think);
    CQ.pos(th, ta.x, ta.y);
    th.style.transformOrigin = "0 0";
    th.style.scale = String(AT.think.k);
    // "Number of boxes = x"
    S.tag = CQ.el("div", "q6-tag", root);
    pic(A.box, "", S.tag);
    S.tag.txt = CQ.el("span", "q6-tag-txt", S.tag, CQ.richEq(T("q6BoxesAreX")));
    placeTag(S.tag, AT.tagBig);
    // each cart's calculation panel, under its card (7A, 7B), and the equation's room
    S.panels = Q.carts.map((c, i) => panel(root, AT.panel[i]));
    // (their one size, as big as their rows fit them, each as tall as its rows: panelPlan)
    panelPlan(
      S.panels,
      Q.carts.map((c) => [
        [T("q6RowPerBox", { name: T(c.name), n: c.perBox }), "p2-note"],
        [T("q6RowXBoxes", { v: "□" }), "p2-line", c.boxesChoices],
        [T("q6RowFixed", { n: c.fixed }), "p2-note"],
        [T("q6RowTotal", { v: "□" }), "p2-line", c.totalChoices],
      ])
    );
    S.rooms = { C: room(root, AT.roomAsk) };
    // the checks, under the carts at the end
    S.checks = Q.carts.map((c, i) => {
      const el = CQ.el("div", "q6-check", root);
      el.sum = CQ.el("div", "q6-check-sum", el, CQ.richEq(c.check));
      el.is = CQ.el("div", "q6-check-is", el, CQ.richEq(T("q6CheckIs", { n: c.value })));
      return CQ.pos(el, AT.check[i].x, AT.check[i].y);
    });
    CQ.hideNow([...S.cards, ...S.pile, ...S.carts, S.zippy, th, S.tag, ...S.checks]);
    return S;
  }
  // a cart's charge card, after the picture the user sent (2026-12-15, "need to show like this"): its name
  // on a band of its cart's colour across its top, and under it its two charges, each a picture, its coins
  // in bold and its words under them: "(fixed charge)", "per box" (the words are back: on 2026-12-09 they
  // had been taken off). No cart in it: the cart goes into its card as the card opens (intoCard).
  function card(c, A, root) {
    const el = CQ.el("div", `q6-card q6-card-${c.id.toLowerCase()}`, root);
    const head = CQ.el("div", "q6-head", el);
    el.nameEl = CQ.el("div", "q6-head-name", head);
    el.nameEl.textContent = T(c.name);
    const rows = CQ.el("div", "q6-card-rows", el);
    const row = (cls, ico, val, words) => {
      const r = CQ.el("div", "q6-crow " + cls, rows);
      r.appendChild(ico);
      const t = CQ.el("span", "q6-txt", r);
      CQ.el("b", "q6-val", t).textContent = val;
      CQ.el("span", "q6-lbl", t).textContent = words;
      return r;
    };
    const coins = CQ.el("span", "q6-ico q6-coins", null, "<i></i><i></i><i></i>");
    const box = CQ.el("span", "q6-ico q6-box");
    pic(A.box, "", box);
    el.fixed = row("fixed", coins, T("q6Coins", { n: c.fixed }), T("q6Fixed"));
    el.per = row("per", box, T("q6Coins", { n: c.perBox }), T("q6PerBox"));
    el.box = box;
    // (screen readers: the card in one go)
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", [T(c.name), T("q6Coins", { n: c.fixed }), T("q6Fixed"), T("q6Coins", { n: c.perBox }), T("q6PerBox")].join(", "));
    CQ.pos(el, AT.card[c.id === "A" ? 0 : 1].x, AT.card[c.id === "A" ? 0 : 1].y);
    return el;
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
  // Zippy's pose (content.js, art: zippyTalk, zippyThink, zippyPoint, zippyCheer; S.art: another scene's
  // own, Q7's): the new picture fades in over the old one (none to change while they are the same picture)
  function pose(S, key) {
    const z = S.zippy;
    const a = (S.art || C().carts.art)[key];
    if (!a || z.pose === key) return;
    z.pose = key;
    if (z.pic.getAttribute("src") === a.src) return;
    const old = z.pic;
    z.pic = pic(a, "q6-zpose", z);
    CQ.anim(z.pic, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: CQ.EASE.out, keep: false }).then(() => old.remove());
  }
  // the light behind card i, and card i (with its cart) faded back, under its veil, while the line is about
  // the other cart
  const lightCard = (S, i, on) => S.cardGlow[i].classList.toggle("q6-on", !!on);
  const aside = (S, i, on) => S.veils[i].classList.toggle("q6-on", !!on);
  // a charge on a card (its row) lit, the one lit before put out
  function lightRow(S, r) {
    S.root.querySelectorAll(".q6-crow.q6-lit").forEach((e) => e !== r && e.classList.remove("q6-lit"));
    if (r) r.classList.add("q6-lit");
  }

  // On a screen of another shape the stage leaves bands at its sides, where the scene carries on, blurred
  // (styles.css, #viewport::before: the jungle, dark behind the solve). While the castle is up they
  // carry on the castle: a layer of its own over theirs (p2.css, .q6-band), fading in and out with it (ms:
  // as long as the castle takes).
  function castleBand(S, on, ms) {
    const vp = document.getElementById("viewport");
    if (!vp) return Promise.resolve();
    if (!S.band) {
      S.band = CQ.el("div", "q6-band");
      S.band.style.backgroundImage = `url("${C().carts.art.castle.src}")`;
      S.band.style.opacity = "0";
      vp.insertBefore(S.band, vp.firstChild);
    }
    return CQ.anim(S.band, [{ opacity: on ? 1 : 0 }], { duration: ms || 600, easing: on ? CQ.EASE.out : CQ.EASE.in, essential: true });
  }

  // Behind the solve, once the castle has gone from behind the equation, the dark fade over the blurred
  // jungle, as behind the balances' working (asked 2026-12-09: "Make like before,
  // fade black… implement this on all game"): its dark (.nb-dim) lies under the castle all along and shows
  // as the castle fades; the bands round the stage go dark with it (CQ.soft's shade: 2, nearly black; 0
  // while the castle is up, its own picture in the bands); and the working turns from dark letters on the
  // pale wall to the board's bright ones on the dark (.q6-dark, p2.css). on false: the castle is coming back.
  function darkBehind(S, on) {
    S.root.classList.toggle("q6-dark", !!on);
    CQ.soft.set("activity", [], on ? 2 : 0);
  }

  // The scene steps back for the learning (asked 2026-12-12: "when start its should start normal when
  // learning thing come when background fade and full focus on the learning section"). The story is told on
  // the scene (Q6, Q7: the castle; Q8: the room; Q9: the track); as the facts' cards come, it fades to the
  // dark (darkBehind), the bands round the stage with it (band: the scene's own, castleBand, roomBand,
  // trackBand), and the learning has the screen to itself through the question, the equation, its help and
  // its working. The scene comes back (sceneBack) for the ending, where its props play their part. Each goes
  // once: a second call (the solve's, after a jump) finds it done.
  const ASIDE_MS = 900;
  function sceneAside(S, band, ms) {
    if (S.aside) return Promise.resolve();
    S.aside = true;
    darkBehind(S, true);
    return Promise.all([fadeOut(S.bg, ms || ASIDE_MS), band(S, false, ms || ASIDE_MS)]);
  }
  function sceneBack(S, band, ms) {
    if (!S.aside) return Promise.resolve();
    S.aside = false;
    darkBehind(S, false);
    return Promise.all([fadeIn(S.bg, ms || 700), band(S, true, ms || 700)]);
  }

  // ------------------------------------------------------------------ the working
  // A room of the working: Part 1's practice rows (.pr-work, .pr-row: left side, =, right side, each = under
  // the one above; a row of words is one piece across), as big as its room lets them be, in one column
  // (asked 2026-12-04: "Do not split the screen. Show below.").
  function room(root, g, list) {
    const el = CQ.el("div", "q6-room" + (list ? " q6-list" : ""), root);
    const grid = CQ.el("div", "pr-work", el);
    const w = { el, grid, size: BASE, g: null };
    placeRoom(w, g);
    return w;
  }
  function placeRoom(w, g) {
    w.g = g;
    Object.assign(w.el.style, { left: g.x + "px", top: g.y + "px", width: g.w + "px", height: g.h + "px" });
  }
  const rowsOf = (w) => [...w.grid.children].filter((e) => e.classList.contains("pr-row"));
  const cellsOf = (w) => [...w.grid.querySelectorAll(".pr-row > *")];
  const plain = (o) => CQ.speakable(String(o)).length;
  const widest = (options) => options.reduce((a, o) => (plain(o) > plain(a) ? o : a), options[0]);
  // a row (hidden, to be written in): a □ is a blank, its slot as wide as the widest of its answers
  function makeRow(text, cls, options) {
    const row = CQ.el("div", "pr-row " + (cls || ""));
    const wide = options && options.length ? CQ.richEq(String(widest(options))) : "";
    const rich = (t) => CQ.richEq(t).replace("□", `<span class="p2-slot"><span class="p2-wide">${wide}</span></span>`);
    const at = text.indexOf(" = ");
    // (a panel's instruction or expression is one piece, from the left, its units in the same row)
    if (at < 0 || text.indexOf(":") >= 0 || /\bp2-(note|line)\b/.test(cls || "")) row.cells = [CQ.el("span", "pall", row, rich(text))];
    else row.cells = [CQ.el("span", "pl", row, rich(text.slice(0, at))), CQ.el("span", "pe", row, '<span class="op">=</span>'), CQ.el("span", "pr", row, rich(text.slice(at + 3)))];
    CQ.hideNow(row.cells);
    return row;
  }
  // the rows' width and height at BASE (with extra, a row or rows about to come; without drop, about to go)
  function measure(w, extra, drop) {
    drop = drop || [];
    const more = extra ? [].concat(extra) : [];
    const was = w.grid.style.fontSize;
    w.grid.style.fontSize = BASE + "px";
    more.forEach((r) => w.grid.appendChild(r));
    drop.forEach((r) => r.cells.forEach((c) => (c.style.display = "none")));
    const W = w.grid.offsetWidth;
    const H = w.grid.offsetHeight;
    drop.forEach((r) => r.cells.forEach((c) => (c.style.display = "")));
    more.forEach((r) => r.remove());
    w.grid.style.fontSize = was;
    return { W, H };
  }
  // the size the rows (with extra, about to come; without drop, about to go) are drawn at in room g: its
  // own fixed size (w.fixed: SIZE), or the biggest that fits
  function fitWith(w, extra, drop, g) {
    if (w.fixed) return w.fixed;
    g = g || w.g;
    const { W, H } = measure(w, extra, drop);
    return !W || !H ? w.size : CQ.clamp(Math.floor(BASE * Math.min(g.w / W, g.h / H)), MIN, g.max);
  }
  // A working of fixed size that rolls (w.roll: one solved together): the oldest rows under its equation
  // that must go for rows (a row, or a step's rows) to fit its room. The equation always stays (asked
  // 2026-12-15: the working big, "the starting equation stays at the top… the oldest step rows slide up and
  // fade out, so the newest steps are always in view").
  function rollFor(w, rows) {
    if (!w.fixed || !w.roll) return [];
    const k = w.fixed / BASE;
    const older = rowsOf(w).slice(1);
    const drop = [];
    while (older.length && measure(w, rows, drop).H * k > w.g.h) drop.push(older.shift());
    return drop;
  }
  // Room made in a rolling working for the rows a step will write (solveSteps), before its line is said,
  // so that each row is still written as the voice gets to it: the oldest rows under the equation slide
  // up and fade, those after them glide up, and the working stands at the top of its room from then on
  // (so the equation never moves).
  async function makeRoom(w, rows) {
    const drop = rollFor(w, rows);
    if (drop.length) await dropRows(w, drop, { up: true });
  }
  // The size a working solved together is drawn at, from its first row to its last (review of 2026-12-11:
  // "Check the font size throughout the game. It should be consistent"): SIZE.work, unless its widest row
  // (each ask's with its widest answer in its blank) would not fit across room g, or the equation and the
  // two rows of a step (a fraction stands taller) would not fit in its height. Its rows never shrink as
  // more come; when they fill the room, the oldest go (rollFor).
  function workSize(w, steps, g) {
    g = g || w.g;
    const rows = [];
    steps.forEach((st) => {
      if (st.row) rows.push(makeRow(st.row, "p2-op"));
      if (st.ask) rows.push(makeRow(st.ask, "", st.options));
    });
    const W = measure(w, rows).W;
    let H = 0;
    rows.forEach((r, i) => (H = Math.max(H, measure(w, rows.slice(i, i + 2)).H)));
    return !W || !H ? SIZE.work : CQ.clamp(Math.floor(BASE * Math.min(g.w / W, g.h / H)), MIN, SIZE.work);
  }
  // The room's rows glide to another fixed size (the equation by itself, at the hero size, to the
  // working's, as it is solved together)
  async function resize(w, size, ms) {
    const k = w.size / size;
    w.fixed = size;
    if (Math.abs(k - 1) < 0.01) return;
    CQ.flip(cellsOf(w), () => setSize(w, size), ms || TEMPO.move, { scale: k });
    await wait(ms || TEMPO.move);
  }
  // the {{…}} marks of the rows so far back to plain (a new line: only what it is about stays lit;
  // review of 2026-12-11, "when the statement changes, remove that highlight")
  const unmark = (w) => w.grid.querySelectorAll(".same:not(.unmark)").forEach((e) => e.classList.add("unmark"));
  function setSize(w, size) {
    w.size = size;
    w.grid.style.fontSize = size + "px";
  }
  // A new row under the others, written in by hand; the rows there glide to their new places and size
  // first (the step being worked is teal, the ones before in the bright ink).
  async function addRow(w, text, cls, options) {
    CQ.lit.off();
    const row = makeRow(text, cls, options);
    await makeRoom(w, row); // (a working that rolls: its oldest rows go first, if solveSteps has not already)
    const size = fitWith(w, row);
    const k = w.size / size;
    const glide = cellsOf(w).length && !CQ.ff.on ? 480 : 0;
    CQ.flip(
      cellsOf(w),
      () => {
        w.grid.querySelectorAll(".pr-row.p2-now").forEach((r) => r.classList.replace("p2-now", "p2-done"));
        setSize(w, size);
        w.grid.appendChild(row);
      },
      GLIDE,
      { scale: Math.abs(k - 1) > 0.01 ? k : undefined }
    );
    // (the row asked, teal until it is found; an operation, a panel's instruction, the equation: plain)
    if (!/p2-eq|final|p2-op|p2-note/.test(cls || "")) row.classList.add("p2-now");
    const show = () => {
      row.cells.forEach((c) => (c.style.opacity = ""));
      CQ.audio.play("ui.pop", { volume: 0.5 });
    };
    if (glide) setTimeout(() => row.isConnected && show(), glide);
    else show();
    let at = glide;
    row.cells.forEach((c) => (at = CQ.writeIn(c, at, TEMPO.write) + 120));
    await wait(at);
    return row;
  }
  // Rows go (fading out), what stays glides into their room at the size that fits it now. o.up (a working
  // rolling: makeRoom): they rise a little as they fade, as if going on up the room (reduced motion: they
  // only fade), and the rows stand at the top of the room from then on (p2.css, .p2-top), so the equation
  // over them stays where it is and only the rows after them glide up.
  async function dropRows(w, rows, o) {
    o = o || {};
    rows = rows.filter((r) => r && r.isConnected);
    if (!rows.length) return;
    const size = fitWith(w, null, rows);
    const cells = rows.reduce((a, r) => a.concat([...r.children]), []);
    const gone = o.up && !CQ.motion.reduced ? { opacity: 0, translate: "0px -0.25em" } : { opacity: 0 };
    await when(Promise.all(cells.map((c) => CQ.anim(c, [gone], { duration: FADE, easing: CQ.EASE.in, essential: true }))));
    const k = w.size / size;
    CQ.flip(
      cellsOf(w).filter((c) => !rows.includes(c.parentNode)),
      () => {
        rows.forEach((r) => r.remove());
        if (o.up) w.el.classList.add("p2-top");
        setSize(w, size);
      },
      GLIDE,
      { scale: Math.abs(k - 1) > 0.01 ? k : undefined }
    );
    await wait(GLIDE);
  }
  // The room moves to g, its rows gliding there and growing or shrinking to fit it.
  async function moveRoom(w, g, ms) {
    const size = fitWith(w, null, null, g);
    CQ.flip(
      cellsOf(w),
      () => {
        placeRoom(w, g);
        setSize(w, size);
      },
      ms || TEMPO.move,
      { scale: true }
    );
    await wait(ms || TEMPO.move);
  }
  // A row with a blank: written in, then the blank is a Choose box (js/part2.js, CQ.choose), its tiles
  // dropping out under it, within its room. o.once: the first answer ends it (a first try); o.cls: the row's.
  // Resolves with the box's control ({ promise, row }).
  async function askRow(w, text, options, answer, o) {
    o = o || {};
    const row = await addRow(w, text, o.cls, options);
    const slot = row.querySelector(".p2-slot");
    const blank = CQ.chooseBlank();
    if (slot) slot.replaceWith(blank);
    CQ.fitBlank(blank, options); // (as wide as its answers)
    CQ.anim(blank, [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1)" }], { duration: 420, easing: CQ.EASE.back, keep: false });
    const ch = CQ.choose(blank, options, answer, { once: !!o.once, within: () => ({ l: w.g.x, r: w.g.x + w.g.w }) });
    ch.row = row;
    // (found: plain, like the rows before it; review of 2026-12-11, "Once we found LHS, this should not be
    // highlighted. Do this throughout")
    ch.promise.then((res) => res && res.ok && row.classList.remove("p2-now"));
    return ch;
  }
  // a row already on the board taken by one written as the equation (the Choose box's answer, one piece,
  // becomes a row with its = under the others' =), at once
  function asEquation(w, row, eq) {
    const e = makeRow(eq, "p2-eq");
    e.cells.forEach((c) => (c.style.opacity = ""));
    w.grid.replaceChild(e, row);
    return e;
  }
  // the parts of a row (or room) the voice names lit as it says them (CQ.lit; content.js: lit)
  const lightAlong = (id, beats, rowOf) => (beats ? CQ.lit.along(T(id), beats, rowOf) : null);
  async function litOff() {
    if (CQ.lit.els.length) await wait(700); // (a light that came on the line's last words is seen a moment)
    CQ.lit.off();
  }

  // ------------------------------------------------------------------ moves
  // A cart rolls in from the left (from < 0) or the right to g, its picture bobbing over the flagstones,
  // and stops with a little rock back (reduced motion: it fades in at g).
  async function rollIn(cart, g, from) {
    put(cart, g);
    CQ.audio.play("ui.swoosh");
    if (CQ.motion.reduced) return when(CQ.anim(cart, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, essential: true }));
    const dx = from < 0 ? -(g.x + g.w + 80) : CQ.W - g.x + 80;
    CQ.anim(cart.pic, [{ transform: "translateY(0px)" }, { transform: "translateY(-8px)" }, { transform: "translateY(0px)" }], {
      duration: 270,
      iterations: 4,
      easing: "ease-in-out",
      keep: false,
    });
    await when(CQ.anim(cart, [{ opacity: 1, transform: `translateX(${dx}px)` }, { opacity: 1, transform: "translateX(0px)" }], { duration: 1100, easing: CQ.EASE.out, essential: true }));
    CQ.audio.play("bar.place", { volume: 0.6 });
    await when(CQ.anim(cart, [{ transform: "rotate(0deg)" }, { transform: `rotate(${from < 0 ? -1.6 : 1.6}deg)` }, { transform: "rotate(0deg)" }], { duration: 380, easing: "ease-out", keep: false }));
  }
  // A treasure box drops onto the pile, with a soft thud.
  function dropBox(b, i) {
    CQ.audio.play("bar.place", { volume: 0.45 });
    CQ.anim(
      b,
      CQ.motion.reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "translateY(-240px)" }, { opacity: 1, transform: "translateY(0px)" }],
      { duration: 460, easing: CQ.EASE.back, essential: true }
    );
    if (i === 0) CQ.audio.play("ui.swoosh", { volume: 0.4 });
  }
  // Zippy pops up at g in a pose
  function zippyIn(S, g, key) {
    const z = S.zippy;
    pose(S, key);
    put(z, zAt(z, g));
    return popIn(z, { dy: 80, from: 0.7, ms: 700 });
  }
  // A cart goes into its card (3): the card opens as the cart glides into its middle, growing smaller and
  // fading as it goes (the card has no cart in it: card), its own name going first; then the card's name on
  // its band, then its fixed charge and its charge per box, one by one.
  async function intoCard(S, i) {
    const cd = S.cards[i];
    const cart = S.carts[i];
    const parts = [cd.nameEl, cd.fixed, cd.per];
    CQ.hideNow(parts);
    CQ.audio.play("scroll.open", { volume: 0.7 });
    const at = AT.card[i];
    fadeOut(cart.name, 300);
    await when(
      Promise.all([
        CQ.anim(cd, CQ.motion.reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "scale(.92)" }, { opacity: 1, transform: "scale(1)" }], {
          duration: 650,
          easing: CQ.EASE.out,
          essential: true,
        }),
        CQ.motion.reduced ? null : glideTo(cart, { x: at.x + AT.intoCard.dx, y: at.y + AT.intoCard.dy, w: AT.intoCard.w }, 800),
        fadeOut(cart, 800),
      ])
    );
    CQ.audio.play("ui.pop", { volume: 0.6 });
    await when(popIn(cd.nameEl, { from: 0.5, ms: 520 }));
    for (const [k, r] of [cd.fixed, cd.per].entries()) {
      await wait(TEMPO.look);
      CQ.audio.play("coin.clink", { index: k + 2, volume: 0.55 });
      await when(
        CQ.anim(r, CQ.motion.reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "translateY(0px)" }], {
          duration: TEMPO.in,
          easing: CQ.EASE.out,
          essential: true,
        })
      );
    }
    await wait(TEMPO.look);
  }
  // Zippy's thought: two puffs from his head, one after the other, then the cloud; its = lit
  async function thinkIn(S) {
    const th = S.think;
    th.style.opacity = "";
    CQ.hideNow([...th.puffs, th.cloud]);
    for (const p of th.puffs) {
      CQ.audio.play("thought.pop", { volume: 0.5 });
      popIn(p, { from: 0.2, ms: 360 });
      await wait(300);
    }
    CQ.audio.play("thought.pop", { volume: 0.8 });
    await when(popIn(th.cloud, { from: 0.3, ms: 620 }));
  }
  // An equation's steps worked through together, a row at a time, in room w (content.js: solve), one
  // operation a step, each shown before its result is asked for (review of 2026-12-11: "Do not subtract 2
  // things at once… 3x + 6 − x = x + 1 − x. Then in next line dropdown will appear. This will happen for
  // every case"): a step with a row says its line, and as the voice gets to rowOn (or begins) the row is
  // written, what is done to both sides marked ({{…}}); then what that cancels on each side is struck
  // through, the left side first. A step with ask (its line said first, if it has one) is a row with a
  // blank, a Choose box. What a line names is lit as it is said (lit; in "eq": the equation's row, else
  // the newest). Each new step puts the marks of the one before back to plain; the last answer's confetti.
  // The working keeps its size (workSize, set before; Q6 to Q9), the equation at its top; as each step
  // begins, if its rows will not fit under the rows there, the oldest steps make way (makeRoom).
  async function solveSteps(w, steps) {
    w.roll = true;
    const rowOf = (inn) => {
      const rows = rowsOf(w);
      return inn === "eq" ? rows[0] : rows[rows.length - 1];
    };
    for (const st of steps) {
      await newStep();
      unmark(w);
      const coming = [];
      if (st.row) coming.push(makeRow(st.row, "p2-op"));
      if (st.ask) coming.push(makeRow(st.ask, "", st.options));
      await makeRoom(w, coming);
      if (!st.say) CQ.caption.hide();
      else {
        const t = T(st.say);
        say(st.say, { advance: "none" });
        lightAlong(st.say, st.lit, rowOf);
        if (st.row) {
          await untilSaid(t, st.rowOn);
          const row = await addRow(w, st.row, "p2-op");
          await untilEnd(st.say);
          await litOff();
          for (const c of [row.cells[0], row.cells[2]]) if (c) await when(CQ.strikeCancel(c, "pr-strike"));
          await wait(TEMPO.look);
          continue;
        }
        await untilEnd(st.say);
        await litOff();
      }
      if (!st.ask) continue;
      const ch = await askRow(w, st.ask, st.options, st.answer);
      await when(ch.promise);
      if (st.final) {
        ch.row.classList.add("final");
        const c = CQ.centerOf(ch.row.cells[2] || ch.row.cells[0]);
        CQ.fx.confetti(CQ.ui.layer, c ? c.x : 960, c ? c.y : 420, 44);
        CQ.audio.play("confetti");
      }
      await wait(500);
    }
  }

  // ------------------------------------------------------------------ the calculation panel
  // A card worked out under it, in a panel of its own (review of 2026-12-11: "The text is placed directly
  // below the Cart A panel but is not aligned with the active cart… Consider using a subtle dedicated
  // calculation panel instead of placing text directly on the brick background… Establish a clear visual
  // hierarchy between the instruction and the interactive expression… Make the dropdown more prominent and
  // align the expression and units in a single row"): a soft cream panel as wide as its card, right under
  // it, a notch pointing up to it (p2.css, .p2-panel); its steps one under another, each an instruction
  // (noteRow: smaller, a muted brown) and its expression (askRow with cls "p2-line": bold, in the card's
  // brown, its Choose box a solid gold box with ? and ▾ in it, its units after it in the same row), all at
  // the panels' size, the same for both panels of a word problem and as big as their rows fit them
  // (panelPlan; SIZE.panel at least).
  function panel(root, g) {
    const w = room(root, g, true);
    w.el.classList.add("p2-panel");
    w.fixed = SIZE.panel;
    setSize(w, SIZE.panel);
    CQ.hideNow([w.el]);
    return w;
  }
  // The calculation panels' one size in a word problem, planned once, before their first row (asked
  // 2026-12-12: "utilize the negative space in the game… equation big"; until then every panel was drawn
  // at 42 px, Q8's x − 1 and its fraction small in the corner of an empty panel): the biggest at which
  // each panel's every row (lists[i]: [text, cls, options], as they will be written in; a blank's slot as
  // wide as its box will be, p2.css) stands in it between its padding, the same for all of them, no smaller
  // than SIZE.panel nor bigger than SIZE.panelMax. Then each panel is as tall as its rows need, so no empty
  // cream is left under them. bottom: the lowest its rows may reach (y), with its last Choose box's tiles
  // still under it by y 1056.
  const PANEL_PAD = { x: 60, y: 44 }; // (p2.css, .q6 > .q6-room.p2-panel: its padding, 22 px by 30 px)
  function panelPlan(ws, lists, bottom) {
    bottom = bottom || 900;
    const atBase = (w, rows) => {
      const was = w.grid.style.fontSize;
      w.grid.style.fontSize = BASE + "px";
      const els = rows.map(([text, cls, options]) => makeRow(text, cls, options));
      els.forEach((r) => w.grid.appendChild(r));
      const W = w.grid.offsetWidth;
      const H = w.grid.offsetHeight;
      els.forEach((r) => r.remove());
      w.grid.style.fontSize = was;
      return { W, H };
    };
    const sizes = ws.map((w, i) => atBase(w, lists[i]));
    const fit = ws.map((w, i) => {
      const { W, H } = sizes[i];
      if (!W || !H) return SIZE.panel;
      return Math.floor(BASE * Math.min((w.g.w - PANEL_PAD.x) / W, (bottom - w.g.y - PANEL_PAD.y / 2) / H));
    });
    const size = CQ.clamp(Math.min(...fit), SIZE.panel, SIZE.panelMax);
    ws.forEach((w, i) => {
      w.fixed = size;
      setSize(w, size);
      placeRoom(w, { x: w.g.x, y: w.g.y, w: w.g.w, h: Math.ceil((sizes[i].H * size) / BASE) + PANEL_PAD.y + 6 });
    });
    return size;
  }
  // it comes (a soft rise), empty, its rows to be written in
  function panelIn(w) {
    if (w.shown) return Promise.resolve();
    w.shown = true;
    return popIn(w.el, { dy: 24, from: 0.96, ms: TEMPO.in, easing: CQ.EASE.out });
  }
  // it fades back with its card while the line is about the other card, or comes back
  const panelAside = (w, on) => CQ.anim(w.el, [{ opacity: on ? 0.35 : 1 }], { duration: 400, easing: on ? CQ.EASE.in : CQ.EASE.out });
  // an instruction, written in
  const noteRow = (w, text) => addRow(w, text, "p2-note");
  // Everything in the panels fades but what flies on from them (keep: the answers, as they stand), and the
  // panels with it, so what stays stands by itself, ready to fly
  async function clearPanels(list, keep) {
    const fading = [];
    list.forEach((w) =>
      rowsOf(w).forEach((r) => {
        if (!keep.some((k) => r.contains(k))) fading.push(...r.cells);
        else r.querySelectorAll(".wch").forEach((c) => !keep.some((k) => k.contains(c)) && fading.push(c));
      })
    );
    list.forEach((w) => w.el.classList.add("p2-clear")); // (the panel itself: p2.css, a fade)
    await when(Promise.all(fading.map((c) => CQ.anim(c, [{ opacity: 0 }], { duration: FADE, easing: CQ.EASE.in, essential: true }))));
  }
  // the panel gone, empty, ready to come again
  function dropPanel(w) {
    rowsOf(w).forEach((r) => r.remove());
    CQ.hideNow([w.el]);
    w.el.classList.remove("p2-clear");
    w.shown = false;
  }
  // The equation made of two things on the screen (Q6: the carts' totals; Q7: the two scores; Q8: the clues'
  // fractions), one thing at a time, in the order it is read, so it can be followed (asked 2026-12-08: "show
  // equations easily user can understand"; it used to come in one go, both sides flying at once): in room w,
  // placed at g, its left side flies from from[0] into its place and is lit; when o.equals is said (a promise:
  // the voice saying "="; and a moment to look in any case) its = comes, lit by itself; then its right side
  // flies from from[1] and is lit. o.left and o.right run as each side lands (what it came from goes).
  // Resolves with the equation's row once its right side has landed.
  async function formEquation(w, g, eq, from, o) {
    o = o || {};
    placeRoom(w, g);
    const row = makeRow(eq, "p2-eq");
    setSize(w, fitWith(w, row));
    w.grid.appendChild(row);
    const [pl, pe, pr] = row.cells;
    const fly = (cell, src) => {
      const k = CQ.stage.scale || 1;
      const a = src.getBoundingClientRect();
      const b = cell.getBoundingClientRect();
      const dx = (a.left + a.width / 2 - (b.left + b.width / 2)) / k;
      const dy = (a.top + a.height / 2 - (b.top + b.height / 2)) / k;
      src.style.visibility = "hidden";
      cell.style.opacity = "";
      CQ.audio.play("ui.swoosh");
      return when(
        CQ.anim(cell, [{ transform: `translate(${dx}px, ${dy}px) scale(${a.height / (b.height || 1)})` }, { transform: "translate(0px, 0px) scale(1)" }], {
          duration: TEMPO.fly,
          easing: CQ.EASE.inOut,
          keep: false,
          essential: true,
        })
      );
    };
    await fly(pl, from[0]);
    CQ.lit.on([pl]);
    if (o.left) o.left();
    await Promise.all([o.equals || null, wait(TEMPO.look)]);
    pe.style.opacity = "";
    CQ.audio.play("ui.pop");
    CQ.lit.on([pe]);
    await when(
      CQ.anim(pe, CQ.motion.reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1)" }], {
        duration: 520,
        easing: CQ.EASE.back,
        keep: false,
        essential: true,
      })
    );
    await wait(TEMPO.beat);
    await fly(pr, from[1]);
    CQ.lit.on([pr]);
    if (o.right) o.right();
    return row;
  }
  // A word problem won (Q6, Q7): Next, then the screen after it (CQ.flow.after) is handed the castle, which
  // it takes away as it comes (Q7: its own castle in its place; the finale: Zippy dancing)
  async function handOn(S, id) {
    CQ.caption.hide();
    CQ.next.showNext(true);
    if (!CQ.ff.on) {
      const nudge = () => CQ.hand.tapAt(CQ.next.tapPoint());
      CQ.idle.arm(nudge, 8000);
      const next = CQ.next.listen();
      try {
        await when(next.promise);
      } finally {
        CQ.next.unlisten(next.id);
        if (CQ.idle.fn === nudge) CQ.idle.disarm();
      }
    }
    CQ.next.showNext(false);
    CQ.hand.stop();
    S.root.classList.add("handover");
    // (the bands' castle fades as the next screen takes the castle away: no longer the run's to take at once)
    const band = S.band;
    S.band = null;
    if (band) CQ.anim(band, [{ opacity: 0 }], { duration: 600, easing: CQ.EASE.in, essential: true }).then(() => band.remove());
    const after = CQ.flow.after(id);
    if (after === "finale") {
      const W = CQ.world;
      [W.balanceLayer, W.grumbleLayer, W.barLayer, W.zippyLayer].forEach((l) => (l.style.opacity = "0"));
    }
    CQ.flow.handOver = after;
  }
  // Q6's pieces, for the other word problem (js/targets.js, Q7)
  CQ.wordKit = {
    TEMPO, ZIPPY_TALL, pic, backdrop, oneByOne, put, zAt, thinkAt, glideTo, popIn, fadeOut, fadeIn, pose, zippyIn, thinkIn, castleBand, darkBehind,
    sceneAside, sceneBack,
    room, placeRoom, rowsOf, cellsOf, makeRow, fitWith, setSize, addRow, dropRows, moveRoom, askRow, asEquation,
    formEquation, lightAlong, litOff, solveSteps, handOn, SIZE, SOLVE, workSize, resize, unmark, panel, panelPlan, panelIn, panelAside, noteRow,
    clearPanels, dropPanel,
  };

  // ------------------------------------------------------------------ the story
  CQ.activityCarts = async function () {
    const Q = C().carts;
    const on = Q.on;
    CQ.next.showNext(false);
    // "We've used the balance to find x." (review of 2026-12-10), the balance just won still in view: both
    // its pans lit on "the balance". Then, a screen of its own (review of 2026-12-11: "Split it into two
    // screens"), "Now, let's use equations to solve real-life problems.": the castle comes on "real-life
    // problems"
    const t0 = T("qIntro");
    const intro0 = say("qIntro", { advance: "auto", pause: 400 });
    await untilSaid(t0, "the balance");
    CQ.balance.glowSides(true);
    await intro0;
    CQ.balance.glowSides(false);
    await newStep();
    const t1 = T("qIntro2");
    const intro = say("qIntro2", { advance: "auto", pause: 500 });
    await untilSaid(t1, "real-life problems");
    // (a screen handed over by the one before, if any: it goes as the castle comes)
    const handed = CQ.ui.overlay.querySelector(".activity.handover");
    if (handed) handed.classList.remove("handover");
    const S = build(Q);
    const rooms = S.rooms;
    // (the question bar's wider room: no Zippy on his vine at the top left)
    CQ.soft.set("activity", [], 0);
    CQ.zippy.setVisible(false);
    // behind the castle the jungle, blurred, with no balance, Grumble or bars (p2.css, #world.eq-only; the
    // balance fades out as the castle comes): under the dark when the castle goes for the learning (3:
    // sceneAside)
    CQ.world.root.classList.add("eq-only");
    R().onCancel(() => S.band && S.band.remove()); // (a jump to another screen)
    if (handed) fadeOut(handed, 500).then(() => handed.remove());
    CQ.audio.play("ui.swoosh", { volume: 0.6 });
    castleBand(S, true);
    await when(CQ.anim(S.root, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: CQ.EASE.out, essential: true }));
    await when(intro);

    // ---- 1. The mission: Zippy jumps in on "Zippy"; the treasure boxes drop onto their pile one by one
    // on "treasure boxes"
    await newStep();
    {
      const t = T("q6Mission");
      const said = say("q6Mission", { advance: "auto", pause: 500 });
      await untilSaid(t, on.zippy);
      CQ.audio.play("zippy.whee", { volume: 0.7 });
      zippyIn(S, AT.zippy, "zippyTalk");
      await untilSaid(t, on.boxes);
      await oneByOne(S.pile, dropBox, 420);
      await said;
    }

    // ---- 2. Two delivery carts: Zippy and the boxes make way, and on "delivery carts" Cart A rolls in from
    // the left, then Cart B from the right
    await newStep();
    {
      const t = T("q6Carts");
      const said = say("q6Carts", { advance: "auto", pause: 500 });
      await untilSaid(t, on.carts);
      [S.zippy, ...S.pile].forEach((e) => fadeOut(e, 380));
      await rollIn(S.carts[0], AT.cartBig[0], -1);
      await wait(TEMPO.side);
      await rollIn(S.carts[1], AT.cartBig[1], 1);
      await said;
    }

    // ---- 3. Their charges: on "charges" the castle fades to the dark (the learning begins: sceneAside),
    // as each cart goes into its card, and its charges come one by one. The screen stays a while after the
    // line, to read them.
    await newStep();
    {
      const t = T("q6Charges");
      const said = say("q6Charges", { advance: "hold", hold: 2400 });
      await untilSaid(t, on.charges);
      sceneAside(S, castleBand);
      for (const i of [0, 1]) {
        if (i) await wait(TEMPO.side);
        await intoCard(S, i);
      }
      await said;
    }

    // ---- 4. The question: Zippy wonders; both cards lit on "both carts", one after the other; his thought,
    // Cart A = Cart B, on "cost the same", its = lit
    await newStep();
    {
      const t = T("q6Question");
      const said = say("q6Question", { advance: "auto", pause: 700 });
      await untilSaid(t);
      CQ.audio.play("zippy.hmm", { volume: 0.8 });
      zippyIn(S, AT.zippySmall, "zippyThink");
      await untilSaid(t, on.both);
      await oneByOne([0, 1], (i) => lightCard(S, i, true), TEMPO.side);
      await untilSaid(t, on.same);
      [0, 1].forEach((i) => lightCard(S, i, false));
      await thinkIn(S);
      CQ.lit.on([S.think.eq]);
      await said;
      CQ.lit.off();
    }

    // ---- 5. The variable: his thought goes; the boxes on the cards lit on "number of boxes"; on "boxes x"
    // the tag "Number of boxes = x" beside him, its x lit
    await newStep();
    {
      const t = T("q6Variable");
      const said = say("q6Variable", { advance: "auto", pause: 700 });
      await untilSaid(t);
      fadeOut(S.think, 300);
      pose(S, "zippyPoint");
      await untilSaid(t, on.number);
      await oneByOne(S.cards, (cd) => cd.box.classList.add("q6-lit"), TEMPO.side);
      await untilSaid(t, on.x);
      S.cards.forEach((cd) => cd.box.classList.remove("q6-lit"));
      CQ.audio.play("ui.pop");
      placeTag(S.tag, AT.tagBig);
      popIn(S.tag, { from: 0.4, ms: 650 });
      CQ.lit.on(S.tag.querySelectorAll(".v"));
      await said;
      CQ.lit.off();
    }

    // ---- 6. Form the equation: Zippy makes way and the tag goes up under the cards as the line begins;
    // the line said, its Choose box (the three equations), a first try
    await newStep();
    let eqRow = null; // (the equation's row, in the room C)
    {
      const t = T("q6Form");
      say("q6Form", { advance: "none" });
      await untilSaid(t);
      fadeOut(S.zippy, 380);
      glideTag(S.tag, AT.tagTop);
      await untilEnd("q6Form");
      const ch = await askRow(rooms.C, "□", Q.formChoices, Q.eq, { once: true, cls: "p2-eq" });
      const res = await when(ch.promise);
      if (res.ok) {
        eqRow = ch.row;
        await wait(700);
      } else {
        // ---- 7. Worked out together (as the storyboard, no words: the box went red and shook its head).
        // 7A, 7B: each cart's total under its card, a row at a time, the other card faded back
        CQ.track("hint_shown", { level: Q.id, tier: 1, step: "form" });
        await wait(600);
        await dropRows(rooms.C, [ch.row]);
        const panels = S.panels;
        const totals = [];
        for (const i of [0, 1]) {
          const c = Q.carts[i];
          const w = panels[i];
          const id = i ? "q6CartBHelp" : "q6CartAHelp";
          await newStep();
          const t2 = T(id);
          const said = say(id, { advance: "auto", pause: 300 });
          await untilSaid(t2, i ? on.cartB : on.cartA);
          aside(S, 1 - i, true);
          aside(S, i, false);
          if (i) panelAside(panels[0], true); // (Cart A's panel fades back with its card)
          lightCard(S, i, true);
          await said;
          lightCard(S, i, false);
          // its panel comes under its card: "Cart A charges 2 coins per box.", its charge per box on the card
          // lit as it is written; then "Charge for x boxes = □ coins"
          await newStep();
          CQ.caption.hide();
          await when(panelIn(w));
          lightRow(S, S.cards[i].per);
          await noteRow(w, T("q6RowPerBox", { name: T(c.name), n: c.perBox }));
          await wait(TEMPO.look);
          const ch2 = await askRow(w, T("q6RowXBoxes", { v: "□" }), c.boxesChoices, c.perBox + "x", { cls: "p2-line" });
          await when(ch2.promise);
          lightRow(S, null);
          await wait(400);
          // "Add the fixed charge of 9 coins.", that charge lit; then "Total charge = □ coins", in green once found
          await newStep();
          lightRow(S, S.cards[i].fixed);
          await noteRow(w, T("q6RowFixed", { n: c.fixed }));
          await wait(TEMPO.look);
          const ch3 = await askRow(w, T("q6RowTotal", { v: "□" }), c.totalChoices, c.total, { cls: "p2-line" });
          await when(ch3.promise);
          lightRow(S, null);
          ch3.row.classList.add("final");
          await wait(700);
          totals.push(ch3.row);
        }
        aside(S, 0, false);
        aside(S, 1, false);
        panelAside(panels[0], false);
        // 7C: "Both carts have the same charge.": both cards lit on "Both carts", one after the other
        await newStep();
        {
          const t3 = T("q6Same");
          const said3 = say("q6Same", { advance: "auto", pause: 400 });
          await untilSaid(t3, on.bothSame);
          await oneByOne([0, 1], (i) => lightCard(S, i, true), TEMPO.side);
          await said3;
          [0, 1].forEach((i) => lightCard(S, i, false));
        }
        // "So, the equation is 2x + 9 = 5x + 3." (its own screen: review of 2026-12-11, one size of the
        // question bar's words): as it begins, the panels go but the two totals; on "equation is" Cart A's
        // total flies in, then the = as it is said, then Cart B's
        await newStep();
        const t4 = T("q6Same2");
        const said4 = say("q6Same2", { advance: "auto", pause: 600 });
        const ans = totals.map((r) => r.querySelector(".p2-ans") || r.cells[0]);
        await untilSaid(t4);
        await clearPanels(panels, ans);
        await untilSaid(t4, on.equation);
        eqRow = await formEquation(rooms.C, AT.roomEq, Q.eq, ans, { equals: untilSaid(t4, on.equals) });
        panels.forEach(dropPanel);
        await said4;
        await wait(TEMPO.look);
        CQ.lit.off();
      }
    }

    // ---- 8. Solve the equation: the cards and the tag go, leaving the dark fade (the equation by itself:
    // asked 2026-12-04; the dark: 2026-12-09, darkBehind; the castle has been away since 3), and the
    // equation glides into the middle and grows; x lit on "value of x"; the line said, the Choose box of the
    // number of boxes, a first try
    await newStep();
    let solved = false;
    {
      const C6 = rooms.C;
      if (eqRow && eqRow.cells.length === 1) eqRow = asEquation(C6, eqRow, Q.eq); // (chosen at 6: one piece until now)
      eqRow.classList.remove("p2-now", "p2-done");
      CQ.lit.off();
      await when(Promise.all([...S.cards, ...S.carts, S.tag].map((e) => fadeOut(e, 550))));
      await when(sceneAside(S, castleBand, 700)); // (gone already, unless a jump came here)
      C6.fixed = SIZE.hero;
      await moveRoom(C6, AT.roomSolve);
      await wait(TEMPO.beat);
      say("q6Solve", { advance: "auto", pause: 300 });
      lightAlong("q6Solve", [{ on: on.valueX, what: "x" }], () => eqRow);
      await untilEnd("q6Solve");
      await litOff();
      // "How many boxes will make both carts cost the same?" (its own screen: review of 2026-12-11), then the
      // Choose box of the number of boxes
      await newStep();
      say("q6Solve2", { advance: "none" });
      await untilEnd("q6Solve2");
      const xs = Q.xChoices.map((n) => T("q6Boxes", { n }));
      const answer = T("q6Boxes", { n: Q.x });
      const ch = await askRow(C6, "□", xs, answer, { once: true, cls: "p2-eq" });
      const res = await when(ch.promise);
      if (res.ok) {
        // the number of boxes found, the last answer of the set: confetti
        solved = true;
        ch.row.classList.add("final");
        const c = CQ.centerOf(ch.row.cells[0]);
        CQ.fx.confetti(CQ.ui.layer, c ? c.x : 960, c ? c.y : 420, 44);
        CQ.audio.play("confetti");
        await wait(1000);
      } else {
        // ---- 9. Solved together, a row at a time, each row with a blank a Choose box
        CQ.track("hint_shown", { level: Q.id, tier: 1, step: "solve" });
        await wait(600);
        await dropRows(C6, [ch.row]);
        await newStep();
        const tog = say("q6Together", { advance: "auto", pause: 300 });
        await resize(C6, workSize(C6, Q.solve)); // (the equation glides to the working's size as the line is said)
        await when(tog);
        await solveSteps(C6, Q.solve);
        solved = true;
        await wait(700);
      }
    }

    // ---- 10. The conclusion: the working goes and the castle comes back; on "Both carts" the carts roll back
    // in, Cart A from the left, then Cart B, each with its charge for 2 boxes written under it; the 2s lit on
    // "2 boxes"; the crown is won, and Zippy cheers
    await newStep();
    if (solved) {
      CQ.caption.hide();
      CQ.lit.off();
      await when(Promise.all(cellsOf(rooms.C).map((c) => fadeOut(c, 400))));
      await when(sceneBack(S, castleBand, 600));
      rowsOf(rooms.C).forEach((r) => r.remove());
      const t = T("q6Done");
      const said = say("q6Done", { advance: "auto", pause: 900 });
      await untilSaid(t, on.done);
      for (const i of [0, 1]) {
        if (i) await wait(TEMPO.side);
        const cart = S.carts[i];
        cart.name.style.opacity = "";
        await rollIn(cart, AT.cartDone[i], i ? 1 : -1);
        const ck = S.checks[i];
        CQ.hideNow([ck.sum, ck.is]);
        await when(popIn(ck, { from: 0.85, dy: 20, ms: 550, easing: CQ.EASE.out }));
        ck.sum.style.opacity = "";
        await wait(CQ.writeIn(ck.sum, 0, 70) + 300);
        ck.is.style.opacity = "";
        CQ.audio.play("coin.clink", { index: 4 + i, volume: 0.6 });
        await when(popIn(ck.is, { from: 0.6, ms: 550 }));
      }
      await untilSaid(t, on.two);
      CQ.lit.on(S.checks.reduce((a, ck) => a.concat(CQ.lit.find(ck.sum, "inBracket")), []));
      await said;
      CQ.lit.off();
      // the crown is won: Zippy jumps in cheering, with a shower of confetti
      CQ.audio.play("crown.sparkle");
      CQ.audio.play("correct");
      CQ.hud.crowns++;
      zippyIn(S, AT.zippyCheer, "zippyCheer");
      CQ.audio.play("zippy.giggle");
      CQ.fx.confetti(CQ.ui.layer, 960, 420, 60);
      CQ.audio.play("confetti");
      await wait(1200);
    }
    CQ.track("level_complete", { level: Q.id });

    // ---- Next: Q7, the target game, the castle handed over to it
    await handOn(S, Q.id);
  };
})();
