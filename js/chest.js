/*
 * Zippy's Crown Quest, Part 2: Q8, the locked treasure chest. A word problem after the target game
 * (storyboard "The Discovery … Unlock the Treasure", 7 panels, 2026-12-08): Zippy finds a chest locked with
 * a secret number, and two clues to it that give the same result. The child picks the equation that says
 * so, (x − 1)/3 = (x + 3)/5, and it is solved together: x = 7 opens the lock. Its screens and numbers are in
 * js/content.js (chest, with notes on each screen), its words in locales/locales.json (q8…), its place in
 * the story in js/flow.js, its look in chest.css.
 * It is built from Q6's pieces (js/carts.js, CQ.wordKit), as Q7 is: pictures placed and moved, Zippy's
 * poses and his thought, the rooms of working and their Choose boxes, the hand-over to what comes next.
 * Every beat waits through CQ.run, and each line or turn of the child's is a step of its own (Back and
 * Next: js/flow.js, CQ.beats). Motion is transform and opacity only: things ease out as they come and ease
 * in as they go, and with reduced motion they fade where they stand.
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
  Object.entries(C().chest.art).forEach(([k, a]) => (window.IMAGES["q8" + k[0].toUpperCase() + k.slice(1)] = a));

  // ---- where things stand (stage px: x, y the top left; w the width, h a height)
  // (the room is as big as it can be: Zippy and the chest stand on its floor, clear of Next at the bottom right.
  // Everything stands between the torches in their arches, x 200 to 1720, clear of them and of their light:
  // asked 2026-12-08, "should not overlap with each other".)
  // (Zippy is never taller than 300 px, js/carts.js ZIPPY_H, but beside the chest he is ZIPPY_TALL, 400 px,
  // and the chest small beside him, its body up to about his chin, as a real chest by a monkey: asked
  // 2026-12-09, "monkey is too small and the treasure is too big… the size should seem natural"; it was
  // 820 px wide, more than twice his height)
  const ZH = CQ.wordKit.ZIPPY_TALL;
  const AT = {
    zippy: { x: 400, y: 590, h: 440, max: ZH }, // 1: Zippy at the left, pointing at the chest
    chest: { x: 1040, y: 643, w: 400 }, // 1, 7: the chest at the right, on the flagstones (its picture has room over the lid for the lid open; its body's foot at y 1005)
    lock: { x: 0.523, y: 0.7, w: 0.17 }, // the padlock on the chest's latch: shares of the chest's width (x, w) and height (y)
    mini: 0.16, // 1: a little scroll's width, rolled up, a share of the chest's; they pop up on the lid
    minis: [{ x: 0.25, y: -0.06, r: -12 }, { x: 0.56, y: -0.075, r: 10 }], // (shares of the chest's width; their feet in the lid)
    cardW: 740, // the clue scrolls (740 x 415)
    cardMid: [{ x: 200, y: 330 }, { x: 980, y: 330 }], // 2: in the middle of the screen
    card: [{ x: 200, y: 112 }, { x: 980, y: 112 }], // 3 on: at the top
    zippySmall: { x: 210, y: 620, h: 440, max: ZH }, // 3, 4: under Clue 1
    think: { x: 570, y: 665 }, // 3: his thought, by his head (chest.css: a fifth bigger, round its first puff)
    tagBig: { x: 1150, y: 840, size: 78 }, // 4: "Secret number = x" (its middle), beside Zippy
    tagTop: { x: 960, y: 590, size: 44 }, // 4 on: under the clues, between them
    // the rooms of the working: x, y, w, h, and the biggest its rows are drawn (max). Each leaves room under
    // its lowest Choose box for its tiles (123 px tall, 40 px under it: js/part2.js, CQ.choose).
    roomAsk: { x: 210, y: 650, w: 1500, h: 156, max: 112 }, // 4: the Choose box of the three equations (its tiles 150 px: chest.css)
    // 5A, 5B: each clue as a fraction, in its calculation panel under it, as wide as it (js/carts.js,
    // wordKit.panel; its notch pointing up to the clue)
    panel: [{ x: 200, y: 560, w: 740, h: 250 }, { x: 980, y: 560, w: 740, h: 250 }],
    roomEq: { x: 200, y: 620, w: 1520, h: 300, max: 140 }, // 5C: the equation, made of the two fractions
    // 6: the equation and its working, by themselves in the middle of the screen (js/carts.js, SOLVE;
    // review of 2026-12-11: "Remove zippy and equation will be in center")
    zippyCheer: { x: 400, y: 590, h: 440, max: ZH }, // 7: at the left, where he stood at 1
    // 7: Zippy's speech bubble, "The secret number is 7." (review of 2026-12-15: his words, in place of x = 7
    // over his head): the tip of its tail (tail) just over his head, the bubble up and to the right of it,
    // over the chest; its words as big as fit (max px at most, min at least) with its right end at right,
    // clear of the torch. Small (asked 2026-12-15, "dialouge box small": its words were 84 px, the bubble
    // as wide as the room to the torch; chest.css, .q8-say --s)
    say: { tail: { x: 650, y: 650 }, right: 1700, max: 54, min: 40 },
  };

  // ------------------------------------------------------------------ the scene
  // Everything is made at once, unseen (but the room), and comes on the words that name it.
  function build(Q) {
    const A = Q.art;
    const root = CQ.el("div", "activity q6 q8", CQ.ui.overlay);
    const S = { root, art: A };
    CQ.el("div", "nb-dim", root); // (the dark behind the solve, under the room: js/carts.js, darkBehind)
    S.bg = K.backdrop(A.room, root);
    // the chest: shut, and open in the same place (one canvas), the light behind it for when it opens
    const ch = (S.chest = CQ.el("div", "q8-chest", root));
    ch.rays = CQ.el("div", "q8-rays", ch);
    ch.shut = K.pic(A.chestClosed, "q8-shut", ch);
    ch.open = K.pic(A.chestOpen, "q8-open", ch);
    ch.k = A.chestClosed.h / A.chestClosed.w;
    ch.setAttribute("role", "img");
    ch.setAttribute("aria-label", T("q8Chest"));
    S.lock = thing(A.lock, "q8-lock", root, null);
    // the two clues, little and rolled up, a ribbon round each, on the lid (review of 2026-12-11:
    // "Initially above chest scroller should be closed")
    const cw = AT.chest.w;
    S.minis = AT.minis.map((p) => {
      const m = rolled(root);
      K.put(m, { x: AT.chest.x + p.x * cw, y: AT.chest.y + p.y * cw, w: AT.mini * cw });
      m.style.rotate = p.r + "deg";
      return m;
    });
    S.cards = Q.clues.map((c, i) => card(c, i, A, root));
    S.zippy = thing(A.zippyPoint, "q6-zippy", root, C().names.zippy);
    S.zippy.pose = "zippyPoint";
    K.put(S.zippy, K.zAt(S.zippy, AT.zippy));
    // his thought: Clue 1 = Clue 2 (no ? by Clue 2: review of 2026-12-15, "yh question mark hta do")
    const th = (S.think = CQ.el("div", "q6-think q8-think", root));
    th.setAttribute("aria-hidden", "true");
    th.puffs = [CQ.el("i", "q6-puff p1", th), CQ.el("i", "q6-puff p2", th)];
    th.cloud = CQ.el("div", "q6-cloud", th);
    const tiny = (i) => {
      const s = CQ.el("span", `q8-tiny q8-tiny-${i}`, th.cloud);
      K.pic(A.scrollTall, "", s);
      CQ.el("b", "", s).textContent = T(Q.clues[i].name);
    };
    tiny(0);
    th.eq = CQ.el("span", "q6-eqs", th.cloud, "=");
    tiny(1);
    const ta = K.thinkAt(S.zippy, AT.zippySmall, AT.think);
    CQ.pos(th, ta.x, ta.y);
    // "Secret number = x", with the padlock
    S.tag = CQ.el("div", "q6-tag q8-tag", root);
    K.pic(A.lock, "", S.tag);
    S.tag.txt = CQ.el("span", "q6-tag-txt", S.tag, CQ.richEq(T("q8SecretX")));
    placeTag(S.tag, AT.tagBig);
    // each clue's calculation panel (5A, 5B), and the equation's room
    S.panels = Q.clues.map((c, i) => K.panel(root, AT.panel[i]));
    // (their one size, as big as their rows fit them: js/carts.js, panelPlan; their last box's fraction
    // tiles, 150 px tall, chest.css, still under it)
    K.panelPlan(S.panels, Q.clues.map((c) => [[c.first, "p2-line"], ["□", "p2-line", c.options]]), 870);
    S.rooms = { C: K.room(root, AT.roomAsk) };
    // Zippy's speech bubble (7): the line he says, in the game's bubble (styles.css, .bubble); screen readers
    // have it from the caption, whose bar stays unseen for it (CQ.say, bar: false)
    S.say = CQ.el("div", "bubble q8-say", root);
    S.say.setAttribute("aria-hidden", "true");
    S.say.txt = CQ.el("div", "bubble-text", S.say, CQ.rich(T("q8Done")));
    CQ.hideNow([ch, S.lock, ...S.minis, ...S.cards, S.zippy, th, S.tag, S.say, ch.open, ch.rays]);
    return S;
  }
  // The speech bubble's picture (assets/elements/speech.webp, 264 x 178): the tip of its tail, px from its
  // left and from its foot (drawn --s times bigger: chest.css, .q8-say)
  const SAY_TIP = { x: 18, y: 6 };
  // The bubble set by Zippy (7): its words as big as fit between its tail and AT.say.right, the tip of its
  // tail at AT.say.tail
  function placeSay(b) {
    const p = AT.say;
    const s = parseFloat(getComputedStyle(b).getPropertyValue("--s")) || 1;
    const left = p.tail.x - SAY_TIP.x * s;
    b.style.fontSize = p.max + "px";
    const pad = b.offsetWidth - b.txt.offsetWidth;
    b.style.fontSize = CQ.clamp((p.max * (p.right - left - pad)) / b.txt.offsetWidth, p.min, p.max) + "px";
    CQ.pos(b, left, p.tail.y + SAY_TIP.y * s - b.offsetHeight);
  }
  // Zippy says it (7): his bubble pops up from its tail, by his head
  async function sayIn(S) {
    placeSay(S.say);
    CQ.audio.play("ui.pop", { volume: 0.7 });
    await when(K.popIn(S.say, { from: 0.3, ms: 520 }));
  }
  // A little clue, rolled up (1): the wide scroll's two rollers side by side (chest.css: .q8-rolled, the same
  // slices of its picture as a clue's rollers), a red ribbon tied round them
  const ROLLED = 266 / 617; // (its width for its height: the two rollers, 132 and 134 px of the picture's 1100)
  function rolled(root) {
    const m = CQ.el("div", "q8-mini", root);
    m.setAttribute("aria-hidden", "true");
    const sc = CQ.el("div", "q8-scroll q8-rolled", m);
    CQ.el("i", "q8-roll-l", sc);
    CQ.el("i", "q8-roll-r", sc);
    m.ribbon = CQ.el("i", "q8-ribbon", m);
    m.k = 1 / ROLLED;
    return m;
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
  // A clue (2): the wide scroll, its name on a pill at the top, its words on the paper (each half a piece
  // of its own, to be lit by itself); its light behind it and its veil over it (faded back), both in the
  // scroll's own shape
  function card(c, i, A, root) {
    const el = CQ.el("div", `q8-card q8-card-${i}`, root);
    el.glow = CQ.el("div", "q6-glow q8-card-glow", el);
    // the scroll in three parts, so that it can unroll: its left roller, its paper, its right roller
    // (chest.css: each a slice of the wide scroll's picture)
    const sc = CQ.el("div", "q8-scroll", el);
    el.rollL = CQ.el("i", "q8-roll-l", sc);
    el.paper = CQ.el("i", "q8-paper", sc);
    el.rollR = CQ.el("i", "q8-roll-r", sc);
    el.nameEl = CQ.el("div", "q8-card-name", el);
    el.nameEl.textContent = T(c.name);
    const words = CQ.el("div", "q8-txt", CQ.el("div", "q8-words", el));
    el.parts = c.parts.map((k, j) => {
      if (j) words.appendChild(document.createTextNode(" "));
      return CQ.el("span", "q8-ph", words, CQ.richEq(T(k)));
    });
    el.veil = CQ.el("div", "q8-veil", el);
    el.k = A.scrollWide.h / A.scrollWide.w;
    // (screen readers: the clue in one go)
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", [T(c.name), c.parts.map((k) => T(k)).join(" ")].join(": "));
    return K.put(el, { x: AT.cardMid[i].x, y: AT.cardMid[i].y, w: AT.cardW });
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
  // the light behind clue i; clue i faded back under its veil while a line is about the other one
  const lightCard = (S, i, on) => S.cards[i].glow.classList.toggle("q6-on", !!on);
  const aside = (S, i, on) => S.cards[i].veil.classList.toggle("q6-on", !!on);
  // half j of clue i lit (the one lit before put out; null: none)
  const lightPart = (S, i, j) => S.cards[i].parts.forEach((p, k) => p.classList.toggle("q8-lit", k === j));

  // On a screen of another shape the stage leaves bands at its sides, where the scene carries on, blurred
  // (styles.css, #viewport::before). While the room is up they carry on the room (p2.css, .q6-band), fading
  // in and out with it (as Q6's castle: js/carts.js, castleBand; ms: as long as the room takes).
  function roomBand(S, on, ms) {
    const vp = document.getElementById("viewport");
    if (!vp) return Promise.resolve();
    if (!S.band) {
      S.band = CQ.el("div", "q6-band");
      S.band.style.backgroundImage = `url("${S.art.room.src}")`;
      S.band.style.opacity = "0";
      vp.insertBefore(S.band, vp.firstChild);
    }
    return CQ.anim(S.band, [{ opacity: on ? 1 : 0 }], { duration: ms || 600, easing: on ? CQ.EASE.out : CQ.EASE.in, essential: true });
  }

  // ------------------------------------------------------------------ moves
  // the padlock's place on the chest's latch (AT.lock)
  const lockAt = (g) => ({ x: g.x + g.w * AT.lock.x, y: g.y + g.h * AT.lock.y, w: g.w * AT.lock.w });
  // The chest drops onto the flagstones at g with its padlock (1, 7), falling faster and faster (ease-in, as
  // things fall), lands with a little squash, a thud and a puff of dust, and the padlock rattles: it is locked
  // (reduced motion: they fade in where they stand)
  async function chestIn(S, g) {
    const ch = S.chest;
    K.put(ch, g);
    K.put(S.lock, lockAt(ch.g));
    if (CQ.motion.reduced) {
      await when(Promise.all([ch, S.lock].map((e) => K.fadeIn(e, 400))));
      CQ.audio.play("bar.place", { volume: 0.7 });
    } else {
      CQ.audio.play("ui.swoosh", { volume: 0.5 });
      // (the fall takes its first 400 ms; then it stands, so the next move waits for nothing)
      const kf = [
        { opacity: 0, transform: "translateY(-300px)", easing: CQ.EASE.in },
        { opacity: 1, transform: "translateY(0px)", offset: 0.4 },
        { opacity: 1, transform: "translateY(0px)" },
      ];
      CQ.anim(S.lock, kf, { duration: 1000, essential: true });
      CQ.anim(ch, kf, { duration: 1000, essential: true });
      await wait(400);
      CQ.audio.play("bar.place", { volume: 0.7 });
      CQ.fx.dust(CQ.ui.layer, g.x + g.w / 2, ch.g.y + ch.g.h * 0.97, 10);
      CQ.anim(ch.shut, [{ transform: "scale(1, 1)" }, { transform: "scale(1.04, 0.95)" }, { transform: "scale(1, 1)" }], { duration: 300, easing: CQ.EASE.out, keep: false });
      await wait(600);
    }
    await rattle(S.lock);
  }
  // the padlock shakes on its latch, round the top of its shackle
  function rattle(lock) {
    CQ.audio.play("ui.tap", { volume: 0.7 });
    return when(
      CQ.anim(lock, [{ rotate: "0deg" }, { rotate: "-9deg" }, { rotate: "7deg" }, { rotate: "-4deg" }, { rotate: "0deg" }], {
        duration: 460,
        easing: "ease-in-out",
        keep: false,
      })
    );
  }
  // A little scroll pops up on the lid (1)
  function miniIn(m) {
    CQ.audio.play("thought.pop", { volume: 0.6 });
    K.popIn(m, { dy: 70, from: 0.3, ms: 600 });
  }
  // The two little scrolls fly off the lid together (2), the second just after the first, each to its
  // clue's middle, straightening and growing on the way to the clue's own height, still rolled up (none is
  // left on the lid once the chest has gone; reduced motion: they fade with the chest, and the clues fade in)
  async function minisFly(S) {
    if (CQ.motion.reduced) return void S.minis.forEach((m) => K.fadeOut(m, 420));
    CQ.audio.play("ui.swoosh", { volume: 0.5 });
    const fly = (i) => {
      const m = S.minis[i];
      const a = m.g;
      const b = S.cards[i].g;
      const s = (b.h * ROLLED) / a.w;
      const dx = b.x + b.w / 2 - (a.x + a.w / 2);
      const dy = b.y + b.h / 2 - (a.y + a.h / 2);
      return CQ.anim(m, [{ transform: "translate(0px, 0px) scale(1)", rotate: m.style.rotate || "0deg" }, { transform: `translate(${dx}px, ${dy}px) scale(${s})`, rotate: "0deg" }], {
        duration: 850,
        easing: CQ.EASE.inOut,
        essential: true,
      });
    };
    const first = fly(0);
    await wait(260);
    await when(Promise.all([first, fly(1)]));
  }
  // A clue comes (2): its ribbon slips off the rolled-up scroll, and it unrolls from its middle, its two
  // rollers going out to its ends as its paper opens between them; then its name, then its words, written
  // in. (Reduced motion: it fades in, open.)
  async function cardIn(S, i) {
    const cd = S.cards[i];
    const m = S.minis[i];
    CQ.hideNow([cd.nameEl, ...cd.parts]);
    if (CQ.motion.reduced) {
      K.fadeOut(m, 220);
      CQ.audio.play("scroll.open", { volume: 0.7 });
      await when(K.fadeIn(cd, 500));
    } else {
      CQ.audio.play("ui.tap", { volume: 0.5 });
      await when(CQ.anim(m.ribbon, [{ opacity: 1, transform: "translateY(0px)" }, { opacity: 0, transform: "translateY(40px)" }], { duration: 320, easing: CQ.EASE.in, essential: true }));
      // (the clue, rolled up as the little scroll stood: its rollers side by side at its middle, its paper
      // rolled away; then the little scroll goes and the clue unrolls)
      const W = cd.g.w;
      const lw = W * 0.12;
      const rw = W * (134 / 1100);
      const shut = lw + rw;
      const dl = (W - shut) / 2;
      const dr = (W - shut) / 2 + lw - W * (966 / 1100);
      const kf = (el, from) => [{ transform: from }, { transform: "translateX(0px) scaleX(1)" }];
      cd.style.opacity = "1";
      m.style.opacity = "0";
      CQ.audio.play("scroll.open", { volume: 0.7 });
      const o = { duration: 760, easing: CQ.EASE.out, essential: true };
      await when(
        Promise.all([
          CQ.anim(cd.rollL, kf(cd.rollL, `translateX(${dl}px) scaleX(1)`), o),
          CQ.anim(cd.rollR, kf(cd.rollR, `translateX(${dr}px) scaleX(1)`), o),
          CQ.anim(cd.paper, kf(cd.paper, "translateX(0px) scaleX(0.001)"), o),
        ])
      );
    }
    CQ.audio.play("ui.pop", { volume: 0.6 });
    await when(K.popIn(cd.nameEl, { from: 0.5, ms: 520 }));
    let at = K.TEMPO.beat;
    cd.parts.forEach((p) => {
      p.style.opacity = "";
      at = CQ.writeIn(p, at, 52) + 300;
    });
    await wait(at);
  }
  // The secret number opens the chest (7): a copy of the 7 flies from `from` (the 7 in Zippy's bubble) into
  // the padlock's keyhole (landed: called as it gets there); the padlock shakes, clicks open (its shackle
  // pops up) and drops away; the lid opens in a burst of light, with gold coins flying up and sparkles
  async function unlock(S, from, landed) {
    const lock = S.lock;
    const ch = S.chest;
    const lg = lock.g;
    const hole = { x: lg.x + lg.w * 0.5, y: lg.y + lg.h * 0.66 };
    const r = from && from.getBoundingClientRect();
    if (r && r.width) {
      const a = CQ.stage.toStage(r.left + r.width / 2, r.top + r.height / 2);
      const f = CQ.el("div", "q8-fly", S.root, CQ.rich(from.textContent.trim()));
      f.style.fontSize = getComputedStyle(from).fontSize;
      CQ.pos(f, a.x, a.y);
      CQ.audio.play("ui.swoosh", { volume: 0.6 });
      await when(
        CQ.anim(f, [{ transform: "translate(0px, 0px) scale(1)", opacity: 1 }, { transform: `translate(${hole.x - a.x}px, ${hole.y - a.y}px) scale(.22)`, opacity: 0.3 }], {
          duration: 760,
          easing: CQ.EASE.inOut,
          essential: true,
        })
      );
      f.remove();
    }
    if (landed) landed();
    await rattle(lock);
    // click: the shackle pops up
    lock.pic.src = S.art.lockOpen.src;
    CQ.audio.play("crown.sparkle", { volume: 0.5 });
    await when(CQ.anim(lock, [{ transform: "translateY(0px)" }, { transform: "translateY(-18px)" }, { transform: "translateY(0px)" }], { duration: 320, easing: CQ.EASE.out, keep: false }));
    await wait(260);
    // it drops away
    CQ.anim(lock, [{ opacity: 1, transform: "translateY(0px)", rotate: "0deg" }, { opacity: 0, transform: "translateY(240px)", rotate: "28deg" }], {
      duration: 560,
      easing: CQ.EASE.in,
      essential: true,
    });
    await wait(300);
    // the lid opens: the open chest in the shut one's place, with a little lift; the light behind it
    CQ.audio.play("balance.creak", { volume: 0.7 });
    ch.open.style.opacity = "";
    CQ.anim(ch.open, [{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: CQ.EASE.out, essential: true });
    K.fadeOut(ch.shut, 280);
    if (!CQ.motion.reduced)
      CQ.anim(ch, [{ transform: "scale(1, 1)" }, { transform: "scale(1.04, 0.96)" }, { transform: "scale(0.98, 1.03)" }, { transform: "scale(1, 1)" }], {
        duration: 560,
        easing: "ease-out",
        keep: false,
      });
    ch.rays.style.opacity = "";
    ch.rays.classList.add("q8-spin");
    CQ.anim(ch.rays, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)" }], { duration: 800, easing: CQ.EASE.out, essential: true });
    ch.setAttribute("aria-label", T("q8ChestOpen"));
    const g = ch.g;
    CQ.fx.coins(CQ.ui.layer, g.x + g.w * 0.5, g.y + g.h * 0.5, 14);
    CQ.fx.sparkle(CQ.ui.layer, g.x + g.w * 0.5, g.y + g.h * 0.45, 14, 220);
    await wait(900);
  }

  // ------------------------------------------------------------------ the story
  CQ.activityChest = async function () {
    K = CQ.wordKit;
    const Q = C().chest;
    const on = Q.on;
    CQ.next.showNext(false);
    // the target game's castle, handed over (the child tapped Next on it): it goes as the room comes
    const handed = CQ.ui.overlay.querySelector(".activity.handover");
    if (handed) handed.classList.remove("handover");
    const S = build(Q);
    const rooms = S.rooms;
    // (the question bar's wider room: no Zippy on his vine at the top left)
    CQ.soft.set("activity", [], 0);
    CQ.zippy.setVisible(false);
    // behind the room the jungle, blurred, with no balance, Grumble or bars (p2.css, #world.eq-only): under
    // the dark when the room goes for the learning (2: js/carts.js, sceneAside)
    CQ.world.root.classList.add("eq-only");
    R().onCancel(() => S.band && S.band.remove()); // (a jump to another screen)
    if (handed) K.fadeOut(handed, 500).then(() => handed.remove());
    CQ.audio.play("ui.swoosh", { volume: 0.6 });
    roomBand(S, true);
    await when(CQ.anim(S.root, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: CQ.EASE.out, essential: true }));

    // ---- 1. The discovery: Zippy jumps in on "Zippy", pointing; on "locked treasure chest" the chest drops
    // onto the flagstones, its padlock rattling; on "two clues" two little scrolls pop up on its lid
    {
      const t = T("q8Discovery");
      const said = say("q8Discovery", { advance: "auto", pause: 600 });
      await untilSaid(t, on.zippy);
      CQ.audio.play("zippy.whee", { volume: 0.7 });
      K.zippyIn(S, AT.zippy, "zippyPoint");
      await untilSaid(t, on.chest);
      await chestIn(S, AT.chest);
      await untilSaid(t, on.clues);
      await K.oneByOne(S.minis, miniIn, K.TEMPO.side);
      await said;
    }

    // ---- 2. The clues: on "two clues" Zippy and the chest make way and the room fades to the dark (the
    // learning begins: js/carts.js, sceneAside) as the two little scrolls fly off the lid to their places,
    // and each opens out into its clue, Clue 1, then Clue 2: its name, then its words, written in. The
    // screen stays a while, to read them.
    await newStep();
    {
      const t = T("q8Clues");
      const said = say("q8Clues", { advance: "hold", hold: 1200 });
      await untilSaid(t, on.cards);
      [S.zippy, S.chest, S.lock].forEach((e) => K.fadeOut(e, 420));
      K.sceneAside(S, roomBand);
      await minisFly(S);
      for (const i of [0, 1]) {
        if (i) await wait(K.TEMPO.side);
        await cardIn(S, i);
      }
      await wait(1800);
      await said;
    }

    // ---- 3. The challenge: the clues go up to the top as the line begins, and Zippy wonders under them;
    // both clues lit on "Both clues", one after the other; his thought, Clue 1 = Clue 2, on "same result",
    // its = lit. Then, a screen of its own (review of 2026-12-11: one size of the question bar's words),
    // "Can you find the secret number?"
    await newStep();
    {
      const t = T("q8Challenge");
      const said = say("q8Challenge", { advance: "auto", pause: 500 });
      await untilSaid(t);
      await when(Promise.all(S.cards.map((cd, i) => K.glideTo(cd, { x: AT.card[i].x, y: AT.card[i].y, w: AT.cardW }, 850))));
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
    await newStep();
    await say("q8Challenge2", { advance: "auto", pause: 700 });

    // ---- 4. The variable: his thought goes and he points; on "secret number x" the tag "Secret number = x"
    // beside him, its x lit
    await newStep();
    {
      const t = T("q8Variable");
      const said = say("q8Variable", { advance: "auto", pause: 700 });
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

    // ---- 4. Form the equation: Zippy makes way and the tag goes up under the clues as the line begins; the
    // line said, its Choose box (the three equations), a first try
    await newStep();
    let eqRow = null; // (the equation's row, in the room C)
    {
      const t = T("q8Form");
      say("q8Form", { advance: "none" });
      await untilSaid(t);
      K.fadeOut(S.zippy, 380);
      glideTag(S.tag, AT.tagTop);
      await untilEnd("q8Form");
      const ch = await K.askRow(rooms.C, "□", Q.formChoices, Q.eq, { once: true, cls: "p2-eq" });
      const res = await when(ch.promise);
      if (res.ok) {
        eqRow = ch.row;
        await wait(700);
      } else {
        // ---- 5. Guided help (as the storyboard, no words: the box went red and shook its head). 5A, 5B:
        // each clue written as a fraction in its calculation panel under it, the other clue (and its panel)
        // faded back: its first half lit and written (x − 1), then its second half lit, and a Choose box of
        // the fraction
        CQ.track("hint_shown", { level: Q.id, tier: 1, step: "form" });
        await wait(600);
        await K.dropRows(rooms.C, [ch.row]);
        K.fadeOut(S.tag, 300); // (the working under the clues takes its place)
        const panels = S.panels;
        const fracs = [];
        for (const i of [0, 1]) {
          const c = Q.clues[i];
          const w = panels[i];
          await newStep();
          const t2 = T(c.help);
          const said = say(c.help, { advance: "auto", pause: 300 });
          await untilSaid(t2, c.helpOn);
          aside(S, 1 - i, true);
          aside(S, i, false);
          if (i) K.panelAside(panels[0], true); // (Clue 1's panel fades back with its clue)
          lightCard(S, i, true);
          await said;
          lightCard(S, i, false);
          await newStep();
          CQ.caption.hide();
          await when(K.panelIn(w));
          lightPart(S, i, 0);
          await K.addRow(w, c.first, "p2-line");
          await wait(K.TEMPO.look);
          lightPart(S, i, 1);
          await wait(K.TEMPO.look);
          const ch2 = await K.askRow(w, "□", c.options, c.fraction, { cls: "p2-line" });
          await when(ch2.promise);
          lightPart(S, i, null);
          ch2.row.classList.add("final");
          await wait(700);
          fracs.push(ch2.row);
        }
        aside(S, 0, false);
        aside(S, 1, false);
        K.panelAside(panels[0], false);
        // 5C: "Both clues give the same result. So, the equation is:": both clues lit on "Both clues"; the
        // panels go but the two fractions; on "equation is" the fractions fly together into the equation,
        // and its = comes between them
        await newStep();
        const t3 = T("q8Same");
        const said3 = say("q8Same", { advance: "auto", pause: 800 });
        const ans = fracs.map((r) => r.querySelector(".p2-ans") || r.cells[0]);
        await untilSaid(t3, on.bothSame);
        await K.oneByOne([0, 1], (i) => lightCard(S, i, true), K.TEMPO.side);
        await K.clearPanels(panels, ans);
        await untilSaid(t3, on.equation);
        [0, 1].forEach((i) => lightCard(S, i, false));
        // Clue 1's fraction flies in, then the =, then Clue 2's (what each said is in the equation now)
        eqRow = await K.formEquation(rooms.C, AT.roomEq, Q.eq, ans);
        panels.forEach(K.dropPanel);
        await said3;
        await wait(K.TEMPO.look);
        CQ.lit.off();
      }
    }

    // ---- 6. Solve for x: the clues and the tag go, leaving the dark fade (the equation by itself, as in
    // Q6 and Q7; the room has been away since 2), and the equation glides to the middle of the screen, at
    // the working's size
    // (js/carts.js, workSize), with nothing beside it (review of 2026-12-11: "Remove zippy and equation will
    // be in center"); "Let's solve it together."; then it is solved together, one operation a step, each
    // result a row with a blank, a Choose box (js/carts.js, solveSteps)
    await newStep();
    const W = rooms.C;
    {
      if (eqRow && eqRow.cells.length === 1) eqRow = K.asEquation(W, eqRow, Q.eq); // (chosen at 4: one piece until now)
      eqRow.classList.remove("p2-now", "p2-done");
      CQ.lit.off();
      await when(Promise.all([...S.cards, S.tag].map((e) => K.fadeOut(e, 550))));
      await when(K.sceneAside(S, roomBand, 700)); // (gone already, unless a jump came here)
      W.fixed = K.workSize(W, Q.solve, K.SOLVE); // (112 px; its oldest steps make way as the room fills: js/carts.js)
      await K.moveRoom(W, K.SOLVE);
      await wait(K.TEMPO.beat);
      await say("q8Solve", { advance: "auto", pause: 300 });
      await K.solveSteps(W, Q.solve);
      await wait(700);
    }

    // ---- 7. Unlock the treasure: the working goes, x = 7 with it, and the room comes back; Zippy jumps in
    // pointing and the chest drops back in, locked. As the line begins Zippy says it in his speech bubble,
    // "The secret number is 7." (review of 2026-12-15: "instead of x=7 we can write 'The secret number is 7.'
    // in zippy's speech bubble"; until then x = 7 glided up over his head), its 7 lit on "is 7"; then the 7
    // flies from his bubble into the padlock; the padlock clicks open and drops away, and the lid opens in a
    // burst of light and gold: the crown is won, and Zippy cheers under his bubble. The line is only in his
    // bubble, a small one, never in the question bar (asked 2026-12-15: "dialouge box small and this
    // dialouge will not come in question template only monkey will say this"): it is still said, and the
    // bubble and its 7 still come with the voice (the bar keeps the line, unseen: CQ.say, bar: false).
    await newStep();
    {
      CQ.caption.hide();
      CQ.lit.off();
      K.fadeOut(S.zippy, 380);
      await K.dropRows(W, K.rowsOf(W));
      await when(K.sceneBack(S, roomBand, 700));
      CQ.audio.play("zippy.whee", { volume: 0.7 });
      K.zippyIn(S, AT.zippyCheer, "zippyPoint");
      await chestIn(S, AT.chest);
      await wait(K.TEMPO.beat);
      const t = T("q8Done");
      const said = say("q8Done", { advance: "auto", pause: 500, bar: false }); // (his bubble only)
      await untilSaid(t);
      await sayIn(S);
      await untilSaid(t, on.seven);
      const seven = S.say.querySelector(".cn");
      CQ.lit.on([seven]);
      await said;
      // (the 7 back to plain as it lands: the number has been found; his bubble stays to the end, as x = 7 did)
      await unlock(S, seven, () => CQ.lit.off());
      // the crown is won: Zippy cheers, with a shower of confetti
      CQ.audio.play("correct");
      CQ.hud.crowns++;
      K.pose(S, "zippyCheer");
      CQ.audio.play("zippy.giggle");
      CQ.fx.confetti(CQ.ui.layer, 960, 420, 60);
      CQ.audio.play("confetti");
      await wait(1400);
    }
    CQ.track("level_complete", { level: Q.id });

    // ---- Next: what comes after (Q9, the castle race), the room handed over to it
    await K.handOn(S, Q.id);
  };
})();
