/*
 * Zippy's Crown Quest, Part 2 ("The Balanced Treasure"): the Choose box of a blank, in the balances'
 * working (js/flow.js) and the word problems' (js/carts.js, js/targets.js, js/chest.js, js/race.js). (The
 * crowns won with equations alone, Q1–Q5, were here until the review of 2026-12-10: "Add the word problems
 * instead of simple equations".) Its words are in js/content.js (ui).
 */
(function () {
  "use strict";
  const CQ = window.CQ;
  const C = () => window.CONTENT;

  // ------------------------------------------------------------------ the Choose box
  // A blank in a row of working is Part 1's answer box (asked 2026-11-30: "make this like part 1 drop down
  // its look bad"; until then a cream "Choose ▾" button opened a dark list): a dashed box with a ?, a little
  // gold arrow nodding under it. Tapped, its answers drop out of it as golden tiles, in a row under it, and
  // the child drags one into the box (a tap on a tile, or Enter, sends it gliding in): js/tiles.js, as
  // Part 1's practice. A tile is as wide as its answer (3x + 6, a fraction). Wrong: the box goes red and
  // shakes its head (the screen shakes, red light glows in from its corners, the try-again sound), and the
  // answer goes back to its tile, struck out; the child picks again (after two, the right one glows).
  // Right: green, a tick and the right chime, and the box melts into its answer, which stands in the row
  // as plain maths. opts.once: the first answer ends it, right or wrong (a word problem's first try: a
  // wrong one is worked through together).
  CQ.chooseBlank = function () {
    return CQ.el("span", "pr-box p2-box", null, "?");
  };
  // A Choose box's blank as wide as the widest of its answers in its row's own letters, so the box is the
  // size of what goes in it (review of 2026-12-04: "The size of this should be acc to option size").
  CQ.fitBlank = function (blank, options) {
    if (!blank || !blank.parentNode || !options || !options.length) return;
    const probe = CQ.el("span", "p2-measure", blank.parentNode);
    let w = 0;
    options.forEach((o) => {
      probe.innerHTML = CQ.richEq(String(o));
      w = Math.max(w, probe.offsetWidth);
    });
    const fs = parseFloat(getComputedStyle(probe).fontSize) || 1;
    probe.remove();
    blank.style.minWidth = (w / fs).toFixed(3) + "em";
  };
  CQ.choose = function (blank, options, answer, opts) {
    opts = opts || {};
    const key = (v) => String(v);
    let misses = 0;
    let finished = false;
    let resolve;
    // (while the story runs on to a step, CQ.ff: answered at once, the right answer; a first try (once) with
    // the child's own answer of before (CQ.beats), or none: then it is worked through)
    if (CQ.ff.on) {
      const v = opts.once ? CQ.beats.given(null) : answer;
      if (v == null || key(v) !== key(answer)) return { promise: Promise.resolve({ ok: false, value: v == null ? null : key(v), el: blank }), cancel() {} };
      const s = CQ.el("span", "p2-ans");
      s.innerHTML = CQ.richEq(key(answer)); // (as the row's own maths: 2x one term, .xt, never lit as a bare 2)
      blank.replaceWith(s);
      return { promise: Promise.resolve({ ok: true, value: key(answer), el: s }), cancel() {} };
    }
    const promise = new Promise((res) => (resolve = res));
    // the tiles' row floats in the screen's own layer, right under the box (place);
    // opts.within(): { l, r }, stage px, the strip it keeps inside (the working's room: never over the
    // balance or the cards beside it)
    const tray = CQ.el("div", "p2-tiles", CQ.ui.layer);
    const place = () => {
      const r = blank.getBoundingClientRect();
      const a = CQ.stage.toStage(r.left, r.top);
      const z = CQ.stage.toStage(r.right, r.bottom);
      const w = tray.offsetWidth;
      const h = tray.offsetHeight;
      const lim = (opts.within && opts.within()) || { l: 40, r: CQ.W - 40 };
      const lo = Math.max(40, lim.l);
      const hi = Math.min(CQ.W - 40, lim.r);
      // The tiles drop out under their box, a drop-down from it, never beside it (asked 2026-12-07, of 12
      // and 6 standing at the left of □ = 3x: "This yellow drag part [should be] down of the dotted
      // rectangle part. So please do this where this type of things come"; from 2026-12-04, a box with
      // no room under it had them beside it, after "These two 12 and 6 drag things should come left of the
      // question mark", of 12 and 6 at the far right of its row). The working keeps room for them under its
      // rows (js/flow.js, askOnBoard; the word problems' askRow), so they stand 40 px under the box; closer
      // if the screen's foot comes first (the box's little arrow fades as they come), and over the box only
      // if there were no room under it at all.
      const bottom = CQ.H - 24;
      const gap = Math.min(40, bottom - h - z.y); // (the room there is under the box, 40 at most)
      tray.style.left = CQ.clamp((a.x + z.x) / 2 - w / 2, lo, Math.max(lo, hi - w)) + "px";
      tray.style.top = (gap >= 14 ? z.y + gap : a.y - 30 - h) + "px";
    };
    const ctl = CQ.numberTiles(tray, blank, options, {
      label: C().ui.answers,
      openLabel: C().ui.chooseLabel,
      html: (v) => `<span class="nt-face">${CQ.rich(key(v))}</span>`, // (one piece: the tile centres it)
      speak: (v) => CQ.speakable(key(v)),
      same: (a, b) => key(a) === key(b),
      place,
    });
    // the keyboard (the learning-section skill: controls usable by keyboard): the box opens on Enter or
    // Space, ← → ↑ ↓ Home and End move between the tiles still there, Enter or Space sends one in
    tray.addEventListener("keydown", (e) => {
      const list = ctl.list.filter((t) => t.tabIndex === 0);
      if (!list.length) return;
      const at = list.indexOf(document.activeElement);
      let to = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") to = list[at < 0 ? 0 : (at + 1) % list.length];
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") to = list[at < 0 ? 0 : (at - 1 + list.length) % list.length];
      else if (e.key === "Home") to = list[0];
      else if (e.key === "End") to = list[list.length - 1];
      if (!to) return;
      e.preventDefault();
      to.focus({ preventScroll: true });
    });
    const finish = (res) => {
      if (finished) return;
      finished = true;
      ctl.done();
      tray.style.opacity = "0";
      CQ.anim(tray, [{ opacity: 1 }, { opacity: 0 }], { duration: 340, easing: CQ.EASE.in, keep: false }).then(() => tray.remove());
      resolve(res);
    };
    CQ.run.onCancel(() => finish({ cancelled: true })); // (a jump to another screen: the row goes with it)
    // right: the tiles go, the box melts into its answer, and the row glides round the plain answer (Part
    // 1's practice: the tiles fading 340 ms as they leave, then one glide)
    const settle = async () => {
      blank.classList.add("melt");
      tray.style.opacity = "0";
      CQ.anim(tray, [{ opacity: 1 }, { opacity: 0 }], { duration: 340, easing: CQ.EASE.in, keep: false });
      await CQ.sleep(340);
      const s = CQ.el("span", "p2-ans");
      s.innerHTML = CQ.richEq(key(answer)); // (as the row's own maths: 2x one term, .xt, never lit as a bare 2)
      const row = blank.closest(".pr-row") || blank.parentNode;
      const cells = row ? [...row.children].filter((c) => c !== blank) : [];
      CQ.flip(cells, () => blank.replaceWith(s), GLIDE);
      return s;
    };
    (async () => {
      // the hand: after 8 s with nothing done it taps the box, then shows the drag (the first time ever,
      // at once)
      ctl.nudge(8000);
      if (!CQ.store.get("tileMenuSeen", false)) {
        CQ.store.set("tileMenuSeen", true);
        setTimeout(() => !finished && ctl.demo(), 700);
      }
      for (;;) {
        const v = await ctl.take();
        if (finished || v == null) return;
        if (opts.once) CQ.beats.took(key(v)); // (what comes next depends on it: kept for Back and Next, js/flow.js)
        if (key(v) === key(answer)) {
          CQ.track("answer", { step: "choose", choice: key(v), correct: true, attempt: misses + 1 });
          await ctl.right(); // green, its tick, the chime
          if (finished) return;
          const s = await settle();
          return finish({ ok: true, value: key(v), el: s });
        }
        misses++;
        CQ.track("answer", { step: "choose", choice: key(v), correct: false, attempt: misses });
        if (opts.once) {
          await ctl.wrong(false); // red, it shakes its head; the answer stays in the box
          return finish({ ok: false, value: key(v), el: blank });
        }
        await ctl.wrong(true); // back to its tile, struck out
        if (misses >= 2) ctl.glow(answer);
      }
    })().catch(() => finish({ cancelled: true }));
    return { promise, cancel: () => finish({ cancelled: true }) };
  };

  // ms: the row glides round the answer as the box melts into it (Part 1's practice: one glide)
  const GLIDE = 520;
})();
