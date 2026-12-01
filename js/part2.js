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
  CQ.choose = function (blank, options, answer, opts) {
    opts = opts || {};
    const key = (v) => String(v);
    let misses = 0;
    let finished = false;
    let resolve;
    const promise = new Promise((res) => (resolve = res));
    // the tiles' row floats in the screen's own layer, under the box (over it, if there is no room under)
    const tray = CQ.el("div", "p2-tiles", CQ.ui.layer);
    const place = () => {
      const r = blank.getBoundingClientRect();
      const a = CQ.stage.toStage(r.left, r.top);
      const z = CQ.stage.toStage(r.right, r.bottom);
      const w = tray.offsetWidth;
      const h = tray.offsetHeight;
      tray.style.left = CQ.clamp((a.x + z.x) / 2 - w / 2, 40, CQ.W - 40 - w) + "px";
      tray.style.top = (z.y + 40 + h > CQ.H - 24 ? a.y - 30 - h : z.y + 40) + "px";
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
      CQ.anim(tray, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: CQ.EASE.in, keep: false }).then(() => tray.remove());
      resolve(res);
    };
    CQ.run.onCancel(() => finish({ cancelled: true })); // (a jump to another screen: the row goes with it)
    // right: the tiles go, the box melts into its answer, and the row glides round the plain answer
    const settle = async () => {
      blank.classList.add("melt");
      tray.style.opacity = "0";
      CQ.anim(tray, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: CQ.EASE.in, keep: false });
      await CQ.sleep(320);
      const s = CQ.el("span", "p2-ans");
      s.innerHTML = CQ.rich(key(answer));
      const row = blank.closest(".pr-row") || blank.parentNode;
      const cells = row ? [...row.children].filter((c) => c !== blank) : [];
      CQ.flip(cells, () => blank.replaceWith(s), 320);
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
  // Part 1's practice, holds the working: the equation big, then x = Choose. The child chooses x, or taps
  // Help me. Right: x = 2 in green. Wrong (or Help me): "Not quite!…" and the equation is worked through,
  // a row at a time, each under the one before (the earlier rows step back), the child choosing in each
  // row with a blank. Solved: the working between goes, the equation and x stay with the check under
  // them, the crown is won (it joins the row of crowns at the board's foot) and Next brings the next one.
  // The board is handed to the next equation (and the last one to the finale), so nothing flickers.
  const BASE = 80; // px: the working's size, measured
  const MIN = 34; // the smallest it is drawn (Q4's ten rows)
  const MAX = 118;
  // While a Choose box is open or still to come, a strip under the rows is kept free for its answer tiles
  // (p2.css, .p2-room, and the main column's gap over it): they drop out of the box into it, never onto
  // the rows, the crowns at the board's foot or Help me.
  const ROOM = 140 + 34;

  function newBoard(i) {
    const wrap = CQ.el("div", "activity p2-eq-act", CQ.ui.overlay);
    CQ.el("div", "nb-dim", wrap);
    CQ.soft.set("activity", []);
    const b = CQ.el("div", "board pr-board p2-board", wrap);
    const main = CQ.el("div", "p2-main", b);
    const work = CQ.el("div", "pr-work p2-work", main);
    const room = CQ.el("div", "p2-room", main);
    room.hidden = true;
    const note = CQ.el("div", "p2-note", main);
    const tally = CQ.el("div", "p2-tally", b);
    tally.setAttribute("aria-hidden", "true");
    for (let k = 0; k < i; k++) CQ.img("crown", "p2-tally-crown", tally); // (the crowns of the equations before)
    const help = CQ.button("btn-wood p2-help hidden", `<span>${C().ui.help}</span>`, C().ui.help, b, () => help.onHelp && help.onHelp());
    CQ.anim(wrap, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, essential: true });
    CQ.anim(b, [{ transform: "scale(.94)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 600, easing: CQ.EASE.out, essential: true });
    CQ.audio.play("scroll.open");
    setTimeout(() => wrap.isConnected && CQ.zippy.setVisible(false), 600);
    wrap.p2 = { b, main, work, room, note, tally, help, size: BASE, reserve: false };
    return wrap;
  }

  CQ.activityEquation = async function (i) {
    const run = R();
    const E = C().equations;
    const p = E[i];
    CQ.next.showNext(false);
    let wrap = CQ.ui.overlay.querySelector(".activity.p2-eq-act.handover");
    const carried = !!wrap;
    if (wrap) wrap.classList.remove("handover");
    else wrap = newBoard(i);
    const P = wrap.p2;
    const { main, work, room, note } = P;

    // ---- the working's rows: left side | = | right side (Part 1's practice grid, .pr-row); a □ is a blank
    const cellsOf = () => [...work.querySelectorAll(".pr-row > *")];
    const makeRow = (text, cls) => {
      const at = text.indexOf(" = ");
      const row = CQ.el("div", "pr-row " + (cls || ""));
      const rich = (t) => CQ.rich(t).replace("□", '<span class="p2-slot"></span>');
      row.cells = [CQ.el("span", "pl", row, rich(text.slice(0, at))), CQ.el("span", "pe", row, "="), CQ.el("span", "pr", row, rich(text.slice(at + 3)))];
      CQ.hideNow(row.cells);
      return row;
    };
    // the size at which the rows (with `extra`, not in yet) fit the board
    const fitWith = (extra) => {
      const was = work.style.fontSize;
      work.style.fontSize = BASE + "px";
      if (extra) work.appendChild(extra);
      const w = work.offsetWidth;
      const h = work.offsetHeight;
      if (extra) extra.remove();
      work.style.fontSize = was;
      const roomW = main.clientWidth - 60;
      const roomH = main.clientHeight - (note.offsetHeight || 0) - 70 - (P.reserve ? ROOM : 0);
      if (!w || !h) return P.size;
      return CQ.clamp(Math.floor(BASE * Math.min(roomW / w, roomH / h)), MIN, MAX);
    };
    const keepRoom = () => (room.hidden = !P.reserve); // (in a glide's change: the rows glide round it)
    // a new row under the others, written in by hand; the rows before step back, the board resizing
    // round them in one glide
    const addRow = async (text, cls) => {
      const row = makeRow(text, cls);
      // a blank takes about the room of its answer while the board is fitted
      const f = fitWith(row);
      const k = P.size / f;
      // (the rows there glide to their new places first: the new row is written once they have made room
      // for it, so the big equation gliding up never runs over it)
      const glide = cellsOf().length ? 340 : 0;
      CQ.flip(
        cellsOf(),
        () => {
          work.querySelectorAll(".pr-row.p2-now").forEach((r) => r.classList.replace("p2-now", "p2-done"));
          work.querySelectorAll(".same:not(.unmark)").forEach((e) => e.classList.add("unmark")); // (the step before is done: its − 2x boxes go back to plain)
          P.size = f;
          work.style.fontSize = f + "px";
          work.appendChild(row);
          keepRoom();
        },
        460,
        { scale: Math.abs(k - 1) > 0.01 ? k : undefined }
      );
      if (!/p2-eq/.test(cls || "")) row.classList.add("p2-now");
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
      const cells = rows.reduce((a, r) => a.concat([...r.children]), []);
      if (cells.length) await run.when(Promise.all(cells.map((c) => CQ.anim(c, [{ opacity: 1 }, { opacity: 0 }], { duration: 340, easing: CQ.EASE.in, essential: true }))));
      const f = (() => {
        rows.forEach((r) => r.remove());
        const v = fitWith(null);
        rows.forEach((r) => work.appendChild(r)); // (back a moment, for the glide's start)
        return v;
      })();
      const k = P.size / f;
      CQ.flip(
        cellsOf().filter((c) => !rows.includes(c.parentNode)),
        () => {
          rows.forEach((r) => r.remove());
          keepRoom();
          P.size = f;
          work.style.fontSize = f + "px";
        },
        460,
        { scale: Math.abs(k - 1) > 0.01 ? k : undefined }
      );
      await run.wait(460);
    };
    // a row with a blank: the Choose box in its place (the tiles' strip kept under the rows for it)
    const askRow = async (text, options, answer, o) => {
      P.reserve = true;
      const row = await addRow(text, (o && o.cls) || "");
      const slot = row.querySelector(".p2-slot");
      const blank = CQ.chooseBlank();
      if (slot) slot.replaceWith(blank);
      CQ.anim(blank, [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1)" }], { duration: 280, easing: CQ.EASE.back, keep: false });
      const ch = CQ.choose(blank, options, answer, o);
      ch.row = row;
      return ch;
    };
    const say = (id, o) => CQ.say(id, o);
    const untilEnd = (id) => run.when(CQ.caption.when(CQ.T(id), CQ.T(id)));

    // ---- the board cleared for this equation (handed over: the last one's working fades)
    if (carried) {
      await run.when(CQ.anim(note, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, essential: true }));
      note.innerHTML = "";
      note.style.opacity = "";
      P.reserve = false;
      await dropRows([...work.children]);
    }
    if (p.intro) {
      await say(p.intro, { advance: "auto", pause: 500 });
    }
    // the equation, big by itself, as its line is said; then x = Choose under it, and Help me
    say(p.ask, { advance: "none" });
    const eqRow = await addRow(p.eq, "p2-eq hero");
    await untilEnd(p.ask);
    eqRow.classList.remove("hero");
    const first = await askRow("x = □", p.choices, p.x, { once: true });
    P.help.classList.remove("hidden");
    CQ.anim(P.help, [{ opacity: 0, translate: "0 10px" }, { opacity: 1, translate: "0 0" }], { duration: 300, easing: CQ.EASE.out, keep: false });
    const helped = new Promise((res) => (P.help.onHelp = () => res({ help: true })));
    const res = await run.when(Promise.race([first.promise, helped]));
    P.help.onHelp = null;
    P.help.classList.add("hidden");
    let xRow = first.row;
    if (res.ok) {
      xRow.classList.add("final");
      CQ.fx.confetti(CQ.ui.layer, 960, 420, 40);
      CQ.audio.play("confetti");
      await run.wait(900);
    } else {
      // worked through together: the x row goes, and the steps come under the equation
      if (res.help) {
        first.cancel();
        CQ.audio.play("ui.tap");
      } else {
        CQ.track("hint_shown", { level: p.id, tier: 1 });
        await run.wait(700);
      }
      await dropRows([xRow]);
      xRow = null;
      await say(res.help ? p.help : p.wrong, { advance: "auto", pause: 300 });
      for (let k = 0; k < p.steps.length; k++) {
        const st = p.steps[k];
        const last = k === p.steps.length - 1;
        // (the tiles' strip is kept only while a Choose box is still to come: Q4's last rows have the room)
        P.reserve = p.steps.slice(k).some((s) => s.ask);
        if (st.ask) {
          if (st.say) {
            say(st.say, { advance: "none" });
            await untilEnd(st.say);
          } else CQ.caption.hide();
          const isX = /^x = □$/.test(st.ask);
          const ch = await askRow(st.ask, st.options, st.answer);
          await run.when(ch.promise);
          if (isX || last) {
            ch.row.classList.add("final");
            xRow = ch.row;
          }
          await run.wait(450);
          continue;
        }
        // the row as the voice says what it does (rowOn: "subtract 2x"…), not before: the learning-section
        // skill, "a mark lands as the line that names it is said, never a beat earlier"
        let said = null;
        if (st.say) {
          said = say(st.say, { advance: "auto", pause: 300 });
          await run.when(CQ.caption.when(CQ.T(st.say), st.rowOn || CQ.T(st.say).split(" ")[0]));
        }
        const row = await addRow(st.row, st.final ? "final" : "");
        if (st.final) xRow = row;
        if (said) await said;
        else await run.wait(700);
      }
      CQ.fx.confetti(CQ.ui.layer, 960, 420, 40);
      CQ.audio.play("confetti");
      await run.wait(700);
    }
    // ---- solved: the working between goes; the equation, x and the check stay (slide 71)
    CQ.caption.hide();
    // (the check is in its place, unseen, while what stays is fitted: the rows leave it its room)
    note.innerHTML = CQ.rich(p.check);
    CQ.hideNow([note]);
    P.reserve = false; // (no more answers: the tiles' strip goes too)
    await dropRows([...work.children].filter((r) => r !== eqRow && r !== xRow));
    if (xRow) xRow.classList.remove("p2-now", "p2-done");
    // each as the line names it (the learning-section skill): the check as it says "Both sides…", and the
    // crown is won, popping into the row of crowns at the board's foot, as it says so (its second
    // sentence: "We've found the right value!", "The guardian approves…")
    const doneText = CQ.T(p.done);
    const sentences = doneText.split(/(?<=[.!?])\s+/);
    const firstWords = (s) => s.split(" ").slice(0, 2).join(" ");
    const done = say(p.done, { advance: "auto", pause: 600 });
    await run.when(CQ.caption.when(doneText, firstWords(sentences[0])));
    note.style.opacity = "";
    CQ.anim(note, [{ opacity: 0, translate: "0 10px" }, { opacity: 1, translate: "0 0" }], { duration: 420, easing: CQ.EASE.out, keep: false });
    await run.when(CQ.caption.when(doneText, sentences.length > 1 ? firstWords(sentences[1]) : doneText));
    const crown = CQ.img("crown", "p2-tally-crown", P.tally);
    CQ.anim(crown, [{ opacity: 0, transform: "translateY(-60px) scale(1.8)" }, { opacity: 1, transform: "translateY(0) scale(1)" }], { duration: 650, easing: CQ.EASE.back, keep: false });
    CQ.audio.play("crown.sparkle");
    CQ.audio.play("correct");
    CQ.hud.crowns++;
    setTimeout(() => {
      const c = CQ.centerOf(crown);
      if (c && crown.isConnected) CQ.fx.sparkle(CQ.ui.layer, c.x, c.y, 12, 90);
    }, 420);
    await done;
    CQ.track(i === E.length - 1 ? "level_complete" : "answer", { level: p.id });
    // ---- Next: the next equation (or the finale), the board handed over to it
    CQ.caption.hide();
    CQ.next.showNext(true);
    const nudge = () => CQ.hand.tapAt(CQ.next.tapPoint());
    CQ.idle.arm(nudge, 8000);
    const next = CQ.next.listen();
    try {
      await run.when(next.promise);
    } finally {
      CQ.next.unlisten(next.id);
      if (CQ.idle.fn === nudge) CQ.idle.disarm();
    }
    CQ.next.showNext(false);
    CQ.hand.stop();
    wrap.classList.add("handover");
    if (i === E.length - 1) {
      // the scene behind the board becomes the finale's meanwhile (unseen): only the jungle and Zippy
      const W = CQ.world;
      [W.balanceLayer, W.grumbleLayer, W.barLayer, W.zippyLayer].forEach((l) => (l.style.opacity = "0"));
      CQ.flow.handOver = "finale";
    } else CQ.flow.handOver = E[i + 1].id;
  };
})();
