/*
 * Zippy's Crown Quest: engine.
 * Small helpers shared by every other file: DOM + text helpers, stage scaling, a frame ticker,
 * tweens, cancellable game flow, sprites, camera, particles, dragging and idle help.
 * Everything lives on the global `CQ` object (classic scripts, no modules, so it runs from file://).
 */
(function () {
  "use strict";
  const CQ = (window.CQ = window.CQ || {});
  const W = 1920;
  const H = 1080;
  CQ.W = W;
  CQ.H = H;

  // Scene layout in stage units (the stage is always 1920 x 1080).
  CQ.L = {
    BX: 1085, // balance centre x
    PIVOT_Y: 390, // the balance's pivot (the hub's centre): its base stands on the paving, above the gold bars
    // (scale was 1.35: asked 2026-12-01, "make grumble slightly small"; then 1.15 until 2026-12-04, when
    // his curled-up sleep came in and he was asked smaller again: "looking is too big, so make him
    // slightly small". x was 262 until Part 2's own sheets, 2026-12-01: further in, so more of him shows;
    // then 290 until the review of 2026-12-04, "Grumble is partially cut off. Move him slightly inward
    // without reducing the space available for the balance": all of him shows in the balances' first view,
    // js/flow.js, LEARN_VIEW, just clear of the left pan's plate)
    GRUMBLE: { x: 318, y: 950, scale: 1 },
    // Zippy hangs by his tail from a tree root that comes down from above the screen.
    // (ax, ay) = where the root swings from (off-screen), len = root length to his tail.
    ZIPPY: { ax: 420, ay: -120, len: 236, scale: 0.72 },
    BAR_BASE: 978, // where the gold bars rest (on the plank tops of their wooden stools)
    BAR_W: 194, // a gold bar on its stand
    STAND_W: 250, // the wooden stool under each gold bar (props/brick-stand.png, from "break stand .png")
    STAND_REST: 112 / 292, // where a bar rests on the stool's plank top, as a part of the stool's height
    // sizes of things on the pans, in balance units (the whole balance is drawn at BAL.S)
    PAN_BAR_W: 126,
    CROWN_W: 150,
    COIN_W: 62, // (56 until 2026-11-23: design review, "Coins are too small… make them bigger")
  };

  // ------------------------------------------------------------------ DOM + text helpers
  CQ.el = function (tag, cls, parent, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  };
  CQ.pos = (e, x, y) => {
    e.style.left = x + "px";
    e.style.top = y + "px";
    return e;
  };
  CQ.box = (e, x, y, w, h) => {
    e.style.left = x + "px";
    e.style.top = y + "px";
    if (w != null) e.style.width = w + "px";
    if (h != null) e.style.height = h + "px";
    return e;
  };
  CQ.img = (key, cls, parent) => {
    const i = CQ.el("img", cls, parent);
    i.src = window.IMAGES[key].src;
    i.alt = "";
    i.draggable = false;
    return i;
  };

  CQ.fmt = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : m));
  // A line by its key, in the language the game is in (locales/locales.json: js/i18n.js), its {v}… filled
  // in; a key with no words shows itself
  CQ.T = (key, v) => T(key, v);

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  // Rich text for captions, bubbles and equations: the variable x in italic serif, real minus signs,
  // superscript powers and a drawn ≠ sign. "x" inside ordinary words (Next, box…) is left alone.
  // Maths marks: [[a|b]] is a fraction (a over b), {{…}} the blue "same on both sides" highlight,
  // <<…>> a red highlight, ##…## a gold one (what has just changed).
  // A highlight holds the numbers (and x), never the signs: + − × ÷ stand plain beside its boxes, each
  // term in a box of its own (asked 2026-11-19, with "+ 8" boxed in x + 8 = 8 + 15: "plus sign will not
  // highlighted. Only digit highlight… Do this in all game"). So ##8 + 15## lights 8 and 15, the + plain
  // between them, and {{− 8}} is − with 8 lit; a {{…}} step keeps its sign with it in a .both span, so
  // the step comes in and goes as one. (A sign with no space after it is a number's own: −6 stays lit
  // whole. A mark holding other markup, a fraction, stays one box.)
  const marked = (inner, cls) =>
    /</.test(inner)
      ? `<span class="${cls}">${inner}</span>`
      : inner
          .split(/(^[+−×÷-] | [+−×÷-] )/)
          .map((p, i) => (i % 2 ? p : p && `<span class="${cls}">${p}</span>`))
          .join("");
  CQ.rich = function (s) {
    return esc(s)
      .replace(/\[\[(.+?)\|(.+?)\]\]/g, '<span class="frac"><span class="fn">$1</span><span class="fd">$2</span></span>')
      .replace(/\{\{(.+?)\}\}/g, (m, t) => `<span class="both">${marked(t, "same")}</span>`)
      .replace(/&lt;&lt;(.+?)&gt;&gt;/g, (m, t) => marked(t, "hot"))
      .replace(/##(.+?)##/g, (m, t) => marked(t, "mark-new"))
      .replace(/ - /g, " − ")
      .replace(/\^(\d)/g, "<sup>$1</sup>")
      .replace(/²/g, "<sup>2</sup>")
      .replace(/(^|[^A-Za-z])x(?![A-Za-z])/g, '$1<i class="v">x</i>')
      .replace(/≠/g, '<span class="neq">=</span>')
      // every plain number in a span of its own (.cn), a power (sup) left as it is (design review,
      // 2026-11-23: "Link colours between the scale and the equation"). The numbers were silver on the maths
      // screens; since the user found that hard to read (same day) they keep the text's own bright ink, and
      // only x has a colour of its own, the crown's gold (styles.css, "the colour link"). (None of the marks
      // above has a digit in its tags.)
      .split(/(<sup>[^<]*<\/sup>)/)
      .map((part, i) => (i % 2 ? part : part.replace(/\d+(?:\.\d+)?/g, '<span class="cn">$&</span>')))
      .join("");
  };
  // The maths of a board or label: CQ.rich, with each sign (+ − × ÷ =) and bracket in a span of its own
  // (.op, .br), so that it can be lit by itself as the voice names it (CQ.lit). (A sign with no space
  // after it is a number's own: −5 stays one number.)
  // A term with x and its number (3x, 0.5x) is one piece too (.xt), lit as one term, one ring round it
  // (review of 2026-12-04: "Highlight 4x and 2x as complete terms rather than highlighting the coefficients
  // and variables separately").
  CQ.richEq = (s) =>
    CQ.rich(s)
      .split(/(<[^>]*>)/)
      .map((p, i) =>
        i % 2
          ? p
          : p.replace(/([+−×÷=])(?= )/g, '<span class="op">$1</span>').replace(/[()]/g, '<span class="br">$&</span>')
      )
      .join("")
      .replace(/(<span class="cn">[^<]*<\/span>)(<i class="v">x<\/i>)/g, '<span class="xt">$1$2</span>');
  // What the voice is naming, lit (asked 2026-12-04: "X should highlight where we're talking about X, and
  // we're talking about the plus. So plus sign highlighted, and when we're talking about the equal sign,
  // so equal sign highlighted. So just see all the game"): an x, a sign, a bracket, a number or a fraction
  // of the maths on screen turns gold, in a ring that takes no room (styles.css, .said), while its words are
  // said, and goes back to plain as the next thing is named or the line ends. One thing at a time, all
  // game long: lighting one puts out the one before. Nothing is lit all the time (x was the crown's gold on
  // every board until then).
  CQ.lit = {
    els: [],
    on(els) {
      this.off();
      this.els = Array.from(els || []).filter(Boolean);
      this.els.forEach((e) => e.classList.add("said"));
      return this.els.length;
    },
    off() {
      this.els.forEach((e) => e.classList.remove("said"));
      this.els = [];
    },
    // The parts of the maths in root that `what` names: "x" (every x), "xterm" (every x with its number:
    // 3x, 0.5x), "=", "+", "−", "×", "÷" (that sign), "brackets", "inBracket" (the terms inside a bracket,
    // not its signs), "bracketBy" (what multiplies a bracket: the 3 of 3(…), the − 2 of − 2(…)),
    // "minusBracket" (the − before a bracket's number), "fractions", "denominators", "decimals", or a
    // number ("13": every one).
    find(root, what) {
      if (!root) return [];
      const all = (sel) => Array.from(root.querySelectorAll(sel));
      const toks = all(".v, .cn, .op, .br");
      const isOp = (t, s) => t && t.classList.contains("op") && (!s || t.textContent === s);
      const isNum = (t) => t && t.classList.contains("cn");
      const opens = toks.filter((t) => t.classList.contains("br") && t.textContent === "(");
      switch (what) {
        case "x":
          return all(".v");
        case "xterm":
          // (a term in one piece, .xt: one ring round 4x; an x by itself, its own)
          return all(".v").reduce((a, v) => {
            const t = v.parentNode && v.parentNode.classList && v.parentNode.classList.contains("xt") ? v.parentNode : v;
            if (!a.includes(t)) a.push(t);
            return a;
          }, []);
        case "brackets":
          return all(".br");
        case "inBracket": {
          let depth = 0;
          return toks.filter((t) => {
            if (t.classList.contains("br")) depth += t.textContent === "(" ? 1 : -1;
            return depth > 0 && !t.classList.contains("br") && !t.classList.contains("op");
          });
        }
        case "bracketBy":
        case "minusBracket":
          return opens.reduce((a, br) => {
            const i = toks.indexOf(br);
            const n = isNum(toks[i - 1]) ? toks[i - 1] : null;
            const m = n && isOp(toks[i - 2], "−") ? toks[i - 2] : null;
            if (what === "minusBracket") return m ? a.concat([m]) : a;
            return a.concat([m, n].filter(Boolean));
          }, []);
        case "fractions":
          return all(".frac");
        case "denominators":
          return all(".fd");
        case "decimals":
          return all(".cn").filter((t) => /\./.test(t.textContent));
        default:
          if (/^[+−×÷=]$/.test(what)) return toks.filter((t) => isOp(t, what));
          // (a number by itself: "two coins" lights the 2 of + 2, not the 2 of 2x)
          return all(".cn").filter((t) => t.textContent === what && !t.closest(".xt"));
      }
    },
    // A line's lights (beats: [{ on, what, in }]): each lights what it names in rowOf(in) as the voice
    // gets to `on` (an exact piece of the line: CQ.caption.when). A step's blue boxes in that row go back
    // to plain first, so only the gold of what is named shows. Resolves once every beat has come; the
    // caller puts the light out when the line has been said (off).
    along(text, beats, rowOf) {
      const gen = CQ.gen;
      return Promise.all(
        (beats || []).map((bt) =>
          CQ.caption.when(text, bt.on).then(() => {
            if (gen !== CQ.gen) return;
            const root = rowOf(bt.in);
            if (!root) return;
            root.querySelectorAll(".same:not(.unmark)").forEach((e) => e.classList.add("unmark"));
            this.on(this.find(root, bt.what));
          })
        )
      );
    },
  };
  // Text for the speech engine: read maths the way a teacher would say it.
  CQ.speakable = function (s) {
    return String(s)
      .replace(/\[\[(.+?)\|(.+?)\]\]/g, "$1 divided by $2")
      .replace(/\{\{|\}\}|<<|>>|##/g, "")
      .replace(/(\d)x(\^2|²)/g, "$1 x squared")
      .replace(/x(\^2|²)/g, "x squared")
      .replace(/(\d)x\b/g, "$1 x")
      .replace(/(\d)\(/g, "$1 times (")
      .replace(/ ?× ?/g, " times ")
      .replace(/ ?÷ ?/g, " divided by ")
      .replace(/(^|[\s(=])[−-](\d)/g, "$1negative $2")
      .replace(/≠/g, " is not equal to ")
      .replace(/ = /g, " equals ")
      .replace(/ =$/g, " equals")
      .replace(/ \+ /g, " plus ")
      .replace(/ [−-] /g, " minus ")
      .replace(/\bLHS\b/g, "L H S")
      .replace(/\bRHS\b/g, "R H S")
      .replace(/…/g, "... ")
      .replace(/—/g, ", ");
  };
  // A number as children write it: a real minus sign, and at most two decimals (12 ÷ 5 = 2.4).
  CQ.num = function (n) {
    const r = Math.round(n * 100) / 100;
    return (r < 0 ? "−" : "") + String(Math.abs(r));
  };

  // ------------------------------------------------------------------ maths + easing
  CQ.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  CQ.lerp = (a, b, t) => a + (b - a) * t;
  CQ.rand = (a, b) => a + Math.random() * (b - a);
  CQ.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  CQ.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  CQ.ease = {
    linear: (t) => t,
    in: (t) => t * t * t,
    out: (t) => 1 - Math.pow(1 - t, 3),
    inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    sine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
    back: (t) => {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
  };
  CQ.EASE = {
    out: "cubic-bezier(.22,1,.36,1)",
    back: "cubic-bezier(.34,1.56,.64,1)",
    inOut: "cubic-bezier(.65,0,.35,1)",
    in: "cubic-bezier(.55,0,1,.45)",
  };

  CQ.motion = {
    reduced: !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches),
  };

  // ------------------------------------------------------------------ running on (Back and Next, a step at a time)
  // Back and Next (top right) go one step of the story at a time (asked 2026-12-08: "next and back button
  // work like the 1-1 interaction back and forward… no need to next full screen and backscreen"): the
  // screen is set up afresh and its story runs on at once, unseen and unheard, through the steps before
  // the one asked for (js/flow.js, CQ.beats), which then plays as ever. While it runs on (CQ.ff.on) every
  // wait and every movement is over as soon as it begins: a beat's wait, a line (shown, not said), a tween,
  // an animation (its end kept), a flight, a move of the view, a sprite's frames; no sound, no sparkle, no
  // hint, nothing counted; the child's answers are given for them (their own, if they gave them before:
  // CQ.beats). The page takes no transition meanwhile (p2.css, html.ff), so what has changed is simply
  // there when the step begins.
  CQ.ff = {
    on: false,
    start() {
      this.on = true;
      document.documentElement.classList.add("ff");
    },
    stop() {
      if (!this.on) return;
      this.on = false;
      // (the styles the run gave are taken now, while transitions are still off: only what changes from
      // here on moves)
      void document.documentElement.offsetWidth;
      document.documentElement.classList.remove("ff");
      // A CSS animation begun on the way (a class that brings a thing in) is over too: the step shows the
      // board as it stands, and nothing comes in again. (Those that go round and round go on.)
      if (document.getAnimations)
        document.getAnimations().forEach((a) => {
          const t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
          if (window.CSSAnimation && a instanceof CSSAnimation && t && isFinite(t.endTime)) safe(() => a.finish());
        });
    },
    // The end of an animation, at once: its last frame's values written into the element's style (what
    // CQ.anim keeps when it ends), and none of its time.
    end(el, keyframes) {
      const last = Array.isArray(keyframes) ? keyframes[keyframes.length - 1] : keyframes;
      if (!last) return;
      Object.keys(last).forEach((p) => {
        if (p === "offset" || p === "easing" || p === "composite") return;
        const v = Array.isArray(last[p]) ? last[p][last[p].length - 1] : last[p];
        safe(() => (p.startsWith("--") ? el.style.setProperty(p, v) : (el.style[p] = v)));
      });
    },
  };

  // ------------------------------------------------------------------ storage + analytics hook
  CQ.store = {
    get(k, d) {
      try {
        const v = localStorage.getItem("cq." + k);
        return v == null ? d : JSON.parse(v);
      } catch (e) {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem("cq." + k, JSON.stringify(v));
      } catch (e) {
        /* storage blocked: progress just isn't saved */
      }
    },
    remove(k) {
      try {
        localStorage.removeItem("cq." + k);
      } catch (e) {
        /* nothing to remove */
      }
    },
  };
  // Replace with a real analytics call when the game is embedded in a platform. (Nothing while the story
  // runs on to a step, CQ.ff: those answers and steps were not the child's.)
  CQ.track = function (event, data) {
    if (CQ.ff.on) return;
    try {
      console.log("[track]", event, data || {});
    } catch (e) {
      /* ignore */
    }
  };

  // ------------------------------------------------------------------ audio facade (never throws)
  // Note: speak() cuts off whatever is being said. When writing story steps, await a line (or use
  // CQ.say with advance "auto") before starting the next one, or the child will miss words.
  const A = () => window.CQAudio;
  const safe = (fn, d) => {
    try {
      return fn();
    } catch (e) {
      return d;
    }
  };
  CQ.audio = {
    init: () => safe(() => A() && A().init()),
    state: () => safe(() => (A() && A().state ? A().state() : "none"), "none"), // 'running' once sound can play
    play: (c, o) => (CQ.ff.on ? undefined : safe(() => A() && A().play(c, o))), // (unheard while the story runs on: CQ.ff)
    music: (n) => safe(() => A() && A().music(n)),
    ambience: (on) => safe(() => A() && A().ambience(on)),
    duck: (on) => safe(() => A() && A().duck(on)),
    stopSpeech: () => safe(() => A() && A().stopSpeech()),
    // the voice holds where it is while the game is paused (a menu or the screens list open: CQ.pauser),
    // and goes on from there
    pauseSpeech: () => safe(() => A() && A().pauseSpeech && A().pauseSpeech()),
    resumeSpeech: () => safe(() => A() && A().resumeSpeech && A().resumeSpeech()),
    speaking: () => safe(() => !!(A() && A().speaking && A().speaking()), false), // a voice line is being spoken
    setEnabled: (k, on) => safe(() => A() && A().setEnabled(k, on)),
    isEnabled: (k) => safe(() => (A() ? !!A().isEnabled(k) : false), false),
    endedAt: 0, // when the last voice line ended (performance.now): the child's turn counts from it (CQ.turn)
    speak(text, opts) {
      if (CQ.ff.on) return Promise.resolve({ spoken: false });
      try {
        if (A()) {
          const said = Promise.resolve(A().speak(text, opts)).catch(() => ({ spoken: false }));
          if (CQ.turn) CQ.turn.sync();
          return said.then((r) => {
            CQ.audio.endedAt = performance.now();
            if (CQ.turn) CQ.turn.sync();
            return r;
          });
        }
      } catch (e) {
        /* fall through */
      }
      return Promise.resolve({ spoken: false });
    },
  };

  // ------------------------------------------------------------------ cancellable game flow
  class CancelError extends Error {
    constructor() {
      super("cancelled");
      this.name = "CancelError";
    }
  }
  CQ.CancelError = CancelError;
  // A step of a chapter left behind when the chapter changes (the menu, Next, a restart) ends with a
  // CancelError. That is the plan, not a fault: when nothing was waiting for that step any more (a line
  // still being said, a reveal on its way), it is not reported as an error.
  window.addEventListener("unhandledrejection", (e) => {
    if (e.reason instanceof CancelError) e.preventDefault();
  });
  function makeToken() {
    const t = { cancelled: false, fns: new Set() };
    t.cancel = () => {
      if (t.cancelled) return;
      t.cancelled = true;
      t.fns.forEach((f) => safe(f));
      t.fns.clear();
    };
    return t;
  }
  CQ.sleep = (ms) => (CQ.ff.on ? Promise.resolve() : new Promise((r) => setTimeout(r, ms))); // (no time while the story runs on: CQ.ff)
  // The game's clock: the time on the wall less the time spent paused (a menu or the screens list open:
  // CQ.pauser). The story's beats are timed by it, so none of them runs on while the game waits: a beat's
  // wait (CQ.run.wait), a line's 15 s cap and a line read without a voice (CQ.caption).
  CQ.clock = {
    off: 0, // ms spent paused so far
    at: 0, // when the pause under way began (0: the clock is running)
    now() {
      return (this.at || performance.now()) - this.off;
    },
    stop() {
      if (!this.at) this.at = performance.now();
    },
    go() {
      if (!this.at) return;
      this.off += performance.now() - this.at;
      this.at = 0;
    },
    // fn after ms of the game's time; returns a function that calls it off
    after(ms, fn) {
      const end = this.now() + ms;
      let id = 0;
      const tick = () => {
        const left = end - this.now();
        if (left <= 0) return fn();
        id = setTimeout(tick, this.at ? 100 : left); // (paused: looks again soon, to go on as the pause ends)
      };
      id = setTimeout(tick, Math.max(0, ms));
      return () => clearTimeout(id);
    },
  };
  // Every step of the story awaits through CQ.run, so jumping to another chapter (or restarting a
  // level) cancels whatever was running cleanly instead of leaving it half-finished.
  // While paused (menu or Word Treasure open) the story holds at its next step.
  CQ.run = {
    token: makeToken(),
    gate: null,
    openGate: null,
    restart() {
      this.token.cancel();
      this.token = makeToken();
      this.resume();
      return this.token;
    },
    pause() {
      if (!this.gate) this.gate = new Promise((r) => (this.openGate = r));
      CQ.clock.stop();
    },
    resume() {
      const open = this.openGate;
      this.gate = null;
      this.openGate = null;
      CQ.clock.go();
      if (open) open();
    },
    when(p) {
      const t = this.token;
      if (t.cancelled) return Promise.reject(new CancelError());
      return new Promise((res, rej) => {
        const off = () => rej(new CancelError());
        t.fns.add(off);
        Promise.resolve(p).then(
          async (v) => {
            while (this.gate && !t.cancelled) await this.gate;
            t.fns.delete(off);
            if (t.cancelled) rej(new CancelError());
            else res(v);
          },
          (e) => {
            t.fns.delete(off);
            rej(e);
          }
        );
      });
    },
    // ms of the game's time: the clock stops while the game is paused (a wait begun just before a menu was
    // opened used to run out under it, and the step went on the moment the menu closed). None while the
    // story runs on to a step (CQ.ff).
    wait(ms) {
      if (CQ.ff.on) return this.when(null);
      return this.when(new Promise((r) => CQ.clock.after(ms, r)));
    },
    // Like wait(), but the clock only runs while the game is on screen and not paused (menu or Word
    // Treasure open), and while busy() is false. Used for "time to listen and look" before the story
    // moves on by itself, so a child never misses a screen.
    hold(ms, busy) {
      if (CQ.ff.on) return this.when(null);
      const t = this.token;
      return this.when(
        new Promise((res) => {
          let left = ms;
          if (!(left > 0)) return res();
          const off = CQ.ticker.add((dt) => {
            if (t.cancelled) return off();
            if (this.gate || document.hidden || (busy && busy())) return;
            left -= dt * 1000;
            if (left <= 0) {
              off();
              res();
            }
          });
        })
      );
    },
    onCancel(fn) {
      if (this.token.cancelled) fn();
      else this.token.fns.add(fn);
    },
  };

  // ------------------------------------------------------------------ frame ticker + tweens
  const tickers = new Set();
  CQ.ticker = {
    add(fn) {
      tickers.add(fn);
      return () => tickers.delete(fn);
    },
  };
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    tickers.forEach((fn) => {
      try {
        fn(dt, now);
      } catch (e) {
        console.error(e);
      }
    });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  const channels = new Map();
  // Value tween. Starting a new tween on the same channel stops the old one.
  CQ.tween = function (dur, fn, ease, channel) {
    ease = ease || CQ.ease.inOut;
    if (CQ.ff.on) dur = 0; // (over at once while the story runs on to a step: CQ.ff)
    if (channel && channels.has(channel)) channels.get(channel).stop();
    return new Promise((res) => {
      let off = null;
      let done = false;
      const start = performance.now();
      const ctl = {
        stop() {
          if (done) return;
          done = true;
          if (off) off();
          if (channel && channels.get(channel) === ctl) channels.delete(channel);
          res(false);
        },
      };
      if (!(dur > 0)) {
        fn(1, 1);
        res(true);
        return;
      }
      if (channel) channels.set(channel, ctl);
      off = CQ.ticker.add((dt, now) => {
        if (done) return;
        const t = Math.min(1, Math.max(0, (now - start) / dur));
        fn(ease(t), t);
        if (t >= 1) {
          done = true;
          off();
          if (channel && channels.get(channel) === ctl) channels.delete(channel);
          res(true);
        }
      });
    });
  };
  CQ.stopTween = (channel) => {
    const c = channels.get(channel);
    if (c) c.stop();
  };
  CQ.stopTweens = () => {
    Array.from(channels.values()).forEach((c) => c.stop());
    channels.clear();
  };

  // Web Animations helper. keep:true (default) commits the final state to inline styles.
  CQ.anim = function (el, keyframes, opts) {
    if (!el || !el.animate) return Promise.resolve();
    const o = Object.assign({ duration: 400, easing: "ease", fill: "both" }, opts || {});
    const keep = o.keep !== false;
    delete o.keep;
    // reduced motion: everything shorter, what the story needs too ("essential": a flight, a burst), just
    // less so (QA of 2026-12-08)
    if (CQ.motion.reduced && o.duration > 300) o.duration = Math.max(200, o.duration * (o.essential ? 0.75 : 0.6));
    delete o.essential;
    // (while the story runs on to a step, CQ.ff: its end at once, kept if it would be; one that goes
    // round and round still goes round)
    if (CQ.ff.on && o.iterations !== Infinity) {
      if (keep) CQ.ff.end(el, keyframes);
      return Promise.resolve();
    }
    let a;
    try {
      a = el.animate(keyframes, o);
    } catch (e) {
      return Promise.resolve();
    }
    return a.finished.then(
      () => {
        if (keep) safe(() => a.commitStyles());
        a.cancel();
      },
      () => {}
    );
  };

  // Hides things AT ONCE, to wait unseen for their turn (or to vanish as a copy takes their place),
  // whatever CSS transition they have. A plain el.style.opacity = "0" on something the browser has
  // already drawn, or only measured, with a CSS opacity transition (the check's rows, .blank boxes…),
  // fades it out over that transition instead: the 25 Nov glitch of the check's "Try x =" and "= ?"
  // boxes seen fading away before they were written in. Their transition is switched off for the one
  // style change, then given back (its own inline value, if it had one).
  CQ.hideNow = function (els) {
    const list = (els && els.nodeType ? [els] : Array.from(els || [])).filter(Boolean); // one, or a list
    if (!list.length) return;
    const was = list.map((e) => e.style.transition);
    list.forEach((e) => {
      e.style.transition = "none";
      e.style.opacity = "0";
    });
    list.forEach((e) => getComputedStyle(e).opacity); // the style change happens now, with no transition
    list.forEach((e, i) => (e.style.transition = was[i]));
  };

  // Fly an element (centre-anchored) from one stage point to another along an arc.
  // opts.filterFrom / filterTo: the CSS filter it starts / ends with (its own by default), so a flight
  // can start looking like the thing it leaves and land looking like the thing it becomes.
  CQ.fly = function (layer, el, from, to, opts) {
    opts = opts || {};
    const dur = opts.duration || 600;
    const arc = opts.arc != null ? opts.arc : -120;
    const arcX = opts.arcX || 0; // a sideways curve, so two things swapping places pass each other
    el.classList.add("flyer");
    layer.appendChild(el);
    CQ.pos(el, from.x, from.y);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const s0 = opts.scaleFrom != null ? opts.scaleFrom : 1;
    const s1 = opts.scaleTo != null ? opts.scaleTo : 1;
    // opts.soft: up first (the top of the arc a third of the way), then it settles gently into place
    const lift = opts.soft ? (t) => 6.75 * t * (1 - t) * (1 - t) : (t) => 4 * t * (1 - t);
    const kf = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const e = CQ.ease.inOut(t);
      kf.push({
        transform: `translate(-50%,-50%) translate(${dx * e + arcX * 4 * t * (1 - t)}px, ${dy * e + arc * lift(t)}px) scale(${
          s0 + (s1 - s0) * e
        }) rotate(${(opts.spin || 0) * e}deg)`,
        opacity: opts.fadeOut && i === 14 ? 0 : 1,
      });
    }
    if (opts.filterFrom || opts.filterTo) {
      const own = getComputedStyle(el).filter;
      kf[0].filter = opts.filterFrom || own;
      kf[14].filter = opts.filterTo || own;
    }
    // a bar's number can grow or shrink on the way (bars on the pans and in Zippy's hands have their
    // own number sizes): numFrom / numTo in px at the flyer's own size
    const num = (opts.numFrom || opts.numTo) && el.querySelector(".num");
    // (by its scale, a transform, not its font size: QA of 2026-12-08)
    if (num) {
      const own = parseFloat(getComputedStyle(num).fontSize) || 1;
      const s0 = (opts.numFrom || own) / own;
      const s1 = (opts.numTo || own) / own;
      const at = (k) => `translate(-50%, -50%) scale(${k})`; // (about its middle, where it is pinned: styles.css, .gbar .num)
      if (CQ.ff.on) num.style.transform = at(s1);
      else num.animate([{ transform: at(s0) }, { transform: at(s1) }], { duration: dur, easing: "ease-in-out", fill: "forwards" });
    }
    return CQ.anim(el, kf, { duration: dur, easing: "linear", essential: true }).then(() => {
      if (opts.remove !== false) el.remove();
    });
  };

  // ------------------------------------------------------------------ stage scaling (16:9 letterbox)
  CQ.stage = {
    scale: 1,
    ox: 0,
    oy: 0,
    el: null,
    init(el) {
      this.el = el;
      // #viewport is fixed to the window; its padding keeps the stage clear of notches.
      const vp = el.parentElement;
      // where the stage meets a band, its edge melts into the band: no hard line (styles.css)
      CQ.el("div", "stage-edge", el);
      const fit = () => {
        const cs = getComputedStyle(vp);
        const pl = parseFloat(cs.paddingLeft) || 0;
        const pt = parseFloat(cs.paddingTop) || 0;
        const vw = vp.clientWidth - pl - (parseFloat(cs.paddingRight) || 0);
        const vh = vp.clientHeight - pt - (parseFloat(cs.paddingBottom) || 0);
        // A screen close to 16:9 (most laptops and browser windows) is filled edge to edge: the stage
        // is drawn a touch bigger and a sliver (1.5% a side at most, where nothing sits) is cut off,
        // so no thin band frames the game. Any other screen keeps the whole stage, with bands.
        const fitIn = Math.min(vw / W, vh / H);
        const fill = Math.max(vw / W, vh / H);
        const s = Math.max(0.05, fill / fitIn <= 1.03 ? fill : fitIn);
        this.scale = s;
        this.ox = pl + (vw - W * s) / 2;
        this.oy = pt + (vh - H * s) / 2;
        el.style.transform = `translate(${this.ox}px, ${this.oy}px) scale(${s})`;
        const band = vw - W * s > 2 ? "x" : vh - H * s > 2 ? "y" : "";
        if (band) document.documentElement.dataset.band = band;
        else delete document.documentElement.dataset.band;
      };
      window.addEventListener("resize", fit);
      window.addEventListener("orientationchange", () => setTimeout(fit, 250));
      fit();
    },
    toStage(cx, cy) {
      return { x: (cx - this.ox) / this.scale, y: (cy - this.oy) / this.scale };
    },
  };

  // ------------------------------------------------------------------ the screen: fullscreen and a light mode
  CQ.screen = {
    // Phones and tablets: Play makes the game fill the whole screen, held sideways (where the browser
    // allows it: Android, iPad; an iPhone keeps its browser bar, unless the game is added to the home screen).
    fullscreen() {
      try {
        if (!(window.matchMedia && matchMedia("(pointer: coarse)").matches)) return;
        const d = document.documentElement;
        if (document.fullscreenElement || document.webkitFullscreenElement) return;
        const req = d.requestFullscreen || d.webkitRequestFullscreen;
        if (!req) return;
        const p = req.call(d, { navigationUI: "hide" });
        const lock = () => screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape").catch(() => {});
        if (p && p.then) p.then(lock, () => {});
        else lock();
      } catch (e) {
        /* a browser without it keeps its page as it is */
      }
    },
    // A light mode for slow devices: no blur behind a "look here" or a formula screen (the dark fade
    // stays), and no idle motion in the background. Chosen at once on a phone (a touch screen under
    // 600 px on its short side: there the blur costs the most and shows the least) or a device with
    // little memory or few cores, or later if the game keeps running below about 40 frames a second.
    lite(on) {
      document.documentElement.classList.toggle("lite", on !== false);
    },
    // The bands round the stage (on a screen that isn't near 16:9) darken with the game, so a dark
    // screen is dark from edge to edge, with no bright frame round it. Each dark state says how dark it
    // is (1: a fade like "look here"; 2: nearly black, like a formula screen; 3: the dip between
    // chapters) or false when it ends.
    shades: new Map(),
    shade(owner, level) {
      if (level) this.shades.set(owner, level);
      else this.shades.delete(owner);
      const max = Math.max(0, ...this.shades.values());
      if (max) document.documentElement.dataset.shade = max;
      else delete document.documentElement.dataset.shade;
    },
  };
  try {
    const phone = window.matchMedia && matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600;
    if (phone || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2)) CQ.screen.lite(true);
  } catch (e) {
    /* unknown: assume a capable device */
  }
  // the frame-rate watch: two slow 2-second spells in a row (while the game is on screen) mean lite
  (function () {
    let t = 0;
    let frames = 0;
    let slow = 0;
    CQ.ticker.add((dt) => {
      if (document.hidden || document.documentElement.classList.contains("lite")) return;
      t += dt;
      frames++;
      if (t < 2) return;
      const fps = frames / t;
      t = 0;
      frames = 0;
      slow = fps < 40 ? slow + 1 : 0;
      if (slow >= 2) CQ.screen.lite(true);
    });
  })();

  // ------------------------------------------------------------------ camera (moves the World layer)
  // A move of the view is an animation of the World's transform that the browser runs by itself, on the
  // graphics card (asked 2026-11-17, with a screen recording in which the scene flashed dark in patches
  // as the view glided into the formula screen): it draws the scene once, sharp at the move's largest
  // zoom, and only moves and zooms that picture. It used to set the transform from the script at every
  // step, so the browser drew the whole scene (blurred, on a big screen) again for every frame, and
  // couldn't keep up. (The browser makes #world a layer of its own only while a move runs, and draws it
  // afresh, sharp, when the move is over: a lasting will-change on #world would keep the zoom it was
  // first drawn at, so the zoomed-in views would look a little soft.) x, y and z still follow the move
  // step by step (a tween on the same curve), for whatever asks where the view is meanwhile (toScreen,
  // toWorld). A move with an easing that has no CSS twin is stepped as before.
  const CSS_EASE = new Map([
    [CQ.ease.linear, "linear"],
    [CQ.ease.in, "cubic-bezier(0.32, 0, 0.67, 0)"],
    [CQ.ease.out, "cubic-bezier(0.33, 1, 0.68, 1)"],
    [CQ.ease.inOut, "cubic-bezier(0.65, 0, 0.35, 1)"],
    [CQ.ease.sine, "cubic-bezier(0.37, 0, 0.63, 1)"],
  ]);
  CQ.camera = {
    x: 0,
    y: 0,
    z: 1,
    el: null,
    shakeEl: null,
    move: null, // the move under way (the browser's animation of it)
    init(worldEl, shakeEl) {
      this.el = worldEl;
      this.shakeEl = shakeEl;
      this.apply();
    },
    css(v) {
      return `translate(${v.x}px, ${v.y}px) scale(${v.z})`;
    },
    apply() {
      if (this.el && !this.move) this.el.style.transform = this.css(this);
    },
    // The move under way stops where the view is now (a new move, a jump or a chapter change takes over).
    halt() {
      const m = this.move;
      if (!m) return;
      this.move = null;
      this.apply(); // (the view where the move had got to, before its animation goes: no jump)
      m.cancel();
    },
    // The view centred on (fx, fy) at zoom z, kept inside the scene, unless free: then it may look past
    // the scene's right edge, where the scene carries on in a mirror image (CQ.ASIDE; js/world.js,
    // mirrorBackground).
    frame(fx, fy, z, free) {
      const x = free ? W / 2 - fx * z : CQ.clamp(W / 2 - fx * z, W - W * z, 0);
      const y = CQ.clamp(H / 2 - fy * z, H - H * z, 0);
      return { x, y, z };
    },
    set(fx, fy, z) {
      this.halt();
      CQ.stopTween("camera");
      Object.assign(this, this.frame(fx, fy, z));
      this.apply();
    },
    to(fx, fy, z, dur, ease, free) {
      const a = { x: this.x, y: this.y, z: this.z };
      const b = this.frame(fx, fy, z, free);
      if (CQ.motion.reduced) dur = Math.min(dur || 0, 300);
      if (CQ.ff.on) dur = 0; // (there at once while the story runs on to a step: CQ.ff)
      ease = ease || CQ.ease.inOut;
      this.halt();
      let m = null;
      const curve = CSS_EASE.get(ease);
      if (dur > 0 && curve && this.el && this.el.animate) {
        try {
          // (fill forwards: it holds the end until the end is written into the style, below)
          m = this.el.animate([{ transform: this.css(a) }, { transform: this.css(b) }], { duration: dur, easing: curve, fill: "forwards" });
        } catch (e) {
          m = null;
        }
        this.move = m;
      }
      return CQ.tween(
        dur,
        (k) => {
          this.x = a.x + (b.x - a.x) * k;
          this.y = a.y + (b.y - a.y) * k;
          this.z = a.z + (b.z - a.z) * k;
          this.apply(); // (only without an animation of its own)
        },
        ease,
        "camera"
      ).then((done) => {
        // ended, or stopped (CQ.stopTweens on a chapter change): the view stays where it has got to, now
        // in the style, and the animation goes (a new move has already taken its own over: halt)
        if (m && this.move === m) {
          this.move = null;
          this.apply();
          m.cancel();
        }
        return done;
      });
    },
    reset(dur) {
      return this.to(W / 2, H / 2, 1, dur || 0);
    },
    toScreen(p) {
      return { x: p.x * this.z + this.x, y: p.y * this.z + this.y };
    },
    toWorld(p) {
      return { x: (p.x - this.x) / this.z, y: (p.y - this.y) / this.z };
    },
    shake(power, dur) {
      if (CQ.motion.reduced || !this.shakeEl || CQ.ff.on) return;
      power = power || 14;
      const kf = [];
      for (let i = 0; i <= 10; i++) {
        const f = (1 - i / 10) * power;
        kf.push({ transform: `translate(${CQ.rand(-f, f)}px, ${CQ.rand(-f, f)}px)` });
      }
      kf[kf.length - 1] = { transform: "translate(0px, 0px)" };
      CQ.anim(this.shakeEl, kf, { duration: dur || 500, easing: "linear", keep: false, essential: true });
    },
  };

  // ------------------------------------------------------------------ sprites (strips made by crown quest/tools/prepare_assets.py)
  class Sprite {
    constructor(parent, cls, scale) {
      this.el = CQ.el("div", "sprite " + (cls || ""), parent);
      this.scale = scale;
      this.sheet = null;
      this.frame = 0;
      this.timer = null;
      this.seq = 0;
      this._res = null;
    }
    show(sheet, frame) {
      const s = window.SPRITES[sheet];
      if (!s) return;
      const k = this.scale;
      if (this.sheet !== sheet) {
        this.sheet = sheet;
        Object.assign(this.el.style, {
          backgroundImage: `url("${s.src}")`,
          backgroundSize: `${s.w * s.count * k}px ${s.h * k}px`,
          width: s.w * k + "px",
          height: s.h * k + "px",
          left: -s.ax * k + "px",
          top: -s.ay * k + "px",
        });
      }
      this.frame = frame;
      this.el.style.backgroundPosition = `${-(frame - 1) * s.w * k}px 0px`;
      if (this.onShow) safe(() => this.onShow(sheet, frame));
    }
    // Play frames (1-based). dur = ms per frame or an array. Resolves true when finished, false if interrupted.
    play(sheet, frames, dur, opts) {
      opts = opts || {};
      this.stop();
      const id = ++this.seq;
      let i = 0;
      // (while the story runs on to a step, CQ.ff: its frames at once, and it ends on its last; one that
      // goes round and round still goes round)
      if (CQ.ff.on && !opts.loop) {
        frames.forEach((f, k) => {
          this.show(sheet, f);
          if (opts.onFrame) safe(() => opts.onFrame(f, k));
        });
        return Promise.resolve(true);
      }
      return new Promise((res) => {
        this._res = res;
        const step = () => {
          if (id !== this.seq) return;
          if (i >= frames.length) {
            if (opts.loop) i = 0;
            else {
              this.timer = null;
              this._res = null;
              res(true);
              return;
            }
          }
          const f = frames[i];
          this.show(sheet, f);
          if (opts.onFrame) safe(() => opts.onFrame(f, i));
          const d = Array.isArray(dur) ? dur[i % dur.length] : dur;
          i++;
          this.timer = setTimeout(step, d);
        };
        step();
      });
    }
    stop() {
      this.seq++;
      clearTimeout(this.timer);
      this.timer = null;
      if (this._res) {
        const r = this._res;
        this._res = null;
        r(false);
      }
    }
    // Sprite size and anchor in stage units for the current sheet.
    metrics() {
      const s = window.SPRITES[this.sheet];
      const k = this.scale;
      return s ? { w: s.w * k, h: s.h * k, ax: s.ax * k, ay: s.ay * k } : { w: 0, h: 0, ax: 0, ay: 0 };
    }
  }
  CQ.Sprite = Sprite;

  // ------------------------------------------------------------------ particles
  const CONFETTI = ["#FFD84D", "#F08A24", "#2BB673", "#3D8BFD", "#E5484D", "#9B5DE5", "#FFFFFF"];
  CQ.fx = {
    confetti(layer, x, y, n) {
      n = CQ.motion.reduced ? 14 : n || 40;
      for (let i = 0; i < n; i++) {
        const p = CQ.el("div", "confetti", layer);
        p.style.background = CQ.pick(CONFETTI);
        if (Math.random() < 0.35) p.style.borderRadius = "50%";
        CQ.pos(p, x, y);
        const dx = CQ.rand(-420, 420);
        const up = CQ.rand(160, 420);
        const fall = CQ.rand(260, 560);
        const r = CQ.rand(-720, 720);
        CQ.anim(
          p,
          [
            { transform: "translate(-50%,-50%) translate(0,0) rotate(0deg)", opacity: 1 },
            { transform: `translate(-50%,-50%) translate(${dx * 0.55}px, ${-up}px) rotate(${r * 0.4}deg)`, opacity: 1, offset: 0.35 },
            { transform: `translate(-50%,-50%) translate(${dx}px, ${fall}px) rotate(${r}deg)`, opacity: 0 },
          ],
          { duration: CQ.rand(1300, 2100), easing: "cubic-bezier(.2,.6,.4,1)", keep: false, essential: true }
        ).then(() => p.remove());
      }
    },
    sparkle(layer, x, y, n, spread) {
      n = n || 8;
      spread = spread || 80;
      for (let i = 0; i < n; i++) {
        const s = CQ.el("div", "sparkle", layer);
        CQ.pos(s, x + CQ.rand(-spread, spread), y + CQ.rand(-spread, spread));
        const size = CQ.rand(0.6, 1.3);
        CQ.anim(
          s,
          [
            { transform: "translate(-50%,-50%) scale(0) rotate(0deg)", opacity: 0 },
            { transform: `translate(-50%,-50%) scale(${size}) rotate(90deg)`, opacity: 1, offset: 0.4 },
            { transform: "translate(-50%,-50%) scale(0) rotate(180deg)", opacity: 0 },
          ],
          { duration: CQ.rand(600, 1000), delay: CQ.rand(0, 400), easing: "ease-out", keep: false, essential: true }
        ).then(() => s.remove());
      }
    },
    // A ring of stars flying out from (x, y) and fading (a first-try win: design review, 2026-11-23)
    stars(layer, x, y, n) {
      n = CQ.motion.reduced ? 5 : n || 10;
      for (let i = 0; i < n; i++) {
        const s = CQ.el("div", "sparkle fx-star", layer);
        CQ.pos(s, x, y);
        const a = (i / n) * Math.PI * 2 + CQ.rand(-0.2, 0.2);
        const r = CQ.rand(150, 230);
        CQ.anim(
          s,
          [
            { transform: "translate(-50%,-50%) translate(0,0) scale(.3) rotate(0deg)", opacity: 0 },
            { transform: `translate(-50%,-50%) translate(${Math.cos(a) * r * 0.6}px, ${Math.sin(a) * r * 0.6}px) scale(1.5) rotate(120deg)`, opacity: 1, offset: 0.35 },
            { transform: `translate(-50%,-50%) translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px) scale(.6) rotate(240deg)`, opacity: 0 },
          ],
          { duration: CQ.rand(900, 1200), delay: i * 30, easing: "ease-out", keep: false, essential: true }
        ).then(() => s.remove());
      }
    },
    // Coins bursting up from (x, y) and falling away, turning (a first-try win)
    coins(layer, x, y, n) {
      n = CQ.motion.reduced ? 5 : n || 12;
      for (let i = 0; i < n; i++) {
        const c = CQ.el("div", "coin-pop", layer);
        CQ.pos(c, x + CQ.rand(-40, 40), y);
        const dx = CQ.rand(-330, 330);
        const up = CQ.rand(220, 420);
        const fall = CQ.rand(160, 360);
        const r = CQ.rand(-540, 540);
        CQ.anim(
          c,
          [
            { transform: "translate(-50%,-50%) translate(0,0) rotate(0deg) scale(.6)", opacity: 0 },
            { transform: `translate(-50%,-50%) translate(${dx * 0.5}px, ${-up}px) rotate(${r * 0.5}deg) scale(1)`, opacity: 1, offset: 0.4 },
            { transform: `translate(-50%,-50%) translate(${dx}px, ${fall - up * 0.2}px) rotate(${r}deg) scale(.9)`, opacity: 0 },
          ],
          { duration: CQ.rand(1100, 1600), delay: i * 25, easing: "cubic-bezier(.2,.6,.4,1)", keep: false, essential: true }
        ).then(() => c.remove());
      }
      CQ.audio.play("coin.clink", { index: 8 });
    },
    dust(layer, x, y, n) {
      n = n || 7;
      for (let i = 0; i < n; i++) {
        const d = CQ.el("div", "dust", layer);
        CQ.pos(d, x + CQ.rand(-60, 60), y + CQ.rand(-14, 6));
        const dx = CQ.rand(-110, 110);
        CQ.anim(
          d,
          [
            { transform: "translate(-50%,-50%) scale(.3)", opacity: 0.85 },
            { transform: `translate(-50%,-50%) translate(${dx}px, ${CQ.rand(-50, -10)}px) scale(${CQ.rand(1.1, 1.8)})`, opacity: 0 },
          ],
          { duration: CQ.rand(600, 900), easing: "ease-out", keep: false, essential: true }
        ).then(() => d.remove());
      }
    },
    ring(layer, x, y, color) {
      const r = CQ.el("div", "fx-ring", layer);
      CQ.pos(r, x, y);
      if (color) r.style.borderColor = color;
      CQ.anim(
        r,
        [
          { transform: "translate(-50%,-50%) scale(.2)", opacity: 0.9 },
          { transform: "translate(-50%,-50%) scale(1.6)", opacity: 0 },
        ],
        { duration: 700, easing: "ease-out", keep: false, essential: true }
      ).then(() => r.remove());
    },
  };
  // (no sparkle, burst or dust while the story runs on to a step: CQ.ff)
  Object.keys(CQ.fx).forEach((k) => {
    const f = CQ.fx[k];
    CQ.fx[k] = function () {
      if (!CQ.ff.on) return f.apply(this, arguments);
    };
  });

  // ------------------------------------------------------------------ dragging (mouse, touch, pen + keyboard)
  // h: { enabled(), start(pt), move(pt), end(pt, moved), tap(pt), key(), cancel() }
  // One thing is dragged at a time, anywhere in the game: a second finger (or pen) put down while the first
  // is dragging is not taken. If the browser takes the pointer away (pointercancel or lost capture: a system
  // gesture, a scroll, a call coming in), cancel() sends the thing home: no answer is given and nothing is
  // taken off.
  let holder = null; // { id, el }: the pointer dragging now
  CQ.drag = function (el, h) {
    let active = null;
    el.addEventListener("pointerdown", (e) => {
      if (e.button > 0) return;
      // (a holder whose element has left the page, cut off by a jump, holds nothing any more)
      if (holder && holder.el.isConnected && holder.id !== e.pointerId) return;
      if (active) return;
      if (h.enabled && !h.enabled()) return;
      e.preventDefault();
      e.stopPropagation();
      safe(() => el.setPointerCapture(e.pointerId));
      const pt = CQ.stage.toStage(e.clientX, e.clientY);
      active = { id: e.pointerId, start: pt, last: pt, t0: performance.now(), moved: false };
      holder = { id: e.pointerId, el };
      if (h.start) h.start(pt);
    });
    el.addEventListener("pointermove", (e) => {
      if (!active || e.pointerId !== active.id) return;
      const pt = CQ.stage.toStage(e.clientX, e.clientY);
      if (!active.moved && Math.hypot(pt.x - active.start.x, pt.y - active.start.y) > 12) active.moved = true;
      active.last = pt;
      if (active.moved && h.move) h.move(pt);
    });
    const finish = (e, cancelled) => {
      if (!active || e.pointerId !== active.id) return;
      const a = active;
      active = null;
      if (holder && holder.el === el) holder = null;
      safe(() => el.releasePointerCapture(e.pointerId));
      if (cancelled) {
        if (h.cancel) h.cancel();
        else if (h.end) h.end(a.start, false); // (let go where it was picked up: it goes home)
        return;
      }
      const pt = CQ.stage.toStage(e.clientX, e.clientY);
      if (!a.moved && performance.now() - a.t0 < 700 && h.tap) h.tap(pt);
      else if (h.end) h.end(pt, a.moved);
    };
    el.addEventListener("pointerup", (e) => finish(e, false));
    el.addEventListener("pointercancel", (e) => finish(e, true));
    el.addEventListener("lostpointercapture", (e) => finish(e, true));
    el.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && (!h.enabled || h.enabled())) {
        e.preventDefault();
        if (h.key) h.key();
        else if (h.tap) h.tap(null);
      }
    });
  };

  // ------------------------------------------------------------------ the child's turn: when the voice has ended
  // While a voice line is being said, the game takes no tap, drag or key on anything in it: the line is
  // said, the things it names come with their words, and the child's turn begins when it has ended (asked
  // 2026-11-26: "make sure the things will happen when the voice end then user can do interaction"). The
  // hint hand (CQ.hand) and the idle help (CQ.idle) wait for it too. Always there: the screens list and
  // replay (top left), Skip, the question bar (a tap hears the line again), Back, open panels and the title
  // screen; Next too in a test build (?qa=1), and → / PageDown for teachers. A press begun while a line was
  // being said is not taken when it ends either (its click). With the voice off there is nothing to wait for.
  CQ.turn = {
    FREE: "#title, #modal, .nav, .nav-list, .skip, .caption, .back-btn",
    // the child may act now: no line is being said (or a panel is open, and the story waits anyway)
    open() {
      return !CQ.audio.speaking() || !!(CQ.pauser && CQ.pauser.count);
    },
    free(el) {
      if (!el || !el.closest || !el.closest("#stage")) return true; // (not the game's: the page itself)
      return !!el.closest(this.FREE) || !!(CQ.qa && el.closest(".next-btn"));
    },
    // Resolves when no line is being said.
    quiet() {
      if (CQ.ff.on || !CQ.audio.speaking()) return Promise.resolve();
      return new Promise((res) => {
        const check = () => (CQ.audio.speaking() ? setTimeout(check, 60) : res());
        check();
      });
    },
    // how long it has been quiet (ms; 0 while a line is being said)
    quietFor() {
      return CQ.audio.speaking() ? 0 : performance.now() - CQ.audio.endedAt;
    },
    // The page knows while a line is being said (styles.css: the game's things show no grab or pointer
    // cursor then, as they can't be taken yet).
    sync() {
      document.documentElement.classList.toggle("vo-on", CQ.audio.speaking());
    },
  };
  (() => {
    const T = CQ.turn;
    let held = false; // the press under way began while a line was being said
    const stop = (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
    };
    document.addEventListener(
      "pointerdown",
      (e) => {
        held = !T.open() && !T.free(e.target);
        if (held) stop(e);
      },
      true
    );
    document.addEventListener(
      "click",
      (e) => {
        const was = held;
        held = false;
        if (T.free(e.target)) return;
        if (was || !T.open()) stop(e);
      },
      true
    );
    // the keys that act in the game (a press on a tile, a bar, a box; Next and Back)
    const GAME_KEYS = ["Enter", " ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "PageUp", "PageDown"];
    document.addEventListener(
      "keydown",
      (e) => {
        held = false;
        // paused (the menu or the screens list open): the game takes no key; the open panel takes its own,
        // and Escape and Tab do their work
        const inPanel = e.target && e.target.closest && e.target.closest("#modal, .nav-list, .nav");
        if (CQ.pauser && CQ.pauser.count && GAME_KEYS.includes(e.key) && !inPanel) return stop(e);
        if ((e.key === "Enter" || e.key === " ") && !T.open() && !T.free(e.target)) stop(e);
      },
      true
    );
  })();

  // ------------------------------------------------------------------ idle help (no action for a while)
  // ms with nothing done, counted from when the voice ended too (CQ.turn): the help never comes while a
  // line is being said, nor straight after one.
  CQ.idle = {
    timer: null,
    fn: null,
    ms: 8000,
    arm(fn, ms) {
      if (CQ.ff.on) return; // (no help while the story runs on to a step: CQ.ff)
      this.fn = fn;
      this.ms = ms || 8000;
      this.reset();
    },
    reset() {
      clearTimeout(this.timer);
      if (!this.fn) return;
      const fire = () => {
        const f = this.fn;
        if (!f) return;
        const quiet = CQ.turn.quietFor();
        if (quiet < this.ms) return (this.timer = setTimeout(fire, quiet ? this.ms - quiet : 200));
        safe(f);
        this.ms = Math.max(this.ms, 12000);
        this.reset();
      };
      this.timer = setTimeout(fire, this.ms);
    },
    disarm() {
      clearTimeout(this.timer);
      this.fn = null;
    },
  };
  ["pointerdown", "keydown"].forEach((t) => window.addEventListener(t, () => CQ.idle.reset(), true));

  // ------------------------------------------------------------------ image preloading
  CQ.preload = function (urls, onProgress) {
    let done = 0;
    CQ._imgs = [];
    return Promise.all(
      urls.map(
        (u) =>
          new Promise((res) => {
            const img = new Image();
            CQ._imgs.push(img);
            const fin = () => {
              done++;
              if (onProgress) onProgress(done / urls.length);
              res();
            };
            img.onload = () => {
              if (img.decode) img.decode().then(fin, fin);
              else fin();
            };
            img.onerror = fin;
            img.src = u;
          })
      )
    );
  };
})();
