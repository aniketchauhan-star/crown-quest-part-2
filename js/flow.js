/*
 * Zippy's Crown Quest: the story.
 * Checkpoints, save/continue, chapter jumps, and the script for the intro, the three balances, the
 * equations (js/part2.js) and the finale. The words are in js/content.js.
 */
(function () {
  "use strict";
  const CQ = window.CQ;
  const C = () => window.CONTENT;
  const LV = () => C().levels;
  const R = CQ.run;
  const say = (id, o) => CQ.say(id, o);

  // Part 2 ("The Balanced Treasure", storyboard of 2026-11-30): the intro, three balances with crowns on
  // both pans (B1–B3), then five crowns won with equations alone (Q1–Q5), and the finale.
  const ORDER = ["intro", "B1", "B2", "B3", "Q1", "Q2", "Q3", "Q4", "Q5", "finale"];
  const CROWNS_AT = { intro: 0, B1: 0, B2: 1, B3: 2, Q1: 3, Q2: 4, Q3: 5, Q4: 6, Q5: 7, finale: 8 };
  const LEVEL_OF = { intro: 1, B1: 1, B2: 2, B3: 3, Q1: 4, Q2: 5, Q3: 6, Q4: 7, Q5: 8, finale: 8 };
  const SCENE_OF = { intro: "B1", B1: "B1", B2: "B2", B3: "B3", Q1: "B3", Q2: "B3", Q3: "B3", Q4: "B3", Q5: "B3", finale: "B3" };
  const isEq = (cp) => /^Q\d$/.test(cp); // an equation with no balance (js/part2.js)
  // The gold bars wait off screen until a question asks for them ("Which bar…", "Ready to try?")
  const BARS_HIDDEN = ["intro", "B1", "B2", "B3", "Q1", "Q2", "Q3", "Q4", "Q5", "finale"];
  // Where a level begins when a chapter is opened straight away (Grumble snores there; a level
  // reached in the story gets its snores as Zippy peeks at him, see sneakBack)
  const SNORE_AT = ["B1", "B2", "B3"];

  CQ.gen = 0;

  CQ.flow = {
    started: false,
    current: null,
    jumping: false, // a Next-button jump is under way
    arriving: false, // Zippy is sneaking back into a new level (see arrive)
    // opts.noVeil: the title screen's own transition already covers the change
    async goto(cp, opts) {
      opts = opts || {};
      if (!ORDER.includes(cp)) cp = "intro";
      CQ.run.restart();
      const veil = this.started && !opts.noVeil; // a chapter jump or a restart mid-game: dip softly to dark and back
      this.started = true;
      let start = ORDER.indexOf(cp);
      this.handOver = null;
      try {
        if (veil) await R.when(CQ.veil.cover());
        for (let i = start; i < ORDER.length; i++) {
          const id = ORDER[i];
          // a level won (he is wearing its crown) or a new room: Zippy swings off to the left and the light
          // closes in on the tree and sleeping Grumble (no fade to dark: asked 2026-11-09); the next part
          // is set up in the dimmed rest of the scene, and he peeks out and swings back into it
          const change = i > start && (SCENE_OF[ORDER[i - 1]] !== SCENE_OF[id] || CQ.zippy.wearing);
          // the step before left its screen for this one to take over as it is (an equation's board, into
          // the next equation or the finale), rather than it being set up afresh
          const carry = i > start && !change && this.handOver === id;
          this.handOver = null;
          // a moment before the next part (or before he swings off); not before the next equation or the
          // finale, handed the board: the child tapped Next for it, and it comes at once
          if (i > start && !(carry && (id === "finale" || isEq(id)))) await R.hold(CQ.PACE.between);
          if (change) await outro();
          this.current = id;
          // no Next button: the quest moves on by itself; only the equations bring it in, each solved one
          // waiting for its tap (asked 2026-11-23: "no need to tap always in the next button… need next
          // button only 6 questions"). A test build (?qa=1) keeps it, to jump ahead.
          CQ.next.showNext(CQ.qa && id !== "finale");
          CQ.nav.show(true); // the screens list and replay, top left
          CQ.nav.setCurrent(id);
          CQ.store.set("progress", { cp: id });
          resetScene(id, { animate: change, keepSpot: change, carry });
          if (i === start && SNORE_AT.includes(id)) CQ.grumble.snore(1); // a level begins: he snores once
          if (veil && i === start) CQ.veil.reveal();
          if (change) await arrive();
          // (a level won goes on by itself after a pause, Zippy swinging off: no tap on Next. The design
          // review's wait on a glowing Next was taken out on 2026-11-23, the same day)
          await STEPS[id]();
        }
      } catch (e) {
        if (!(e instanceof CQ.CancelError)) console.error(e);
      }
    },
    // Start a chapter from its beginning (menu, chapter links, Play again).
    chapter(cp, opts) {
      return this.goto(cp, opts);
    },
    skipIntro() {
      CQ.audio.stopSpeech();
      this.goto("B1");
    },
    // The Next button when no line is on: the start of the next part of the quest. While Zippy is
    // arriving in a level, it starts that level at once instead (skipping only his entrance).
    next() {
      const i = ORDER.indexOf(this.current);
      if (i < 0 || i >= ORDER.length - 1 || this.jumping) return;
      this.jumping = true; // one jump per tap, even when tapped twice quickly
      setTimeout(() => (this.jumping = false), 1500);
      this.chapter(this.arriving ? this.current : ORDER[i + 1]);
    },
  };

  // ------------------------------------------------------------------ scene reset for a checkpoint
  // opts.carry: the screen the step before left is taken over as it is (an equation's board, into the next
  // equation, or the last one into the finale: the board and the blur behind it stay, for the next one to
  // clear or the finale to lift)
  function resetScene(cp, opts) {
    opts = opts || {};
    const carry = !!opts.carry;
    const finale = cp === "finale";
    CQ.gen++;
    CQ.lit.off(); // (nothing the voice was naming stays lit into another screen)
    CQ.stopTweens();
    CQ.audio.stopSpeech();
    CQ.ui.reset({ keepSpot: opts.keepSpot, keepSoft: carry ? "activity" : null });
    // (a Choose box's row of tiles left out, Part 2: js/part2.js; and its tap-here hand)
    document.querySelectorAll(".p2-tiles, .p2-strip").forEach((e) => e.remove());
    CQ.idle.disarm();
    document.querySelectorAll(carry ? ".activity:not(.handover)" : ".activity").forEach((e) => e.remove());
    CQ.world.drag.querySelectorAll(".wlabel, .ledge, .ledge-bar, .flyer").forEach((e) => e.remove());
    if (!carry) CQ.camera.set(960, 540, 1);
    // The finale is only the jungle and Zippy dancing: the balance, Grumble, the bars and the hanging
    // Zippy are gone from its first moment,
    // however it is reached (asked 2026-11-19: the last balance showed a moment before "Mission Complete!")
    // (since 2026-11-23 the finale keeps sleeping Grumble: design review, "Story payoff. Bring back Grumble
    // and the scale…"; the level balance it put faint behind Zippy was taken off again, user 2026-11-25;
    // and Grumble too, same day: "Remove the grumble from here. No need grumble")
    [
      [CQ.world.balanceLayer, "0"],
      [CQ.world.grumbleLayer, "0"],
      [CQ.world.barLayer, "0"],
      [CQ.world.zippyLayer, "0"],
    ].forEach(([l, op]) => (l.style.opacity = finale ? op : ""));
    // (the balance, gone from behind the equations' board (js/part2.js, newBoard), stays gone while the
    // board is handed over; any other screen has it back)
    if (!carry) CQ.world.root.classList.remove("eq-only");
    CQ.world.dark.style.opacity = 0;
    CQ.screen.shade("dark", false);
    CQ.Give.disable();
    CQ.Give.busy = false;
    CQ.Give.heldBar = null;
    CQ.dropRing.hide();
    CQ.peek.hide();
    CQ.zippy.reset();
    if (carry) CQ.zippy.setVisible(false); // (unseen under the board's dark)
    CQ.grumble.hush();
    CQ.grumble.squash.style.transform = "";
    CQ.grumble.sleep();
    CQ.hud.setCrowns(CROWNS_AT[cp] || 0);
    CQ.hud.setLevel(LEVEL_OF[cp] || 1);
    const intro = cp === "intro";
    CQ.audio.music(intro ? "title" : "game");
    CQ.audio.ambience(true);
    const lv = LV()[SCENE_OF[cp]];
    if (!carry) CQ.balance.setup(lv); // (handed over, it is already set up, in sight)
    // (a jump made while a line had the pans lit in their sides' colours, or the level beam lit, leaves
    // neither lit: the plates and the beam stay from one screen to the next)
    CQ.balance.glowSides(false);
    if (CQ.balance.beam) CQ.balance.beam.classList.remove("eq-lit");
    // a new level's crown, coins and gold bars are simply there when it begins (set up behind the fade):
    // nothing pops in by magic
    CQ.bars.setup(lv.bars);
    CQ.bars.setVisible(!BARS_HIDDEN.includes(cp));
    if (!carry && (isEq(cp) || finale)) {
      // Balance 3 won (behind the equations' board): a 5 bar where Zippy's crown was
      const p = lv.pans.left;
      CQ.balance.setPan("left", [{ type: "bar", value: lv.crown, slot: "main" }].concat(CQ.panSpecs({ crowns: p.crowns - 1, coins: p.coins })));
      CQ.balance.evaluate({ instant: true });
    }
    CQ.balance.setSign(lv.eq);
  }

  // ------------------------------------------------------------------ small helpers
  // When the voice of the line (text) gets to str, as it begins its last word (the question bar follows
  // the voice word by word: CQ.caption.when); as the voice begins the line if str is missing (or not in
  // the line), at the latest after 15 s, or as soon as the line has been skipped. Every beat waits for
  // its own words this way, never for the beat before it to finish (asked 2026-12-01: "the audio will
  // say X, then X come"): the voice is the clock.
  function untilSaid(text, str) {
    return CQ.caption.when(text, str);
  }
  // fn when the voice gets there, unless the quest has moved on to another part meanwhile
  function onSaid(text, str, fn) {
    const gen = CQ.gen;
    untilSaid(text, str).then(() => gen === CQ.gen && fn());
  }
  // On-pan sizes in stage pixels (Level 9 draws its crowns and bars smaller; a heavier crown is bigger).
  const barPx = () => CQ.L.PAN_BAR_PX * CQ.balance.itemK;
  const crownPx = () => CQ.balance.crownW() * CQ.BAL.S;
  const panNumPx = (item) => parseFloat(getComputedStyle(item.el.querySelector(".num")).fontSize) * CQ.BAL.S; // a pan bar's number
  function worldLabel(html, x, y, cls) {
    const e = CQ.el("div", "wlabel " + (cls || ""), CQ.world.drag, html);
    CQ.pos(e, x, y);
    CQ.anim(e, [{ transform: "translate(-50%,-50%) scale(.2)", opacity: 0 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 1 }], {
      duration: 420,
      easing: CQ.EASE.back,
    });
    CQ.audio.play("ui.pop");
    return e;
  }
  // A label that stays just above a thing on a pan, wherever the beam takes it (design review, 2026-11-23:
  // "the floating x x labels aren't attached to anything… pin the labels to each crown")
  // (its words kept off the pan's ropes and on the screen, wherever the beam takes them: "x = ?" over the
  // first crown ran into its rope, asked 2026-11-30: "where this type of overlapping come please fix that")
  function pinLabel(e, it, dy) {
    const side = CQ.balance.sideOf(it), c0 = CQ.balance.itemCenter(it);
    const f = fitLabel(e, side, c0.x, c0.y + dy);
    const w = e.offsetWidth, h = e.offsetHeight, ly = dy - f.up; // (measured once: its size stays)
    const place = () => {
      const c = CQ.balance.itemCenter(it), v = onScreen();
      const x = offRopes(side, c.x, c.y + ly, w, h);
      CQ.pos(e, Math.min(Math.max(x, v.l + w / 2), v.r - w / 2), c.y + ly);
    };
    place(); // in place before it is first drawn
    const off = CQ.ticker.add(() => {
      if (!e.isConnected) return off();
      place();
    });
    return e;
  }
  // A label on a pan's plate, just under a thing on it (the plate's front, where no rope runs and no other
  // thing's label stands), wherever the beam takes it: an x under each crown ("Each crown has mass x.")
  function tagUnder(html, it, dy, cls) {
    const c0 = CQ.balance.itemCenter(it);
    const e = worldLabel(html, c0.x, c0.y + dy, cls);
    const off = CQ.ticker.add(() => {
      if (!e.isConnected) return off();
      const c = CQ.balance.itemCenter(it);
      CQ.pos(e, c.x, c.y + dy);
    });
    return e;
  }
  // The screen in stage px (a near-16:9 screen cuts up to 1.5% off each side, 29 px: CQ.stage), with a
  // little air: a label stays inside it.
  const EDGE = 36;
  function onScreen() {
    const a = CQ.camera.toWorld({ x: EDGE, y: EDGE }), b = CQ.camera.toWorld({ x: CQ.W - EDGE, y: CQ.H - EDGE });
    return { l: a.x, r: b.x };
  }
  // Where a label by a thing on a pan fits, clear of the ropes and inside the screen. Where both can't be
  // had at its place and size (the balance at the screen's edge, beside the equation, with "x = ?" over
  // its first crown), it rises a little (at most 36 px) and is drawn a little smaller (never under 70 %),
  // the least it takes. Sets its size; returns its x and how far it rose.
  function fitLabel(e, side, x, y) {
    const w = e.offsetWidth, h = e.offsetHeight, v = onScreen();
    for (const k of [1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7]) {
      for (const up of [0, 12, 24, 36]) {
        const kw = w * k, kh = h * k, ly = y - up;
        const sx = Math.min(Math.max(offRopes(side, x, ly, kw, kh), v.l + kw / 2), v.r - kw / 2);
        if (Math.abs(offRopes(side, sx, ly, kw, kh) - sx) > 0.5) continue; // the screen's edge pushed it onto a rope
        if (k < 1) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * k + "px";
        return { x: sx, up };
      }
    }
    e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * 0.7 + "px"; // (no room at all: off the ropes first)
    return { x: offRopes(side, x, y - 36, w * 0.7, h * 0.7), up: 36 };
  }
  // x for a label (w × h, its middle at x, y, stage px) by a pan's ropes (CQ.BAL.ROPE), moved as little as
  // it takes to leave 10 px of air between its words and either rope: a label beside the ropes stays
  // outside them, one between them stays between them.
  function offRopes(side, x, y, w, h) {
    const R = CQ.BAL.ROPE, S = CQ.BAL.S, end = CQ.balance.ends[side]; // the pan's hanging point
    const top = y - h / 2, bot = y + h / 2;
    if (bot < end.y + R.top * S) return x; // above where the ropes part
    const rope = (wy, sgn) => end.x + sgn * (R.slope * Math.max(0, (wy - end.y) / S) + R.x0) * S; // a rope's middle at height wy
    const air = R.half * S + 10 + w / 2;
    const lTop = rope(top, -1), lBot = rope(bot, -1), rTop = rope(top, 1), rBot = rope(bot, 1);
    if (x < (lTop + lBot) / 2) return Math.min(x, lBot - air); // left of the left rope (it slants out as it goes down)
    if (x > (rTop + rBot) / 2) return Math.max(x, rBot + air); // right of the right rope
    return Math.min(Math.max(x, lTop + air), rTop - air); // between them
  }
  // A label over a thing popped up to be looked at (.pan-item.demo-pop in styles.css: lifted 110 balance
  // px and drawn 2.2 times as big, about its middle): centred just above the popped thing, clear of it,
  // where only the sky is behind it (asked 2026-11-30: "fix the overlapping of text and coin"; the "1 unit"
  // tag was placed from the coin's place on the pan, so the popped coin grew over it, and beside it a
  // pan's rope or the post runs through the words). Placed before it pops in.
  const POP = { up: 110, scale: 2.2 }; // as .pan-item.demo-pop
  function popLabel(html, it, cls, gap) {
    const S = CQ.BAL.S, c = CQ.balance.itemCenter(it);
    const top = c.y - POP.up * S - (it.h * POP.scale * S) / 2; // the popped thing's top edge
    const e = worldLabel(html, c.x, top, cls);
    const y = top - (gap || 14) - e.offsetHeight / 2; // (its size, measured before it is drawn)
    const f = fitLabel(e, CQ.balance.sideOf(it), c.x, y);
    CQ.pos(e, f.x, y - f.up);
    return e;
  }
  function removeLabel(e) {
    if (!e) return;
    CQ.anim(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 250 }).then(() => e.remove());
  }
  // One by one (asked 2026-12-01: "show them one by one so that user can understand everything easily";
  // the learning-section skill, "one thing at a time"): fn for each of `list` in turn, `gap` ms apart (the
  // pacing is CQ.PACE's: each, count, side). Resolves as the last one is done.
  async function oneByOne(list, fn, gap) {
    for (let i = 0; i < list.length; i++) {
      if (i) await R.wait(gap);
      fn(list[i], i);
    }
  }
  // a thing on a pan lights up (and stays lit), with a soft tick: a coin's clink a little higher each time,
  // as when the child counts them
  function lightUp(it, i) {
    it.el.classList.add("glow");
    if (it.type === "coin") CQ.audio.play("coin.clink", { index: i, volume: 0.5 });
    else CQ.audio.play("ui.tap", { volume: 0.4 });
  }
  // A label built with the voice, a part at a time (parts: "3x", "+", "2"): its first part comes now, the
  // rest stand in their places unseen and come one by one on .more() (one label, so nothing moves as they
  // come in: as Part 1's x + 2 was built under the crown, its + 2 coming with "two coins"). .light(i): part
  // i lit by itself as the voice names it (CQ.lit; asked 2026-12-04: "X should highlight where we're
  // talking about X… plus sign highlighted").
  function partLabel(make, parts) {
    const e = make(parts.map((p, i) => `<span class="wl-part${i ? " wl-more" : ""}">${CQ.richEq(p)}</span>`).join(" "));
    const all = [...e.querySelectorAll(".wl-part")];
    const rest = all.slice(1);
    rest.forEach((m) => CQ.hideNow(m));
    e.light = (i) => CQ.lit.on(all[i] ? [all[i]] : []);
    e.more = () => {
      const m = rest.shift();
      if (!m || !m.isConnected) return;
      m.style.opacity = "";
      const kf = CQ.motion.reduced
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: 0, transform: "scale(.3)" },
            { opacity: 1, transform: "scale(1)" },
          ];
      CQ.anim(m, kf, { duration: 380, easing: CQ.EASE.back, keep: false });
      CQ.audio.play("ui.pop");
    };
    return e;
  }
  // A level is won: Zippy swings off on his vine, out of the picture, wearing the crown he won (and
  // waving goodbye), and the screen fades to dark.
  async function outro() {
    const z = CQ.zippy;
    CQ.caption.hide();
    CQ.hand.stop();
    CQ.idle.disarm();
    z.pose("swing");
    CQ.audio.play("zippy.whee");
    setTimeout(() => CQ.audio.play("slide.up"), 300);
    await dodging(R.when(z.swingAway()));
    // no fade to dark (asked 2026-11-09: "no need to come screen of transition"): the light closes in on
    // the tree and sleeping Grumble, the rest of the scene dims and blurs, and the next level is set up
    // there, unseen, while Zippy peeks out (arrive)
    await R.when(spotTree());
  }
  // the spotlight on the tree trunk (where Zippy peeks out) and sleeping Grumble; the background with the
  // tree and the peek, and Grumble, stay sharp
  function spotTree() {
    return CQ.spot.on({ x: 300, y: 640 }, 360, [CQ.world.decor, CQ.world.grumbleLayer]);
  }
  // The next level is ready in the dimmed scene. Under the spotlight Zippy swings out from behind the
  // tree (is Grumble still asleep?) and blinks at him, then the light opens up as he swings back in on
  // his vine, and the new level is simply there.
  async function arrive() {
    const z = CQ.zippy;
    CQ.flow.arriving = true;
    try {
      z.offstage();
      await R.wait(500);
      await sneakBack({ lift: true });
      z.pose("idle");
    } finally {
      CQ.flow.arriving = false;
    }
  }
  // Zippy swings out from behind the tree trunk, hanging by his tail from its branch, all of him (since
  // 2026-12-01: until then only his head leaned out; CQ.peek), smiles ("hmm?"), blinks at Grumble twice
  // with a funny "bwip-bwip" (asked 2026-11-09), swings back behind it, and he swings in. opts.comic:
  // words to pop up beside his head; opts.pose and opts.sound: how he swings in; opts.lift: the
  // spotlight opens up then.
  async function sneakBack(opts) {
    opts = opts || {};
    const z = CQ.zippy;
    CQ.grumble.snore(1); // is he still asleep? A snore says yes
    await R.when(CQ.peek.out());
    CQ.audio.play("zippy.hmm");
    if (opts.comic) {
      const pc = CQ.peek.center();
      CQ.comic(opts.comic, { x: pc.x + 150, y: pc.y - 95 }, { color: "yellow", size: 56, dur: 1500 });
    }
    await R.wait(900);
    await R.when(CQ.peek.blink(2));
    await R.wait(opts.comic ? 700 : 500);
    // he's snoring! back behind the tree... and here comes Zippy
    await R.when(CQ.peek.back());
    if (opts.lift) CQ.spot.off();
    await R.wait(380);
    z.pose(opts.pose || "swing");
    CQ.audio.play(opts.sound || "zippy.whee");
    if (opts.giggle) setTimeout(() => CQ.audio.play("zippy.giggle"), 700);
    await dodging(R.when(z.swingBack()));
  }
  // while Zippy swings past the top left corner, its buttons fade back (CQ.nav.dodge)
  async function dodging(p) {
    CQ.nav.dodge(true);
    try {
      return await p;
    } finally {
      CQ.nav.dodge(false);
    }
  }
  // "Look here!" (CQ.focus): what a line is about glows softly, and the rest of the scene fades back a
  // little and blurs, the whole balance staying bright. look(what) moves the glow there; look(null)
  // ends it.
  // look(() => []): the rest of the scene calms behind the balance with nothing on it lit, so that what
  // the voice names can light up by itself, one thing after another (a look at a whole pan lit all of it
  // at once: asked 2026-12-01, "show them one by one").
  function look(what, opts) {
    if (!what) return CQ.focus.off();
    CQ.focus.on(what, opts);
  }
  // what to look at (a function: asked again every frame)
  const barEls = () => CQ.bars.list.reduce((a, bar) => a.concat(bar.slot, bar.ped), []);
  // The gold bars come onto their stands one after another, left to right, each fading in as
  // CQ.bars.setVisible(true) brings them all (asked 2026-12-01: "show them one by one"; the answer tiles
  // already drop out of their box one by one)
  function showBars() {
    CQ.bars.list
      .slice()
      .sort((a, b) => a.home.x - b.home.x)
      .forEach((bar, i) =>
        [bar.slot, bar.ped].forEach((e) => {
          e.style.transition = `opacity 500ms ease ${i * CQ.PACE.each}ms`;
          e.style.opacity = "";
          e.style.pointerEvents = "";
        })
      );
  }
  // The treasure room's alarm: it rings whenever the balance tips.
  function ringAlarm(volume) {
    CQ.audio.play("alarm", { volume: volume || 1 });
    CQ.comic(C().grumble.alarm, { x: CQ.L.BX, y: CQ.L.PIVOT_Y - 130 }, { color: "yellow", size: 64, dur: 1300 });
  }
  // Hint: hand drags from a bar to Zippy. Returns the gesture (it settles when the hand is done).
  function demoGive(v) {
    const bar = CQ.bars.get(v);
    // too late: a bar was given meanwhile, or the swap has begun
    if (!bar || bar.state !== "idle" || (CQ.zippy.held && CQ.zippy.held.type === "bar") || CQ.Give.busy || !CQ.Give.allowed) return null;
    const from = CQ.camera.toScreen(CQ.bars.center(v));
    const to = CQ.camera.toScreen(CQ.zippy.holdPoint("zippy_swap", 1)); // into his open hands
    return CQ.hand.drag(from, to, 2, { carry: () => CQ.bars.carried(v), carryScale: CQ.zippy.barBox(1).w / CQ.L.BAR_W });
  }
  // As the child picks up a bar (design review, 2026-11-23): the coins counted by a hint go back to plain
  // gold ("Coins stay in the counting style… Reset them to gold"), and a line about the bar before goes
  // ("Old subtitles stay on screen… Clear or replace the subtitle when the state changes").
  let feedback = null; // the text of the last "that bar was wrong" line, while it may still be up
  function onPick() {
    CQ.balance.clearCounts();
    if (feedback && CQ.caption.text === feedback) CQ.caption.hide();
    feedback = null;
  }
  // a line about a wrong bar (or a hint), said; it goes when the next bar is picked up
  function sayFeedback(id, o) {
    feedback = CQ.T(id, o && o.vars);
    return say(id, o);
  }
  // The gold bars bright, the rest of the scene calm behind them for a moment, as the child's turn begins
  // (design review, 2026-11-23: "The dim and blur on 'Which bar should Zippy choose?' works well. Use it
  // every time a question is asked, not just the first time").
  function askBars() {
    look(barEls, { quiet: true });
    CQ.focus.offAfter(2400);
  }
  // The child gives one of `values` to Zippy. Resolves with the value once he has caught it.
  // A child who does nothing for a while gets the hand showing how, and only that: the instruction is
  // not said again (review, 2026-11-07: "do not repeat the instruction. Give hand nudge only"). The hand
  // shows the first bar still on its stand.
  function giveBar(values) {
    CQ.balance.counting = true; // coins can be tapped to count them while the child decides
    CQ.idle.arm(() => {
      const v = values.find((x) => CQ.bars.get(x) && CQ.bars.get(x).state === "idle");
      if (v != null) demoGive(v);
    }, 8000);
    CQ.Give.onPick = onPick;
    const given = R.when(
      new Promise((res) =>
        CQ.Give.enable(values, (v) => {
          CQ.Give.disable();
          CQ.bars.clearGlow();
          CQ.idle.disarm();
          res(v);
        })
      )
    );
    return given;
  }
  async function tossTried(v) {
    const z = CQ.zippy;
    const bar = CQ.Give.heldBar || CQ.bars.get(v);
    if (z.held && z.held.type === "bar") {
      z.pose("giveBack"); // "not this one": he holds it out to give it back
      await R.wait(450);
    }
    const from = z.barBox(); // from his hands, before he lets go
    z.setHeld(null);
    z.pose("idle");
    if (bar) await R.when(CQ.Give.tossBack(bar, { tried: true, from, scaleFrom: from.w / CQ.L.BAR_W }));
  }

  // ------------------------------------------------------------------ the swap
  // the view during the swap: a little closer, on Zippy and the balance (its left pan, where the crown
  // is, a little left of the middle; his vine and Grumble stay in the picture)
  const SWAP_VIEW = { x: 990, y: 530, z: 1.18 };
  // Zippy swings over with the bar held out in both fists and stops with it just above the crown. He
  // lets go (the bar drops into the crown's place) as the crown jumps up into his hands: he lifts it up
  // in both hands, or, when the balance is about to tip, clutches it in fright.
  // (pick: the crown the child tapped, Part 2: tapCrown; otherwise the first on the left pan)
  async function swapOnPan(v, pick) {
    const z = CQ.zippy;
    const b = CQ.balance;
    CQ.hand.stop();
    CQ.idle.disarm();
    CQ.caption.hide();
    // he and the crown stay in front of the balance all the way, even when it is still lifted over a
    // look (asked 2026-11-17: they went behind it)
    z.front(true);
    const crown = pick && b.items.left.includes(pick) ? pick : b.find("left", (it) => it.type === "crown" && !it.ghost);
    const target = b.itemCenter(crown);
    // the view comes a little closer to Zippy and the balance for the swap (asked 2026-11-09: "when
    // monkey change the crown then slightly zoom to the monkey and balance"), and goes back out as he
    // swings home, so what happens next (he wins, or the alarm wakes Grumble) is seen in full
    CQ.camera.to(SWAP_VIEW.x, SWAP_VIEW.y, SWAP_VIEW.z, 750);
    z.pose("reachBar"); // leaning down with the bar held out below him
    CQ.audio.play("zippy.whee", { volume: 0.6 });
    // he swings over until the bar, as he puts it down, is just above the crown (a big crown is taller)
    await R.when(z.swingTo({ x: target.x, y: target.y - (crown.h * CQ.BAL.S) / 2 - 27 }, 600, z.barOffset(7)));
    z.pose("putDown");
    await R.wait(120);
    // the swap: the bar drops from his hands into the crown's place, the crown jumps up into his hands
    const barFrom = z.barBox(7);
    const handNum = parseFloat(z.heldEl.style.fontSize) || 0; // the number printed on the bar in his hands
    z.setHeld(null);
    z.pose("exchange");
    crown.el.style.visibility = "hidden";
    const crownPxWas = crownPx();
    const panLook = getComputedStyle(crown.el).filter; // it leaves the plate looking as it did there
    const barItem = b.replaceItem(crown, { type: "bar", value: v, slot: "main" }); // the bar lands standing on the plate
    const barTo = b.itemCenter(barItem);
    const level = b.mass("left") === b.mass("right"); // (the bar already counts in the crown's place)
    const hands = z.crownInHands(!level); // where his crown sheet (or his scared one) draws the crown
    CQ.audio.play("ui.swoosh");
    await R.when(
      Promise.all([
        CQ.fly(CQ.world.drag, CQ.barFlyer(v, barPx()), barFrom, barTo, {
          duration: 300,
          arc: 0,
          scaleFrom: barFrom.w / barPx(),
          filterTo: getComputedStyle(barItem.el).filter,
          numFrom: handNum ? handNum / (barFrom.w / barPx()) : 0,
          numTo: panNumPx(barItem),
        }),
        CQ.fly(CQ.world.drag, CQ.crownFlyer(crownPxWas), target, hands, {
          duration: 340,
          arc: -40,
          scaleTo: hands.w / crownPxWas,
          spin: hands.tilt,
          filterFrom: panLook,
        }),
      ])
    );
    CQ.audio.play("bar.place");
    barItem.el.style.visibility = "";
    if (level) {
      z.setHeld({ type: "crown" });
      z.pose("lift"); // he lifts it up in both hands (his crown sheet draws it)
    } else {
      z.pose("crownUhOh"); // uh-oh! (his scared sheet draws the crown in his hands)
      CQ.audio.play("zippy.eek");
    }
    const d = b.evaluate();
    CQ.track("answer", { level: CQ.flow.current, swap: v, correct: d === 0 });
    await R.wait(d === 0 ? 450 : 250); // (a moment close up: he lifts it high, or uh-oh)
    // he swings back with the crown, so the child can watch the balance, and the view goes back out
    CQ.camera.to(960, 540, 1, d === 0 ? 900 : 650);
    await R.when(z.home(d === 0 ? 620 : 460));
    z.front(false); // (home, clear of the balance)
    if (d === 0) z.pose("ooh");
    return { d, barItem };
  }
  // The crown Zippy holds is collected, on the words of the level's line that name it (L.won, asked
  // 2026-12-01: "the audio will say X, then X come"; the line used to come only after all of it): on
  // levelOn ("The balance stays level!", "Another fair swap!", "Yes!") the balance wobbles, chimes and its
  // hub flashes, Zippy "ooh!"; on crownOn ("Zippy collects a crown!", "Another crown for Zippy!") he lifts
  // the crown up and puts it on his own head, and wears it while he celebrates and swings away. Resolves
  // with { said }, the line's promise (the line may still be being said).
  async function collectCrown(L) {
    const z = CQ.zippy;
    const b = CQ.balance;
    const text = CQ.T(L.won);
    const said = say(L.won, { advance: "auto", pause: 300 });
    await R.when(untilSaid(text, L.levelOn));
    b.wobble();
    CQ.audio.play("balance.level");
    b.flashEmblem();
    z.pose("ooh");
    await R.when(untilSaid(text, L.crownOn));
    z.setHeld(null); // from here on, the crown is drawn in his crown sheet
    z.pose("crownLift");
    CQ.audio.play("ui.swoosh");
    await R.wait(480);
    z.pose("crownOn"); // plonk! it lands on his head, crooked over one eye
    CQ.audio.play("crown.plonk");
    await R.wait(320);
    z.wear(true);
    z.pose("wow");
    const hp = z.headPoint();
    CQ.fx.sparkle(CQ.world.fx, hp.x, hp.y, 16, 100);
    CQ.audio.play("crown.sparkle");
    CQ.audio.play("correct");
    CQ.hud.crowns++;
    await R.wait(700);
    z.pose("proud");
    return { said };
  }
  // Equal masses: celebration. The level's own line is said as he puts the crown on (collectCrown), and
  // once it has been said he laughs. (Until 2026-12-01 he put the crown on and laughed first, and the line
  // came after it all. Until 2026-11-19 he said "Hee hee! Sleep tight, Grumble!" after the laugh, with a
  // snore from Grumble, and the narrator went on with "Perfect! Both weigh 7 units!" in Levels 1–3 and
  // "It worked! Another crown collected…" in Level 8: the user asked for the Woohoo line alone.)
  // A first-try win is celebrated more (design review, 2026-11-23: "First-try success and third-try success
  // look the same. Reward first-try wins with more (stars, a bigger Zippy celebration, a coin burst)"):
  // the fanfare, a ring of stars round him, coins bursting up from the balance, and more confetti. (The
  // level's three stars under the question bar, 3 for a first try, 2 for a second, 1 after that, counted
  // in the finale, were taken off the same day: user, 2026-11-23, "remove this text and the stars".)
  async function celebrate(L, o) {
    o = o || {};
    const z = CQ.zippy;
    const { said } = await collectCrown(L); // he puts the crown on, and keeps it on until he swings away
    await R.when(CQ.turn.quiet()); // (the line said: never a laugh over the voice)
    if (o.firstTry) {
      const hp = z.headPoint();
      CQ.audio.play("fanfare", { volume: 0.8 });
      CQ.fx.stars(CQ.world.fx, hp.x, hp.y + 40, 10);
      CQ.fx.coins(CQ.world.fx, CQ.L.BX, CQ.L.PIVOT_Y + 120, 14);
      CQ.fx.confetti(CQ.world.fx, 960, 380, 50);
    }
    // He has won the crown: he laughs, in his own recorded laugh (asked 2026-11-09: "use this voice when
    // monkey win"), and only for as long as the laugh is heard (review, 2026-11-18: "Reduce the timing
    // of Zippy's laugh when Zippy collects the crown"), then stands, wearing it.
    const laugh = ((C().audio && C().audio.winLaugh) || 1.2) * 1000;
    z.pose("laugh");
    CQ.audio.play("zippy.win", { volume: 1.3 });
    CQ.fx.confetti(CQ.world.fx, 700, 420, o.firstTry ? 70 : 44);
    CQ.audio.play("confetti");
    await Promise.all([said, R.wait(laugh)]);
    z.pose("idle");
    CQ.track("level_complete", { level: CQ.hud.crowns });
  }
  // Unequal masses: the alarm rings and Grumble wakes up. With a fright, Zippy lets go: the crown jumps
  // back onto the pan and the wrong bar goes back to its own stand (marked Tried); Zippy runs off the
  // screen. Grumble stands a moment, yawns and (after a soft fade: a little later) is asleep again. Zippy
  // swings out from behind the tree, "hmm?", swings back behind it, then he swings back in.
  async function wakeAndUndo(v, barItem) {
    const z = CQ.zippy;
    const b = CQ.balance;
    const gen = CQ.gen;
    ringAlarm();
    z.pose("crownNervous"); // he clutches the crown while the alarm rings
    await R.wait(600);
    await R.when(
      CQ.grumble.wakeUp({
        onStand: () => {
          // Grumble gets up (boing!): Zippy pulls the crown down over his eyes like a helmet, clank!
          z.pose("crownHide");
          setTimeout(() => gen === CQ.gen && CQ.audio.play("zippy.helmet"), 150);
        },
        onRoar: () => z.pose("crownEek"), // ROAR! a jolt of fright, the crown up high
        afterRoar: async () => {
          if (gen !== CQ.gen) return;
          // "here, take it back!": the crown jumps out of his hands back onto the pan, and the bar goes
          // home to its stand
          z.pose("crownSorry");
          await R.wait(420);
          if (gen !== CQ.gen) return;
          const barAt = b.itemCenter(barItem); // the wrong bar flies home from here
          const barLook = getComputedStyle(barItem.el).filter;
          const barNum = panNumPx(barItem);
          const hand = z.holdPoint(); // the crown in his hands, in this frame
          const crownFrom = z.heldCrownW() / crownPx();
          const bar = CQ.Give.heldBar || CQ.bars.get(v);
          z.pose("shock");
          z.setHeld(null);
          // The crown flies back to its own place on the plate (it is taller than the bar, so it stands
          // higher) and lands exactly where it stays, looking as it does on the plate. The wrong bar
          // stays on the plate until the crown has nearly landed, then hops off home to its stand: the
          // plate is never empty and nothing jumps.
          const crownItem = b.replaceItem(barItem, { type: "crown" }, true);
          const crownLook = getComputedStyle(crownItem.el).filter;
          CQ.audio.play("zippy.eek");
          const landing = CQ.fly(CQ.world.drag, CQ.crownFlyer(crownPx()), hand, b.itemCenter(crownItem), {
            duration: 780,
            arc: -100,
            soft: true,
            scaleFrom: crownFrom,
            filterFrom: crownLook,
            filterTo: crownLook,
          });
          await R.wait(540);
          if (gen !== CQ.gen) return;
          barItem.el.remove();
          const s0 = barPx() / CQ.L.BAR_W;
          const home = bar ? CQ.Give.tossBack(bar, { tried: true, from: barAt, scaleFrom: s0, filterFrom: barLook, numFrom: barNum / s0 }) : null;
          await landing;
          if (gen !== CQ.gen) return;
          crownItem.el.style.visibility = "";
          b.evaluate();
          await home;
          if (gen !== CQ.gen) return;
          // ...and he swings away to the left!
          z.pose("hide");
          CQ.audio.play("slide.up");
          await dodging(z.swingAway());
        },
      })
    );
    // no fade (asked 2026-11-09): Grumble has gone back to sleep in plain view; a moment later Zippy
    // swings out from behind the tree: is he asleep? He blinks at him, then swings back in.
    await R.wait(900);
    await sneakBack({ comic: "Hmm?", pose: "cheeky", sound: "slide.down", giggle: true });
    z.pose("idle"); // and straight on to the hint
  }

  // ------------------------------------------------------------------ INTRO (storyboard slides 2–4)
  // The jungle fades in round Grumble's snore and Zippy drops in. "Whoa! Look at all those crowns!": the
  // crowns on the balance's pans light up one after another. "The guardian only allows fair swaps. Can you
  // help Zippy?": on "guardian" the light comes onto sleeping Grumble, his name beside him; on "fair" it goes and the
  // balance's two pans light up, each in its side's colour; on "swaps" the gold bars rise a moment, one
  // thing after another (asked 2026-12-01: "show them one by one"; they all came at once on "fair
  // swaps"). (Until 2026-12-01 two shelves of crowns popped up over the scene on "those crowns", with
  // "Zippy wants to collect them. But wait!" after them; asked: "no need of this screen please remove
  // this screen".)
  async function runIntro() {
    const z = CQ.zippy;
    const g = CQ.grumble;
    const b = CQ.balance;
    CQ.ui.skip.classList.remove("hidden");
    CQ.nav.steps.classList.add("hidden"); // (Skip stands in their corner)
    z.setVisible(false);
    CQ.world.dark.style.opacity = 0.92;
    CQ.screen.shade("dark", 2);
    CQ.camera.set(600, 400, 1.3); // the corner Zippy drops into
    g.snore(1, 1.2); // Grumble's snoring is heard in the dark, then the jungle fades in
    await R.wait(1300);
    CQ.world.darkness(0, 1400);
    await R.wait(800);
    const drop = z.dropIn();
    await R.wait(650);
    await R.when(drop);
    z.pose("celebrate");
    CQ.audio.play("zippy.giggle");
    await R.when(CQ.camera.to(960, 540, 1, 1100));
    z.pose("idle");
    // "Whoa! Look at all those crowns!": the crowns on the pans, one after another (each joins the glow)
    const t1 = CQ.T("intro-1");
    const said1 = say("intro-1", { advance: "auto", pause: 800 });
    await R.when(untilSaid(t1, "Whoa"));
    z.pose("wow");
    await R.when(untilSaid(t1, "those crowns"));
    const lit1 = [];
    look(() => lit1);
    await oneByOne(SIDES.reduce((a, side) => a.concat(onPan(side, "crown")), []), (it) => lit1.push(it.el), CQ.PACE.each);
    await said1;
    look(null);
    // "The guardian only allows fair swaps. Can you help Zippy?": on "guardian", the guardian, Grumble, in
    // the light, his name beside him, and Zippy gulps (they came as the line was asked for, before its
    // voice had begun: asked 2026-12-01, "the audio will say X, then X come")
    const t3 = CQ.T("intro-3");
    const said3 = say("intro-3", { advance: "auto", pause: 900 });
    await R.when(untilSaid(t3, "guardian"));
    z.pose("look");
    CQ.audio.play("zippy.gulp");
    CQ.spot.on(() => g.center(), 430, CQ.world.grumbleLayer);
    const gp = CQ.camera.toScreen(g.center());
    const burst = CQ.nameBurst(C().names.grumble, C().names.grumbleTag, gp.x + 560, gp.y - 190, "purple");
    // "fair": his name and the light go, and the balance's two pans light up in their sides' colours
    // (nothing else on the balance lit: the rest of the scene only calms behind it)
    await R.when(untilSaid(t3, "fair"));
    CQ.hideBurst(burst);
    CQ.spot.off();
    look(() => []);
    b.glowSides(true);
    // "swaps": then the gold bars rise, one after another, what the crowns are swapped for
    await R.when(untilSaid(t3, "swaps"));
    showBars();
    await R.when(untilSaid(t3, "help Zippy"));
    b.glowSides(false);
    look(null);
    z.pose("celebrate");
    CQ.audio.play("zippy.giggle");
    await said3;
    CQ.bars.setVisible(false, 400);
    z.pose("idle");
    CQ.ui.skip.classList.add("hidden");
    CQ.nav.steps.classList.remove("hidden");
  }

  // ------------------------------------------------------------------ PART 2: the balances (slides 5–59)
  // While the balance is talked about the view glides in on it, in the middle of the screen; once the
  // equation is written it stands at the left, the working at the right (CQ.eqBoard), as in Part 1.
  const LEARN_VIEW = { x: CQ.L.BX, y: CQ.L.PIVOT_Y - (CQ.L.PIVOT_Y - 597) * CQ.BAL.GROW, z: 1.2 / CQ.BAL.GROW };
  const SIDES = ["left", "right"];
  // a pan's crowns or coins still on it (not on their way off)
  const onPan = (side, type) => CQ.balance.items[side].filter((it) => it.type === type && !it.ghost && !it.leaving);
  // n of them: the last ones (the crowns at the right of the row, the coins at the top of the pile)
  const lastOf = (side, type, n) => (n ? onPan(side, type).slice(-n) : []);
  // { crowns: [left, right], coins: [left, right] } -> those things on the pans
  const thingsOf = (spec) =>
    SIDES.reduce((a, side, k) => a.concat(lastOf(side, "crown", (spec.crowns || [])[k] || 0), lastOf(side, "coin", (spec.coins || [])[k] || 0)), []);
  // The pans' things glide from where they stand to where change() puts them (both pans together).
  function glidePans(change) {
    const b = CQ.balance;
    const was = new Map(SIDES.reduce((a, side) => a.concat(b.items[side].map((it) => [it, { x: it.x, y: it.y }])), []));
    change();
    SIDES.forEach((side) => {
      b.layout(side);
      b.items[side].forEach((it) => {
        const p = was.get(it);
        if (!p || (p.x === it.x && p.y === it.y)) return;
        CQ.anim(it.el, [{ translate: `${p.x - it.x}px ${p.y - it.y}px` }, { translate: "0px 0px" }], { duration: 520, easing: CQ.EASE.out, keep: false });
      });
    });
  }
  // The same things off both pans: they rise and fade, what stays closes up, and the balance, the same
  // taken from each side, stays level (its hub flashes).
  async function takeOff(things) {
    const b = CQ.balance;
    if (!things.length) return;
    things.forEach((it) => (it.leaving = true));
    CQ.audio.play("ui.swoosh");
    await R.when(
      Promise.all(
        things.map((it, i) =>
          CQ.anim(it.el, [{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: "0 -110px" }], { duration: 560, delay: i * 45, easing: CQ.EASE.in, essential: true })
        )
      )
    );
    glidePans(() => things.forEach((it) => b.removeItem(it)));
    b.evaluate();
    b.flashEmblem();
    CQ.audio.play("balance.level");
    await R.wait(560);
  }
  // Both sides shared into two equal groups: the crowns set a little apart, each lit in a colour of its
  // own, and each pan's coins in two piles, lit in the same two colours (as Part 1's Level 9 paired a
  // crown with its 7 bar). The balance stays level. One pan at a time: the left one, then a moment later
  // the right one (asked 2026-12-01: "show them one by one"; both pans used to split at once), on its own
  // words when the line names it (rightWhen: "…two equal groups", "…share the coins…"), a moment after
  // the left one at the soonest.
  async function makeGroups(rightWhen) {
    for (const side of SIDES) {
      if (side !== SIDES[0]) await (rightWhen ? Promise.all([rightWhen(), R.wait(CQ.PACE.side / 2)]) : R.wait(CQ.PACE.side));
      CQ.audio.play("ui.swoosh");
      glidePans(() => {
        const coins = onPan(side, "coin");
        coins.forEach((c, i) => {
          c.grp = i < coins.length / 2 ? "a" : "b";
          c.el.classList.add("grp-" + c.grp);
        });
        const crowns = onPan(side, "crown");
        crowns.forEach((c, i) => {
          const g = i < crowns.length / 2 ? "a" : "b";
          c.el.classList.add("grp-" + g);
          c.el.style.marginLeft = crowns.length > 1 ? (g === "a" ? -14 : 14) + "px" : "";
        });
      });
    }
  }
  // One group stays on each pan (x = 4: one crown balances 4 coins): the other group rises away, and the
  // groups' colours go.
  async function keepOneGroup() {
    const b = CQ.balance;
    const gone = SIDES.reduce((a, side) => a.concat(b.items[side].filter((it) => it.el.classList.contains("grp-b"))), []);
    await takeOff(gone);
    glidePans(() =>
      SIDES.forEach((side) =>
        b.items[side].forEach((it) => {
          it.grp = null;
          it.el.classList.remove("grp-a", "grp-b");
          it.el.style.marginLeft = "";
        })
      )
    );
  }
  function glowThings(spec) {
    thingsOf(spec).forEach((it) => it.el.classList.add("glow"));
  }
  // The pans' things fade out and change, and fade back in (the check's gold bars in the crowns' places,
  // and the crowns back again).
  async function swapPans(change) {
    const b = CQ.balance;
    const hosts = SIDES.map((side) => b.sides[side].items);
    await R.when(Promise.all(hosts.map((h) => CQ.anim(h, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: CQ.EASE.in, essential: true }))));
    change();
    b.evaluate({ instant: true });
    await R.when(Promise.all(hosts.map((h) => CQ.anim(h, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: CQ.EASE.out, essential: true }))));
  }
  const setPans = (L, bar) => SIDES.forEach((side) => CQ.balance.setPan(side, CQ.panSpecs(L.pans[side], bar)));

  // A row of the working with a blank (□): written in, then the blank is a Choose box (js/part2.js,
  // CQ.choose) the child picks from until right; the answer stays in the row (final: it is x, green).
  async function askOnBoard(st) {
    const eb = CQ.eqBoard;
    CQ.caption.hide();
    await R.when(eb.set(st.ask));
    const row = eb.el.lastElementChild;
    // (the row as wide as it will be once answered, so its = stays under the others)
    row.eqText = st.ask.replace("□", st.answer);
    const f = eb.fit([...eb.el.children].map((r) => [r.eqText || "", r.classList.contains("final"), r.side]));
    eb.size = f.size;
    eb.cols(f);
    const at = [...row.querySelectorAll(".wch")].find((c) => c.textContent === "□");
    const blank = CQ.chooseBlank();
    if (at) at.replaceWith(blank);
    else row.appendChild(blank);
    await R.when(CQ.choose(blank, st.options, st.answer).promise);
    if (st.final) {
      // x found, the last answer of the set: praise, over a shower of confetti from the answer (the
      // learning-section skill; CQ.choose has already chimed it right)
      row.classList.add("final");
      const c = CQ.centerOf(row);
      CQ.fx.confetti(CQ.ui.layer, c ? c.x : 1300, c ? c.y : 420, 44);
      CQ.audio.play("confetti");
    }
    await R.wait(500);
  }
  // The steps of a balance's solving (content.js, levels: solve), each mark on the words that name it
  // (the learning-section skill: "a mark lands as the line that names it is said, never a beat earlier";
  // "one thing at a time"): what the line is about lights up (glowOn), things are counted (countOn), its
  // row of working is written (rowOn), both sides are shared into two groups (groupsOn, the right pan on
  // groupsRightOn), the same is taken off both pans (removeOn; with none, once the line is said). Each
  // beat waits for its own words and nothing else (asked 2026-12-01: "the audio will say X, then X come";
  // until then the balance waited for the row to be written, so "…remove one from both?" took the crowns
  // off a second after the line had ended, and a beat with no words came before the voice had begun).
  // Words close together bring their things close together: the row writes on while the pans move. What
  // a step lights goes off as the next thing is named, or as the step ends (keep: it stays lit into the
  // next line, which is about the same things: "A crown on each side!" / "What if we remove one…").
  async function solveOnBalance(steps) {
    const eb = CQ.eqBoard;
    const b = CQ.balance;
    for (const st of steps) {
      if (st.ask) {
        await askOnBoard(st);
        if (st.keepOne) await keepOneGroup();
        continue;
      }
      const text = CQ.T(st.say);
      const said = say(st.say, { advance: "auto", pause: 450 });
      const on = (str) => R.when(untilSaid(text, str)); // (no words: as the voice begins the line)
      const beats = [said];
      const beat = (str, fn) => beats.push(on(str).then(fn));
      if (st.glow)
        beat(st.glowOn, () => {
          b.clearGlow();
          glowThings(st.glow);
        });
      if (st.count)
        beat(st.countOn, () => {
          b.clearGlow();
          const list = thingsOf(st.count);
          return oneByOne(list, lightUp, list.length > 5 ? CQ.PACE.count : CQ.PACE.each);
        });
      if (st.row) beat(st.rowOn, () => R.when(eb.set(st.row)));
      // what the line names in the working lights up as it is said (lit: x on "A crown", the answer's 4 on
      // "weighs 4"…; in the newest row, or the equation's, in: "eq"), until the next row or the line's end
      if (st.lit) beats.push(CQ.lit.along(text, st.lit, (w) => (w === "eq" ? eb.el.firstElementChild : eb.el.lastElementChild)));
      if (st.groups)
        beat(st.groupsOn, () => {
          b.clearGlow();
          return makeGroups(st.groupsRightOn ? () => on(st.groupsRightOn) : null);
        });
      if (st.remove && st.removeOn)
        beat(st.removeOn, () => {
          b.clearGlow();
          return takeOff(thingsOf(st.remove));
        });
      await Promise.all(beats);
      if (st.remove && !st.removeOn) {
        b.clearGlow();
        await takeOff(thingsOf(st.remove));
      }
      if (!st.keep) {
        b.clearGlow();
        CQ.lit.off();
      }
    }
  }
  // A pan's crowns, one after another, each making way for a gold bar of x's units (the check: x = 4 put
  // back in, "3 × 4"): the crown shrinks away and the bar pops up in its place, what is beside it gliding
  // over. The masses are the same, so the balance stays level. (lit: the pan glows in its side's colour,
  // the new bars too.)
  async function crownsToBars(side, v, lit) {
    const b = CQ.balance;
    const still = CQ.motion.reduced;
    const crowns = onPan(side, "crown");
    for (let i = 0; i < crowns.length; i++) {
      if (i) await R.wait(CQ.PACE.each / 2);
      const it = crowns[i];
      await R.when(CQ.anim(it.el, still ? [{ opacity: 0 }] : [{ opacity: 0, scale: "0.5" }], { duration: 200, easing: CQ.EASE.in, essential: true }));
      const bar = b.replaceItem(it, { type: "bar", value: v, slot: "main" });
      bar.el.style.visibility = "";
      if (lit) b.glowSides(true, side);
      CQ.audio.play("bar.place", { volume: 0.7 });
      const kf = still
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: 0, scale: "0.4" },
            { opacity: 1, scale: "1" },
          ];
      await R.when(CQ.anim(bar.el, kf, { duration: 320, easing: CQ.EASE.back, keep: false, essential: true }));
    }
    b.evaluate({ instant: true });
  }
  // The check (slides 25–26, 40–41, 57), one side at a time (asked 2026-12-01: "show them one by one";
  // until then every crown became a gold bar at once and the working vanished in one blink): as the line
  // says so (checkOn: "Let's check!"; Balance 3 has no line, so at once) the balance is as it began again,
  // then the working done with fades away and the equation is written again by itself; then for each
  // side, its pan glows in the side's colour,
  // its crowns become gold bars of x's units one after another, and its working is written (LHS = …, as
  // Part 1's check wrote it, asked 2026-12-01: smaller than the equation, from its left edge, in the
  // side's colour; the side before fades back a little); a row of both sides (Balance 3's
  // 3 × 5 + 2 = 5 + 12) comes after both pans' crowns. Then "Both sides weigh 14 units…", both pans
  // glowing on "Both sides", the hub flashing, both sides' rows lit together.
  async function checkOnBalance(L) {
    const b = CQ.balance;
    const eb = CQ.eqBoard;
    const k = L.check;
    const said = k.say ? say(k.say, { advance: "auto", pause: 300 }) : null;
    if (k.say && k.checkOn) await R.when(untilSaid(CQ.T(k.say), k.checkOn));
    // the balance as it began (its crowns and coins back, after the solving took some off), unless it is
    // still so (Balance 3 tried first); then the working done with fades away and the equation is written
    const asBegan = SIDES.every((s) => onPan(s, "crown").length === L.pans[s].crowns && onPan(s, "coin").length === L.pans[s].coins);
    if (!asBegan) await swapPans(() => setPans(L));
    await R.when(eb.clear());
    await R.when(eb.show(L.eq));
    const barred = new Set();
    for (const r of k.rows) {
      const side = /^LHS\b/.test(r) ? "lhs" : /^RHS\b/.test(r) ? "rhs" : null;
      const pans = side ? [side === "lhs" ? "left" : "right"] : SIDES;
      for (const p of pans) {
        if (side) b.glowSides(true, p);
        if (barred.has(p)) continue;
        barred.add(p);
        await R.wait(CQ.PACE.each);
        await crownsToBars(p, L.crown, !!side);
      }
      await R.when(eb.set(r, { side }));
    }
    b.glowSides(false);
    if (said) await said;
    const done = CQ.T(k.done);
    const saidDone = say(k.done, { advance: "auto", pause: 900 });
    onSaid(done, "Both sides", () => {
      b.glowSides(true);
      eb.lightSides(true);
      b.flashEmblem();
      CQ.audio.play("balance.level");
    });
    await saidDone;
    b.glowSides(false);
    eb.lightSides(false);
  }
  // Back to the scene: the crowns back on the pans, the working gone, the view back out.
  async function backToScene(L) {
    await swapPans(() => setPans(L));
    CQ.balance.setSign(L.eq);
    await R.when(CQ.eqBoard.close());
  }
  // "…Tap a crown to swap it.": the left pan's crowns glow and wait for a tap (or Enter); the hand shows
  // it if the child waits. Resolves with the crown tapped.
  function tapCrown() {
    const b = CQ.balance;
    return R.when(
      new Promise((res) => {
        const crowns = onPan("left", "crown");
        const offs = [];
        const done = (it) => {
          offs.forEach((f) => f());
          b.clearGlow();
          CQ.idle.disarm();
          CQ.hand.stop();
          res(it);
        };
        crowns.forEach((it) => {
          const el = it.el;
          const tap = (e) => {
            e.stopPropagation();
            e.preventDefault();
            CQ.audio.play("ui.tap");
            done(it);
          };
          const key = (e) => (e.key === "Enter" || e.key === " ") && tap(e);
          el.classList.add("glow", "p2-tap");
          el.setAttribute("role", "button");
          el.setAttribute("aria-label", C().ui.tapCrown);
          el.tabIndex = 0;
          el.addEventListener("pointerdown", tap);
          el.addEventListener("keydown", key);
          offs.push(() => {
            el.removeEventListener("pointerdown", tap);
            el.removeEventListener("keydown", key);
            el.classList.remove("p2-tap");
            el.removeAttribute("role");
            el.removeAttribute("aria-label");
            el.tabIndex = -1;
          });
        });
        CQ.idle.arm(() => {
          const c = crowns.find((it) => it.el.isConnected);
          if (c) CQ.hand.tapAt(CQ.camera.toScreen(b.itemCenter(c)));
        }, 6000);
      })
    );
  }
  // The 5 bar flies into Zippy's hands by itself ("The 5-unit bar matches.", Balance 3 solved together).
  function handBar(v) {
    const bar = CQ.bars.get(v);
    CQ.bars.setVisible(true, 300);
    return R.when(
      new Promise((res) => {
        CQ.Give.enable([v], (got) => {
          CQ.Give.disable();
          res(got);
        });
        CQ.Give.catch(bar);
      })
    );
  }
  // Which bar? The child gives Zippy a bar, the line says it is ready (L.ready), the child taps a crown
  // and he swaps them. Level: he wins the crown (L.won). Tipped: the alarm wakes the guardian, the crown
  // comes back and the bar goes home, marked Tried, and the child tries another. o.given: the bar to swap
  // (already in his hands, or, with o.hand, flying to them as L.ready names it); o.helped: the crown was
  // found together (no first-try fanfare).
  async function barAndSwap(L, o) {
    o = o || {};
    const b = CQ.balance;
    let misses = 0;
    let v = o.given;
    if (v == null && L.ask) {
      const q = CQ.T(L.ask);
      onSaid(q, "Which bar", () => {
        showBars();
        askBars();
      });
      say(L.ask, { advance: "none" });
    }
    let hand = !!o.hand;
    for (;;) {
      if (v == null) v = await giveBar(L.bars.filter((x) => CQ.bars.get(x).state !== "tried"));
      CQ.focus.off();
      b.counting = false;
      b.clearCounts();
      const ready = CQ.T(L.ready, { v });
      say(L.ready, { vars: { v }, advance: "none" });
      // o.hand (Balance 3 worked out together): the bar flies to his hands by itself as the line names it
      // (barOn: "The 5-unit bar…"; until 2026-12-01 it came before the line)
      const caught = hand ? R.when(untilSaid(ready, L.barOn)).then(() => handBar(v)) : null;
      hand = false;
      // the crowns light up, waiting for the tap, as the line asks for it ("…Tap a crown…": tapOn), not
      // while it is still saying the bar is ready (asked 2026-12-01: "show them one by one")
      await R.when(untilSaid(ready, L.tapOn));
      if (caught) await caught;
      const crown = await tapCrown();
      const { d, barItem } = await swapOnPan(v, crown);
      if (d === 0) {
        CQ.Give.useHeld();
        await celebrate(L, { firstTry: misses === 0 && !o.helped }); // (with the level's line, L.won)
        return;
      }
      await wakeAndUndo(v, barItem); // the alarm wakes the guardian; the bar is back on its stand, marked Tried
      misses++;
      CQ.track("hint_shown", { level: L.n, tier: misses });
      // "Oops! The balance tipped. Try another bar!": the bars come into the light as it says "another
      // bar" (they used to as the line was asked for, before its voice)
      onSaid(CQ.T("wrong-bar"), "another bar", askBars);
      sayFeedback("wrong-bar", { advance: "none" });
      v = null;
    }
  }

  // Balance 1 (slides 5–29): the balance talked through, in the middle of the screen, then written as an
  // equation and solved beside the working, checked, and swapped.
  async function runB1() {
    const L = LV().B1;
    const z = CQ.zippy;
    const b = CQ.balance;
    const eb = CQ.eqBoard;
    z.pose("curious");
    await R.when(CQ.camera.to(LEARN_VIEW.x, LEARN_VIEW.y, LEARN_VIEW.z, 1100));
    // just below a pan, a little out from the middle, so its words stand clear of the leaves at the post's foot
    const under = (side) => ({ x: b.ends[side].x + (side === "left" ? -28 : 28), y: b.ends[side].y + CQ.BAL.PAN_BOTTOM * CQ.BAL.S + 50 });
    const isCrown = (it) => it.type === "crown";
    const isCoin = (it) => it.type === "coin";
    const labelAt = (side, html, cls) => {
      const p = under(side);
      return worldLabel(html, p.x, p.y, cls);
    };
    // A label in parts, built under a pan with the voice (partLabel): "3x", then "+", then "2"
    const labelIn = (side, parts, cls) => partLabel((html) => labelAt(side, html, cls), parts);
    const crownsOf = () => SIDES.reduce((a, s) => a.concat(onPan(s, "crown")), []);
    // Everything in these lines comes one by one (asked 2026-12-01: "show them one by one so that user can
    // understand everything easily"): the balance is kept in view with the rest of the scene calm behind
    // it (look with nothing in it), and only what the voice is naming lights up, one thing after another.
    // "Look! Crowns and coins on both sides.": the crowns glow on "Crowns", then the coins (and only
    // they) on "coins", and the pans are named on "both sides" as the glow goes, the left one, then a
    // moment later the right one (the learning-section skill: one thing lit at a time)
    const t1 = CQ.T("b1-1");
    const said1 = say("b1-1");
    await R.when(untilSaid(t1, "Crowns"));
    SIDES.forEach((s) => b.glowItems(s, isCrown));
    await R.when(untilSaid(t1, "and coins"));
    b.clearGlow();
    SIDES.forEach((s) => b.glowItems(s, isCoin));
    await R.when(untilSaid(t1, "both sides"));
    b.clearGlow();
    const names = [];
    await oneByOne(SIDES, (s) => names.push(labelAt(s, C().ui[s === "left" ? "leftSide" : "rightSide"], "unit-tag")), CQ.PACE.side);
    await said1;
    // "Each crown has a mass. Let's call it x.": on "Each crown" the crowns light up one after another;
    // on "x" the first crown alone is lit, with an x over it (nothing came with "x" until 2026-12-01:
    // "the audio will say X, then X come"), as a coin is shown with its "1 unit" next
    const crown0 = onPan("left", "crown")[0];
    const dy = -(crown0.h * CQ.BAL.S) / 2 - 34; // (a label over a crown, clear of it)
    const t2 = CQ.T("b1-2");
    const said2 = say("b1-2");
    await R.when(untilSaid(t2, "Each crown"));
    look(() => []);
    await oneByOne(crownsOf(), lightUp, CQ.PACE.each);
    await R.when(untilSaid(t2, "call it x"));
    b.clearGlow();
    crown0.el.classList.add("glow");
    const c0 = b.itemCenter(crown0);
    const xName = pinLabel(worldLabel(CQ.rich("x"), c0.x, c0.y + dy, "xlabel small"), crown0, dy);
    CQ.lit.on(xName.querySelectorAll(".v")); // (x, as it is named: lit with its crown)
    await said2;
    b.clearGlow();
    CQ.lit.off();
    removeLabel(xName);
    // "Each coin weighs 1 unit. That's our clue!": one coin pops up, "1 unit" just above it
    const coin = onPan("left", "coin").slice(-1)[0];
    const t3 = CQ.T("b1-3");
    const said3 = say("b1-3");
    await R.when(untilSaid(t3, "Each coin"));
    coin.el.classList.add("demo-pop", "glow");
    look([coin.el]);
    CQ.audio.play("coin.clink", { index: 3 });
    await R.when(untilSaid(t3, "1 unit"));
    const unit = popLabel(C().ui.unit, coin, "unit-tag"); // over the popped coin, clear of it
    look([coin.el, unit]);
    await said3;
    coin.el.classList.remove("demo-pop", "glow");
    removeLabel(unit);
    // "Each crown has mass x.": on "mass x" an x comes under each crown, one after another (the left pan's
    // three, then the right pan's one), each crown lit as its x comes and the one before going back to
    // plain (it used to be the first crown's x alone). The x stands on the plate's front, just under its
    // crown: over the crowns, between the ropes, there is room for only one label (two x's ran together)
    const dyUnder = (crown0.h * CQ.BAL.S) / 2 + 30;
    const xTags = [];
    const t4 = CQ.T("b1-4");
    const said4 = say("b1-4");
    await R.when(untilSaid(t4, "mass x"));
    look(() => []);
    await oneByOne(
      crownsOf(),
      (it) => {
        b.clearGlow();
        it.el.classList.add("glow");
        const tag = tagUnder('<i class="v">x</i>', it, dyUnder, "xlabel small");
        xTags.push(tag);
        CQ.lit.on(tag.querySelectorAll(".v")); // (lit with its crown, the x before it back to plain)
      },
      CQ.PACE.each + 140
    );
    await said4;
    b.clearGlow();
    CQ.lit.off(); // (the x's stay under their crowns, plain: lit only while they are talked about)
    // "Three crowns and two coins. That makes 3x + 2.": the left pan in view and nothing on it lit (its
    // name going, to make room); on "Three crowns" its crowns light up one after another, as if counted,
    // then on "two coins" its coins (the crowns going back to plain); then 3x + 2 is built under it with
    // the voice: "3x" with the three crowns lit on "makes 3x", "+ 2" with the two coins on "+ 2" (until
    // 2026-12-01 the whole pan glowed from the line's first word and 3x + 2 came in one piece)
    const t5 = CQ.T("b1-5");
    const said5 = say("b1-5");
    look(() => []);
    removeLabel(names[0]);
    await R.when(untilSaid(t5, "Three crowns"));
    await oneByOne(onPan("left", "crown"), lightUp, CQ.PACE.each);
    await R.when(untilSaid(t5, "two coins"));
    b.clearGlow();
    await oneByOne(onPan("left", "coin"), lightUp, CQ.PACE.each);
    // (each part lit by itself as it is said, asked 2026-12-04: "3x" with its crowns, the + on "plus",
    // the 2 with its coins; plain once the line is said)
    await R.when(untilSaid(t5, "makes 3x"));
    b.clearGlow();
    b.glowItems("left", isCrown);
    names[0] = labelIn("left", ["3x", "+", "2"], "xlabel");
    names[0].light(0);
    await R.when(untilSaid(t5, "3x +"));
    b.clearGlow();
    names[0].more();
    names[0].light(1);
    await R.when(untilSaid(t5, "3x + 2"));
    b.glowItems("left", isCoin);
    names[0].more();
    names[0].light(2);
    await said5;
    b.clearGlow();
    CQ.lit.off();
    // "On this side, one crown and ten coins make x + 10.": on "this side" the right pan lights up in its
    // side's colour (nothing came with it until 2026-12-01: "the audio will say X, then X come"); then
    // the same as on the left pan, its name going as its crown lights up on "one crown", its ten coins
    // counted one after another (quicker), then "x" with its crown and "+ 10" with its coins
    const t6 = CQ.T("b1-6");
    const said6 = say("b1-6");
    look(() => []);
    await R.when(untilSaid(t6, "this side"));
    b.glowSides(true, "right");
    await R.when(untilSaid(t6, "one crown"));
    b.glowSides(false);
    removeLabel(names[1]);
    b.glowItems("right", isCrown);
    await R.when(untilSaid(t6, "ten coins"));
    b.clearGlow();
    await oneByOne(onPan("right", "coin"), lightUp, CQ.PACE.count);
    await R.when(untilSaid(t6, "make x"));
    b.clearGlow();
    b.glowItems("right", isCrown);
    names[1] = labelIn("right", ["x", "+", "10"], "xlabel seven");
    names[1].light(0);
    await R.when(untilSaid(t6, "x +"));
    b.clearGlow();
    names[1].more();
    names[1].light(1);
    await R.when(untilSaid(t6, "x + 10"));
    b.glowItems("right", isCoin);
    names[1].more();
    names[1].light(2);
    await said6;
    b.clearGlow();
    CQ.lit.off();
    // "Both sides have equal mass.": both pans glow on "Both sides" (nothing lit before it); on "equal"
    // their glow hands over to the level beam
    const t7 = CQ.T("b1-7");
    const said7 = say("b1-7");
    look(() => []);
    await R.when(untilSaid(t7, "Both sides"));
    b.glowSides(true);
    await R.when(untilSaid(t7, "equal"));
    b.glowSides(false);
    b.beam.classList.add("eq-lit");
    b.flashEmblem();
    CQ.audio.play("balance.level");
    await said7;
    b.glowSides(false);
    b.beam.classList.remove("eq-lit");
    look(null);
    // "So, we write 3x + 2 = x + 10.": the balance goes to the left, and the equation is written at the
    // right as it is said: "3x + 2" with "3x + 2", "=" with "equals", "x + 10" with "x + 10" (CQ.writeAlong;
    // until 2026-12-01 all of it was written while the voice was still saying "3x + 2")
    const t8 = CQ.T("b1-8");
    const said8 = say("b1-8", { hold: 1200 });
    names.concat(xTags).forEach(removeLabel);
    z.pose("idle");
    await R.when(eb.open());
    await R.when(eb.show(L.eq, { along: t8 }));
    await said8;
    CQ.lit.off(); // (each part was lit as it was said: "3x", "+", "2", "=" on "equals"…; now all plain)
    // "So, how much does one crown weigh?": the first crown, x = ? over it
    const t9 = CQ.T("b1-9");
    const said9 = say("b1-9");
    await R.when(untilSaid(t9, "one crown"));
    crown0.el.classList.add("glow");
    const c1 = b.itemCenter(crown0);
    const q = pinLabel(worldLabel(CQ.rich("x = ?"), c1.x, c1.y + dy, "xlabel small"), crown0, dy);
    await said9;
    crown0.el.classList.remove("glow");
    removeLabel(q);
    await solveOnBalance(L.solve);
    await checkOnBalance(L);
    await backToScene(L);
    await barAndSwap(L);
  }
  // Balance 2 (slides 30–44): the equation beside the balance from its first line on, solved, checked and
  // swapped. One thing after another (asked 2026-12-01: "show them one by one"; until then the balance went aside
  // and its equation was written as soon as the level began, even before its line, which waits for
  // Grumble's snore to end): "Another balance!": the balance, the rest of the scene calm behind it;
  // "…this crown's mass?": its crowns light up one after another; then, the line said, the balance goes to
  // the left and its equation is written beside it.
  async function runB2() {
    const L = LV().B2;
    const eb = CQ.eqBoard;
    const b = CQ.balance;
    const t = CQ.T(L.intro);
    const said = say(L.intro);
    await R.when(untilSaid(t, "Another balance"));
    look(() => []);
    await R.when(untilSaid(t, "this crown's"));
    await oneByOne(SIDES.reduce((a, s) => a.concat(onPan(s, "crown")), []), lightUp, CQ.PACE.each);
    await said;
    b.clearGlow();
    look(null);
    await R.when(eb.open());
    await R.when(eb.show(L.eq));
    await solveOnBalance(L.solve);
    await checkOnBalance(L);
    await backToScene(L);
    await barAndSwap(L);
  }
  // Balance 3 (slides 45–59): the child tries a bar first, the equation under the question bar. The right
  // bar: checked on the balance, then swapped. Another: "Not quite!", Zippy hands it back (Tried), and the
  // balance is solved together, checked, and the 5 bar comes to his hands by itself as the line says
  // "The 5-unit bar…".
  async function runB3() {
    const L = LV().B3;
    const eb = CQ.eqBoard;
    const t = CQ.T(L.intro);
    // the crown's equation over the balance is written in, a sign at a time, as the line names the crown
    // (eqOn: "One more crown"), not before the line (it waits for Grumble's snore to end: asked
    // 2026-12-01, "show them one by one"); the gold bars rise on "Ready to try?"
    const strip = CQ.el("div", "p2-strip", CQ.ui.layer, CQ.rich(L.eq));
    CQ.hideNow(strip);
    onSaid(t, L.eqOn, () => {
      strip.style.opacity = "";
      CQ.audio.play("ui.pop", { volume: 0.6 });
      CQ.writeIn(strip, 0, 45);
    });
    onSaid(t, "Ready", () => {
      showBars();
      askBars();
    });
    say(L.intro, { advance: "none" });
    const v = await giveBar(L.bars);
    CQ.focus.off();
    const right = v === L.crown;
    if (!right) {
      CQ.track("answer", { level: L.n, bar: v, correct: false });
      CQ.answer.wrong(null);
      CQ.grumble.stir();
      await tossTried(v);
      await say(L.wrong, { advance: "auto" });
    }
    CQ.anim(strip, [{ opacity: 0 }], { duration: 300, essential: true }).then(() => strip.remove()); // (from however it is now: never a flash of a strip not yet written)
    await R.when(eb.open());
    if (!right) {
      await R.when(eb.show(L.eq));
      await solveOnBalance(L.solve);
    }
    await checkOnBalance(L);
    await backToScene(L);
    await barAndSwap(L, { given: L.crown, helped: !right, hand: !right });
  }

  // ------------------------------------------------------------------ PART 2: just equations (slides 60–126)
  // Each crown is an equation, on a board of its own (js/part2.js); the board of one is handed to the next.
  async function runEquation(i) {
    await CQ.activityEquation(i);
  }

  // ------------------------------------------------------------------ FINALE
  // Only the jungle and Zippy dancing (js/activities.js): the scene fades away round him
  async function runFinale() {
    CQ.track("game_complete", {});
    await CQ.activityFinale();
  }

  const STEPS = {
    intro: runIntro,
    B1: runB1,
    B2: runB2,
    B3: runB3,
    Q1: () => runEquation(0),
    Q2: () => runEquation(1),
    Q3: () => runEquation(2),
    Q4: () => runEquation(3),
    Q5: () => runEquation(4),
    finale: runFinale,
  };
  CQ.flow.ORDER = ORDER;
})();
