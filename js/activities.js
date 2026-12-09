/*
 * Zippy's Crown Quest: the shared pieces of the boards, and the finale.
 * CQ.ASIDE, the side view of the balance (the balance at the left, the working at the right: js/ui.js,
 * CQ.eqBoard); CQ.writeIn, a row written in letter by letter (the balances' working and the equations'
 * board, js/part2.js), and CQ.writeAlong, a row written as the voice reads it out; and the finale (Zippy
 * dancing).
 */
(function () {
  "use strict";
  const CQ = window.CQ;
  const C = () => window.CONTENT;

  // ------------------------------------------------------------------ the side view
  // the view: the balance at the LEFT, with room round both pans (x about 80–996 on screen, from under
  // the question bar to near the bottom), and the maths in the room at the right (x 1094–1870). Review,
  // 2026-11-13: "Reduce the balance slightly to give both pans comfortable margins. Animate the balance
  // moving left and the equation moving right", which the user chose over keeping the balance at the
  // right (2026-11-08 to 11-13, "the balance on the right and the equation steps on the left"; it was
  // 1.42 then, its right pan 30 px from the screen's edge). So the view looks past the scene's right
  // edge: there the scene goes on in a mirror image (free: js/world.js, mirrorBackground), blurred and
  // dark under the maths.
  // (the balance is drawn bigger since 2026-11-23, BAL.GROW, and its pans wider since 2026-12-04, BAL.REACH,
  // so all the crowns and coins stand on the plates: the view takes in the whole balance, from one plate's
  // far end to the other's, across x 40–1050 on the screen, where it and Balance 2's coins reached before,
  // clear of the working's room at x 1094; its middle, from the hub's top to the base's foot, stays as high
  // on the screen as it was, y 573. It was x 1434.8, y 566, z 1.18.)
  const S = CQ.BAL.S;
  const z = (1050 - 40) / (2 * CQ.BAL.REACH * S);
  const mid = CQ.L.PIVOT_Y + ((CQ.BAL.FLOOR - CQ.BAL.HUB_R) / 2) * S; // the balance's middle, up and down
  const ASIDE = { x: CQ.L.BX + (CQ.W / 2 - (40 + 1050) / 2) / z, y: mid + (CQ.H / 2 - 573) / z, z, free: true };
  // (never above the scene's top: zoomed out past it, with the widest pans of 2026-12-04, z 0.95, a strip
  // of the stage's own teal showed over the jungle under the question bar, the sky's edge a bright line
  // under it: "upper side there is some another layer showing")
  ASIDE.y = Math.max(ASIDE.y, CQ.H / 2 / z);
  CQ.ASIDE = ASIDE; // (js/ui.js, CQ.eqBoard.open; js/world.js, the mirrored scene past its edge)

  // ------------------------------------------------------------------ writing a row in
  // el's letters, each in a span of its own (.wch: unseen while el is .writing, until it is .on)
  function letters(el) {
    const chars = [];
    const walk = (node) =>
      Array.from(node.childNodes).forEach((c) => {
        if (c.nodeType === 1) return walk(c);
        if (c.nodeType !== 3) return;
        const frag = document.createDocumentFragment();
        for (const ch of c.textContent) {
          const sp = document.createElement("span");
          sp.className = "wch";
          sp.textContent = ch;
          frag.appendChild(sp);
          chars.push(sp);
        }
        c.replaceWith(frag);
      });
    walk(el);
    return chars;
  }
  // Letters of el come in one after another, as if written: from `at` ms, `each` ms apart. Returns
  // when it will be done (ms).
  function writeIn(el, at, each) {
    each = each || 45;
    const chars = letters(el);
    // (written at once while the story runs on to a step: CQ.ff)
    if (CQ.ff.on) {
      chars.forEach((c) => c.classList.add("on"));
      return 0;
    }
    el.classList.add("writing");
    const t0 = performance.now() + (at || 0);
    let shown = 0;
    const step = (now) => {
      if (!el.isConnected) return;
      const k = Math.min(chars.length, Math.floor((now - t0) / each) + 1);
      while (shown < k) chars[shown++].classList.add("on");
      if (shown < chars.length) requestAnimationFrame(step);
      else el.classList.remove("writing");
    };
    requestAnimationFrame(step);
    return (at || 0) + chars.length * each;
  }
  CQ.writeIn = writeIn;
  // Letters of el come in as the voice says them: el shows `src`, which the line on screen (`line`) reads
  // out word for word ("So, we write 3x + 2 = x + 10."), and each letter comes in as the voice begins its
  // word of the line (CQ.caption.saidUpTo: a recording's word timings, the device voice's own word marks,
  // or, with no voice, when a voice would say it). All of it once the line has been said or has gone, or
  // after 15 s at the latest. From `at` ms; first(): as its first letter comes. Resolves when all of it is
  // in. (CQ.eqBoard.set, opts.along; asked 2026-12-01: "the audio will say X, then X come".)
  // light: each part is lit as the voice says it, the one before going back to plain (CQ.lit: "3x" on
  // "3x", the + on "plus", the = on "equals"; asked 2026-12-04); the last stays lit until the caller puts
  // it out, when the line has been said.
  function writeAlong(el, src, line, at, first, light) {
    src = String(src);
    line = String(line);
    const chars = letters(el);
    // (written at once, nothing lit, while the story runs on to a step: CQ.ff)
    if (CQ.ff.on) {
      chars.forEach((c) => c.classList.add("on"));
      return Promise.resolve();
    }
    el.classList.add("writing");
    // the word of the line each letter is said in: el's letters are src's, in order (less the spaces and
    // marks its drawing leaves out), and src stands in the line at `base`
    const base = Math.max(0, line.indexOf(src));
    const ends = [];
    const re = /\S+/g;
    let m;
    while ((m = re.exec(line))) ends.push(m.index + m[0].length);
    const wordAt = (i) => {
      for (let k = 0; k < ends.length; k++) if (i < ends[k]) return k;
      return ends.length - 1;
    };
    let j = 0;
    const word = chars.map((sp) => {
      let p = j;
      while (p < src.length && src[p] !== sp.textContent) p++;
      if (p >= src.length) return wordAt(base + Math.max(0, j - 1)); // (a letter src doesn't have: with the one before it)
      j = p + 1;
      return wordAt(base + p);
    });
    // (the parts of the maths each word of the line names: its letters' spans, CQ.richEq)
    // (a term with x, 3x, is one part: one ring round it)
    const TOK = ".v, .cn, .op, .br";
    const partOf = (sp) => (sp.closest(".xt") && el.contains(sp.closest(".xt")) ? sp.closest(".xt") : sp.closest(TOK));
    const partsOf = (w) => [...new Set(chars.filter((sp, i) => word[i] === w).map(partOf).filter((t) => t && el.contains(t)))];
    let litWord = -1;
    const t0 = performance.now() + (at || 0);
    return new Promise((res) => {
      let shown = 0;
      let seen = false;
      const step = () => {
        if (!el.isConnected) return res();
        const now = performance.now();
        if (now >= t0) {
          const here = CQ.caption.text === line;
          if (here) seen = true;
          const k = now - t0 > 15000 ? Infinity : here ? CQ.caption.saidUpTo() : seen ? Infinity : -1;
          if (!shown && chars.length && word[0] <= k && first) first();
          while (shown < chars.length && word[shown] <= k) chars[shown++].classList.add("on");
          // (the word being said now, if it is one of the row's: lit by itself; once the line has gone, all
          // of it is written at once and nothing new is lit)
          if (light && here && shown) {
            const w = word[shown - 1];
            if (w !== litWord) {
              litWord = w;
              const parts = partsOf(w);
              if (parts.length) CQ.lit.on(parts);
            }
          }
          if (shown >= chars.length) {
            el.classList.remove("writing");
            return res();
          }
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  CQ.writeAlong = writeAlong;

  // ------------------------------------------------------------------ Finale
  // Only the jungle and Zippy dancing (asked 2026-11-18: "nothing I want, only Zippy is dancing", the
  // voice-over, "without any text", "some magic things happen around him"). The balance, Grumble, the
  // bars and the hanging Zippy are not there (asked 2026-11-19: the last balance showed a moment before
  // it; now the child taps Next on the last equation and the board's dark lifts straight onto the
  // jungle); a burst of gold sparkles, and there Zippy stands on the paving, the crown on his head and his bag over his shoulder, dancing and laughing to the finale
  // music: one frame of his sheet per eighth note, so his 8 frames are one bar. Around him a soft gold
  // glow breathes, stars twinkle, gold specks float up, and at the start of every bar a little burst of
  // sparkles pops up somewhere round him. He laughs, and the narrator's line is heard (not shown in the
  // question bar). Then (asked 2026-11-18: "add a mission complete in a magical way in upper side. Upper
  // top. And monkey is dancing for 7 to 8 seconds. And then replay button will come in between. And
  // nothing"): "Mission Complete!" drops in across the top letter by letter, each with a little burst of
  // sparkles, stars twinkling round it and a wave of light running through its letters now and then; he
  // dances for four bars (8 s), then holds his pose, fist up and laughing; and the Play again button pops
  // up between the title and his crown, breathing gently, to play the quest again from the start.
  // Nothing else: the corner buttons (the screens list, Play this screen again) stay as everywhere.
  // Smooth: the frames sit side by side on one strip behind a window, and the strip slides (transform
  // only: nothing is redrawn), each frame landing on a whole pixel; the frame on show is worked out from
  // the clock at every screen refresh, so a late refresh never slows the dance or puts it out of step.
  // The magic runs as browser animations (transform and opacity). With Reduced motion he stands still,
  // laughing, and the magic is held lit.
  const DANCE = {
    x: 960, // stage px: the middle of his cell, between his feet (in the middle, with Play again at the
    // bottom centre under him: design review, 2026-11-23, "Move it to the bottom centre"). Since
    // 2026-11-25 nothing else is on the screen with him (user: remove the results row and the balance
    // behind him, "and do this nicely"), so he is a little bigger again and fills the room between the
    // title and the button...
    y: 888, // ...and the paving under them
    // (1.2 until Part 2's own dance, 2026-12-01: drawn smaller, 0.82 times, to fit the tower of three
    // crowns on his head, so bigger here; the top crown stays clear of the title)
    scale: 1.35,
    beat: 250, // ms a frame: an eighth note of the finale music (120 BPM, js/audio.js)
    still: 2, // with Reduced motion: frame 2 (disco: pointing up at the sky, laughing)
    body: -270, // his middle, from his feet (stage px)
  };
  // Where the stars twinkle, from between his feet (stage px): all round him, clear of him, his raised
  // hand and his bag; the top ones clear of the title's letters.
  const STARS = [
    [-306, -480], [-366, -254], [-265, -91], [295, -510], [377, -306], [306, -113],
    [-347, -600], [347, -610], [-438, -428], [449, -173], [458, -469],
  ];
  const SPECKS = 22; // gold specks floating up from the paving round him
  const BAR = 2000; // ms: a bar of the finale music (8 frames); a sparkle burst on each
  const DANCE_FOR = 4 * BAR; // he dances four bars ("7 to 8 seconds"), then holds his pose
  const TITLE = { x: 960, y: 150 }; // "Mission Complete!": its middle, across the top, clear of the corner buttons
  // Play again at the bottom centre, under him (design review, 2026-11-23: "The Play Again button sits
  // between the title and Zippy's crown, so the screen feels crowded. Move it to the bottom centre"). (The
  // review's results row under the title, the crowns, the equations solved and the words learned on
  // wooden plaques, was taken off: user, 2026-11-25.)
  const AGAIN = { x: 960, y: 990 };
  // stars twinkling round the title, from its middle (stage px), clear of its letters
  const TITLE_STARS = [[-640, -50], [655, -40], [-590, 70], [600, 75], [-700, 20], [710, 25]];

  CQ.activityFinale = async function () {
    const s = window.SPRITES.zippy_dance;
    const still = CQ.motion.reduced;
    const wrap = CQ.el("div", "activity finale-act", CQ.ui.overlay);
    const back = CQ.el("div", "finale-magic", wrap); // behind him: the glow and the specks
    const glow = CQ.el("div", "finale-glow", back);
    CQ.pos(glow, DANCE.x, DANCE.y + DANCE.body);
    const shadow = CQ.el("div", "finale-shadow", wrap);
    CQ.pos(shadow, DANCE.x, DANCE.y);

    // Zippy: a window one frame big, and the strip of frames inside it
    const fw = Math.round(s.w * DANCE.scale);
    const fh = Math.round(s.h * DANCE.scale);
    const k = fw / s.w;
    const fig = CQ.el("div", "finale-dancer", wrap);
    CQ.box(fig, DANCE.x - s.ax * k, DANCE.y - s.ay * k, fw, fh);
    fig.style.transformOrigin = `${s.ax * k}px ${s.ay * k}px`; // he grows from his feet
    const strip = CQ.el("img", "finale-strip", fig);
    strip.alt = "";
    strip.draggable = false;
    strip.src = s.src;
    CQ.box(strip, 0, 0, fw * s.count, fh);
    const show = (f) => (strip.style.transform = `translate3d(${-(f - 1) * fw}px, 0, 0)`);
    show(still ? DANCE.still : 1);
    const front = CQ.el("div", "finale-magic", wrap); // in front: the stars
    [back, shadow, fig, front].forEach((e) => e.setAttribute("aria-hidden", "true")); // (only the title and the button are read)

    // "Mission Complete!" across the top, its letters waiting to drop in (the name titles' gold letters in
    // a dark edge: CQ.nameBurst's look), and the Play again button, waiting for the dance to end
    const c = C().finale;
    const title = CQ.el("div", "nameburst orange finale-title", wrap);
    title.setAttribute("role", "heading");
    title.setAttribute("aria-level", "1");
    title.setAttribute("aria-label", c.title);
    CQ.pos(title, TITLE.x, TITLE.y);
    const word = CQ.el("div", "nb-word", title);
    word.setAttribute("aria-hidden", "true");
    const letters = Array.from(c.title).map((ch) => {
      const l = CQ.el("span", "nb-ch" + (ch === " " ? " gap" : ""), word, ch === " " ? "\u00a0" : ch);
      l.setAttribute("data-ch", ch === " " ? "\u00a0" : ch);
      return l;
    });
    CQ.hideNow(letters);
    const titleStars = TITLE_STARS.map(([dx, dy]) => {
      const st = CQ.el("div", "sparkle finale-star", front);
      CQ.pos(st, TITLE.x + dx, TITLE.y + dy);
      return st;
    });

    // the magic round him (built while he is still unseen)
    const loop = (el, kf, dur, delay, opts) =>
      el.animate(kf, Object.assign({ duration: dur, delay: -delay, iterations: Infinity, easing: "ease-in-out" }, opts));
    STARS.forEach(([dx, dy], i) => {
      const st = CQ.el("div", "sparkle finale-star", front);
      CQ.pos(st, DANCE.x + dx + CQ.rand(-18, 18), DANCE.y + dy + CQ.rand(-18, 18));
      const size = CQ.rand(0.75, 1.3).toFixed(2);
      if (still) return (st.style.transform = `translate(-50%,-50%) scale(${(size * 0.8).toFixed(2)})`);
      const at = (sc, r) => `translate(-50%,-50%) scale(${(sc * size).toFixed(2)}) rotate(${r}deg)`;
      const dur = CQ.rand(1800, 2800);
      loop(st, [
        { transform: at(0, 0), opacity: 0 },
        { transform: at(1, 45), opacity: 1, offset: 0.3 },
        { transform: at(0.8, 75), opacity: 0.9, offset: 0.5 },
        { transform: at(0, 120), opacity: 0, offset: 0.8 },
        { transform: at(0, 120), opacity: 0 },
      ], dur, (i / STARS.length) * dur);
    });
    if (!still)
      for (let i = 0; i < SPECKS; i++) {
        const sp = CQ.el("div", "finale-speck", back);
        CQ.pos(sp, DANCE.x + CQ.rand(-420, 420), DANCE.y + CQ.rand(-60, 10));
        const size = CQ.rand(0.6, 1.3).toFixed(2);
        const dx = CQ.rand(-70, 70);
        const up = CQ.rand(380, 640);
        const dur = CQ.rand(3600, 6000);
        loop(sp, [
          { transform: `translate(-50%,-50%) scale(${size})`, opacity: 0 },
          { transform: `translate(-50%,-50%) translate(${dx * 0.3}px, ${-up * 0.25}px) scale(${size})`, opacity: 1, offset: 0.25 },
          { transform: `translate(-50%,-50%) translate(${dx}px, ${-up}px) scale(${size * 0.4})`, opacity: 0 },
        ], dur, (i / SPECKS) * dur, { easing: "linear" });
      }

    // a little burst of sparkles somewhere round him (each sparkle goes when it has faded)
    const burst = () => {
      const [dx, dy] = CQ.pick(STARS);
      const x = DANCE.x + dx * 0.9;
      const y = DANCE.y + dy * 0.9;
      for (let i = 0; i < 5; i++) {
        const sp = CQ.el("div", "sparkle finale-star", front);
        CQ.pos(sp, x + CQ.rand(-50, 50), y + CQ.rand(-50, 50));
        const at = (sc, r) => `translate(-50%,-50%) scale(${sc.toFixed(2)}) rotate(${r}deg)`;
        const sc = CQ.rand(0.5, 1);
        sp.animate([
          { transform: at(0, 0), opacity: 0 },
          { transform: at(sc, 60), opacity: 1, offset: 0.35 },
          { transform: at(0, 140), opacity: 0 },
        ], { duration: CQ.rand(700, 1000), delay: i * 70, easing: "ease-out", fill: "both" }).finished.then(() => sp.remove(), () => sp.remove());
      }
    };

    // the dance: the frame for this moment, at every screen refresh, for four bars; then he holds his pose
    let t0 = 0;
    let shown = 0;
    let bar = 0;
    let danced;
    const danceOver = new Promise((r) => (danced = r));
    const dance = () => {
      if (still) return danced();
      strip.style.willChange = "transform"; // (only while he dances)
      const off = CQ.ticker.add((dt, now) => {
        if (!wrap.isConnected) return off(); // another screen has been chosen
        if (!t0) t0 = now;
        if (now - t0 >= DANCE_FOR) {
          off();
          show((shown = DANCE.still)); // fist up, laughing
          strip.style.willChange = "";
          return danced();
        }
        const f = (Math.floor((now - t0) / DANCE.beat) % s.count) + 1;
        if (f !== shown) show((shown = f));
        const b = Math.floor((now - t0) / BAR) + 1;
        if (b !== bar) {
          bar = b;
          burst();
        }
      });
    };

    // The title comes in: each letter drops in from above and lands with a little pop, one after the
    // other, a few sparkles bursting from every other one as it lands; then the stars round it twinkle,
    // and every few seconds a wave of light runs through the letters (each lifts and swells a little in
    // turn). With Reduced motion the letters simply fade in, one after the other, and stay still.
    const titleIn = () => {
      CQ.audio.play("name.burst");
      letters.forEach((l, i) => {
        const kf = still ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: "translateY(-150px) scale(.4)", opacity: 0 }, { transform: "translateY(0) scale(1)", opacity: 1 }];
        CQ.anim(l, kf, { duration: still ? 300 : 520, delay: i * (still ? 40 : 85), easing: CQ.EASE.back, keep: false, essential: true }).then(() => {
          l.style.opacity = "";
          if (still || !wrap.isConnected || l.classList.contains("gap")) return;
          if (i % 2 === 0) {
            const p = CQ.centerOf(l);
            if (p) CQ.fx.sparkle(front, p.x, p.y, 4, 70);
          }
          // the wave of light, every 3.6 s, running from the first letter to the last
          loop(l, [
            { transform: "translateY(0) scale(1)" },
            { transform: "translateY(-12px) scale(1.12)", offset: 0.07 },
            { transform: "translateY(0) scale(1)", offset: 0.15 },
            { transform: "translateY(0) scale(1)" },
          ], 3600, -(1400 + i * 60), { easing: "ease-in-out" });
        });
      });
      titleStars.forEach((st, i) => {
        const size = 0.8 + (i % 3) * 0.2;
        if (still) {
          st.style.transform = `translate(-50%,-50%) scale(${size * 0.8})`;
          return CQ.anim(st, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 400 + i * 120, essential: true });
        }
        const at = (sc, r) => `translate(-50%,-50%) scale(${(sc * size).toFixed(2)}) rotate(${r}deg)`;
        loop(st, [
          { transform: at(0, 0), opacity: 0 },
          { transform: at(1, 45), opacity: 1, offset: 0.3 },
          { transform: at(0.8, 75), opacity: 0.9, offset: 0.5 },
          { transform: at(0, 120), opacity: 0, offset: 0.8 },
          { transform: at(0, 120), opacity: 0 },
        ], 2200, -(i * 380) - 1400);
      });
    };
    // Play again pops up at the bottom, under him, with a burst of sparkles, and breathes gently (CSS) to
    // be tapped: the quest starts again from the beginning.
    const againIn = () => {
      const holder = CQ.el("div", "finale-again", wrap);
      CQ.pos(holder, AGAIN.x, AGAIN.y);
      const btn = CQ.button("btn-wood fin-again", `${CQ.ICON.restart}<span>${c.replay}</span>`, c.replay, holder, () => {
        btn.disabled = true;
        CQ.audio.play("ui.tap");
        CQ.flow.chapter("intro");
      });
      CQ.audio.play("ui.pop");
      CQ.anim(holder, [{ scale: "0.3", opacity: 0 }, { scale: "1", opacity: 1 }], { duration: 520, easing: CQ.EASE.back, keep: false, essential: true }).then(() => holder.classList.add("on"));
      if (!still) CQ.fx.sparkle(front, AGAIN.x, AGAIN.y, 14, 220);
    };

    // his sheet ready to show (it is loaded with the game; this only waits for it on a slow device)
    if (strip.decode) await CQ.run.when(strip.decode().catch(() => {}));

    // The scene is only the jungle from the start (the balance, Grumble, the bars and the hanging
    // Zippy are gone: js/flow.js, resetScene). Handed the last equation's board (the child tapped Next on it),
    // its dark lifts as a burst of sparkles comes where he will stand...
    const board = CQ.ui.overlay.querySelector(".activity.handover");
    CQ.audio.music("finale");
    CQ.audio.play("bar.merge");
    if (board) {
      CQ.soft.set("activity", false); // the jungle sharp again as the dark lifts
      CQ.world.root.classList.remove("eq-only"); // (the equations' screen ends: p2.css)
      CQ.anim(board, [{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: CQ.EASE.in, essential: true }).then(() => board.remove());
    }
    CQ.fx.sparkle(front, DANCE.x, DANCE.y + DANCE.body, 18, 240);
    await CQ.run.wait(350);
    // ...and there he is, dancing
    CQ.audio.play("fanfare");
    CQ.anim(glow, [{ opacity: 0 }, { opacity: 0.75 }], { duration: 900, easing: "ease-out", essential: true }).then(() => {
      if (!still && glow.isConnected)
        loop(glow, [
          { transform: "translate(-50%,-50%) scale(.94)", opacity: 0.6 },
          { transform: "translate(-50%,-50%) scale(1.06)", opacity: 0.9 },
        ], 2000, 0, { direction: "alternate" }); // breathing with the music, a bar each way
    });
    CQ.anim(shadow, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: "ease-out", essential: true });
    CQ.anim(
      fig,
      still ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1)" }],
      { duration: still ? 300 : 600, easing: CQ.EASE.back, essential: true }
    );
    dance();
    const danceStart = performance.now();
    // the title, as he lands
    await CQ.run.wait(600);
    titleIn();
    await CQ.run.wait(300);
    // he laughs, then the narrator (not in the question bar: only the title is written on this screen);
    // the voice goes on by itself, the button doesn't wait for it
    (async () => {
      CQ.audio.play("zippy.win", { volume: 1.3 });
      await CQ.run.wait(Math.max(0, ((C().audio && C().audio.winLaugh) || 1.2) * 1000 - 300));
      const text = CQ.T("fin1");
      await CQ.run.when(CQ.audio.speak(CQ.speakable(text), { who: "narrator", line: text }));
      // (no Grumble here: his snore after the line went with him, user 2026-11-25)
    })().catch(() => {}); // (cancelled: another screen was chosen)
    // the dance over (with Reduced motion he stands still meanwhile), he strikes his pose; then Play again
    await CQ.run.when(danceOver);
    const left = DANCE_FOR - (performance.now() - danceStart);
    if (still && left > 0) await CQ.run.wait(left);
    if (!still) CQ.anim(fig, [{ transform: "scale(1)" }, { transform: "scale(1.07)", offset: 0.4 }, { transform: "scale(1)" }], { duration: 460, easing: "ease-out", keep: false, essential: true });
    await CQ.run.wait(500);
    againIn();
    await CQ.run.when(new Promise(() => {})); // the screen stays: Play again, the menu or ↻ ends it
  };
})();
