/*
 * Zippy's Crown Quest, Part 2: Q7, Zippy's target game. A word problem after the delivery carts (storyboard
 * "Zippy's target game", 9 panels, 2026-12-08): Zippy scores x + 2 points in each of 3 rounds, and his final
 * score is x + 1 points. The child picks the equation that says they are the same, 3(x + 2) = x + 1, and
 * solves it: x = −5/2. Its screens and numbers are in js/content.js (targets, with notes on each screen), its
 * words in locales/locales.json (q7…), its place in the story in js/flow.js.
 * It is built from Q6's pieces (js/carts.js, CQ.wordKit): pictures placed and moved, Zippy's poses and his
 * thought, the castle in the bands, the rooms of working and their Choose boxes, the equation worked through
 * together, the hand-over to what comes next. Every beat waits through CQ.run, and each line or turn of the
 * child's is a step of its own (Back and Next: js/flow.js, CQ.beats). Motion is transform and opacity only:
 * things ease out as they come and ease in as they go, and with reduced motion they fade where they stand.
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
  Object.entries(C().targets.art).forEach(([k, a]) => (window.IMAGES["q7" + k[0].toUpperCase() + k.slice(1)] = a));

  // ---- where things stand (stage px: x, y the top left; w the width, h a height)
  // (Everything stands between the torches, x 205 to 1715, clear of them and of their light: asked 2026-12-08,
  // "should not overlap with each other"; the buttons at the top corners have only the wall under them.)
  const AT = {
    zippy: { x: 326, y: 550, h: 440 }, // 1: Zippy at the left (never taller than 300 px: js/carts.js, ZIPPY_H)
    target: { x: 1090, y: 236, w: 600 }, // 1: the target on its stand, big, at the right
    card: [{ x: 205, y: 140 }, { x: 985, y: 140 }], // 2 on: the rounds card, the final score card (730 x 470: p2.css)
    zippySmall: { x: 250, y: 650, h: 420 }, // 3: under the rounds card
    think: { x: 690, y: 650 }, // 3: his thought, by his head
    cup: { x: 1167, y: 630, w: 366 }, // 6: the trophy, big, under the final score card
    zippyCheer: { x: 230, y: 610, h: 440 }, // 9: at the left, his head under the arrow's flight
    targetDone: { x: 1150, y: 240, w: 560 }, // 9: at the right
    bull: { x: 0.44, y: 0.4 }, // the bullseye, in the target's picture (its share of the width, the height)
    arrow: 420, // 9: the arrow's length
    // the rooms of the working: x, y, w, h, and the biggest its rows are drawn (max). Each leaves room under
    // its lowest Choose box for its tiles (123 px tall, 40 px under it: js/part2.js, CQ.choose).
    roomAsk: { x: 205, y: 650, w: 1510, h: 130, max: 84 }, // 4: the Choose box of the three equations
    panel: { x: 205, y: 634, w: 730, h: 250 }, // 5: the rounds' total, in its calculation panel under the rounds card
    roomEq: { x: 205, y: 790, w: 1510, h: 170, max: 110 }, // 6: the equation, made of the two scores
    roomAns: { x: 300, y: 130, w: 900, h: 330, max: 150 }, // 9: x, found, over Zippy
  };

  // ------------------------------------------------------------------ the scene
  // Everything is made at once, unseen (but the castle), and comes on the words that name it.
  function build(Q) {
    const A = Q.art;
    const root = CQ.el("div", "activity q6 q7", CQ.ui.overlay);
    const S = { root, art: A };
    CQ.el("div", "nb-dim", root); // (the dark behind the solve, under the castle: js/carts.js, darkBehind)
    S.bg = K.backdrop(A.castle, root);
    // the cards' lights (behind them), the cards
    S.cardGlow = [0, 1].map((i) => CQ.el("div", `q6-glow q7-card-glow q7-glow-${i}`, root));
    S.cards = [
      card(0, T("q7Rounds", { n: Q.rounds }), Array(Q.rounds).fill(A.target), T("q7EachRound"), T("q7Points", { v: Q.perRound }), root),
      card(1, T("q7Final"), [A.trophy], T("q7TotalScore"), T("q7Points", { v: Q.final }), root),
    ];
    // a veil over each card, for while the line is about the other one (as Q6's: the card recedes but stays
    // solid, the castle never showing through it)
    S.veils = [0, 1].map((i) => CQ.pos(CQ.el("div", "q6-veil q7-veil", root), AT.card[i].x - 4, AT.card[i].y - 4));
    // the target on its stand, the arrow, Zippy
    S.target = thing(A.target, "q7-target", root, T("q7Target"));
    K.put(S.target, AT.target);
    S.arrow = thing(A.arrow, "q7-arrow", root, null);
    S.zippy = thing(A.zippyTalk, "q6-zippy", root, C().names.zippy);
    S.zippy.pose = "zippyTalk";
    K.put(S.zippy, K.zAt(S.zippy, AT.zippy));
    // his thought: the 3 rounds = the final score?
    const th = (S.think = CQ.el("div", "q6-think q7-think", root));
    th.setAttribute("aria-hidden", "true");
    th.puffs = [CQ.el("i", "q6-puff p1", th), CQ.el("i", "q6-puff p2", th)];
    th.cloud = CQ.el("div", "q6-cloud", th);
    const three = CQ.el("span", "q7-three", th.cloud);
    for (let i = 0; i < Q.rounds; i++) K.pic(A.target, "", three);
    th.eq = CQ.el("span", "q6-eqs", th.cloud, "=");
    K.pic(A.trophy, "q7-mini-cup", th.cloud);
    CQ.el("span", "q6-qm", th.cloud, "?");
    const ta = K.thinkAt(S.zippy, AT.zippySmall, AT.think);
    CQ.pos(th, ta.x, ta.y);
    // the trophy, big, its plate to be written on (6)
    S.cup = thing(A.trophy, "q7-cup", root, T("q7Trophy"));
    S.cup.fs = 0.13; // (its words 0.13 px per px of its width: on its plate, in step with it)
    S.cup.plate = CQ.el("span", "q7-plate", S.cup, CQ.richEq(Q.final));
    K.put(S.cup, AT.cup);
    // the rounds' total's calculation panel (js/carts.js, wordKit.panel), and the equation's room
    S.panel = K.panel(root, AT.panel);
    K.panelPlan([S.panel], [[[Q.terms, "q7-terms p2-line"], ["□", "p2-line", Q.roundsChoices]]]); // (js/carts.js)
    S.rooms = { C: K.room(root, AT.roomAsk) };
    CQ.hideNow([...S.cards, S.target, S.arrow, S.zippy, th, S.cup, S.cup.plate]);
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
  // A card (2): its name on a pill, its pictures (the 3 rounds' targets, or the trophy), and what it says:
  // "Score in each round:", "x + 2 points"
  function card(i, name, pics, note, value, root) {
    const el = CQ.el("div", `q6-card q7-card q7-card-${i}`, root);
    el.nameEl = CQ.el("div", "q7-card-name", el);
    el.nameEl.textContent = name;
    const icons = CQ.el("div", "q7-icons", el);
    el.pics = pics.map((a) => {
      const w = CQ.el("span", "q7-ico", icons);
      CQ.el("i", "q6-glow", w); // (its light, behind it)
      K.pic(a, "", w);
      return w;
    });
    const words = CQ.el("div", "q7-words", el);
    el.note = CQ.el("div", "q7-note", words);
    el.note.textContent = note;
    el.val = CQ.el("div", "q7-val", words, CQ.richEq(value));
    // (screen readers: the card in one go)
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", [name, note, CQ.speakable(value)].join(", "));
    CQ.pos(el, AT.card[i].x, AT.card[i].y);
    return el;
  }
  // the light behind card i, and card i faded back, under its veil, while a line is about the other one
  const lightCard = (S, i, on) => S.cardGlow[i].classList.toggle("q6-on", !!on);
  const aside = (S, i, on) => S.veils[i].classList.toggle("q6-on", !!on);
  // one picture on a card lit (a little bigger, its light behind it), the one lit before put out
  function lightIco(S, el) {
    S.root.querySelectorAll(".q7-ico.q7-lit").forEach((e) => e !== el && e.classList.remove("q7-lit"));
    if (el) el.classList.add("q7-lit");
  }

  // ------------------------------------------------------------------ moves
  // A card comes (2): it opens, then its name, its pictures one by one, its words, its points.
  // (slow enough to follow, one thing at a time: K.TEMPO)
  async function cardIn(S, i) {
    const cd = S.cards[i];
    const TM = K.TEMPO;
    CQ.hideNow([cd.nameEl, ...cd.pics, cd.note, cd.val]);
    CQ.audio.play("scroll.open", { volume: 0.7 });
    await when(
      CQ.anim(cd, CQ.motion.reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "scale(.92)" }, { opacity: 1, transform: "scale(1)" }], {
        duration: 650,
        easing: CQ.EASE.out,
        essential: true,
      })
    );
    CQ.audio.play("ui.pop", { volume: 0.6 });
    await when(K.popIn(cd.nameEl, { from: 0.5, ms: 520 }));
    await wait(TM.beat);
    await K.oneByOne(
      cd.pics,
      (p) => {
        CQ.audio.play("ui.pop", { volume: 0.5 });
        K.popIn(p, { from: 0.4, dy: 30, ms: TM.in });
      },
      TM.apart
    );
    await wait(TM.look);
    for (const [k, el] of [cd.note, cd.val].entries()) {
      if (k) await wait(TM.look);
      if (k) CQ.audio.play("coin.clink", { index: 2 + i, volume: 0.55 });
      await when(
        CQ.anim(el, CQ.motion.reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "translateY(0px)" }], {
          duration: TM.in,
          easing: CQ.EASE.out,
          essential: true,
        })
      );
    }
    await wait(TM.look);
  }
  // The target stands up at g (1, 9), with a soft thud as its stand lands.
  async function standUp(el, g) {
    K.put(el, g);
    CQ.audio.play("ui.swoosh", { volume: 0.5 });
    await when(K.popIn(el, { dy: 140, from: 0.75, ms: 760 }));
    CQ.audio.play("bar.place", { volume: 0.6 });
  }
  // The arrow flies in from the left into the bullseye, its tip a little way into the board; the target
  // rocks back and the arrow quivers (reduced motion: it fades in where it lands).
  async function shoot(S) {
    const tg = S.target.g;
    const a = S.arrow;
    const w = AT.arrow;
    const tipX = tg.x + tg.w * AT.bull.x + w * 0.03;
    const tipY = tg.y + tg.h * AT.bull.y;
    K.put(a, { x: tipX - w, y: tipY - (w * a.k) / 2, w });
    CQ.audio.play("ui.swoosh");
    if (CQ.motion.reduced) {
      await when(K.fadeIn(a, 300));
      CQ.audio.play("bar.place", { volume: 0.7 });
      return;
    }
    await when(
      CQ.anim(a, [{ opacity: 1, transform: `translateX(${-(tipX + 60)}px)` }, { opacity: 1, transform: "translateX(0px)" }], {
        duration: 480,
        easing: "cubic-bezier(.25, .7, .55, 1)",
        essential: true,
      })
    );
    CQ.audio.play("bar.place", { volume: 0.7 });
    CQ.anim(S.target, [{ transform: "translateX(0px)" }, { transform: "translateX(7px)" }, { transform: "translateX(0px)" }], { duration: 260, easing: "ease-out", keep: false });
    await when(
      CQ.anim(a.pic, [{ transform: "rotate(0deg)" }, { transform: "rotate(-3deg)" }, { transform: "rotate(2deg)" }, { transform: "rotate(-1deg)" }, { transform: "rotate(0deg)" }], {
        duration: 520,
        easing: "ease-out",
        keep: false,
      })
    );
  }

  // ------------------------------------------------------------------ the story
  CQ.activityTargets = async function () {
    K = CQ.wordKit;
    const Q = C().targets;
    const on = Q.on;
    CQ.next.showNext(false);
    // the carts' castle, handed over (the child tapped Next on it): it goes as this one comes
    const handed = CQ.ui.overlay.querySelector(".activity.handover");
    if (handed) handed.classList.remove("handover");
    const S = build(Q);
    const rooms = S.rooms;
    // (the question bar's wider room: no Zippy on his vine at the top left)
    CQ.soft.set("activity", [], 0);
    CQ.zippy.setVisible(false);
    // behind the castle the jungle, blurred, with no balance, Grumble or bars, as behind the equations'
    // board: under the dark when the castle goes for the learning (2: js/carts.js, sceneAside)
    CQ.world.root.classList.add("eq-only");
    R().onCancel(() => S.band && S.band.remove()); // (a jump to another screen)
    if (handed) K.fadeOut(handed, 500).then(() => handed.remove());
    CQ.audio.play("ui.swoosh", { volume: 0.6 });
    K.castleBand(S, true);
    await when(CQ.anim(S.root, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: CQ.EASE.out, essential: true }));

    // ---- 1. The challenge: Zippy jumps in on "Zippy"; the target stands up on "target game"
    {
      const t = T("q7Challenge");
      const said = say("q7Challenge", { advance: "auto", pause: 500 });
      await untilSaid(t, on.zippy);
      CQ.audio.play("zippy.whee", { volume: 0.7 });
      K.zippyIn(S, AT.zippy, "zippyTalk");
      await untilSaid(t, on.target);
      await standUp(S.target, AT.target);
      await said;
    }

    // ---- 2. The scores: on "scores" Zippy and the target make way and the castle fades to the dark (the
    // learning begins: js/carts.js, sceneAside); the rounds card comes (its 3 targets one by one, then "Score
    // in each round: x + 2 points"), then the final score card. The screen stays a while after the line, to
    // read them.
    await newStep();
    {
      const t = T("q7Scores");
      const said = say("q7Scores", { advance: "hold", hold: 2400 });
      await untilSaid(t, on.scores);
      [S.zippy, S.target].forEach((e) => K.fadeOut(e, 380));
      K.sceneAside(S, K.castleBand);
      for (const i of [0, 1]) {
        if (i) await wait(K.TEMPO.side);
        await cardIn(S, i);
      }
      await said;
    }

    // ---- 3. The question: Zippy wonders. The rounds card lit on "3 rounds"; his thought, 3 targets =
    // trophy, on "same as", its = lit; the final score card lit on "final score". Then, a screen of its own
    // (review of 2026-12-11: one size of the question bar's words), "What is the value of x?": the x on
    // both cards lit on "value of x". One thing at a time.
    await newStep();
    {
      const t = T("q7Question");
      const said = say("q7Question", { advance: "auto", pause: 500 });
      await untilSaid(t);
      CQ.audio.play("zippy.hmm", { volume: 0.8 });
      K.zippyIn(S, AT.zippySmall, "zippyThink");
      await untilSaid(t, on.rounds);
      lightCard(S, 0, true);
      await untilSaid(t, on.same);
      lightCard(S, 0, false);
      await K.thinkIn(S);
      CQ.lit.on([S.think.eq]);
      await untilSaid(t, on.final);
      CQ.lit.off();
      lightCard(S, 1, true);
      await said;
      lightCard(S, 1, false);
    }
    await newStep();
    {
      const t = T("q7Question2");
      const said = say("q7Question2", { advance: "auto", pause: 700 });
      await untilSaid(t, on.x);
      CQ.lit.on(S.cards.reduce((a, cd) => a.concat(CQ.lit.find(cd.val, "x")), []));
      await said;
      CQ.lit.off();
    }

    // ---- 4. Write the equation: Zippy and his thought make way as the line begins; the line said, its
    // Choose box (the three equations), a first try
    await newStep();
    let eqRow = null; // (the equation's row, in the room C)
    {
      const t = T("q7Form");
      say("q7Form", { advance: "none" });
      await untilSaid(t);
      [S.zippy, S.think].forEach((e) => K.fadeOut(e, 380));
      await untilEnd("q7Form");
      const ch = await K.askRow(rooms.C, "□", Q.formChoices, Q.eq, { once: true, cls: "p2-eq" });
      const res = await when(ch.promise);
      if (res.ok) {
        eqRow = ch.row;
        await wait(700);
      } else {
        // ---- 5. Worked out together (as the storyboard: the box went red and shook its head). The final
        // score card fades back and the rounds card is lit on "3 rounds"
        CQ.track("hint_shown", { level: Q.id, tier: 1, step: "form" });
        await wait(600);
        await K.dropRows(rooms.C, [ch.row]);
        await newStep();
        {
          const t2 = T("q7RoundsHelp");
          const said = say("q7RoundsHelp", { advance: "auto", pause: 300 });
          await untilSaid(t2, on.rounds);
          aside(S, 1, true);
          lightCard(S, 0, true);
          await said;
          lightCard(S, 0, false);
        }
        // Under the card, in its calculation panel, (x + 2) for each round, written in one by one as its
        // target on the card is lit (each term takes 10 letters, 45 ms each: CQ.writeIn); a brace under all
        // three; under it, a Choose box of their total
        await newStep();
        CQ.caption.hide();
        const pics = S.cards[0].pics;
        await when(K.panelIn(S.panel));
        const writing = K.addRow(S.panel, Q.terms, "q7-terms p2-line");
        writing.catch(() => {}); // (a jump meanwhile: it is let go)
        for (const p of pics) {
          lightIco(S, p);
          await wait(650);
        }
        const terms = await writing;
        lightIco(S, null);
        const brace = CQ.el("span", "q7-brace", terms.cells[0]);
        CQ.audio.play("ui.swoosh", { volume: 0.5 });
        await when(
          CQ.anim(brace, CQ.motion.reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "scaleX(0.1)" }, { opacity: 1, transform: "scaleX(1)" }], {
            duration: 650,
            easing: CQ.EASE.out,
            essential: true,
          })
        );
        const ch2 = await K.askRow(S.panel, "□", Q.roundsChoices, Q.roundsTotal, { cls: "p2-line" });
        await when(ch2.promise);
        ch2.row.classList.add("final");
        await wait(700);

        // ---- 6. The final score: the rounds card fades back, the final score card lit on "final score"; on
        // "x + 1 points" the trophy comes under it, x + 1 written on its plate
        await newStep();
        const t3 = T("q7FinalHelp");
        const said3 = say("q7FinalHelp", { advance: "auto", pause: 400 });
        await untilSaid(t3, on.final);
        aside(S, 0, true);
        K.panelAside(S.panel, true); // (the rounds' panel fades back with its card)
        aside(S, 1, false);
        lightCard(S, 1, true);
        await untilSaid(t3, on.plate);
        lightCard(S, 1, false);
        CQ.audio.play("crown.sparkle", { volume: 0.6 });
        await when(K.popIn(S.cup, { dy: 60, from: 0.7, ms: 700 }));
        S.cup.plate.style.opacity = "";
        await wait(CQ.writeIn(S.cup.plate, 0, 85) + 300);
        await said3;
        // "So, the equation is 3(x + 2) = x + 1." (its own screen, as Q6's q6Same2: review of 2026-12-11, one
        // size of the question bar's words): as it begins, the rounds' working makes way (3(x + 2) stays); on
        // "equation is" the two scores fly together into the equation, and its = comes as it is said
        await newStep();
        const t4 = T("q7FinalHelp2");
        const said4 = say("q7FinalHelp2", { advance: "auto", pause: 600 });
        const total = ch2.row.querySelector(".p2-ans") || ch2.row.cells[0];
        await untilSaid(t4);
        K.panelAside(S.panel, false);
        await K.clearPanels([S.panel], [total]);
        await untilSaid(t4, on.equation);
        aside(S, 0, false);
        // the rounds' total flies in, then the = as it is said, then the final score from the trophy's plate
        // (the trophy goes as its score leaves it)
        eqRow = await K.formEquation(rooms.C, AT.roomEq, Q.eq, [total, S.cup.plate], {
          equals: untilSaid(t4, on.equals),
          left: () => K.dropPanel(S.panel), // (what it said is in the equation now)
          right: () => K.fadeOut(S.cup.pic, 500),
        });
        await said4;
        await wait(K.TEMPO.look);
        CQ.lit.off();
      }
    }

    // ---- 7. Find x: the cards go (the equation by itself on the dark, as in Q6; the castle has been away
    // since 2), the equation glides up and grows; x lit on "value of x"; the line said, a Choose box of x, a
    // first try
    await newStep();
    let solved = false;
    const W = rooms.C;
    {
      if (eqRow && eqRow.cells.length === 1) eqRow = K.asEquation(W, eqRow, Q.eq); // (chosen at 4: one piece until now)
      eqRow.classList.remove("p2-now", "p2-done");
      CQ.lit.off();
      [0, 1].forEach((i) => aside(S, i, false));
      await when(Promise.all([...S.cards, S.cup].map((e) => K.fadeOut(e, 550))));
      await when(K.sceneAside(S, K.castleBand, 700)); // (gone already, unless a jump came here)
      W.fixed = K.SIZE.hero; // (the equation by itself: one size in every word problem, js/carts.js)
      await K.moveRoom(W, K.SOLVE);
      await wait(K.TEMPO.beat);
      say("q7Solve", { advance: "none" });
      K.lightAlong("q7Solve", [{ on: on.valueX, what: "x" }], () => eqRow);
      await untilEnd("q7Solve");
      await K.litOff();
      const ch = await K.askRow(W, Q.ask, Q.xChoices, Q.x, { once: true, cls: "p2-eq" });
      const res = await when(ch.promise);
      if (res.ok) {
        // x found, the last answer of the set: confetti
        solved = true;
        ch.row.classList.add("final");
        const c = CQ.centerOf(ch.row.cells[2] || ch.row.cells[0]);
        CQ.fx.confetti(CQ.ui.layer, c ? c.x : 960, c ? c.y : 420, 44);
        CQ.audio.play("confetti");
        await wait(1000);
      } else {
        // ---- 8. Solved together, a row at a time, each row with a blank a Choose box
        CQ.track("hint_shown", { level: Q.id, tier: 1, step: "solve" });
        await wait(600);
        await K.dropRows(W, [ch.row]);
        await newStep();
        const tog = say("q7Together", { advance: "auto", pause: 300 });
        await K.resize(W, K.workSize(W, Q.solve)); // (the equation glides to the working's size as the line is said)
        await when(tog);
        await K.solveSteps(W, Q.solve);
        solved = true;
        await wait(700);
      }
    }

    // ---- 9. The conclusion: the working goes but x = −5/2, which glides up over where Zippy will be, and
    // the castle comes back; Zippy jumps in cheering and the target stands up as the line begins; its x lit
    // on "value of x", the answer on "x is"; then the arrow flies into the bullseye and the crown is won
    await newStep();
    if (solved) {
      CQ.caption.hide();
      CQ.lit.off();
      const rows = K.rowsOf(W);
      const last = rows[rows.length - 1];
      await K.dropRows(W, rows.slice(0, -1));
      last.classList.remove("p2-now", "p2-done");
      last.classList.add("final");
      W.fixed = 0; // (x found: as big as its room over Zippy lets it be)
      await when(Promise.all([K.sceneBack(S, K.castleBand, 700), K.moveRoom(W, AT.roomAns)]));
      const t = T("q7Done");
      const said = say("q7Done", { advance: "auto", pause: 900 });
      await untilSaid(t);
      CQ.audio.play("zippy.whee", { volume: 0.7 });
      K.zippyIn(S, AT.zippyCheer, "zippyCheer");
      await standUp(S.target, AT.targetDone);
      await untilSaid(t, on.valueX);
      CQ.lit.on(CQ.lit.find(last.cells[0], "x"));
      await untilSaid(t, on.answer);
      CQ.lit.on([last.querySelector(".p2-ans")]);
      await said;
      CQ.lit.off();
      await shoot(S);
      // the crown is won: Zippy giggles, with a shower of confetti
      CQ.audio.play("crown.sparkle");
      CQ.audio.play("correct");
      CQ.hud.crowns++;
      CQ.audio.play("zippy.giggle");
      CQ.fx.confetti(CQ.ui.layer, 960, 420, 60);
      CQ.audio.play("confetti");
      await wait(1200);
    }
    CQ.track("level_complete", { level: Q.id });

    // ---- Next: what comes after (the finale), the castle handed over to it
    await K.handOn(S, Q.id);
  };
})();
