/*
 * Zippy's Crown Quest: the story.
 * Checkpoints, save/continue, chapter jumps, and the script for the intro, the three balances and the
 * finale (the word problems: js/carts.js, js/targets.js, js/chest.js, js/race.js). The words are in
 * js/content.js.
 */
(function () {
  "use strict";
  const CQ = window.CQ;
  const C = () => window.CONTENT;
  const LV = () => C().levels;
  const R = CQ.run;
  const say = (id, o) => CQ.say(id, o);

  // Part 2 ("The Balanced Treasure", storyboard of 2026-11-30): the intro, three balances with crowns on
  // both pans (B1–B3), then four word problems: the delivery carts (Q6: js/carts.js; storyboard "Two
  // Delivery Carts", 2026-12-08), Zippy's target game (Q7: js/targets.js; storyboard "Zippy's target game",
  // 2026-12-08), the locked treasure chest (Q8: js/chest.js; storyboard "The Discovery … Unlock the
  // Treasure", 2026-12-08) and the castle race (Q9: js/race.js; storyboard "The Castle Race … Conclusion",
  // 2026-12-09), and the finale. (Five equations with no balance, Q1–Q5, stood between the balances and the
  // word problems until the review of 2026-12-10: "Add the word problems instead of simple equations".)
  // SHOW_ONLY: screens of the screens list the story passes by (none now).
  const ORDER = ["intro", "B1", "B2", "B3", "Q6", "Q7", "Q8", "Q9", "finale"];
  const SHOW_ONLY = [];
  const CROWNS_AT = { intro: 0, B1: 0, B2: 1, B3: 2, Q6: 3, Q7: 4, Q8: 5, Q9: 6, finale: 7 };
  const LEVEL_OF = { intro: 1, B1: 1, B2: 2, B3: 3, Q6: 4, Q7: 5, Q8: 6, Q9: 7, finale: 7 };
  const SCENE_OF = { intro: "B1", B1: "B1", B2: "B2", B3: "B3", Q6: "B3", Q7: "B3", Q8: "B3", Q9: "B3", finale: "B3" };
  const isEq = (cp) => /^Q\d/.test(cp); // a word problem (js/carts.js, js/targets.js, js/chest.js, js/race.js): no balance in sight
  // The gold bars wait off screen until a question asks for them ("Which bar…", "Choose a gold bar…")
  const BARS_HIDDEN = ["intro", "B1", "B2", "B3", "Q6", "Q7", "Q8", "Q9", "finale"];
  // Where a level begins when a chapter is opened straight away (Grumble snores there; a level
  // reached in the story gets its snores as Zippy peeks at him, see sneakBack)
  const SNORE_AT = ["B1", "B2", "B3"];

  CQ.gen = 0;

  // ------------------------------------------------------------------ steps of the story (Back and Next)
  // Each screen's story is a run of steps: a line said, with what comes with it, or a turn of the child's.
  // A screen begins at its step 0; each step after it begins at a mark in the script (newStep(), below,
  // and in the word problems' scripts), before its line or the child's turn. Back and Next (top right; js/ui.js, CQ.nav)
  // go one step back or on (asked 2026-12-08: "next and back button work like the 1-1 interaction back and
  // forward no need to next full screen and backscreen"): the screen is set up afresh and its story runs
  // on, unseen and unheard, to the step asked for (CQ.ff, js/engine.js), which then plays as ever. On from
  // a screen's last step is the next screen's first; back from a screen's first step is the last step of
  // the screen before.
  // The child's answers that change what comes after them (the gold bar given, a word problem's first try
  // at its equation or its x: js/part2.js, CQ.choose, opts.once) are kept (took) and given again, in
  // order, as the story runs on past them (given), so Back and then Next come back to where the child was.
  // An answer given anew (after Back) takes the place of the ones from there on. One the child has never
  // given (Next pressed while it waits) is the right gold bar, or no first try (it is worked through
  // together, step by step). A screen begun afresh (the screens
  // list, Replay, a restart, the story going on into it) forgets its answers.
  // To add to a script: `await newStep();` before each line, or turn of the child's, that is to be a step
  // of its own; and every wait in it through CQ.run, so the story can run on through it.
  CQ.beats = {
    id: null, // the screen whose steps are counted
    n: 0, // the step under way
    want: 0, // the step the story is running on to (CQ.ff)
    log: {}, // screen -> the child's answers there, in order: [{ beat, v }]
    at: 0, // the next answer of the screen's to give again
    fresh: false, // an answer has been given since the story last ran on (the ones after it are gone)
    orders: {}, // scene -> the order its gold bars stand in (the same each time it is set up for a step)
    toLast: false, // running on through a whole screen to count its steps (Back from the next one's first)
    // A goto: a fresh start (beat null), or a step (beat: a step of cp's, or "last").
    begin(cp, beat) {
      this.id = cp;
      this.n = 0;
      this.at = 0;
      this.fresh = false;
      this.toLast = beat === "last";
      if (beat == null) {
        this.log = {};
        this.orders = {};
        this.want = 0;
      } else this.want = this.toLast ? Infinity : Math.max(0, beat);
      if (this.want > 0) CQ.ff.start();
      else CQ.ff.stop();
    },
    // A screen begins. on: the story has gone on into it from the one before: its step 0, its answers
    // forgotten; on the way to a step past the last of the screen before (Next), it is that step.
    enter(id, on) {
      if (on) {
        this.id = id;
        this.n = 0;
        this.at = 0;
        this.fresh = false;
        this.log[id] = [];
        if (CQ.ff.on && !this.toLast) {
          this.want = 0;
          CQ.ff.stop();
        }
      }
      CQ.nav.sync();
    },
    // The next step of the screen begins (newStep).
    mark() {
      this.n++;
      if (CQ.ff.on && this.n >= this.want) CQ.ff.stop();
      CQ.nav.sync();
      return CQ.run.when(null);
    },
    // the child has given v (kept, to be given again when the story runs on past it); the first one given
    // since the story ran on takes the place of the answers kept from there on
    took(v) {
      if (CQ.ff.on) return;
      const log = (this.log[this.id] = this.log[this.id] || []);
      if (!this.fresh) log.splice(this.at);
      this.fresh = true;
      log.push({ beat: this.n, v });
    },
    // the answer the child gave here before, or def (the story runs on: CQ.ff)
    given(def) {
      const e = (this.log[this.id] || [])[this.at];
      if (!e) return def;
      this.at++;
      return e.v;
    },
    // where Back and Next count from: the step under way, or the one the story is running on to
    now() {
      return CQ.ff.on ? this.want : this.n;
    },
  };
  const newStep = () => CQ.beats.mark();
  // the screen before id in the story (one the story passes by, SHOW_ONLY, is passed by)
  function before(id) {
    let i = ORDER.indexOf(id) - 1;
    while (i >= 0 && SHOW_ONLY.includes(ORDER[i])) i--;
    return i >= 0 ? ORDER[i] : null;
  }

  CQ.flow = {
    started: false,
    current: null,
    jumping: false, // a Next-button jump is under way
    arriving: false, // Zippy is sneaking back into a new level (see arrive)
    // opts.noVeil: the title screen's own transition already covers the change
    // opts.beat: a step of the screen (Back and Next: step), or "last": its last step (CQ.beats)
    async goto(cp, opts) {
      opts = opts || {};
      if (!ORDER.includes(cp)) cp = "intro";
      CQ.run.restart();
      CQ.idle.disarm(); // (the help of the screen left behind never comes on the way to the next one)
      const stepping = opts.beat != null; // (a step back or on: no dip to dark, the step is simply there)
      const veil = this.started && !opts.noVeil && !stepping; // a chapter jump or a restart mid-game: dip softly to dark and back
      this.started = true;
      CQ.beats.begin(cp, stepping ? opts.beat : null);
      let start = ORDER.indexOf(cp);
      this.handOver = null;
      try {
        if (veil) await R.when(CQ.veil.cover());
        for (let i = start; i < ORDER.length; i++) {
          const id = ORDER[i];
          if (i > start && SHOW_ONLY.includes(id)) continue; // (the story passes it by)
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
          CQ.beats.enter(id, i > start);
          // no Next button: the quest moves on by itself; only the equations bring it in, each solved one
          // waiting for its tap (asked 2026-11-23: "no need to tap always in the next button… need next
          // button only 6 questions"). A test build (?qa=1) keeps it, to jump ahead.
          CQ.next.showNext(CQ.qa && id !== "finale");
          CQ.nav.show(true); // the screens list and replay, top left
          CQ.nav.setCurrent(id);
          CQ.store.set("progress", { cp: id });
          resetScene(id, { animate: change, keepSpot: change, carry });
          if (i === start && SNORE_AT.includes(id) && !stepping) CQ.grumble.snore(1); // a level begins: he snores once
          if (veil && i === start) CQ.veil.reveal();
          if (change) await arrive();
          // (a level won goes on by itself after a pause, Zippy swinging off: no tap on Next. The design
          // review's wait on a glowing Next was taken out on 2026-11-23, the same day)
          await STEPS[id]();
          // (Back from the first step of the screen after this one: the story has run on through this one,
          // its steps counted; its last step is where Back goes)
          if (CQ.beats.toLast && CQ.ff.on) return void this.goto(id, { beat: CQ.beats.n });
        }
      } catch (e) {
        if (!(e instanceof CQ.CancelError)) console.error(e);
      }
    },
    // Back (d −1) and Next (d 1), top right: the step of the story before or after the one on now (CQ.beats)
    canStep(d) {
      const id = this.current;
      if (!id || (CQ.ff.on && CQ.beats.toLast)) return false; // (a screen still being counted: a moment)
      if (d < 0) return CQ.beats.now() > 0 || !!before(id);
      return id !== "finale";
    },
    step(d) {
      if (!this.canStep(d)) return;
      const id = this.current;
      const at = CQ.beats.now(); // (pressed again while the story runs on to a step: from that step)
      if (d < 0 && at <= 0) return this.goto(before(id), { beat: "last" });
      return this.goto(id, { beat: at + d });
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
      let j = i + 1;
      while (j < ORDER.length - 1 && SHOW_ONLY.includes(ORDER[j])) j++;
      this.chapter(this.arriving ? this.current : ORDER[j]);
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
    document.querySelectorAll(".p2-tiles").forEach((e) => e.remove());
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
    // (the balance, gone from behind a word problem (#world.eq-only), stays gone while its screen is handed
    // to the next; any other screen has it back)
    if (!carry) CQ.world.root.classList.remove("eq-only");
    CQ.world.root.classList.remove("slow-dark");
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
    CQ.balance.onlySide(null); // (nor a pan faded back while the other one was talked about)
    if (CQ.balance.beam) CQ.balance.beam.classList.remove("eq-lit");
    // a new level's crown, coins and gold bars are simply there when it begins (set up behind the fade):
    // nothing pops in by magic
    // (in the order they stood in when the scene was last set up since the quest was begun afresh: the same
    // when it is set up again for a step back or on, CQ.beats)
    CQ.bars.setup(lv.bars, { order: CQ.beats.orders[SCENE_OF[cp]] });
    CQ.beats.orders[SCENE_OF[cp]] = CQ.bars.order;
    CQ.bars.setVisible(!BARS_HIDDEN.includes(cp));
    if (!carry && (isEq(cp) || finale)) {
      // Balance 3 won (behind the word problems): a 5 bar where Zippy's crown was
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
  // A label by a thing on a pan, dy from its middle, that stays with it wherever the beam takes it: an x
  // right over each crown ("All crowns have the same mass. Let's call it x.")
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
    if (!CQ.ff.on) setTimeout(() => CQ.audio.play("slide.up"), 300); // (no sound after a step run on to: CQ.ff)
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
  // Zippy's head leans out from behind the tree trunk, tilted (only his head since 2026-12-04; CQ.peek),
  // smiles ("hmm?"), blinks at Grumble twice with a funny "bwip-bwip" (asked 2026-11-09), goes back
  // behind it, and he swings in. opts.comic:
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
    if (opts.giggle && !CQ.ff.on) setTimeout(() => CQ.audio.play("zippy.giggle"), 700);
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
  // gold ("Coins stay in the counting style… Reset them to gold").
  function onPick() {
    CQ.balance.clearCounts();
  }
  // The gold bars bright, the rest of the scene calm behind them, as the child's turn begins (design review,
  // 2026-11-23: "The dim and blur on 'Which bar should Zippy choose?' works well. Use it every time a
  // question is asked, not just the first time"), and till a bar is given: the line is about the bars, so
  // Grumble and the jungle stay faded back meanwhile (asked 2026-12-08: "when talking about another side
  // then fade another side"; it lifted after 2.4 s until then). The balance stays bright, to try them on,
  // and Zippy, who is given one. The bars glow a moment, as before, then stay bright and sharp, unlit.
  function askBars() {
    look(() => barEls().concat(CQ.zippy.rig), { quiet: true });
    const t = CQ.focus.tok;
    setTimeout(() => t === CQ.focus.tok && look(() => [CQ.world.barLayer, CQ.zippy.rig], { quiet: true }), 2400);
  }
  // The child gives one of `values` to Zippy. Resolves with the value once he has caught it.
  // A child who does nothing for a while gets the hand showing how, and only that: the instruction is
  // not said again (review, 2026-11-07: "do not repeat the instruction. Give hand nudge only"). The hand
  // shows the first bar still on its stand.
  // (right: the bar to give when the story runs on past this turn, CQ.beats, and the child gave none here)
  function giveBar(values, right) {
    CQ.balance.counting = true; // coins can be tapped to count them while the child decides
    if (CQ.ff.on) {
      const v = CQ.beats.given(right != null ? right : values[0]);
      const given = R.when(
        new Promise((res) =>
          CQ.Give.enable(values, (got) => {
            CQ.Give.disable();
            CQ.bars.clearGlow();
            res(got);
          })
        )
      );
      CQ.Give.catch(CQ.bars.get(v) || CQ.bars.get(values[0])); // (Zippy has it at once)
      return given;
    }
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
          CQ.beats.took(v);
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
  // (pick: a crown on the left pan; otherwise the first one there)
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
  // levelOn ("Another fair swap!", "Yay!") the balance wobbles, chimes and its hub flashes, Zippy hugs the
  // crown; on crownOn ("Another crown for Zippy!") he lifts the crown up and puts it on his own head, and
  // laughs, the crown hopping, happy (review of 2026-12-10: "As he collects show him happy"; he was
  // cross-eyed at it, then royal); he wears it while he celebrates and swings away. A level with no line
  // (Balance 1: review of 2026-12-10, "Text not required"): the same, a moment apart. Resolves with
  // { said }, the line's promise (the line may still be being said).
  async function collectCrown(L) {
    const z = CQ.zippy;
    const b = CQ.balance;
    const text = L.won ? CQ.T(L.won) : null;
    let said = Promise.resolve();
    if (L.won) said = say(L.won, { advance: "auto", pause: 300 });
    else CQ.caption.hide();
    // the balance and Zippy, what the line is about, bright; Grumble and the jungle calm behind them till
    // he has celebrated (asked 2026-12-08: "when talking about another side then fade another side")
    look(() => [z.rig], { quiet: true });
    await R.when(text ? untilSaid(text, L.levelOn) : R.wait(400));
    b.wobble();
    CQ.audio.play("balance.level");
    b.flashEmblem();
    z.pose("ooh");
    await R.when(text ? untilSaid(text, L.crownOn) : R.wait(700));
    z.setHeld(null); // from here on, the crown is drawn in his crown sheet
    z.pose("crownLift");
    CQ.audio.play("ui.swoosh");
    await R.wait(480);
    z.pose("crownOn"); // plonk! it lands on his head, crooked over one eye
    CQ.audio.play("crown.plonk");
    await R.wait(320);
    z.wear(true);
    z.pose("joy"); // ha ha! the crown hops
    const hp = z.headPoint();
    CQ.fx.sparkle(CQ.world.fx, hp.x, hp.y, 16, 100);
    CQ.audio.play("crown.sparkle");
    CQ.audio.play("correct");
    CQ.hud.crowns++;
    await R.wait(700);
    z.pose("laugh");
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
    z.pose("yes"); // (a cheeky thumbs-up, the crown on: happy till he swings away)
    look(null); // (the scene back, as he swings away and the light closes in on Grumble)
    CQ.track("level_complete", { level: CQ.hud.crowns });
  }
  // ------------------------------------------------------------------ INTRO (the storyboard's opening)
  // The opening's five screens (review of 2026-12-04, "Show start like this with these 5 screens"), each thing
  // on the words that name it. The jungle fades in round Grumble's snore. 1. "Zippy has spotted some golden
  // crowns!": Zippy peeks out from behind the tree, his face lights up on "spotted", and the crowns on the
  // pans twinkle one after another on "golden crowns"; then he swings out into the scene on his vine.
  // 2. "Grumble, the wise guardian, watches over these crowns.": the light on Grumble asleep beside the
  // balance, his name beside him, then on the crowns he guards. 3. "He allows only fair swaps. The balance
  // must stay level!": the balance in view, the rest calm, its level beam lit on "level". 4. "But wait...
  // look closely!": Zippy swings over for a closer look at the balance, and is surprised. (5. "There are
  // crowns on both sides!", all four crowns glowing gently, is Balance 1's first line: runB1.)
  async function runIntro() {
    const z = CQ.zippy;
    const g = CQ.grumble;
    const b = CQ.balance;
    CQ.ui.skip.classList.remove("hidden");
    CQ.nav.steps.classList.add("hidden"); // (Skip stands in their corner)
    z.offstage(); // (behind the tree, out of the picture: he peeks out first)
    CQ.world.dark.style.opacity = 0.92;
    CQ.screen.shade("dark", 2);
    g.snore(1, 1.2); // Grumble's snoring is heard in the dark, then the jungle fades in
    await R.wait(1300);
    CQ.world.darkness(0, 1400);
    await R.wait(1200);
    // 1. Zippy peeks out from behind the tree and spots the treasure
    await R.when(CQ.peek.out());
    const t1 = CQ.T("intro1");
    const said1 = say("intro1", { advance: "auto", pause: 500 });
    // While a line is about one thing, what it is not about fades back (asked 2026-12-08: "when talking
    // about another side then fade another side… do this where this type of things come"; Grumble, asleep
    // and bright, beside lines about the crowns, the bars and Zippy). Here: the light on Zippy as he is
    // named, the rest of the scene dark and blurred (as on Grumble's line, next); then the crowns, the
    // balance bright and the rest calm behind it, him and Grumble too.
    await R.when(untilSaid(t1, "Zippy"));
    CQ.spot.on(() => CQ.peek.center(), 250, CQ.world.decor);
    await R.when(untilSaid(t1, "spotted"));
    CQ.peek.expression(8); // "ooh, look!"
    CQ.audio.play("zippy.hmm");
    await R.when(untilSaid(t1, "golden crowns"));
    CQ.spot.off();
    look(() => [], { quiet: true });
    await oneByOne(crownsOn(), twinkle, CQ.PACE.each);
    await said1;
    look(null);
    CQ.balance.clearGlow();
    CQ.peek.expression();
    // ...and swings out into the scene on his vine
    await R.when(CQ.peek.back());
    z.pose("swing");
    CQ.audio.play("zippy.whee");
    if (!CQ.ff.on) setTimeout(() => CQ.audio.play("zippy.giggle"), 700);
    await dodging(R.when(z.swingBack()));
    z.pose("idle");
    // 2. the light on Grumble, sleeping peacefully beside the balance, then on the crowns he watches over
    await newStep();
    const t2 = CQ.T("intro2");
    const said2 = say("intro2", { advance: "auto", pause: 500 });
    await R.when(untilSaid(t2, "Grumble"));
    z.pose("look");
    CQ.audio.play("zippy.gulp");
    CQ.spot.on(() => g.center(), 430, CQ.world.grumbleLayer);
    const gp = CQ.camera.toScreen(g.center());
    const burst = CQ.nameBurst(C().names.grumble, C().names.grumbleTag, gp.x + 560, gp.y - 190, "purple");
    await R.when(untilSaid(t2, "these crowns"));
    CQ.hideBurst(burst);
    CQ.spot.off();
    look(() => crownsOn().map((it) => it.el));
    await said2;
    look(null);
    z.pose("idle");
    // 3. the balanced scale: in view, the rest of the scene calm; its level beam lit on "level"
    await newStep();
    const t3 = CQ.T("intro3");
    const said3 = say("intro3", { advance: "auto", pause: 500 });
    await R.when(untilSaid(t3, "fair swaps"));
    look(() => [b.rig]);
    await R.when(untilSaid(t3, "stay level"));
    beamLit();
    await said3;
    b.beam.classList.remove("eq-lit");
    look(null);
    // 4. Zippy takes a closer look at the balance (he swings over to it on his vine) and is surprised
    await newStep();
    const t4 = CQ.T("intro4");
    const said4 = say("intro4", { advance: "auto", pause: 300 });
    await R.when(untilSaid(t4, "wait"));
    look(() => [z.rig], { quiet: true }); // (Zippy and the balance he looks at; Grumble and the jungle calm: Balance 1 goes on from here)
    z.pose("look");
    CQ.audio.play("zippy.hmm");
    const lean = z.swingTo({ x: b.ends.left.x - 110, y: b.ends.left.y + 130 }, 1000); // (to the left pan's rope)
    await R.when(untilSaid(t4, "look closely"));
    await R.when(lean);
    z.pose("ooh");
    CQ.audio.play("thought.pop", { volume: 0.7 });
    await said4;
    await R.wait(300);
    await R.when(z.home(700));
    z.pose("idle");
    CQ.ui.skip.classList.add("hidden");
    CQ.nav.steps.classList.remove("hidden");
  }
  // the crowns on both pans, left to right
  function crownsOn() {
    return SIDES.reduce((a, s) => a.concat(onPan(s, "crown")), []);
  }
  // a crown twinkles as it is spotted: it lights up, a few sparkles round it, a little higher each time
  function twinkle(it, i) {
    it.el.classList.add("glow");
    const c = CQ.balance.itemCenter(it);
    CQ.fx.sparkle(CQ.world.fx, c.x, c.y, 6, 46);
    CQ.audio.play("coin.clink", { index: i + 2, volume: 0.45 });
  }
  // The level beam lights up a moment, the hub flashes and the balance chimes level ("The balance must stay
  // level!", "The balance is level again!", "The balance is still level.").
  function beamLit() {
    const b = CQ.balance;
    b.beam.classList.remove("eq-lit");
    void b.beam.offsetWidth; // (its light again, if it was lit a moment ago)
    b.beam.classList.add("eq-lit");
    b.flashEmblem();
    CQ.audio.play("balance.level");
  }

  // ------------------------------------------------------------------ PART 2: the balances
  // While the balance is talked about the view glides in on it, as close as before (1.09 times), a little
  // right of the middle so that all of Grumble shows at its left (review of 2026-12-04: "Grumble is
  // partially cut off. Move him slightly inward without reducing the space available for the balance"; he
  // is a little further in too, CQ.L.GRUMBLE); once the equation is written the balance stands at the left,
  // the working at the right (CQ.eqBoard).
  const LEARN_VIEW = { x: 930, y: 600, z: 1.09 }; // (Grumble's left edge 12 px in from the screen's; the balance's right pan 1709)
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
  // The same things off both pans: they rise and fade, what stays closes up (after: as they go), and the
  // balance, the same taken from each side, stays level (its hub flashes).
  async function takeOff(things, after) {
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
    glidePans(() => {
      things.forEach((it) => b.removeItem(it));
      if (after) after();
    });
    b.evaluate();
    b.flashEmblem();
    CQ.audio.play("balance.level");
    await R.wait(560);
  }
  // The child taps things of one type off one pan, a tap each (review of 2026-12-10: "Tap a crown on the
  // left-hand side to remove it.", "Tap 2 coins on the left-hand side."; until then they were dragged off,
  // a group in one drag: review of 2026-12-04). `lit`, as many as are to come off, glow and pulse (.p2-take,
  // p2.css), but any of that pan's crowns (or coins) will do: each one tapped rises and fades, still lit,
  // and if it was not one of the lit ones, one of those stops pulsing, so as many pulse as are still to come
  // off. A drag works too: one dragged well away goes, a lit one taking the others still lit along (the
  // review of 2026-12-04: "group the three coins so they can be dragged together in a single action"); let
  // go near where it stood, it glides back. Enter or Space (keyboards, screen readers) takes one off. After
  // a while with nothing done, the hand taps the ones still lit. Once all are off, what stays on the pan
  // closes up and it resolves (the balance is the caller's).
  function tapOff(side, type, lit) {
    const b = CQ.balance;
    const S = CQ.BAL.S;
    const FAR = 100; // balance units: let go this far away, it is off
    const need = lit.length;
    const pool = onPan(side, type); // (what may be taken: every one of that type on the pan)
    lit = lit.slice(); // (those still pulsing)
    const gone = [];
    const name = type === "crown" ? C().ui.tapCrown : C().ui.tapCoin;
    return R.when(
      new Promise((res) => {
        if (!need) return res();
        let alive = true;
        let from = null;
        let group = []; // (what a drag moves)
        let now = { dx: 0, dy: 0 }; // where they have been dragged to (balance units)
        const at = (dx, dy) => {
          now = { dx, dy };
          group.forEach((it) => (it.el.style.translate = `${dx}px ${dy}px`));
        };
        // let go near where they stood (or the pointer taken away): they glide back onto the pan
        const back = (dx, dy) => {
          CQ.audio.play("bar.return", { volume: 0.5 });
          group.forEach((it) => {
            it.el.classList.remove("dragging");
            it.el.style.translate = "";
            CQ.anim(it.el, [{ translate: `${dx}px ${dy}px` }, { translate: "0px 0px" }], { duration: 300, easing: CQ.EASE.out, keep: false });
          });
          group = [];
          now = { dx: 0, dy: 0 };
        };
        // (going: lit as it rises and fades, then gone)
        const plain = (it, going) => {
          const e = it.el;
          e.classList.remove("p2-drag", "dragging");
          if (!going) e.classList.remove("p2-take");
          e.removeAttribute("role");
          e.removeAttribute("aria-label");
          e.tabIndex = -1;
        };
        const done = () => {
          alive = false;
          pool.forEach((it) => plain(it, gone.includes(it)));
          CQ.idle.disarm();
          CQ.hand.stop();
        };
        CQ.run.onCancel(() => alive && done());
        // these go (as many as are still to come off), rising and fading from where they are (dx, dy)
        const off = (list, dx, dy) => {
          list = list.filter((it) => pool.includes(it) && !gone.includes(it)).slice(0, need - gone.length);
          if (!alive || !list.length) return;
          CQ.hand.stop();
          list.forEach((it) => {
            gone.push(it);
            it.leaving = true;
            const k = lit.indexOf(it);
            if (k >= 0) lit.splice(k, 1);
            else {
              // (not a lit one: the last lit one stops pulsing)
              const o = lit.pop();
              if (o) {
                o.el.classList.remove("p2-take");
                o.el.tabIndex = -1;
              }
            }
            plain(it, true);
            it.el.classList.add("p2-take");
          });
          CQ.audio.play("ui.swoosh");
          const flights = list.map((it, i) =>
            CQ.anim(it.el, [{ translate: `${dx}px ${dy}px`, opacity: 1 }, { translate: `${dx}px ${dy - 90}px`, opacity: 0 }], { duration: 380, delay: i * 40, easing: CQ.EASE.in, essential: true })
          );
          if (gone.length < need) return;
          // all of them off: what stays closes up
          done();
          Promise.all(flights).then(() => {
            glidePans(() => gone.forEach((it) => b.removeItem(it)));
            res();
          });
        };
        if (CQ.ff.on) return void off(lit, 0, 0); // (taken off at once while the story runs on to a step: CQ.ff)
        pool.forEach((it) => {
          const el = it.el;
          el.classList.add("p2-drag");
          el.setAttribute("role", "button");
          el.setAttribute("aria-label", name);
          el.tabIndex = lit.includes(it) ? 0 : -1;
          // a tap (or a press let go where it began, however long): this one off
          const tapped = () => {
            group.forEach((o) => o.el.classList.remove("dragging"));
            group = [];
            off([it], 0, 0);
          };
          CQ.drag(el, {
            enabled: () => alive && !gone.includes(it),
            start: (pt) => {
              from = CQ.camera.toWorld(pt);
              group = lit.includes(it) ? lit.filter((o) => !gone.includes(o)) : [it];
              group.forEach((o) => o.el.classList.add("dragging"));
              CQ.audio.play(type === "coin" ? "coin.clink" : "ui.tap", { volume: 0.6 });
              CQ.hand.stop();
            },
            move: (pt) => {
              const w = CQ.camera.toWorld(pt);
              at((w.x - from.x) / S, (w.y - from.y) / S);
            },
            end: (pt, moved) => {
              if (!moved) return tapped();
              const w = CQ.camera.toWorld(pt);
              const dx = (w.x - from.x) / S;
              const dy = (w.y - from.y) / S;
              if (Math.hypot(dx, dy) > FAR) {
                const g = group;
                group = [];
                g.forEach((o) => o.el.classList.remove("dragging"));
                return off(g, dx, dy);
              }
              back(dx, dy);
            },
            tap: tapped,
            key: () => off([it], 0, 0),
            // the pointer taken away mid-drag: back onto the pan, not taken off
            cancel: () => alive && back(now.dx, now.dy),
          });
        });
        // the lit ones pulse from now on (they may have been lit already, from the words naming them)
        lit.forEach((it) => it.el.classList.add("p2-take"));
        // the hand shows it: a tap on each one still lit
        CQ.idle.arm(() => {
          if (!alive) return;
          CQ.hand.tapEach(lit.filter((it) => !gone.includes(it)).map((it) => CQ.camera.toScreen(b.itemCenter(it))));
        }, 6000);
      })
    );
  }
  // Both sides shared into two equal groups ("Divide both sides into two equal groups."), each group in a
  // dashed box of its own, lilac and pink, as the storyboard drew them (review of 2026-12-04): the left pan,
  // then a moment later the right one, each on its own words (rightWhen: "…equal groups"). The balance
  // stays level. grouped(side): what comes once that pan is in its groups (its side of the step's row:
  // solveOnBalance), one thing at a time: the left pan, its side of the row, then the right pan (on its
  // words, and not before the left pan's side is written), its side; resolves when both have come.
  async function makeGroups(rightWhen, grouped) {
    const b = CQ.balance;
    let done = Promise.resolve(); // (the pan before is in its groups, and what comes with it has come)
    for (const side of SIDES) {
      if (side !== SIDES[0]) await Promise.all([done, rightWhen ? Promise.all([rightWhen(), R.wait(CQ.PACE.side / 2)]) : R.wait(CQ.PACE.side)]);
      CQ.audio.play("ui.swoosh");
      glidePans(() =>
        ["crown", "coin"].forEach((type) => {
          const list = onPan(side, type);
          list.forEach((it, i) => (it.grp = i < list.length / 2 ? "a" : "b"));
        })
      );
      if (CQ.ff.on) b.p2 && b.groupBoxes(side); // (at once while the story runs on to a step: CQ.ff)
      else setTimeout(() => b.p2 && b.groupBoxes(side), 420); // (round them once they have glided into their groups)
      if (grouped) done = R.wait(420).then(() => grouped(side)); // (as its boxes come round them)
    }
    await Promise.all([R.wait(500), done]);
  }
  // One group stays on each pan (x = 4: one crown balances 4 coins): the boxes go, the other group rises
  // away, and what stays glides to the middle.
  async function keepOneGroup() {
    const b = CQ.balance;
    SIDES.forEach((side) => b.groupBoxes(side, false));
    const gone = SIDES.reduce((a, side) => a.concat(b.items[side].filter((it) => it.grp === "b")), []);
    await takeOff(gone, () => SIDES.forEach((side) => b.items[side].forEach((it) => (it.grp = null))));
  }
  function glowThings(spec) {
    thingsOf(spec).forEach((it) => it.el.classList.add("glow"));
  }
  // The pans' things fade out and change, and fade back in (the crowns back again).
  async function swapPans(change) {
    const b = CQ.balance;
    const hosts = SIDES.map((side) => b.sides[side].items);
    await R.when(Promise.all(hosts.map((h) => CQ.anim(h, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: CQ.EASE.in, essential: true }))));
    change();
    b.evaluate({ instant: true });
    await R.when(Promise.all(hosts.map((h) => CQ.anim(h, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: CQ.EASE.out, essential: true }))));
  }
  const setPans = (L) => SIDES.forEach((side) => CQ.balance.setPan(side, CQ.panSpecs(L.pans[side])));

  // the widest answer (by its letters: what the board is measured with before the box is in)
  const widest = (options) => options.reduce((a, o) => (String(o).replace(/\[\[|\]\]|\|/g, "").length > String(a).replace(/\[\[|\]\]|\|/g, "").length ? o : a), options[0]);
  // A row of the working with a blank (□): written in, then the blank is a Choose box (js/part2.js,
  // CQ.choose) the child picks from until right; the answer stays in the row (final: it is x, green).
  // side: a check's LHS or RHS row. Resolves with the row.
  async function askOnBoard(st) {
    const eb = CQ.eqBoard;
    if (!st.keepCaption) CQ.caption.hide(); // (a check's "Find the value of…" stays up while the child chooses)
    // (the row measured as it will be, its Choose box as wide as its widest answer, so its = stays under
    // the others and the box never runs past the board's room)
    await R.when(eb.set(st.ask, { side: st.side, box: st.options }));
    const row = eb.el.lastElementChild;
    const at = [...row.querySelectorAll(".wch")].find((c) => c.textContent === "□");
    const blank = CQ.chooseBlank();
    if (at) at.replaceWith(blank);
    else row.appendChild(blank);
    CQ.fitBlank(blank, st.options);
    // (its tiles drop out right under it, as in the word problems' working (asked 2026-12-07: "down of the dotted
    // rectangle"; the working's rows stand in the middle of y 140–940, so there is room under the lowest
    // box: Balance 1's x = □ ends at y 878), and never over the balance: within the working's room)
    const room = () => {
      const k = CQ.stage.scale || 1;
      const s = document.getElementById("stage").getBoundingClientRect();
      return { l: (eb.el.getBoundingClientRect().left - s.left) / k, r: CQ.W - 40 };
    };
    await R.when(CQ.choose(blank, st.options, st.answer, { within: room }).promise);
    // (answered: the box melts into the answer, and the row is that wide from now on)
    row.eqText = st.ask.replace("□", st.answer);
    row.box = null;
    if (st.final) {
      // x found, the last answer of the set: praise, over a shower of confetti from the answer (the
      // learning-section skill; CQ.choose has already chimed it right)
      row.classList.add("final");
      const c = CQ.centerOf(row);
      CQ.fx.confetti(CQ.ui.layer, c ? c.x : 1300, c ? c.y : 420, 44);
      CQ.audio.play("confetti");
    }
    await R.wait(500);
    return row;
  }
  // A step's taps (st.take: { side, crowns | coins }): the line asks for them ("Tap a crown on the left-hand
  // side to remove it.", "Tap 2 coins on the left-hand side."), those things glow and pulse, and once it has
  // been said the child taps them off (tapOff). The left pan first: the balance tips towards the right as
  // they go, and the step's row is written, its left side only, with its mark (− x, − 2); the = and the
  // right side wait unseen in their places (review of 2026-12-10: "Till we remove from the right side do not
  // show = 11"). Then the right pan's: the balance is level again, and the row's = and right side, with its
  // mark, are written in. As in Part 1's Levels 8–9 (asked 2026-12-04: "which type of animation and
  // transition you are using in part 1. Same use in this game"), each side's mark, once it is in, strikes
  // through what it cancels and they fade back (+ 2 − 2; x + and − x: CQ.eqBoard.cancel).
  async function tapStep(st) {
    const b = CQ.balance;
    const eb = CQ.eqBoard;
    const side = st.take.side;
    const type = st.take.crowns ? "crown" : "coin";
    const things = lastOf(side, type, st.take.crowns || st.take.coins);
    b.clearGlow();
    CQ.lit.off();
    // they glow and pulse from the words that name them ("a crown", "2 coins": st.takeOn) till they are off
    // (asked 2026-12-04: "highlight it properly and with pulse effect… so they can understand what should be
    // removed"; until then they glowed softly from before the line, like any lit crown)
    const text = CQ.T(st.say);
    const said = say(st.say, { advance: "auto", pause: 150 });
    // the other pan fades back on the words naming this one ("the left-hand side": aboutOn) till they are
    // off (asked 2026-12-08: "when talking about another side then fade another side"); both are back as the
    // balance tips, or comes level again, so that is seen in full
    const aside = R.when(untilSaid(text, st.aboutOn)).then(() => b.onlySide(side));
    await R.when(untilSaid(text, st.takeOn));
    things.forEach((it) => it.el.classList.add("p2-take"));
    await Promise.all([said, aside]);
    await tapOff(side, type, things);
    b.onlySide(null);
    b.evaluate(); // (it tips, or comes level again)
    if (side === "left" && st.row) {
      await R.when(eb.set(st.row, { hold: true }));
      await R.when(eb.cancel("left"));
      await R.wait(500);
      return;
    }
    if (eb.held()) {
      await R.when(eb.writeHeld());
      await R.when(eb.cancel("right"));
    }
    await R.wait(700); // (the beam swings back to level meanwhile)
  }
  // The steps of a balance's solving (content.js, levels: solve), each mark on the words that name it (the
  // learning-section skill: "a mark lands as the line that names it is said, never a beat earlier"; "one
  // thing at a time"): what the line is about lights up (glowOn), things are counted (countOn), its row of
  // working is written (rowOn), both sides are shared into two groups (groupsOn, the right pan on
  // groupsRightOn; the row's left side with the left pan's groups, its = and right side with the right
  // pan's), the level beam lights up (beamOn). Each beat waits for its own words and nothing else.
  // What a step lights goes off as the step ends. A tap step (tapStep) waits for the child.
  async function solveOnBalance(steps) {
    const eb = CQ.eqBoard;
    const b = CQ.balance;
    for (const st of steps) {
      await newStep();
      // (a new line: the marks of the one before go plain, the − 2 of 10 − 2 too, which nothing struck
      // through; only what this line is about is lit: review of 2026-12-11, "2 should not be highlighted
      // here", "when the statement changes, remove that highlight")
      eb.unmark();
      if (st.ask) {
        await askOnBoard(st);
        if (st.keepOne) await keepOneGroup();
        continue;
      }
      if (st.take) {
        await tapStep(st);
        continue;
      }
      const text = CQ.T(st.say);
      const said = say(st.say, { advance: "auto", pause: 450 });
      const on = (str) => R.when(untilSaid(text, str)); // (no words: as the voice begins the line)
      const beats = [said];
      const beat = (str, fn) => beats.push(on(str).then(fn));
      // (the working done with goes, but for x = …: "Retain only x = 4 on the right. Fade out the previous
      // calculation steps.")
      if (st.onlyX) beats.push(R.when(eb.keep([eb.el.lastElementChild])));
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
      // (a row the pans are shared for, 2x ÷ 2 = 8 ÷ 2, is written with them: groups, below)
      if (st.row && !st.groups) beat(st.rowOn, () => R.when(eb.set(st.row)));
      if (st.beamOn) beat(st.beamOn, beamLit);
      // a line about one pan ("There are still 2 coins on the left side."): the other one fades back
      if (st.about) beat(st.aboutOn, () => b.onlySide(st.about));
      // what the line names in the working lights up as it is said (in the newest row, or the equation's)
      if (st.lit) beats.push(CQ.lit.along(text, st.lit, (w) => (w === "eq" ? eb.el.firstElementChild : eb.el.lastElementChild)));
      // Both pans shared into groups, and the step's row follows them, as it follows the taps (tapStep): its
      // left side, 2x ÷ 2, once the left pan is in its two groups; its = and right side, = 8 ÷ 2, only once
      // the right pan is (review of 2026-12-10, "Till we remove from the right side do not show = 11",
      // asked again 2026-12-15: "jab tk dono side remove na ho = ke baad wala na aae"; until then the whole
      // row was written on "Divide both", before either pan was shared)
      if (st.groups)
        beat(st.groupsOn, () => {
          b.clearGlow();
          const half = st.row ? (side) => R.when(side === SIDES[0] ? eb.set(st.row, { hold: true }) : eb.writeHeld()) : null;
          return makeGroups(st.groupsRightOn ? () => on(st.groupsRightOn) : null, half);
        });
      await Promise.all(beats);
      b.clearGlow();
      b.onlySide(null);
      b.beam.classList.remove("eq-lit");
      CQ.lit.off();
      if (st.row) eb.unmark(); // (its − x / ÷ 2 marks back to plain as its line ends: QA of 2026-12-08)
    }
  }
  // Every crown on the pans makes way for x's worth of coins, all at once (review of 2026-12-04: "Highlight
  // both values and simultaneously replace each crown with four coins"; Balance 3: "replace each crown with
  // the corresponding number of coins"): the crowns shrink away, and v coins come out of where each one
  // stood into the pan's rows of coins, the coins already there gliding to make room. The beam is left as
  // it is (the caller says how the balance is).
  async function crownsToCoins(v) {
    const b = CQ.balance;
    const still = CQ.motion.reduced;
    const crowns = SIDES.reduce((a, s) => a.concat(onPan(s, "crown")), []);
    if (!crowns.length) return;
    await R.when(
      Promise.all(crowns.map((it) => CQ.anim(it.el, still ? [{ opacity: 0 }] : [{ opacity: 0, scale: "0.5" }], { duration: 240, easing: CQ.EASE.in, essential: true })))
    );
    const was = new Map(SIDES.reduce((a, s) => a.concat(b.items[s].map((it) => [it, { x: it.x, y: it.y }])), []));
    const from = new Map();
    SIDES.forEach((s) => {
      onPan(s, "crown").forEach((cr) => {
        b.items[s].splice(b.items[s].indexOf(cr), 1);
        cr.el.remove();
        for (let i = 0; i < v; i++) {
          const it = b.makeItem({ type: "coin", slot: "extra" });
          b.items[s].push(it);
          b.sides[s].items.appendChild(it.el);
          from.set(it, { x: cr.x, y: cr.y - cr.h / 2 + it.h / 2, i });
        }
      });
      b.layout(s);
    });
    CQ.audio.play("ui.swoosh");
    SIDES.forEach((s) =>
      b.items[s].forEach((it) => {
        const p = was.get(it);
        if (p && (p.x !== it.x || p.y !== it.y))
          return CQ.anim(it.el, [{ translate: `${p.x - it.x}px ${p.y - it.y}px` }, { translate: "0px 0px" }], { duration: 520, easing: CQ.EASE.out, keep: false });
        const f = from.get(it);
        if (!f) return;
        const kf = still
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { opacity: 0, translate: `${f.x - it.x}px ${f.y - it.y}px`, scale: "0.5" },
              { opacity: 1, translate: "0px 0px", scale: "1" },
            ];
        CQ.anim(it.el, kf, { duration: 560, delay: f.i * 45, easing: CQ.EASE.out, keep: false });
      })
    );
    if (!CQ.ff.on) for (let i = 0; i < Math.min(v, 6); i++) setTimeout(() => CQ.audio.play("coin.clink", { index: i + 3, volume: 0.45 }), 120 + i * 70);
    await R.wait(560 + v * 45);
  }
  // The rows a balance's board will hold, list by list, as CQ.eqBoard.fit takes them ([text, final, side,
  // lead, box]): its solve's (the equation, each step's row, each blank its Choose box as wide as its
  // widest answer, x = □ with that answer in) and its check's for each value tried (vs; the equation, LHS and RHS each with its box, x = v if
  // it is said), so the board is sized once for all of them (CQ.eqBoard.plan: one size, review of
  // 2026-12-11), the check's rows at the board's size like the rest (2026-12-15)
  function boardRows(L, vs) {
    const lists = [];
    if (L.solve) {
      const rows = [[L.eq, false, null, false]];
      L.solve.forEach((st) => {
        if (st.row) rows.push([st.row, false, null, false]);
        // (x = □ as it ends, big and green, its box gone: wider than it is while asked)
        if (st.ask) rows.push(st.final ? [st.ask.replace("□", widest(st.options)), true, null, false] : [st.ask, false, null, false, st.options]);
      });
      lists.push(rows);
    }
    (vs || [L.crown]).forEach((v) => {
      // (each side with its Choose box and the answers it is asked with, as checkOnBalance)
      const side = (sd) => {
        const text = CQ.fmt(L.check[sd], { v });
        const options = ((L.check.options && L.check.options[v]) || {})[sd] || [sideValue(text) || "00"];
        return [text, false, sd, false, options];
      };
      const rows = [[L.eq, false, null, false], side("lhs"), side("rhs")];
      if (L.check.sol) rows.push([`x = ${v}`, true, null, true]);
      lists.push(rows);
    });
    return lists;
  }
  // A side's value, from its row (LHS = 3 × 4 + 2 = □: 3 × 4 + 2 = 14)
  function sideValue(text) {
    const m = /=\s*(.*?)\s*=\s*□/.exec(text);
    const expr = (m ? m[1] : "").replace(/×/g, "*").replace(/−/g, "-").replace(/÷/g, "/");
    if (!/^[\d\s+\-*/().]+$/.test(expr)) return "";
    try {
      return String(Function(`"use strict"; return (${expr});`)());
    } catch (e) {
      return "";
    }
  }
  // The check, x put back in (review of 2026-12-04), each line its own screen, each mark on its words:
  // "Let's check if x = 4 is correct." (k.say; Balance 3: "Let's check if your chosen value balances both
  // sides.", review of 2026-12-10): the balance as it began comes back, and the equation by itself (Balance
  // 3: the working opens beside the balance for it); "Find the value of the left-hand side.": the left pan
  // lit, LHS = (3 × 4) + 2 = □ written, its blank a Choose box (Part 1's check, the side's own colour); the
  // same for the right-hand side. Balances 1 and 2 then go on: "The left-hand side is 14.", that row and its
  // pan lit; "The right-hand side is 14."; "Both sides are equal!": both lit, and every crown made four coins
  // at once; "The balance is still level.": the beam lit; "So, x = 4 is the solution!": x = 4 written in
  // green and lit, at the left like the rows over it. Balance 3 (the child's bar, v): the crowns made v
  // coins once both sides are worked out, then equal (the balance stays level) or tipped (it tips, on
  // "tipped"). Resolves with true when both sides are equal.
  async function checkOnBalance(L, v) {
    const b = CQ.balance;
    const eb = CQ.eqBoard;
    const k = L.check;
    const fill = (s) => CQ.fmt(s, { v });
    if (k.say) {
      await newStep();
      const said = say(k.say, { advance: "auto", pause: 300 });
      // the balance as it began (its crowns and coins back), then the working done with fades away (or the
      // working opens beside the balance) and the equation is written by itself
      const asBegan = SIDES.every((s) => onPan(s, "crown").length === L.pans[s].crowns && onPan(s, "coin").length === L.pans[s].coins);
      if (!asBegan) await swapPans(() => setPans(L));
      await R.when(eb.isOpen ? eb.clear() : eb.open());
      await R.when(eb.show(L.eq));
      await said;
    } else {
      if (!eb.isOpen) await R.when(eb.open());
      await R.when(eb.show(L.eq));
    }
    // each side: its pan lit, its row written as the line names it, then its blank chosen
    const rows = {};
    for (const [sd, pan] of [
      ["lhs", "left"],
      ["rhs", "right"],
    ]) {
      const id = sd === "lhs" ? "findLhs" : "findRhs";
      await newStep();
      const t = CQ.T(id);
      say(id, { advance: "none" }); // (it stays up while the child chooses)
      await R.when(untilSaid(t, sd === "lhs" ? "left-hand side" : "right-hand side"));
      b.glowSides(true, pan);
      b.onlySide(pan); // (the other pan fades back meanwhile)
      const text = fill(k[sd]);
      const options = ((k.options && k.options[v]) || {})[sd] || [sideValue(text)];
      rows[sd] = await askOnBoard({ ask: text, side: sd, options, answer: sideValue(text), keepCaption: true });
      // (found: its row plain and its pan's light out, both pans back, the next line naming the other side;
      // review of 2026-12-11, "Once we found LHS, this should not be highlighted. Do this throughout")
      rows[sd].classList.remove("lit");
      b.glowSides(false);
      b.onlySide(null);
    }
    const lhs = Number(sideValue(fill(k.lhs)));
    const equal = lhs === Number(sideValue(fill(k.rhs)));
    const light = (sd) => {
      eb.el.querySelectorAll(".eb-row.side").forEach((r) => {
        r.classList.toggle("lit", r === rows[sd]);
        r.classList.toggle("faded", r !== rows[sd]);
      });
      b.glowSides(true, sd === "lhs" ? "left" : "right");
      b.onlySide(sd === "lhs" ? "left" : "right");
    };
    const unlight = () => {
      eb.el.querySelectorAll(".eb-row.side").forEach((r) => r.classList.remove("lit", "faded"));
      b.glowSides(false);
      b.onlySide(null);
    };
    if (k.lhsIs) {
      for (const [sd, id] of [
        ["lhs", k.lhsIs],
        ["rhs", k.rhsIs],
      ]) {
        await newStep();
        const t = CQ.T(id);
        const said = say(id, { advance: "auto", pause: 200 });
        await R.when(untilSaid(t, sd === "lhs" ? "left-hand side" : "right-hand side"));
        light(sd);
        await said;
        unlight(); // (said: plain again)
      }
      // "Both sides are equal!": both lit, and the crowns made coins, all at once
      await newStep();
      const t = CQ.T("bothEqual");
      const said = say("bothEqual", { advance: "auto", pause: 200 });
      await R.when(untilSaid(t, "Both sides"));
      b.onlySide(null);
      eb.lightSides(true);
      b.glowSides(true);
      await R.when(crownsToCoins(v));
      b.evaluate();
      await said;
      b.glowSides(false);
      eb.lightSides(false);
      // "The balance is still level.": the beam lit
      await newStep();
      const t2 = CQ.T("stillLevel");
      const said2 = say("stillLevel", { advance: "auto", pause: 200 });
      await R.when(untilSaid(t2, "still level"));
      beamLit();
      await said2;
      b.beam.classList.remove("eq-lit");
      // "So, x = 4 is the solution!": x = 4, in green, lit as it is said, starting at the left as the LHS
      // and RHS over it do (review of 2026-12-10: "Correct the alignment")
      await newStep();
      const t3 = CQ.T(k.sol);
      const said3 = say(k.sol, { advance: "auto", pause: 600 });
      await R.when(untilSaid(t3, "x ="));
      const solving = eb.set(`x = ${v}`, { final: true, lead: true });
      const solRow = eb.el.lastElementChild;
      CQ.lit.on([solRow]);
      await R.when(solving);
      const sc = CQ.centerOf(solRow.firstElementChild || solRow); // (from the answer itself, not its row's width)
      CQ.fx.confetti(CQ.ui.layer, sc.x, sc.y, 30);
      CQ.audio.play("correct");
      await said3;
      CQ.lit.off();
      return true;
    }
    // Balance 3: the crowns made coins, then how the balance is
    await newStep();
    await R.wait(300);
    await R.when(crownsToCoins(v));
    await R.wait(250);
    const id = equal ? k.equal : k.tipped;
    const t = CQ.T(id);
    const said = say(id, { advance: equal ? "auto" : "none", pause: 300 });
    if (equal) {
      await R.when(untilSaid(t, "Both sides"));
      eb.lightSides(true);
      b.glowSides(true);
      await R.when(untilSaid(t, "level"));
      b.evaluate();
      beamLit();
      await said;
      b.glowSides(false);
      eb.lightSides(false);
      b.beam.classList.remove("eq-lit");
    } else {
      await R.when(untilSaid(t, k.tipOn));
      b.evaluate(); // (it tips, the heavier pan down)
      CQ.answer.wrong(null);
      await R.when(CQ.turn.quiet());
      await R.wait(2600); // (a good look at the tipped balance before the bar goes back)
    }
    return equal;
  }
  // Back to the scene: the crowns back on the pans, the working gone, the view back out.
  async function backToScene(L) {
    await swapPans(() => setPans(L));
    CQ.balance.setSign(L.eq);
    await R.when(CQ.eqBoard.close());
  }
  // "Give Zippy the 4-unit bar." (Balances 1 and 2; review of 2026-12-04): the bars come onto their stands
  // one by one as the line begins; on "4-unit bar" the 3 and the 5 fade and the 4 glows, the only one that
  // can be given. Zippy catches it and swaps it for a crown by himself, as in Part 1 ("Automate the swap"),
  // and collects the crown.
  async function giveAndSwap(L) {
    await newStep();
    const v = L.crown;
    const q = CQ.T(L.give);
    onSaid(q, "Give Zippy", showBars);
    onSaid(q, `${v}-unit bar`, () => {
      CQ.bars.list.forEach((bar) => bar.value !== v && [bar.slot, bar.ped].forEach((e) => e.classList.add("p2-faded")));
      CQ.bars.glow(v, true);
      // the bar and Zippy, who is given it, and the balance stay bright; Grumble and the jungle fade back
      // till the bar is given (asked 2026-12-08: "when talking about another side then fade another side")
      const bar = CQ.bars.get(v);
      look(() => (bar ? [bar.slot, bar.ped] : []).concat(CQ.zippy.rig), { quiet: true });
    });
    say(L.give, { advance: "none" });
    await swapGiven(L, await giveBar([v]), { firstTry: true });
  }
  // A moment with the bar in his hands after the catch (so the child sees which bar he got), then the swap:
  // he takes the first crown on the left pan for it, and collects it.
  async function swapGiven(L, v, o) {
    CQ.focus.off();
    CQ.balance.counting = false;
    CQ.balance.clearCounts();
    CQ.caption.hide();
    await R.wait(450);
    const { d } = await swapOnPan(v);
    if (d !== 0) return;
    CQ.Give.useHeld();
    await newStep();
    await celebrate(L, o);
  }
  // The two labels under the pans, "3x + 2" and "x + 10", come together at the right as the equation
  // (review of 2026-12-04: "Smoothly shift the balance to the left and bring the two expressions together
  // on the right. Reveal the equal sign to form the equation"): the balance glides to the left, the jungle
  // still behind it (the dark comes with the next line), then the two labels fly over to where the
  // equation's two sides stand, growing to its size, and its = comes in between them as the voice says it
  // (text: the line; "3x + 2 =", its words).
  async function joinLabels(names, eq, text, eqOn) {
    const eb = CQ.eqBoard;
    await R.when(eb.open({ dark: false }));
    const row = await eb.show(eq, { instant: true });
    const parts = [row.querySelector(".eb-l"), row.querySelector(".eb-r")];
    const sign = row.querySelector(".eb-eq");
    CQ.hideNow(sign);
    const k = CQ.stage.scale || 1;
    CQ.audio.play("ui.swoosh");
    const flights = parts.map((p, i) => {
      const a = names[i].getBoundingClientRect();
      const r = p.getBoundingClientRect();
      const s = a.height / (r.height || 1);
      const dx = (a.left + a.width / 2 - (r.left + r.width / 2)) / k;
      const dy = (a.top + a.height / 2 - (r.top + r.height / 2)) / k;
      names[i].style.visibility = "hidden";
      return CQ.anim(p, [{ transform: `translate(${dx}px, ${dy}px) scale(${s})` }, { transform: "translate(0px, 0px) scale(1)" }], {
        duration: 900,
        easing: CQ.EASE.inOut,
        keep: false,
        essential: true,
      });
    });
    CQ.lit.on(parts); // (both sides lit as they come together)
    await R.when(Promise.all(flights));
    names.forEach((n) => n.remove());
    await R.when(untilSaid(text, eqOn));
    sign.style.opacity = "";
    CQ.audio.play("ui.pop");
    CQ.lit.on([sign]);
    await R.when(CQ.anim(sign, CQ.motion.reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1)" }], { duration: 380, easing: CQ.EASE.back, keep: false, essential: true }));
  }

  // Balance 1: the balance talked through (the opening's fifth screen first), written as an equation as
  // the two sides come together, solved by taking the same off both pans, checked, and swapped.
  async function runB1() {
    const L = LV().B1;
    CQ.eqBoard.planned = boardRows(L); // (one size for its working and its check)
    const z = CQ.zippy;
    const b = CQ.balance;
    // just below a pan, a little out from the middle, so its words stand clear of the leaves at the post's foot
    const under = (side) => ({ x: b.ends[side].x + (side === "left" ? -28 : 28), y: b.ends[side].y + CQ.BAL.PAN_BOTTOM * CQ.BAL.S + 50 });
    const isCrown = (it) => it.type === "crown";
    const isCoin = (it) => it.type === "coin";
    // A label in parts, built under a pan with the voice (partLabel): "3x", then "+ 2"
    const labelIn = (side, parts, cls) =>
      partLabel((html) => {
        const p = under(side);
        return worldLabel(html, p.x, p.y, cls);
      }, parts);
    const allParts = (e) => e.querySelectorAll(".wl-part");
    z.pose("curious");
    const view = CQ.camera.to(LEARN_VIEW.x, LEARN_VIEW.y, LEARN_VIEW.z, 1100);
    // 5. "There are crowns on both sides!": the balance, the rest of the scene calm behind it from the
    // line's start (as it was as the intro ended: no flash of a sharp Grumble between the two); all four
    // crowns glow gently, together, on "crowns"
    look(() => []);
    const t1 = CQ.T("b1L1");
    const said1 = say("b1L1");
    await R.when(untilSaid(t1, "crowns"));
    SIDES.forEach((s) => b.glowItems(s, isCrown));
    await said1;
    await R.when(view);
    b.clearGlow();
    // "All crowns have the same mass. Let's call it x.": the crowns light up one after another on "All
    // crowns"; on "x" an x comes over every crown, one after another ("Show x above all crowns"), lit as
    // it is named
    await newStep();
    const t2 = CQ.T("b1L2");
    const said2 = say("b1L2");
    await R.when(untilSaid(t2, "All crowns"));
    await oneByOne(crownsOn(), lightUp, CQ.PACE.each);
    await R.when(untilSaid(t2, "call it x"));
    b.clearGlow();
    const xTags = [];
    await oneByOne(
      crownsOn(),
      (it) => {
        // (right over its crown, whatever rope runs behind it: the label's dark outline keeps it clear)
        const tag = tagUnder(CQ.rich("x"), it, -(it.h * CQ.BAL.S) / 2 - 30, "xlabel small");
        xTags.push(tag);
        CQ.lit.on(xTags.map((e) => e.querySelector(".v")));
      },
      CQ.PACE.each
    );
    await said2;
    CQ.lit.off(); // (the x's stay over their crowns, plain)
    // "Each coin has a mass of 1 unit.": the coins light up where they are (none lifted or made bigger,
    // review of 2026-12-04: "this could make it appear that a coin has been removed"; no "1 unit" tag: each
    // coin shows its 1)
    await newStep();
    const t3 = CQ.T("b1L3");
    const said3 = say("b1L3");
    await R.when(untilSaid(t3, "Each coin"));
    SIDES.forEach((s) => b.glowItems(s, isCoin));
    CQ.audio.play("coin.clink", { index: 3, volume: 0.6 });
    await said3;
    b.clearGlow();
    // "Together, the 3 crowns and 2 coins have a mass of 3x + 2 units.": the x's go; the three crowns
    // light up and 3x comes under the pan, then the two coins and + 2 beside it; on "3x + 2" all of it lit
    const names = [];
    await newStep();
    const t5 = CQ.T("b1L5");
    const said5 = say("b1L5");
    await R.when(untilSaid(t5, "3 crowns"));
    xTags.forEach(removeLabel);
    b.onlySide("left"); // (the right pan fades back while the left one is talked about)
    b.glowItems("left", isCrown);
    names[0] = labelIn("left", ["3x", "+ 2"], "xlabel");
    names[0].light(0);
    await R.when(untilSaid(t5, "2 coins"));
    b.clearGlow();
    b.glowItems("left", isCoin);
    names[0].more();
    names[0].light(1);
    await R.when(untilSaid(t5, "3x + 2"));
    b.clearGlow();
    CQ.lit.on(allParts(names[0]));
    await said5;
    CQ.lit.off();
    b.onlySide(null);
    // "On this side, 1 crown and 10 coins make x + 10.": the right pan lit on "this side", the left one
    // and its 3x + 2 faded back (review of 2026-12-10: "Fade the left side", the pan and its words ringed
    // together); its crown and x on "1 crown", its ten coins counted and + 10 on "10 coins"; all of it lit
    // on "x + 10"
    await newStep();
    const t6 = CQ.T("b1L6");
    const said6 = say("b1L6");
    await R.when(untilSaid(t6, "this side"));
    b.onlySide("right"); // (and now the left one, while the right one is)
    CQ.anim(names[0], [{ opacity: 0.3 }], { duration: 400, easing: CQ.EASE.in });
    b.glowSides(true, "right");
    await R.when(untilSaid(t6, "1 crown"));
    b.glowSides(false);
    b.glowItems("right", isCrown);
    names[1] = labelIn("right", ["x", "+ 10"], "xlabel");
    names[1].light(0);
    await R.when(untilSaid(t6, "10 coins"));
    b.clearGlow();
    names[1].more();
    names[1].light(1);
    await oneByOne(onPan("right", "coin"), lightUp, CQ.PACE.count);
    await R.when(untilSaid(t6, "x + 10"));
    b.clearGlow();
    CQ.lit.on(allParts(names[1]));
    await said6;
    CQ.lit.off();
    b.onlySide(null);
    CQ.anim(names[0], [{ opacity: 1 }], { duration: 400, easing: CQ.EASE.out });
    // "Since the balance is level, 3x + 2 = x + 10." (one line since the review of 2026-12-04): the level
    // beam lit on "level"; both sides lit on "3x + 2"; then the balance glides to the left and the two come
    // together at the right, the = between them as it is said
    await newStep();
    const t7 = CQ.T("b1L7");
    const said7 = say("b1L7", { hold: 1200 });
    look(() => []);
    await R.when(untilSaid(t7, "is level"));
    beamLit();
    await R.when(untilSaid(t7, "3x + 2"));
    CQ.lit.on([...allParts(names[0]), ...allParts(names[1])]);
    await R.wait(450);
    look(null);
    b.beam.classList.remove("eq-lit");
    z.pose("idle");
    await joinLabels(names, L.eq, t7, "3x + 2 =");
    await said7;
    CQ.lit.off();
    // "Let's find x to help Zippy swap!": the jungle fades to dark, slowly, as it is said, the balance
    // staying bright (the dark back since 2026-12-09, after a day of a light, uncluttered scene there);
    // x lit in both sides of the equation on "find x"
    await newStep();
    const t9 = CQ.T("b1L9");
    const said9 = say("b1L9");
    CQ.eqBoard.darken(true);
    await R.when(untilSaid(t9, "find x"));
    CQ.lit.on(CQ.lit.find(CQ.eqBoard.el.firstElementChild, "x"));
    await said9;
    await R.wait(300);
    CQ.lit.off();
    await solveOnBalance(L.solve);
    await checkOnBalance(L, L.crown);
    await backToScene(L);
    await giveAndSwap(L);
  }
  // Balance 2: the equation beside the balance from its first line on, solved by taking the same off both
  // pans, checked, and swapped. "Another balance!": the balance, the rest of the scene calm behind it;
  // "…this crown's mass?": its crowns light up one after another; then the balance goes to the left and its
  // equation is written beside it.
  async function runB2() {
    const L = LV().B2;
    const eb = CQ.eqBoard;
    eb.planned = boardRows(L); // (one size for its working and its check)
    const b = CQ.balance;
    const t = CQ.T(L.intro);
    const said = say(L.intro);
    await R.when(untilSaid(t, "Another balance"));
    look(() => []);
    await R.when(untilSaid(t, "this crown's"));
    await oneByOne(crownsOn(), lightUp, CQ.PACE.each);
    await said;
    b.clearGlow();
    look(null);
    await R.when(eb.open());
    await R.when(eb.show(L.eq));
    await solveOnBalance(L.solve);
    await checkOnBalance(L, L.crown);
    await backToScene(L);
    await giveAndSwap(L);
  }
  // Balance 3: the child tries a bar, and checks it as in Part 1 (review of 2026-12-04: "The verification
  // should not be automated"). "Another crown! Choose a gold bar to swap for it." (review of 2026-12-10;
  // its equation is no longer written over the balance: "Remove equation"): the balance in view, the rest of
  // the scene calm behind it, on "Another crown"; the bars come onto their stands on "gold bar"; the child
  // gives Zippy any bar; beside the balance each side is worked out with that value (checkOnBalance), the
  // crowns kept until both are, then made coins. Equal: the balance is level, and Zippy swaps the bar for a
  // crown. Tipped: "Try another value.", he hands the bar back (Tried) and the child chooses again.
  async function runB3() {
    const L = LV().B3;
    CQ.eqBoard.planned = boardRows(L, L.bars); // (one size for its check, whichever bar is tried)
    const t = CQ.T(L.intro);
    onSaid(t, L.introOn, () => look(() => []));
    onSaid(t, L.barsOn, () => {
      showBars();
      askBars();
    });
    say(L.intro, { advance: "none" });
    let misses = 0;
    for (;;) {
      const v = await giveBar(L.bars.filter((x) => CQ.bars.get(x).state !== "tried"), L.crown);
      CQ.focus.off();
      CQ.track("answer", { level: L.n, bar: v, try: misses + 1 });
      await R.wait(400);
      const equal = await checkOnBalance(L, v);
      await backToScene(L);
      if (equal) return swapGiven(L, v, { firstTry: misses === 0 });
      misses++;
      CQ.track("hint_shown", { level: L.n, tier: misses });
      await tossTried(v);
      await newStep(); // (the next try: a step of its own)
      askBars();
    }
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
    Q6: () => CQ.activityCarts(),
    Q7: () => CQ.activityTargets(),
    Q8: () => CQ.activityChest(),
    Q9: () => CQ.activityRace(),
    finale: runFinale,
  };
  CQ.flow.ORDER = ORDER;
  // the screen the story goes on to after id (one it passes by, SHOW_ONLY, passed by): a word problem hands
  // its screen to it (js/carts.js, handOn)
  CQ.flow.after = (id) => {
    let i = ORDER.indexOf(id) + 1;
    while (i < ORDER.length - 1 && SHOW_ONLY.includes(ORDER[i])) i++;
    return ORDER[i] || "finale";
  };
  CQ.flow.SHOW_ONLY = SHOW_ONLY; // (the screens list leaves them out, unless ?qa=1: js/ui.js, CQ.nav)
})();
