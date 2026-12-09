/*
 * Zippy's Crown Quest, Part 2 ("The Balanced Treasure"): the Choose box of a blank, and the crowns won
 * with equations alone (storyboard slides 60–126). The words are in js/content.js (lines, equations, ui);
 * the balances are in js/flow.js.
 */
(function () {
  "use strict";
  const CQ = window.CQ;
  const C = () => window.CONTENT;
  const R = () => CQ.run;
  const newStep = () => CQ.beats.mark(); // (the next step of the story begins: Back and Next, js/flow.js)

  // ------------------------------------------------------------------ the Choose box
  // A blank in a row of working is Part 1's answer box (asked 2026-11-30: "make this like part 1 drop down
  // its look bad"; until then a cream "Choose ▾" button opened a dark list): a dashed box with a ?, a little
  // gold arrow nodding under it. Tapped, its answers drop out of it as golden tiles, in a row under it, and
  // the child drags one into the box (a tap on a tile, or Enter, sends it gliding in): js/tiles.js, as
  // Part 1's practice. A tile is as wide as its answer (3x + 6, a fraction). Wrong: the box goes red and
  // shakes its head (the screen shakes, red light glows in from its corners, the try-again sound), and the
  // answer goes back to its tile, struck out; the child picks again (after two, the right one glows).
  // Right: green, a tick and the right chime, and the box melts into its answer, which stands in the row
  // as plain maths. opts.once: the first answer ends it, right or wrong (an equation's first try: a wrong
  // value is worked through together).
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
    // (while the story runs on to a step, CQ.ff: answered at once, the right answer; an equation's first try
    // (once) with the child's own answer of before (CQ.beats), or none: then it is worked through)
    if (CQ.ff.on) {
      const v = opts.once ? CQ.beats.given(null) : answer;
      if (v == null || key(v) !== key(answer)) return { promise: Promise.resolve({ ok: false, value: v == null ? null : key(v), el: blank }), cancel() {} };
      const s = CQ.el("span", "p2-ans");
      s.innerHTML = CQ.rich(key(answer));
      blank.replaceWith(s);
      return { promise: Promise.resolve({ ok: true, value: key(answer), el: s }), cancel() {} };
    }
    const promise = new Promise((res) => (resolve = res));
    // the tiles' row floats in the screen's own layer, right under the box (place);
    // opts.within(): { l, r }, stage px, the strip it keeps inside (the column of an equation's working
    // its box is in, when the working stands in two: never over the other column's rows)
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
      // question mark", of 12 and 6 at the far right of its row). The equations' board keeps a strip free for
      // them under the rows while a box is open (askRow, ROOM; the balances' working has room under its rows:
      // js/flow.js, askOnBoard), so they stand 40 px under the box, as the mark's tile stands under its dashed place (dropBoth); closer if the
      // screen's foot comes first (the box's little arrow fades as they come), and over the box only if
      // there were no room under it at all.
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
      s.innerHTML = CQ.rich(key(answer));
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

  // ------------------------------------------------------------------ just equations
  // One crown, one equation (content.js, equations[i]). The board, dark over the blurred scene like
  // Part 1's practice, holds the working: the equation big, then x = Choose. The child chooses x.
  // Right: x = 2 in green. Wrong: "Not quite!…" and the equation is worked through,
  // a row at a time, each under the one before (the earlier rows step back), the child choosing in each
  // row with a blank. Solved: the working between goes, the equation and x stay with the check under
  // them, the crown is won (counted, not drawn on the board) and Next brings the next one.
  // The board is handed to the next equation (and the last one to the finale), so nothing flickers.
  // (the board has no panel: its working may take the screen's whole width, under the question bar and
  // over the Next button, p2.css; asked 2026-12-01: "the negative space no need. Please utilize the
  // negative space", of the working drawn small in the middle of the board, most of it empty)
  const BASE = 80; // px: the working's size, measured
  const MIN = 34; // the smallest it is drawn
  const MAX = 150; // (Part 1's practice: 80–150 px; it was 118, so an equation and its x stood small in the board's middle)
  // A long working (an equation worked through: 7 to 10 rows) goes on in a second column at the first's
  // right (see arrange, below) when that lets it be drawn at least this many times bigger
  const TWO = 1.12;
  // While a Choose box is open (askRow), or a mark's tile waits to be dragged in (dropBoth), a strip under
  // the rows is kept free for the tiles (p2.css, .p2-room, and the main column's gap over it): they drop
  // out under the box into it, and on into the board's foot (the Next button's room, empty meanwhile),
  // never onto the rows. Only as tall as that needs (asked 2026-12-07: the tiles under the box), so the
  // rows lose little of their size: measured on Q1 to Q5 worked through, the lowest Choose box ends at
  // y 843 and its tiles at 1002, the lowest mark's tile at 1017 (the screen's foot, CQ.H − 24: 1056).
  const ROOM = 30 + 34;
  // ms: a light that came on a line's last words stays this long once they are said, to be seen
  const LIT_HOLD = 700;
  // The board moves as Part 1's practice board did (js/activities.js there; asked 2026-12-04: "which type
  // of animation and transition you are using in part 1. Same use in this game"): it grows in from 0.9 as
  // its dark comes in, rows glide to their new places in GLIDE ms, what goes fades out in FADE ms first
  // (ease-in, as things leave), and a step's cancelling pair is struck through (CQ.strikeCancel).
  const GLIDE = 520;
  const FADE = 360;

  function newBoard(i) {
    const wrap = CQ.el("div", "activity p2-eq-act", CQ.ui.overlay);
    CQ.el("div", "nb-dim", wrap);
    CQ.soft.set("activity", []);
    // the balance goes from behind the board as its dark comes in, and stays gone while the board is handed
    // from one equation to the next (p2.css, #world.eq-only; js/flow.js, resetScene, brings it back for any
    // other screen): only the faded jungle is left behind the equations (asked 2026-12-04: "remove the
    // balance from behind and fade the background and show equations"; the dark back since 2026-12-09,
    // after a day of a light, uncluttered scene there)
    CQ.world.root.classList.add("eq-only");
    const b = CQ.el("div", "board pr-board p2-board", wrap);
    const main = CQ.el("div", "p2-main", b);
    const work = CQ.el("div", "pr-work p2-work", main);
    const rule = CQ.el("div", "p2-rule", work); // (the line between the working's two columns, when it has two)
    rule.hidden = true;
    const room = CQ.el("div", "p2-room", main);
    room.hidden = true;
    const note = CQ.el("div", "p2-note", main);
    // (no row of won crowns on the board: asked 2026-12-01, "no need to show the crowns on this place")
    // (no Help me button: asked 2026-12-01, "remove the help me button from entire game")
    CQ.anim(wrap, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, essential: true });
    CQ.anim(b, [{ transform: "scale(.9)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 600, easing: CQ.EASE.out, essential: true });
    CQ.audio.play("scroll.open");
    if (CQ.ff.on) CQ.zippy.setVisible(false); // (at once while the story runs on to a step: CQ.ff)
    else setTimeout(() => wrap.isConnected && CQ.zippy.setVisible(false), 600);
    wrap.p2 = { b, main, work, rule, room, note, size: BASE, reserve: false, cols: 1, split: 0 };
    return wrap;
  }

  // opts.worked (the screen "Drag to both sides", js/flow.js, Q1D; asked 2026-12-04: "Make another screen
  // of this so that I can see"): no x to choose first; the equation is solved step by step straight away,
  // every both-sides step dragged into the left side and the right one, every simplified row a Choose box
  CQ.activityEquation = async function (i, opts) {
    const worked = !!(opts && opts.worked);
    const run = R();
    const E = C().equations;
    const p = Object.assign({}, E[i], worked ? { intro: null } : {});
    CQ.next.showNext(false);
    let wrap = CQ.ui.overlay.querySelector(".activity.p2-eq-act.handover");
    const carried = !!wrap;
    let intro = null; // (the line before the first board, still being said as the board comes)
    if (wrap) wrap.classList.remove("handover");
    else if (p.intro) {
      // "We've used balances to find the mass. Can we do it with just equations?": the balance's pans
      // light up on "balances", and the board comes on "just equations" (introOn), not before the line
      // (asked 2026-12-01: "the audio will say X, then X come")
      const t = CQ.T(p.intro);
      intro = CQ.say(p.intro, { advance: "auto", pause: 500 });
      await run.when(CQ.caption.when(t, "balances"));
      CQ.balance.glowSides(true);
      await run.when(CQ.caption.when(t, p.introOn));
      CQ.balance.glowSides(false);
      wrap = newBoard(i);
    } else wrap = newBoard(i);
    const P = wrap.p2;
    const { main, work, rule, room, note } = P;

    // ---- the working's rows: left side | = | right side (Part 1's practice grid, .pr-row); a □ is a blank
    const cellsOf = () => [...work.querySelectorAll(".pr-row > *")];
    const rowsOf = () => [...work.children].filter((e) => e.classList.contains("pr-row"));
    // ---- one column, or two side by side (asked 2026-12-01: "Please utilize the negative space"): a long
    // working, stacked in one column, was drawn as small as 34 px in a thin strip down the board's middle,
    // most of the board empty either side of it. Once it runs long it goes on at the top of a second
    // column at the first one's right, if that lets it be drawn bigger (TWO): the first P.split rows in the
    // left column, the rest in the right one, a faint line between them, each column's = under one
    // another. P.split is set from the rows the working will come to (the equation and its steps), so a
    // row stays in its column as the rows after it come; the only move is the second column opening.
    const arrange = (rows, cols, split) => {
      work.classList.toggle("p2-two", cols === 2);
      rule.hidden = cols !== 2;
      if (cols === 2) rule.style.gridRow = `1 / span ${split}`;
      rows.forEach((r, i) => {
        const right = cols === 2 && i >= split;
        [...r.children].forEach((c, j) => {
          c.style.gridRow = String(right ? i - split + 1 : i + 1);
          c.style.gridColumn = String((right ? 5 : 1) + j); // (column 4: the gap between the two, with its line)
        });
      });
    };
    // Where the tiles of a row's Choose box may drop, across (CQ.choose, opts.within): in two columns,
    // only over its own column (in one, anywhere: its box is in the last row, the tiles' strip under it)
    const columnOf = (row) => {
      if (P.cols !== 2 || !row.isConnected) return null;
      const k = CQ.stage.scale || 1;
      const s = document.getElementById("stage").getBoundingClientRect();
      const g = rule.getBoundingClientRect();
      const x = (v) => (v - s.left) / k;
      const right = rowsOf().indexOf(row) >= P.split;
      return right ? { l: x(g.right), r: CQ.W - 40 } : { l: 40, r: x(g.left) };
    };
    // (options: a blank's answers; its slot holds the widest of them, unseen, so the row is measured as wide
    // as it can be once answered, and the box that takes the slot's place is that wide too: CQ.fitBlank)
    const makeRow = (text, cls, options) => {
      const at = text.indexOf(" = ");
      const row = CQ.el("div", "pr-row " + (cls || ""));
      const wide = options && options.length ? CQ.richEq(String(options.reduce((a, o) => (CQ.speakable(String(o)).length > CQ.speakable(String(a)).length ? o : a)))) : "";
      // (each sign, bracket, x and number in a span of its own, so the one the voice names can be lit: CQ.lit)
      const rich = (t) => CQ.richEq(t).replace("□", `<span class="p2-slot"><span class="p2-wide">${wide}</span></span>`);
      row.cells = [CQ.el("span", "pl", row, rich(text.slice(0, at))), CQ.el("span", "pe", row, '<span class="op">=</span>'), CQ.el("span", "pr", row, rich(text.slice(at + 3)))];
      CQ.hideNow(row.cells);
      return row;
    };
    // The size at which the rows (with `extra`, not in yet; without `drop`, about to go) fit the board,
    // and in how many columns: { size, cols }. Measured at BASE in one column and, past P.split rows, in
    // two; two if that is TWO times bigger (and, once open, while the rows still run past P.split, so the
    // columns don't swap back and forth). The board is left as it was.
    const fitWith = (extra, drop) => {
      drop = drop || [];
      const kept = rowsOf().filter((r) => !drop.includes(r));
      const rows = extra ? kept.concat([extra]) : kept;
      const was = work.style.fontSize;
      work.style.fontSize = BASE + "px";
      if (extra) work.appendChild(extra);
      drop.forEach((r) => (r.style.display = "none"));
      const roomW = main.clientWidth - 60;
      const roomH = main.clientHeight - (note.offsetHeight || 0) - 70 - (P.reserve ? ROOM : 0);
      const sizeIn = (cols) => {
        arrange(rows, cols, P.split);
        const w = work.offsetWidth;
        const h = work.offsetHeight;
        return !w || !h ? P.size : CQ.clamp(Math.floor(BASE * Math.min(roomW / w, roomH / h)), MIN, MAX);
      };
      let fit = { size: sizeIn(1), cols: 1 };
      if (P.split && rows.length > P.split) {
        const two = sizeIn(2);
        if (P.cols === 2 || two >= fit.size * TWO) fit = { size: two, cols: 2 };
      }
      drop.forEach((r) => (r.style.display = ""));
      if (extra) extra.remove();
      arrange(rowsOf(), P.cols, P.split); // (as it is shown)
      work.style.fontSize = was;
      return fit;
    };
    // the line between the columns comes as the second column opens (once the rows have glided aside)
    const showRule = (was) => {
      if (was === 2 || P.cols !== 2) return;
      CQ.anim(rule, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 300, easing: CQ.EASE.out, keep: false });
    };
    const keepRoom = () => (room.hidden = !P.reserve); // (in a glide's change: the rows glide round it)
    // a new row under the others, written in by hand; the rows before step back, the board resizing
    // round them in one glide
    // (hold: its {{…}} marks, the same done to both sides, left empty for the child to drag in: dropBoth)
    const addRow = async (text, cls, options, hold) => {
      CQ.lit.off(); // (what the voice named in the rows before goes back to plain: the new row is talked about now)
      const row = makeRow(text, cls, options);
      if (hold) row.querySelectorAll(".both").forEach((m) => m.classList.add("p2-hold"));
      // a blank takes about the room of its answer while the board is fitted
      const f = fitWith(row);
      const k = P.size / f.size;
      const was = P.cols;
      // (the rows there glide to their new places first: the new row is written once they have made room
      // for it, so the big equation gliding up never runs over it)
      const glide = cellsOf().length && !CQ.ff.on ? 340 : 0; // (none while the story runs on to a step: CQ.ff)
      CQ.flip(
        cellsOf(),
        () => {
          work.querySelectorAll(".pr-row.p2-now").forEach((r) => r.classList.replace("p2-now", "p2-done"));
          work.querySelectorAll(".same:not(.unmark)").forEach((e) => e.classList.add("unmark")); // (the step before is done: its − 2x boxes go back to plain)
          P.size = f.size;
          P.cols = f.cols;
          work.style.fontSize = f.size + "px";
          work.appendChild(row);
          arrange(rowsOf(), P.cols, P.split);
          keepRoom();
        },
        GLIDE,
        { scale: Math.abs(k - 1) > 0.01 ? k : undefined }
      );
      showRule(was);
      if (!/p2-eq|p2-check/.test(cls || "")) row.classList.add("p2-now");
      const show = () => {
        row.cells.forEach((c) => (c.style.opacity = ""));
        CQ.audio.play("ui.pop", { volume: 0.5 });
      };
      if (glide) setTimeout(() => row.isConnected && show(), glide);
      else show();
      let at = glide;
      row.cells.forEach((c) => (at = CQ.writeIn(c, at, /hero/.test(cls || "") ? 60 : 45) + 70));
      await run.wait(at);
      return row;
    };
    // rows fade and go, what stays gliding into their room (and into the tiles' strip, once it is let go)
    const dropRows = async (rows) => {
      rows = rows.filter((r) => r && r.isConnected);
      if (!rows.length && room.hidden === !P.reserve) return;
      const f = fitWith(null, rows);
      const cells = rows.reduce((a, r) => a.concat([...r.children]), []);
      // (back to one column: its line goes with the rows that go)
      const fading = P.cols === 2 && f.cols === 1 ? cells.concat([rule]) : cells;
      if (cells.length) await run.when(Promise.all(fading.map((c) => CQ.anim(c, [{ opacity: 1 }, { opacity: 0 }], { duration: FADE, easing: CQ.EASE.in, essential: true }))));
      const k = P.size / f.size;
      CQ.flip(
        cellsOf().filter((c) => !rows.includes(c.parentNode)),
        () => {
          rows.forEach((r) => r.remove());
          keepRoom();
          P.size = f.size;
          P.cols = f.cols;
          work.style.fontSize = f.size + "px";
          arrange(rowsOf(), P.cols, P.split);
          rule.style.opacity = ""; // (unseen now, if it went; ready for the next time)
        },
        GLIDE,
        { scale: Math.abs(k - 1) > 0.01 ? k : undefined }
      );
      await run.wait(GLIDE);
    };
    // a row with a blank: the Choose box in its place, the tiles' strip kept under the rows for it (ROOM),
    // so its tiles drop out right under it (asked 2026-12-07); the strip goes with the next row's glide
    // once it is answered (P.reserve set back by the caller)
    const askRow = async (text, options, answer, o) => {
      P.reserve = true;
      const row = await addRow(text, (o && o.cls) || "", options);
      const slot = row.querySelector(".p2-slot");
      const blank = CQ.chooseBlank();
      if (slot) slot.replaceWith(blank);
      CQ.fitBlank(blank, options); // (as wide as its answers: "The size of this should be acc to option size")
      CQ.anim(blank, [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1)" }], { duration: 280, easing: CQ.EASE.back, keep: false });
      const ch = CQ.choose(blank, options, answer, Object.assign({ within: () => columnOf(row) }, o));
      ch.row = row;
      return ch;
    };
    // ---- the same done to both sides, by the child (review of 2026-12-04: "add some drag… like we are doing
    // in part 1. Drop in left side… Right side… Before we had add and now in this also add": as the
    // balances' crowns and coins are dragged off the left pan, then the right one). The step's row is
    // written with its two marks (− 2x, ÷ 3, 15 ×) held back, each an empty dashed place; a golden tile
    // with the mark stands in the strip under the rows, and the child drags it into the left side (its
    // place glows), then once more into the right side. Each time it lands, the mark pops into its place,
    // lit as every step's is. A tap on the tile, or Enter, sends it gliding in; let go anywhere else, it
    // glides home. After a while with nothing done, the hand shows the drag. talk: the lines "Drag it to
    // the left side." and "Now drag it to the right side." are said (an equation's first such step).
    const GRIP = { x: 0, y: 30 }; // (the hand's fingertip under the tile's middle, as js/tiles.js has it)
    const shift = (d) => `${d.x}px ${d.y}px`;
    const stageRect = (el, pad) => {
      const r = el.getBoundingClientRect();
      const a = CQ.stage.toStage(r.left, r.top);
      const z = CQ.stage.toStage(r.right, r.bottom);
      return { x0: a.x - pad, y0: a.y - pad, x1: z.x + pad, y1: z.y + pad };
    };
    const dropBoth = async (row, talk) => {
      const spots = [row.cells[0], row.cells[2]].map((c) => c.querySelector(".both.p2-hold"));
      if (spots.some((m) => !m)) return spots.forEach((m) => m && m.classList.remove("p2-hold"));
      await newStep(); // (the left side's drag, and then the right side's, are steps of their own)
      const mark = spots[0].textContent.trim();
      const tray = CQ.el("div", "p2-tiles p2-ops nt-tray nt-open", CQ.ui.layer);
      const tile = CQ.el("div", "nt-tile", CQ.el("div", "nt-slot", tray), `<span class="nt-face">${CQ.rich(mark)}</span>`);
      tile.setAttribute("role", "button");
      tile.setAttribute("aria-label", CQ.fmt(C().ui.dragMark, { v: CQ.speakable(mark) }));
      tile.tabIndex = 0;
      // right under the dashed place it goes into, in the strip kept free for it (asked 2026-12-04: "the -3
      // should… come downside of the dotted rectangle"): under the left one, then under the right one
      const underSpot = (spot) => {
        const s = stageRect(spot, 0);
        const em = parseFloat(getComputedStyle(spot).fontSize) || 80;
        tray.style.left = CQ.clamp((s.x0 + s.x1) / 2 - tray.offsetWidth / 2, 40, CQ.W - 40 - tray.offsetWidth) + "px";
        tray.style.top = Math.min(s.y1 + em * 0.04 + 22, CQ.H - 24 - tray.offsetHeight) + "px";
      };
      underSpot(spots[0]);
      CQ.anim(tray, [{ opacity: 0, transform: "translateY(-24px) scale(.7)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: CQ.EASE.back, keep: false });
      CQ.audio.play("ui.pop", { volume: 0.6 });

      let alive = true;
      let target = null; // the empty place the tile goes to now
      let landed = null; // resolves the side's wait
      let at = { x: 0, y: 0 }; // the tile's shift from its home
      let grab = null;
      let busy = false; // gliding (in, or home)
      const free = () => alive && !busy && !!target;
      const over = () => {
        const c = CQ.centerOf(tile);
        const b = target && stageRect(target, 46);
        return !!(c && b && c.x >= b.x0 && c.x <= b.x1 && c.y >= b.y0 && c.y <= b.y1);
      };
      const glide = (to, ms, easing) => {
        const from = at;
        at = to;
        tile.style.translate = shift(to);
        return CQ.anim(tile, [{ translate: shift(from) }, { translate: shift(to) }], { duration: ms, easing, keep: false });
      };
      const home = async () => {
        busy = true;
        CQ.audio.play("bar.return", { volume: 0.5 });
        await glide({ x: 0, y: 0 }, 300, CQ.EASE.out);
        tile.classList.remove("nt-lifted");
        tile.style.translate = "";
        busy = false;
      };
      // it glides into its place, and melts into the mark there
      const land = async (ms, easing) => {
        busy = true;
        CQ.hand.stop();
        CQ.idle.disarm();
        const spot = target;
        spot.classList.remove("p2-hover");
        const a = CQ.centerOf(tile);
        const z = CQ.centerOf(spot);
        tile.classList.add("nt-lifted");
        if (a && z) await glide({ x: at.x + z.x - a.x, y: at.y + z.y - a.y }, ms, easing);
        if (!alive) return;
        tile.style.opacity = "0";
        spot.classList.remove("p2-hold", "p2-target");
        CQ.audio.play("ui.pop");
        spot.style.display = "inline-block";
        const kf = CQ.motion.reduced
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { opacity: 0, transform: "scale(.4)" },
              { opacity: 1, transform: "scale(1)" },
            ];
        await CQ.anim(spot, kf, { duration: 380, easing: CQ.EASE.back, keep: false, essential: true });
        spot.style.display = "";
        target = null;
        busy = false;
        const r = landed;
        landed = null;
        if (r) r();
      };
      CQ.drag(tile, {
        enabled: free,
        start: (pt) => {
          grab = { pt, at };
          tile.classList.add("nt-lifted");
          CQ.audio.play("bar.pick");
          CQ.hand.stop();
        },
        move: (pt) => {
          if (!grab) return;
          at = { x: grab.at.x + pt.x - grab.pt.x, y: grab.at.y + pt.y - grab.pt.y };
          tile.style.translate = shift(at);
          if (target) target.classList.toggle("p2-hover", over());
        },
        end: () => {
          if (!grab) return;
          grab = null;
          if (target) target.classList.remove("p2-hover");
          if (free() && over()) land(160, CQ.EASE.out);
          else home();
        },
        tap: () => {
          grab = null;
          if (free()) land(420, CQ.EASE.inOut);
          else tile.classList.remove("nt-lifted");
        },
        key: () => free() && land(420, CQ.EASE.inOut),
        // the pointer taken away mid-drag: back under its box, not put in
        cancel: () => {
          const was = grab;
          grab = null;
          if (target) target.classList.remove("p2-hover");
          if (was && !busy) home();
          else tile.classList.remove("nt-lifted");
        },
      });
      // the hand shows it: from the tile to the place that glows
      const nudge = () => {
        if (!free() || grab) return;
        const a = CQ.centerOf(tile);
        const z = CQ.centerOf(target);
        if (a && z) CQ.hand.drag({ x: a.x + GRIP.x, y: a.y + GRIP.y + 96 }, { x: z.x + GRIP.x, y: z.y + GRIP.y }, 1).then(() => CQ.idle.fn === nudge && CQ.idle.reset());
      };
      const finish = () => {
        if (!alive) return;
        alive = false;
        if (CQ.idle.fn === nudge) CQ.idle.disarm();
        if (CQ.hand.active) CQ.hand.stop();
        spots.forEach((m) => m.classList.remove("p2-target", "p2-hover"));
        const r = landed;
        landed = null;
        if (r) r();
        CQ.anim(tray, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: CQ.EASE.in, keep: false }).then(() => tray.remove());
        tray.style.opacity = "0";
      };
      run.onCancel(finish); // (a jump to another screen: the tile goes with the board)
      try {
        for (let k = 0; k < 2; k++) {
          if (k) {
            await newStep();
            // the tile comes again, now under the right side's dashed place
            at = { x: 0, y: 0 };
            tile.style.translate = "";
            tile.classList.remove("nt-lifted");
            underSpot(spots[1]);
            tile.style.opacity = "";
            CQ.anim(tile, [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1)" }], { duration: 300, easing: CQ.EASE.back, keep: false });
            CQ.audio.play("ui.pop", { volume: 0.5 });
          }
          target = spots[k];
          target.classList.add("p2-target");
          const waiting = new Promise((res) => (landed = res));
          if (talk) await say(k ? "eqRight" : "eqLeft", { advance: "auto", pause: 150 });
          else CQ.caption.hide();
          if (CQ.ff.on) land(0, "linear"); // (put in at once while the story runs on to a step: CQ.ff)
          else if (target) {
            const first = !CQ.store.get("markDragSeen", false);
            CQ.store.set("markDragSeen", true);
            CQ.idle.arm(nudge, first && !k ? 900 : 6000);
          }
          await run.when(waiting);
          // (in, it strikes through what it cancels on its side, and they fade back: + 3 − 3; 2x + and
          // − 2x. Part 1's practice and Levels 8–9, a side at a time as each one's step is done)
          if (alive) await run.when(CQ.strikeCancel(row.cells[k ? 2 : 0], "pr-strike"));
          CQ.track("answer", { step: "drop", side: k ? "right" : "left", correct: true });
          await run.wait(250);
        }
      } finally {
        finish();
      }
      P.reserve = false; // (the strip under the rows goes with the next row's glide)
      await run.wait(300);
    };
    const say = (id, o) => CQ.say(id, o);
    const untilEnd = (id) => run.when(CQ.caption.when(CQ.T(id), CQ.T(id)));
    // What a line names lights up on the board as it is said (content.js: lit, askLit, doneLit; CQ.lit):
    // in the equation ("eq") or the newest row (otherwise). Put out when the line has been said, after a
    // short look at it if its last words lit it ("Can we still find x?").
    const rowOf = (w) => (w === "eq" ? rowsOf()[0] : rowsOf().slice(-1)[0]);
    const lightAlong = (id, beats) => (beats ? CQ.lit.along(CQ.T(id), beats, rowOf) : null);
    const litOff = async () => {
      if (CQ.lit.els.length) await run.wait(LIT_HOLD);
      CQ.lit.off();
    };

    // ---- the board cleared for this equation (handed over: the last one's working fades)
    if (carried) {
      await run.when(CQ.anim(note, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, essential: true }));
      note.innerHTML = "";
      note.style.opacity = "";
      P.reserve = false;
      P.split = 0; // (one column, until this one's working runs long)
      await dropRows(rowsOf());
    }
    if (intro) await intro;
    else if (p.intro) await say(p.intro, { advance: "auto", pause: 500 });
    if (p.intro) await newStep(); // (the equation asked: a step after the line before it)
    // the equation, big by itself, written as its line names it (eqOn: "another crown", "brackets",
    // "minus sign"…), not as the line begins (asked 2026-12-01: "show them one by one"); then, the line
    // said, x = Choose under it
    // (what the line names in it lights up as it is said: the brackets on "brackets", x on "find x"…; the
    // row is there, still unwritten, before the lights are armed: a light on eqOn's own words lights it
    // as it is written)
    say(p.ask, { advance: "none" });
    await run.when(CQ.caption.when(CQ.T(p.ask), p.eqOn));
    const adding = addRow(p.eq, "p2-eq hero");
    lightAlong(p.ask, p.askLit);
    const eqRow = await adding;
    await untilEnd(p.ask);
    await litOff();
    eqRow.classList.remove("hero");
    const first = worked ? null : await askRow("x = □", p.choices, p.x, { once: true });
    const res = worked ? { ok: false } : await run.when(first.promise);
    P.reserve = false; // (the tiles' strip goes with the next glide)
    let xRow = first && first.row;
    if (res.ok) {
      xRow.classList.add("final");
      CQ.fx.confetti(CQ.ui.layer, 960, 420, 40);
      CQ.audio.play("confetti");
      await run.wait(900);
    } else {
      // worked through together: the x row goes, and the steps come under the equation
      if (xRow) {
        CQ.track("hint_shown", { level: p.id, tier: 1 });
        await run.wait(700);
        await dropRows([xRow]);
        xRow = null;
      }
      // (the working stays in one column, each row under the one before, however long it runs: review of
      // 2026-12-04, "Do not split the screen. Show below."; P.split stays 0, so arrange never opens a second
      // column)
      // (a first step that says the wrong line itself writes its row on that line's words: Q3's
      // "…Multiply both terms in the bracket by −2." and 5x − 2x + 6 = x + 10 on "by −2")
      if (worked) {
        await newStep();
        await say("qSteps", { advance: "auto", pause: 300 });
      } else if (!(p.steps[0] && p.steps[0].say === p.wrong)) {
        await newStep();
        await say(p.wrong, { advance: "auto", pause: 300 });
      }
      let told = false; // ("Drag it to the left side." said once an equation)
      let both = null; // (the row that did the same to both sides, until the simpler row under it is chosen)
      for (let k = 0; k < p.steps.length; k++) {
        await newStep();
        const st = p.steps[k];
        const last = k === p.steps.length - 1;
        if (st.ask) {
          if (st.say) {
            say(st.say, { advance: "none" });
            lightAlong(st.say, st.lit);
            await untilEnd(st.say);
            await litOff();
          } else CQ.caption.hide();
          const isX = /^x = □$/.test(st.ask);
          const ch = await askRow(st.ask, st.options, st.answer);
          await run.when(ch.promise);
          P.reserve = false; // (its strip goes with the next row's glide; a both-sides step keeps it on)
          if (isX || last) {
            ch.row.classList.add("final");
            xRow = ch.row;
          }
          await run.wait(450);
          // the row above it that did the same to both sides folds away, now that the simpler row under it
          // is chosen (QA of 2026-12-08: worked through, Q2's and Q5's 8 or 9 rows were drawn small; with
          // each done step folded the board holds about half as many, each bigger, and every step is still
          // seen being done)
          if (both) {
            await dropRows([both]);
            both = null;
          }
          continue;
        }
        // the row as the voice says what it does (rowOn: "subtract 2x"…), not before: the learning-section
        // skill, "a mark lands as the line that names it is said, never a beat earlier"
        let said = null;
        if (st.say) {
          said = say(st.say, { advance: "auto", pause: 300 });
          lightAlong(st.say, st.lit); // (what it names in the rows there, before its row comes: "x on both sides")
          await run.when(CQ.caption.when(CQ.T(st.say), st.rowOn || CQ.T(st.say).split(" ")[0]));
        }
        // (a row doing the same to both sides: its two marks left empty, for the child to drag in, the strip
        // under the rows kept free for the mark's tile: dropBoth)
        const hold = /\{\{.+?\}\}.* = .*\{\{.+?\}\}/.test(st.row);
        if (hold) P.reserve = true;
        const row = await addRow(st.row, st.final ? "final" : "", null, hold);
        if (st.final) xRow = row;
        if (said) await said;
        else await run.wait(700);
        CQ.lit.off();
        if (hold) {
          await dropBoth(row, !told);
          told = true;
          both = row;
        }
      }
      CQ.fx.confetti(CQ.ui.layer, 960, 420, 40);
      CQ.audio.play("confetti");
      await run.wait(700);
    }
    // ---- solved: the working between goes; the equation and x stay, and with the done line x is put back
    // into both sides under them (checkRow, below; a "Check: …" line was taken off on 2026-12-01, "remove
    // this check"; the QA of 2026-12-08 asked for this one row, so that "Both sides equal 15" is seen)
    await newStep();
    CQ.caption.hide();
    P.reserve = false; // (no more answers: the tiles' strip goes too)
    await dropRows(rowsOf().filter((r) => r !== eqRow && r !== xRow));
    if (xRow) xRow.classList.remove("p2-now", "p2-done");
    // the crown is won, with its chime, as the line says so (the learning-section skill: its second
    // sentence, "The guardian approves…"); with no line (Q1: its screen "Both sides equal 13. We've found
    // the right value!" was taken out, review of 2026-12-04), as x stands found
    if (p.done) {
      const doneText = CQ.T(p.done);
      const sentences = doneText.split(/(?<=[.!?])\s+/);
      const firstWords = (s) => s.split(" ").slice(0, 2).join(" ");
      const done = say(p.done, { advance: "auto", pause: 600 });
      // the check row (3(3 + 2) = 15 = 3 + 12), written under x as the line begins; what the line names
      // lights in it as it is said: its two = on "equal", then the number both sides come to
      let checking = null;
      if (p.checkRow) {
        await run.when(CQ.caption.when(doneText, doneText.split(" ")[0]));
        checking = addRow(p.checkRow, "p2-check");
      }
      lightAlong(p.done, p.doneLit);
      await run.when(CQ.caption.when(doneText, sentences.length > 1 ? firstWords(sentences[1]) : doneText));
      CQ.audio.play("crown.sparkle");
      CQ.audio.play("correct");
      CQ.hud.crowns++;
      if (checking) await run.when(checking);
      await done;
      CQ.lit.off();
    } else {
      CQ.audio.play("crown.sparkle");
      CQ.hud.crowns++;
      await run.wait(600);
    }
    CQ.track(i === E.length - 1 ? "level_complete" : "answer", { level: p.id });
    // ---- Next: the next equation (or the finale), the board handed over to it
    CQ.caption.hide();
    CQ.next.showNext(true);
    // (the story running on past it to a step, CQ.ff: as if Next had been tapped)
    if (!CQ.ff.on) {
      const nudge = () => CQ.hand.tapAt(CQ.next.tapPoint());
      CQ.idle.arm(nudge, 8000);
      const next = CQ.next.listen();
      try {
        await run.when(next.promise);
      } finally {
        CQ.next.unlisten(next.id);
        if (CQ.idle.fn === nudge) CQ.idle.disarm();
      }
    }
    CQ.next.showNext(false);
    CQ.hand.stop();
    wrap.classList.add("handover");
    // (the next equation, or after the last one the delivery carts, js/carts.js, which take the board away
    // as the castle comes)
    const next = CQ.flow.after(p.id);
    if (next === "finale") {
      // the scene behind the board becomes the finale's meanwhile (unseen): only the jungle and Zippy
      const W = CQ.world;
      [W.balanceLayer, W.grumbleLayer, W.barLayer, W.zippyLayer].forEach((l) => (l.style.opacity = "0"));
    }
    CQ.flow.handOver = next;
  };
})();
