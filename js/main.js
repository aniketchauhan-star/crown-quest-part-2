/*
 * Zippy's Crown Quest: boot + title screen.
 * Chapter links (handy for teachers): index.html#B2 makes Start begin at that checkpoint
 * (intro, B1–B3 for the balances, Q1–Q5 for the equations, finale).
 * ?cp=B2 does the same when opened locally.
 */
(function () {
  "use strict";
  const CQ = window.CQ;
  const C = () => window.CONTENT;
  const params = new URLSearchParams(location.search);
  const linkCp = () => {
    const h = (location.hash || "").replace(/^#/, "");
    const cp = params.get("cp") || h;
    return CQ.flow.ORDER.includes(cp) ? cp : null;
  };

  // ------------------------------------------------------------------ the title screen
  // The temple, with only its characters coming in, in an opening like a film (asked 2026-11-06; about 10
  // seconds long since 2026-12-04, slow enough that each thing can be followed: OPEN). Part 2's opening is a
  // sunrise (asked 2026-11-30: "slightly change the animation, different from part 1"): the same cast as
  // Part 1, each coming in a new way. Out of the dark the camera cranes down from the canopy as the sun comes up and its rays swing in, the doorways' fires light one after the
  // other, Zippy drops out of the leaves and catches the vine with his tail, with a bounce, the crown spins
  // up in a beam of light, Grumble rises sleepily and gives a big yawn, the title sign drops in on its vines
  // and swings, the ribbon unrolls under it with the subtitle word by word, and the play button rises from
  // below. (Part 1 had the camera glide back, Zippy fly in, the crown drop, Grumble roar and the sign slam in.)
  // Afterwards the scene stays alive: it turns gently in 3D (on its own and with the mouse; the sign is a
  // little in front of the wall), Zippy swings from his tail, smiles, blinks and waves, Grumble breathes
  // and yawns now and then, the sign and its ribbon sway a little on their vines, a shine runs over the
  // sign, the sun glows, the crown glints, fireflies drift and the fires flicker. A tap during the opening
  // skips to its end (unless the opening was silent: that tap turns its sound on, see TITLE_SFX).
  // The pictures (art/ui/title *.png, made with docs/prompts/ChatGPT-Title-Screen-Prompt.md): the empty
  // temple (tPlate), the sign, its ribbon and the crown, each alone (tLogo, tRibbon, tCrown: x, y = its
  // top-left on the background, in the background's px; s = its scale there), put in place by
  // tools/make_title.swift and tools/make_scene_art.py so the title looks like the old title screen, but
  // sharp. Zippy and Grumble are the game's own (asked 2026-12-01: "use the same zippy and grumble in the
  // starting screen"): Part 2's sprite sheets, the very frames the game shows (ZIPPY and GRUMBLE, below).
  // The play button (or Enter) starts the game afresh from the intro (a chapter link like #B2 starts at
  // that chapter instead). Saved progress and the "first time" hints are reset; settings are kept.
  const TITLE = { P: 1400, ox: 960, oy: 486, zoom: 1.04 }; // the perspective (px), its vanishing point, and a touch of zoom so the edges never show as the scene turns
  const K = () => CQ.W / IMAGES.tPlate.w; // background px -> stage px
  const st = (x, y) => ({ x: x * K(), y: y * K() });
  // The characters: the game's own sheets (window.SPRITES), drawn bigger than in the game (k: stage px per
  // sheet px). Zippy hangs by his tail from the temple's vine, the curl of his tail over it, and swings
  // from there; Grumble stands in his doorway, behind the ledge. Their frames (Part 2's sheets:
  // docs/prompts/part2/06-zippy-hold.md and 03-grumble-roar.md) and their idle life (frames, and how long
  // each shows, ms): Zippy waves at the player, smiles and blinks; Grumble stands guard and yawns now and
  // then.
  const ZIPPY = {
    sheet: "zippy_hold",
    k: 1.2,
    hook: { x: 410, y: 158 }, // on the background (its px): the middle of the vine, where the curl of his tail lies over it...
    curl: { x: 164, y: 60 }, // ...and that point of the curl, in his frame (sheet px)
    fall: 2, // a big stretch: arms flung wide as he drops ("wheee!")
    caught: 4, // hee hee: giggling, legs kicking, as he bounces on the vine
    rest: 8, // a happy, open smile (6 is its blink: 6, 7 and 8 share one body)
    wave: 5, // hello!
    idle: { frames: [5, 8, 6, 8, 6, 8, 6, 8], ms: [1600, 2600, 130, 2400, 120, 150, 120, 2500] }, // 5: hello! (a wave)
  };
  // The stretch of the background's vine drawn in front of the curl of his tail (background px), so the
  // tail wraps round it: along the vine's top edge, down the inner edge of the curl's right side (the
  // tail's own dark line, which stays in front, so the tail keeps its outline) to the vine's lower edge,
  // and back along that. Each edge sits half a pixel inside the vine's outline. The curl is the same in
  // every frame of his sheet; re-measure if the background or ZIPPY.hook/curl change.
  const VINE_FRONT = [
    [335, 174.5], [340, 172.5], [348, 169.5], [356, 166.5], [364, 163.5], [372, 159.5], [380, 155.5], [388, 151.5],
    [392, 149.5], [396, 147], [404, 143.5], [412, 138.5], [420, 133],
    [420, 150], [421, 155], [421, 166], [419, 168], [417, 170], [413.5, 173], [410, 175], [407, 176.5], [404, 178],
    [403.5, 182.5], [400, 185.5], [396, 187.5], [392, 189.5], [388, 191.5], [380, 195.5], [372, 198.5], [364, 202.5],
    [356, 205.5], [348, 208.5], [340, 211.5], [335, 213],
  ];
  const GRUMBLE = {
    sheet: "grumble_roar",
    k: 1,
    feet: { x: 1098, y: 762 }, // on the background: under his feet (behind the ledge, which hides him below his hips)
    rest: 1, // hmph!: fists on his hips, eyes half shut, standing guard
    yawn: 2, // a big yawn, both arms stretched up...
    stretch: [
      // ...and he stretches tall (about his feet)
      { transform: "scale(1)" },
      { transform: "scale(1.05, 1.13) rotate(-1.5deg)", offset: 0.35 },
      { transform: "scale(1.06, 1.15) rotate(1.5deg)", offset: 0.65 },
      { transform: "scale(1)" },
    ],
    idle: { frames: [1, 2], ms: [8800, 1200] },
  };
  // The start screen's sounds (asked 2026-12-01: "add sound effects on a start screen also"). Browsers keep
  // a page silent until its first tap, so the opening is often seen without its sounds: the first tap or
  // key on the start screen turns the sound on, and a tap that does so during the opening lets it carry
  // on, now with its sounds (once the sound is on, a tap skips it, as before). Then the idle life has its
  // sounds, soft and only now and then (TITLE_SFX: Zippy giggles as he waves, every other wave, and
  // Grumble's yawn is heard), and Zippy, Grumble and the crown answer a tap (POKE: each in turn with one
  // of its moves; pose: the frame shown, sfx: its sound, volume 0..2; kf: how it moves, about the point
  // it hangs or stands on).
  const TITLE_SFX = {
    wave: { name: "zippy.giggle", volume: 0.45, every: 2 },
    yawn: { name: "grumble.yawn", volume: 0.5 },
  };
  const POKE = {
    zippy: {
      moves: [
        { pose: 4, sfx: "zippy.giggle", volume: 0.9 }, // hee hee: he kicks his legs on the vine
        { pose: 2, sfx: "zippy.whee", volume: 0.75 }, // arms flung wide: wheee!
      ],
      kf: [
        { transform: "rotate(0)" },
        { transform: "rotate(9deg)", offset: 0.3 },
        { transform: "rotate(-5deg)", offset: 0.62 },
        { transform: "rotate(2deg)", offset: 0.84 },
        { transform: "rotate(0)" },
      ],
      ms: 560,
    },
    grumble: {
      moves: [
        { pose: 3, sfx: "grumble.boing", volume: 0.8 }, // Boing! he pops up
        { pose: 4, sfx: "grumble.snort", volume: 0.9 }, // Grr: a cross snort
      ],
      kf: [
        { transform: "translateY(0) scale(1)" },
        { transform: "translateY(0) scale(1.07, .91)", offset: 0.18 },
        { transform: "translateY(-20px) scale(.96, 1.08)", offset: 0.48 },
        { transform: "translateY(0) scale(1.03, .97)", offset: 0.78 },
        { transform: "translateY(0) scale(1)" },
      ],
      ms: 520,
    },
    crown: {
      moves: [{ sfx: "crown.sparkle", volume: 0.8 }],
      kf: [
        { transform: "translateY(0) scale(1)" },
        { transform: "translateY(-24px) scale(1.07)", offset: 0.42 },
        { transform: "translateY(0) scale(1.02, .98)", offset: 0.8 },
        { transform: "translateY(0) scale(1)" },
      ],
      ms: 480,
    },
    hold: 700, // how long Zippy's or Grumble's pose shows before his idle life goes on
    gap: 250, // taps on one of them closer together than this (ms) are let go
  };
  // On the background (title background.png, in its px):
  const GRUMBLE_FRONT = [[840, 686], [1234, 686], [1238, 664], [1252, 654], [1290, 648], [1340, 645]]; // the ledge and the pedestal's corner in front of him (left to right)
  const FIRES = [[646, 748, 1.0], [995, 630, 1.3]]; // the glowing doorways (where, and how big)
  const PLAY_AT = { x: 1000, y: 905, w: 320 }; // the play button's centre on the stage, and its width
  const DISC = { x: 0.4875, y: 0.504 }; // the middle of its wooden disc, across and down its picture (a touch left of the picture's middle)
  // Play: when each part of the absorb happens (ms after the button springs back up from the press; see go)
  const TL = {
    up: 170, // the button has sprung up, glowing
    wind: 290, // it has wound back a little, ready to spin
    gone: 850, // it has spun away into its own centre (the sound's "gulp": GULP in js/audio.js, 'title.absorb')
    drain: 760, // the dark has come in from the edges to the button
    dusk: 520, // the rest of the light goes, over duskFor ms: then the screen is dark, and the game begins under it
    duskFor: 420,
    wink: 830, // the last glint
  };
  const SIGN_Z = 110; // the title sign stands this far in front of the wall
  // The opening: when each part of it begins (ms after it starts), and how long each move takes. Slowed
  // down (asked 2026-12-04: "the things happens in very fast ... so that user can understand what's
  // happening"): one thing at a time, each with its own moment before the next comes in. Then a little
  // faster again the same day ("too slow ... slightly fast ... slow but not too much slow, user can
  // read"): still one thing at a time, in the same order, but the gaps between them shorter and each
  // move a touch quicker (it ended at 13.8 s; 5.5 s before that). Then the "Part 2" ribbon was taken
  // away (asked 2026-12-04: "remove the part 2 ribbon"; no tRibbon in IMAGES, so ribbon and words below
  // are not used), and the play button rises as the sign settles, at about 8.6 s; it all ends at about
  // 9.4 s. (A ribbon brought back would need play after its words again.) A tap still skips to its end.
  const OPEN = {
    darkFor: 1100, // the dark lifts
    craneFor: 2800, // the camera cranes down from the canopy
    sunFor: 2000, // the sun comes up...
    shafts: 250, // ...and its rays swing in, one shaftGap after the other
    shaftGap: 350,
    shaftsFor: 1800,
    chime: 300, // the dawn's bells
    fires: 800, // the small doorway's fire lights, the big one fireGap later
    fireGap: 450,
    fireFor: 1100,
    zippy: 2200, // Zippy drops out of the leaves...
    zippyFor: 1500, // ...and has caught his vine at 42% of this
    crown: 3900, // the crown spins up in its beam of light (the beam comes beamLead before it)
    crownFor: 1200,
    beamLead: 350,
    beamFor: 2000,
    grumble: 5000, // Grumble rises, sleepily...
    grumbleFor: 1000,
    yawn: 6100, // ...and yawns
    yawnFor: 1100,
    sign: 7200, // the sign drops in on its vines...
    signFor: 1300, // ...and lands at 42% of this
    ribbon: 8450, // the ribbon unrolls under it
    ribbonFor: 700,
    words: 8850, // the subtitle comes in, a word every WORD_GAP ms
    wordFor: 500,
    play: 8600, // the play button rises, as the sign settles
    playFor: 800,
    end: 9400, // the idle life begins
  };
  const WORD_GAP = 220;

  CQ.title = {
    // Only the start screen and the play button: no other words.
    build(root) {
      this.root = root;
      root.innerHTML = "";
      root.setAttribute("aria-label", C().title.subtitle ? `${C().title.name}: ${C().title.subtitle}` : C().title.name);
      document.documentElement.classList.add("on-title"); // the bands round the stage show the start screen
      this.gen = 0;
      this.timers = [];
      this.played = false;
      this.words = [];
      this.pokes = {}; // how many times each was tapped (POKE)
      this.waves = 0; // Zippy's waves (TITLE_SFX)
      this.woke = false; // a tap has turned the sound on (unmute)
      this.cam = CQ.el("div", "t-cam", root); // the camera's move in the opening (and its touch of zoom)
      this.drift = CQ.el("div", "t-drift", this.cam); // its slow turn afterwards
      this.tilt = CQ.el("div", "t-tilt", this.drift); // and its turn with the mouse
      // the wall: the start screen without its characters, with the doorways' fires and the light
      this.card = CQ.el("div", "t-layer t-card", this.tilt);
      CQ.img("tPlate", "t-plate", this.card);
      this.fires = FIRES.map(([x, y, k]) => {
        const f = CQ.el("div", "t-fire", this.card);
        const p = st(x, y);
        CQ.pos(f, p.x, p.y);
        f.style.setProperty("--k", k);
        f.style.animationDelay = (-Math.random() * 3).toFixed(2) + "s";
        return f;
      });
      // the morning sun's glow in the top left corner, where its rays come in
      this.sun = CQ.el("div", "t-sun", this.card);
      this.shafts = ["t-shaft a", "t-shaft b"].map((c) => CQ.el("div", c, this.card));
      // each picture where it is in the start screen
      const put = (key, cls, parent) => {
        const im = IMAGES[key];
        const p = st(im.x, im.y);
        const k = (im.s || 1) * K(); // the picture is kept larger than shown, so it stays sharp
        const wrap = CQ.el("div", "t-piece " + cls, parent);
        CQ.box(wrap, p.x, p.y, im.w * k, im.h * k);
        CQ.img(key, "", wrap);
        return wrap;
      };
      // each character as the game draws it (its sprite: CQ.Sprite), in a piece whose corner is its sheet's
      // anchor (Zippy: the tip of his tail; Grumble: under his feet), placed so that the point `at` of its
      // frame (sheet px) is at p on the stage; the piece moves, turns and squashes about that point
      const cast = (c, cls, parent, p, at) => {
        const s = window.SPRITES[c.sheet];
        const o = { x: (at.x - s.ax) * c.k, y: (at.y - s.ay) * c.k }; // (the point, from the anchor)
        const wrap = CQ.pos(CQ.el("div", "t-piece " + cls, parent), p.x - o.x, p.y - o.y);
        wrap.style.transformOrigin = `${o.x.toFixed(1)}px ${o.y.toFixed(1)}px`;
        const sprite = new CQ.Sprite(wrap, "t-sprite", c.k);
        sprite.show(c.sheet, c.rest);
        sprite.el.style.transformOrigin = `${(at.x * c.k).toFixed(1)}px ${(at.y * c.k).toFixed(1)}px`; // (a tap's move: POKE)
        return { wrap, sprite, c, at: 0 };
      };
      // Grumble stands in his doorway behind the ledge: he is only seen above it (a fixed clip, so he can
      // rise from behind it)
      this.grumbleBay = CQ.el("div", "t-bay", this.card);
      const front = GRUMBLE_FRONT.map(([x, y]) => st(x, y));
      this.grumbleBay.style.clipPath = `polygon(0 0, 1920px 0, 1920px ${front[front.length - 1].y.toFixed(1)}px, ` +
        front.slice().reverse().map((q) => `${q.x.toFixed(1)}px ${q.y.toFixed(1)}px`).join(", ") +
        `, 0 ${front[0].y.toFixed(1)}px)`;
      const gs = window.SPRITES[GRUMBLE.sheet];
      const grumble = cast(GRUMBLE, "t-grumble", this.grumbleBay, st(GRUMBLE.feet.x, GRUMBLE.feet.y), { x: gs.ax, y: gs.ay });
      this.grumble = grumble.wrap;
      this.grumbleSprite = grumble.sprite;
      this.cast = { grumble };
      // the beam of light the crown spins up in (seen only in the opening), from the top of the scene down
      // to the pedestal, behind the crown
      const cb = this.at("tCrown", 0.5, 1);
      this.beam = CQ.box(CQ.el("div", "t-beam", this.card), cb.x - 190, 0, 380, cb.y + 30);
      this.crown = put("tCrown", "t-crown", this.card);
      // Zippy hangs by his tail from the vine (it is the background's, behind him): the curl of his tail lies
      // over it, and he swings from there
      const zippy = cast(ZIPPY, "t-zippy", this.card, st(ZIPPY.hook.x, ZIPPY.hook.y), ZIPPY.curl);
      this.zippy = zippy.wrap;
      this.zippySprite = zippy.sprite;
      this.cast.zippy = zippy;
      // ...and wraps round it (asked 2026-12-04, "this tail should wrap with the bail"): a copy of the
      // background, cut to the stretch of vine that passes the curl's left side and middle, is drawn over
      // him, so his tail rises in front of the vine, curls over it and tucks in behind it. It shows once he
      // hangs still (the opening's drop and bounce move his tail off the vine; finish shows it too).
      this.vineFront = CQ.img("tPlate", "t-plate t-vine-front", this.card);
      this.vineFront.style.clipPath = `polygon(${VINE_FRONT.map(([x, y]) => {
        const q = st(x, y);
        return `${q.x.toFixed(1)}px ${q.y.toFixed(1)}px`;
      }).join(", ")})`;
      // The card is a 3D scene (preserve-3d): a child with no transform of its own is drawn flat into the
      // wall, behind Zippy (his piece has a transform), whatever its place in the page, so the vine never
      // showed over his tail (asked again 2026-12-04, the same words). It is its own plane 1 px in front
      // of him, scaled back about the vanishing point (as the layers below are) so it sits exactly on the
      // wall's vine.
      const VZ = 1;
      this.vineFront.style.transformOrigin = `${TITLE.ox}px ${TITLE.oy}px`;
      this.vineFront.style.transform = `translateZ(${VZ}px) scale(${((TITLE.P - VZ) / TITLE.P).toFixed(6)})`;
      // the fireflies drift in the air in front of the wall, and the sign stands a little in front of it
      // (each layer drawn so that, seen through the perspective, it is exactly in place at rest)
      const layer = (cls, z) => {
        const el = CQ.el("div", "t-layer " + cls, this.tilt);
        el.style.transform = `translateZ(${z}px) scale(${((TITLE.P - z) / TITLE.P).toFixed(4)})`;
        return el;
      };
      const air = layer("t-air", 60);
      for (let i = 0; i < 16; i++) {
        const f = CQ.el("div", "t-fly", air);
        CQ.pos(f, 120 + ((i * 457) % 1700), 160 + ((i * 263) % 760));
        f.style.animationDuration = (5 + (i % 5) * 1.3).toFixed(1) + "s";
        f.style.animationDelay = (-(i * 0.9) % 7).toFixed(1) + "s";
      }
      this.sign = put("tLogo", "t-logo", layer("t-front", SIGN_Z));
      // the shine runs over the sign only, cut to its shape by its picture (a CSS mask). Opened straight
      // from the folder (file://) the browser won't load a mask picture and keeps retrying, an error each
      // time, so there the sign simply has no shine.
      if (location.protocol !== "file:") {
        this.sign.style.setProperty("--shape", `url(${IMAGES.tLogo.src})`);
        this.sign.classList.add("shine");
      }
      // the red ribbon under the sign, over its lower plank, with the game's subtitle on it (2026-11-30:
      // "The Balanced Treasure"; its picture and place: tools/make_scene_art.py)
      this.ribbon = IMAGES.tRibbon ? put("tRibbon", "t-ribbon", this.sign.parentNode) : null;
      if (this.ribbon) this.ribbonWords(this.ribbon);
      // the sign hangs from its top middle (it drops in and swings from there, and sways a little), and
      // the ribbon sways with it, about the same point
      this.sign.style.transformOrigin = "50% 0";
      if (this.ribbon) {
        const sg = st(IMAGES.tLogo.x, IMAGES.tLogo.y);
        const rb = st(IMAGES.tRibbon.x, IMAGES.tRibbon.y);
        const sw = IMAGES.tLogo.w * (IMAGES.tLogo.s || 1) * K();
        this.ribbon.style.transformOrigin = `${(sg.x + sw / 2 - rb.x).toFixed(1)}px ${(sg.y - rb.y).toFixed(1)}px`;
      }
      this.fx = CQ.el("div", "t-fx", root); // sparkles, dust, the roar (flat, over the scene)
      this.black = CQ.el("div", "t-black", root); // the opening starts in the dark
      // the play button: the wooden one (start button.png), at the foot of the scene
      const pw = PLAY_AT.w;
      const ph = (PLAY_AT.w * IMAGES.startButton.h) / IMAGES.startButton.w;
      this.startBtn = CQ.button(
        "start-btn",
        `<img src="${IMAGES.startButton.src}" alt="" draggable="false">`,
        C().title.start, // read by screen readers only
        root,
        () => this.go(linkCp() || "intro", { reset: true })
      );
      CQ.box(this.startBtn, PLAY_AT.x - pw / 2, PLAY_AT.y - ph / 2, pw, ph);
      this.startBtn.classList.add("t-hidden");
      // the scene turns a little with the mouse, as if seen from where it points
      root.addEventListener("pointermove", (e) => {
        if (CQ.motion.reduced || document.documentElement.classList.contains("lite")) return;
        const p = CQ.stage.toStage(e.clientX, e.clientY);
        const nx = Math.max(-1, Math.min(1, p.x / 960 - 1));
        const ny = Math.max(-1, Math.min(1, p.y / 540 - 1));
        this.tilt.style.transform = `rotateY(${(nx * 1.8).toFixed(2)}deg) rotateX(${(-ny * 1.2).toFixed(2)}deg)`;
      });
      // a tap turns the sound on (TITLE_SFX); during the opening, once the sound is on, it skips to the
      // opening's end; afterwards Zippy, Grumble and the crown answer it (POKE)
      root.addEventListener("pointerdown", (e) => {
        const woke = this.unmute();
        if (e.target.closest(".start-btn")) return;
        if (this.playing) {
          if (!woke) this.finish();
        } else this.poke(e.target);
      });
      // Enter or Space does the same, then presses the play button (the keyboard's way in)
      this.onKey = (e) => {
        if ((e.key !== "Enter" && e.key !== " ") || this.going || (CQ.pauser && CQ.pauser.count)) return;
        e.preventDefault();
        const woke = this.unmute();
        if (this.playing) {
          if (!woke) this.finish();
        } else if (!this.startBtn.classList.contains("t-hidden")) this.startBtn.click();
      };
      window.addEventListener("keydown", this.onKey);
      root.classList.add("t-waiting"); // before the opening: the characters wait, unseen, in the dark
    },
    // The subtitle on the ribbon's red front (tx, ty, tw, th: where the front is, in parts of the ribbon's
    // picture), as large as the front is tall; a longer one (another language) is drawn smaller, to fit.
    ribbonWords(wrap) {
      const im = IMAGES.tRibbon;
      const k = (im.s || 1) * K();
      const [w, h] = [im.w * k, im.h * k];
      const face = CQ.box(CQ.el("div", "t-ribbon-face", wrap), im.tx * w, im.ty * h, im.tw * w, im.th * h);
      const words = CQ.el("span", "t-ribbon-words", face);
      // each word on its own (cream letters over an outlined copy), so the opening can bring them in one
      // by one
      (C().title.subtitle || "").split(/\s+/).filter(Boolean).forEach((w, i) => {
        if (i) words.appendChild(document.createTextNode(" "));
        const s = CQ.el("span", "t-rw", words);
        s.textContent = s.dataset.text = w;
      });
      this.words = Array.from(words.children);
      const size = im.th * h * 0.74; // (a short subtitle, "Part 2", fills the front's height)
      words.style.fontSize = size.toFixed(1) + "px";
      const room = im.tw * w * 0.88;
      if (words.offsetWidth > room) words.style.fontSize = ((size * room) / words.offsetWidth).toFixed(1) + "px";
    },
    // While the rest of the pictures load behind the title, a slim golden bar at its foot fills up.
    progress(p) {
      if (!this.root) return;
      if (!this.bar) this.bar = CQ.el("div", "title-load", this.root, '<div class="tl-fill"></div>');
      this.bar.firstChild.style.width = Math.round(p * 100) + "%";
      this.bar.classList.toggle("done", p >= 1);
    },
    // Stage points for the effects: on a character (fx, fy: 0..1 across and down it)
    at(key, fx, fy) {
      const im = IMAGES[key];
      const k = im.s || 1;
      return st(im.x + im.w * k * fx, im.y + im.h * k * fy);
    },
    // The opening (Part 2's sunrise: see the top of this section), then the title and the play button. Each
    // step at its time (OPEN, ms).
    play() {
      if (this.played) return;
      this.played = true;
      const gen = ++this.gen;
      this.root.classList.remove("t-waiting");
      if (CQ.motion.reduced) return this.finish(); // no film: straight to the title
      this.playing = true;
      this.root.classList.add("t-opening");
      const at = (ms, fn) => this.timers.push(setTimeout(() => gen === this.gen && fn(), ms));
      const sfx = (name, o) => CQ.audio.play(name, o);
      const A = (el, kf, o) => CQ.anim(el, kf, Object.assign({ keep: false, essential: true, fill: "backwards" }, o));
      const Z = TITLE.zoom;
      const T = OPEN;
      // 0 s: the dark lifts as the sun comes up, and the camera cranes down from the canopy into the temple
      sfx("title.boom", { volume: 0.55 });
      A(this.black, [{ opacity: 1 }, { opacity: 0 }], { duration: T.darkFor, easing: "ease-out" }).then(() => this.black.classList.add("gone"));
      // (it starts high and close, looking a little down at the vines, and comes down to the temple; the
      // scene's top edge stays above the screen's all the way)
      A(this.cam, [
        { transform: `translateY(160px) translateZ(420px) rotateX(-8deg) scale(${Z})` },
        { transform: `translateY(0) translateZ(0) rotateX(0) scale(${Z})` },
      ], { duration: T.craneFor, easing: "cubic-bezier(.4,0,.2,1)" });
      A(this.sun, [
        { transform: "scale(.35)", opacity: 0 },
        { transform: "scale(1.08)", opacity: 1, offset: 0.55 },
        { transform: "scale(1)", opacity: 0.75 },
      ], { duration: T.sunFor, easing: CQ.EASE.out });
      // the sun's rays swing into place
      this.shafts.forEach((s, i) =>
        A(s, [{ transform: "rotate(-52deg)", opacity: 0 }, { transform: "rotate(-24deg)", opacity: 0.8 }], { duration: T.shaftsFor, delay: T.shafts + i * T.shaftGap, easing: CQ.EASE.out })
      );
      at(T.chime, () => sfx("focus.in", { volume: 0.8 }));
      // the doorways' fires light, the small one first
      this.fires.forEach((f, i) => {
        const d = T.fires + i * T.fireGap;
        A(f, [
          { transform: "translate(-50%,-60%) scale(.15)", opacity: 0 },
          { transform: "translate(-50%,-66%) scale(1.6,1.85)", opacity: 1, offset: 0.35 },
          { transform: "translate(-50%,-60%) scale(1)", opacity: 0.5 },
        ], { duration: T.fireFor, delay: d, easing: "ease-out" });
        at(d, () => sfx("torch.fwoom", { volume: 0.5 + i * 0.15 }));
      });
      // Zippy drops out of the leaves (arms flung wide), catches the vine with his tail, bounces on it,
      // giggling, and swings from it; then he smiles at the player
      this.zippySprite.show(ZIPPY.sheet, ZIPPY.fall); // (he is still above the scene)
      A(this.zippy, [
        { transform: "translate(30px, -1000px) rotate(-7deg)", easing: "cubic-bezier(.55,0,.9,.6)" }, // falling, faster and faster
        { transform: "translate(0, 26px) rotate(2deg)", offset: 0.42, easing: "cubic-bezier(.2,.7,.4,1)" }, // caught: the vine gives a little
        { transform: "translate(0, -24px) rotate(10deg)", offset: 0.58, easing: "ease-in-out" }, // and bounces him up
        { transform: "translate(0, 7px) rotate(-6deg)", offset: 0.74, easing: "ease-in-out" },
        { transform: "translate(0, -2px) rotate(3deg)", offset: 0.88, easing: "ease-in-out" },
        { transform: "translate(0, 0) rotate(0)" },
      ], { duration: T.zippyFor, delay: T.zippy, easing: "linear" });
      at(T.zippy - 100, () => sfx("slide.down", { volume: 0.8 })); // (its "boing" comes as he catches the vine)
      at(T.zippy, () => {
        const h = st(ZIPPY.hook.x, ZIPPY.hook.y);
        for (let i = 0; i < 6; i++) this.leaf(h.x + CQ.rand(-180, 220), -30 - Math.random() * 40, 60 + i * 70); // shaken from the canopy
      });
      at(T.zippy + T.zippyFor * 0.42, () => {
        this.zippySprite.show(ZIPPY.sheet, ZIPPY.caught); // his tail has caught the vine: hee hee!
        const h = st(ZIPPY.hook.x, ZIPPY.hook.y);
        CQ.fx.sparkle(this.fx, h.x, h.y, 6, 40);
      });
      at(T.zippy + T.zippyFor * 0.62, () => sfx("zippy.giggle", { volume: 0.8 }));
      at(T.zippy + T.zippyFor, () => {
        this.zippySprite.show(ZIPPY.sheet, ZIPPY.rest);
        this.vineFront.classList.add("on"); // he hangs still: his tail wraps round the vine
      });
      // the crown spins up in a beam of light on its pedestal
      A(this.beam, [
        { transform: "scaleY(0)", opacity: 0 },
        { transform: "scaleY(1)", opacity: 1, offset: 0.3 },
        { transform: "scaleY(1)", opacity: 0.85, offset: 0.65 },
        { transform: "scaleY(1)", opacity: 0 },
      ], { duration: T.beamFor, delay: T.crown - T.beamLead, easing: "ease-out" });
      at(T.crown - T.beamLead, () => sfx("bar.merge", { volume: 0.7 }));
      A(this.crown, crownSpin(), { duration: T.crownFor, delay: T.crown, easing: "linear" });
      at(T.crown + T.crownFor * 0.7, () => {
        const c = this.at("tCrown", 0.5, 0.55);
        sfx("crown.sparkle");
        CQ.fx.sparkle(this.fx, c.x, c.y - 40, 14, 120);
        CQ.fx.ring(this.fx, c.x, c.y, "#ffd84d");
      });
      // Grumble rises sleepily behind the ledge (his eyes half shut), then gives a big yawn, both arms up
      // (no roar this time); the fires waver in his breath
      A(this.grumble, [{ transform: "translateY(300px)" }, { transform: "translateY(0)" }], { duration: T.grumbleFor, delay: T.grumble, easing: "cubic-bezier(.25,.8,.35,1)" });
      at(T.grumble + 40, () => sfx("grumble.mumble", { volume: 0.8 }));
      A(this.grumble, GRUMBLE.stretch, { duration: T.yawnFor, delay: T.yawn, easing: "ease-in-out", fill: "none" }); // (fill none: it must not hide his rise while it waits)
      at(T.yawn - 60, () => {
        sfx("grumble.yawn", { volume: 0.85 });
        this.flare(500);
        this.grumbleSprite.show(GRUMBLE.sheet, GRUMBLE.yawn);
      });
      at(T.yawn + T.yawnFor, () => this.grumbleSprite.show(GRUMBLE.sheet, GRUMBLE.rest));
      // the sign drops in on its vines and swings to rest, hanging from its top middle
      A(this.sign, [
        { transform: "translateY(-820px) rotate(-7deg)", easing: "cubic-bezier(.55,0,.85,.55)" }, // falling
        { transform: "translateY(0) rotate(4deg)", offset: 0.42, easing: "ease-out" }, // the vines catch it
        { transform: "translateY(-16px) rotate(-3deg)", offset: 0.6, easing: "ease-in-out" },
        { transform: "translateY(0) rotate(1.6deg)", offset: 0.78, easing: "ease-in-out" },
        { transform: "translateY(0) rotate(0)" },
      ], { duration: T.signFor, delay: T.sign, easing: "linear" });
      at(T.sign, () => sfx("ui.swoosh", { volume: 0.8 }));
      at(T.sign + T.signFor * 0.42, () => {
        const s = this.at("tLogo", 0.5, 0.5);
        sfx("title.boom", { volume: 0.6 });
        this.shake(7, 320);
        CQ.fx.sparkle(this.fx, s.x, s.y, 18, 300);
        CQ.fx.dust(this.fx, s.x - 230, s.y - 150, 5); // dust shaken off its vines
        CQ.fx.dust(this.fx, s.x + 230, s.y - 150, 5);
      });
      // the ribbon unrolls under it from its middle, then the subtitle comes in, word by word
      if (this.ribbon) {
        A(this.ribbon, [
          { transform: "scale(.05, .7)", opacity: 0, transformOrigin: "50% 50%" },
          { transform: "scale(1.06, 1.04)", opacity: 1, transformOrigin: "50% 50%", offset: 0.65 },
          { transform: "scale(1)", opacity: 1, transformOrigin: "50% 50%" },
        ], { duration: T.ribbonFor, delay: T.ribbon, easing: "cubic-bezier(.2,.8,.3,1)" });
        at(T.ribbon, () => sfx("scroll.open", { volume: 0.6 }));
        this.words.forEach((w, i) => {
          const d = T.words + i * WORD_GAP;
          A(w, [
            { transform: "translateY(.35em) scale(.4)", opacity: 0 },
            { transform: "translateY(-.08em) scale(1.14)", opacity: 1, offset: 0.6 },
            { transform: "translateY(0) scale(1)", opacity: 1 },
          ], { duration: T.wordFor, delay: d, easing: "ease-out" });
          at(d, () => sfx("thought.pop", { volume: 0.4 }));
        });
        at(T.words + this.words.length * WORD_GAP + 120, () => {
          const r = this.at("tRibbon", 0.5, 0.45);
          CQ.fx.sparkle(this.fx, r.x, r.y, 10, 220);
        });
      }
      // the play button rises from below, and the scene settles into its idle life
      at(T.play, () => this.showPlay(true));
      at(T.end, () => this.finish());
    },
    // the doorways' fires flare up for ms
    flare(ms) {
      this.root.classList.add("t-flare");
      clearTimeout(this.flareT);
      this.flareT = setTimeout(() => this.root.classList.remove("t-flare"), ms);
    },
    // a leaf falling from the canopy, tumbling (from x, y on the stage, after delay ms)
    leaf(x, y, delay) {
      const l = CQ.el("div", "t-leaf", this.fx);
      CQ.pos(l, x, y);
      const dx = CQ.rand(-160, 160);
      const fall = CQ.rand(520, 880);
      const spin = CQ.rand(-260, 260);
      CQ.anim(
        l,
        [
          { transform: "translate(-50%,-50%) rotate(0deg)", opacity: 0 },
          { transform: `translate(-50%,-50%) translate(${dx * 0.4}px, ${fall * 0.3}px) rotate(${spin * 0.4}deg)`, opacity: 1, offset: 0.25 },
          { transform: `translate(-50%,-50%) translate(${dx}px, ${fall}px) rotate(${spin}deg)`, opacity: 0 },
        ],
        { duration: CQ.rand(1800, 2600), delay, easing: "ease-in", keep: false, essential: true }
      ).then(() => l.remove());
    },
    shake(power, ms) {
      if (CQ.motion.reduced) return;
      const kf = [];
      for (let i = 0; i <= 12; i++) {
        const f = (1 - i / 12) * power;
        kf.push({ transform: `translate(${CQ.rand(-f, f).toFixed(1)}px, ${CQ.rand(-f, f).toFixed(1)}px)` });
      }
      kf[12] = { transform: "translate(0, 0)" };
      CQ.anim(this.root, kf, { duration: ms, easing: "linear", keep: false, essential: true });
    },
    // the play button shown (pop: it rises from below the scene, bounces and settles, with sparkles)
    showPlay(pop) {
      const b = this.startBtn;
      if (!b.classList.contains("t-hidden")) return;
      b.classList.remove("t-hidden");
      if (!pop) return;
      CQ.audio.play("ui.pop");
      CQ.anim(b, [
        { transform: "translateY(260px) scale(.7)", opacity: 0, easing: "cubic-bezier(.2,.8,.3,1)" },
        { transform: "translateY(-30px) scale(1.08)", opacity: 1, offset: 0.55, easing: "ease-in-out" },
        { transform: "translateY(7px) scale(.97)", opacity: 1, offset: 0.78, easing: "ease-in-out" },
        { transform: "translateY(0) scale(1)", opacity: 1 },
      ], { duration: OPEN.playFor, keep: false, essential: true });
      setTimeout(() => !this.going && CQ.fx.sparkle(this.fx, PLAY_AT.x, PLAY_AT.y, 10, 130), OPEN.playFor * 0.45);
    },
    // The end of the opening (also straight away on a tap during it, or with Reduced motion): every
    // character in its place, the play button shown and the idle life begins. No background music on
    // the title screen (asked 2026-11-09: "in this thumbnail no need bg music"): it begins with the game.
    finish() {
      if (this.done) return;
      this.done = true;
      this.playing = false;
      this.gen++;
      this.timers.forEach(clearTimeout);
      this.timers = [];
      // (only the opening's own animations stop: the fires' flicker and the rays' glow, CSS animations, go on)
      const opening = [this.cam, this.black, this.sun, this.beam, this.zippy, this.crown, this.grumble, this.sign, this.ribbon];
      opening.concat(this.shafts, this.fires, this.words).forEach((el) =>
        el && el.getAnimations().forEach((a) => !(window.CSSAnimation && a instanceof CSSAnimation) && a.cancel())
      );
      this.black.classList.add("gone");
      this.vineFront.classList.add("on");
      this.root.classList.remove("t-opening", "t-waiting");
      this.root.classList.add("t-idle");
      this.idle();
      this.showPlay(false);
      CQ.audio.music(null);
      clearInterval(this.sparkle);
      this.sparkle = setInterval(() => {
        if (document.hidden) return;
        const c = this.at("tCrown", 0.5, 0.35);
        CQ.fx.sparkle(this.fx, c.x + CQ.rand(-90, 90), c.y, 3, 40); // the crown glints
      }, 1500);
    },
    // Zippy and Grumble in their places, and their idle life (ZIPPY.idle, GRUMBLE.idle; Grumble stretches
    // tall as he yawns), with their sounds (TITLE_SFX): none with Reduced motion, where the title stands still
    idle() {
      this.idleOf(this.cast.zippy);
      this.idleOf(this.cast.grumble);
    },
    idleOf({ sprite: s, c }) {
      s.stop();
      s.show(c.sheet, c.rest);
      if (CQ.motion.reduced) return;
      s.play(c.sheet, c.idle.frames, c.idle.ms, {
        loop: true,
        onFrame: (f, i) => {
          if (c === ZIPPY && f === ZIPPY.wave && ++this.waves % TITLE_SFX.wave.every === 0) this.idleSfx(TITLE_SFX.wave);
          if (c !== GRUMBLE || f !== GRUMBLE.yawn) return;
          this.idleSfx(TITLE_SFX.yawn);
          CQ.anim(this.grumble, GRUMBLE.stretch, { duration: GRUMBLE.idle.ms[i], easing: "ease-in-out", fill: "none", keep: false });
        },
      });
    },
    // an idle sound: only once the sound is on and playing (never queued up while it is off, to come all
    // at once with the first tap), and not while the title is being left
    idleSfx(s) {
      if (CQ.audio.state() === "running" && !document.hidden && !this.going) CQ.audio.play(s.name, { volume: s.volume });
    },
    // Turns the sound on (a tap or a key is the browser's leave to). True when this did it, so a tap
    // during a silent opening lets the opening carry on with its sounds instead of skipping it. Only
    // once (if the sound still can't start, the next tap skips), and not when there is no sound to turn
    // on: ?sound=0, no Web Audio, or Sound effects off in the pause menu.
    unmute() {
      const off = CQ.audio.state() !== "running";
      CQ.audio.init();
      if (this.woke || !off || CQ.audio.state() === "none" || !CQ.audio.isEnabled("sfx")) return false;
      return (this.woke = true);
    },
    // A tap on Zippy, Grumble or the crown, after the opening: it answers with its next move (POKE): a
    // pose and a sound, and a little move (none with Reduced motion), then Zippy or Grumble goes back to
    // his idle life.
    poke(target) {
      if (!this.done || this.going) return;
      const who = ["zippy", "grumble", "crown"].find((k) => target.closest(".t-" + k));
      if (!who) return;
      const P = POKE[who];
      const cast = this.cast[who] || (this.cast[who] = { at: 0 });
      const now = performance.now();
      if (now - cast.at < POKE.gap) return;
      cast.at = now;
      const n = (this.pokes[who] = (this.pokes[who] || 0) + 1);
      const move = P.moves[(n - 1) % P.moves.length];
      CQ.audio.play(move.sfx, { volume: move.volume });
      const el = who === "crown" ? this.crown.firstChild : cast.sprite.el;
      el.getAnimations().forEach((a) => a.cancel());
      if (!CQ.motion.reduced) CQ.anim(el, P.kf, { duration: P.ms, easing: "ease-out", keep: false, essential: true });
      if (who === "crown") {
        const c = this.at("tCrown", 0.5, 0.5);
        CQ.fx.sparkle(this.fx, c.x, c.y - 30, 12, 110);
        CQ.fx.ring(this.fx, c.x, c.y, "#ffd84d");
        return;
      }
      cast.sprite.stop();
      cast.sprite.show(cast.c.sheet, move.pose);
      clearTimeout(cast.back);
      cast.back = setTimeout(() => !this.going && this.idleOf(cast), POKE.hold);
      this.timers.push(cast.back);
    },
    // The play button starts the game: it is pressed in, then it ABSORBS the title (asked 2026-11-17:
    // "when i click on the play button then its absorb then smoothly transition to the game screen").
    // It springs up glowing while the light of the scene is drawn into it (golden motes and leaves
    // spiral in, rings of light close in, the dark comes in from the edges), winds back a little, then
    // spins away into its own centre with a soft "gulp" and a last glint. The screen is then dark: the
    // dark the game's first scene starts from (Grumble snoring in the night). The game begins under that
    // dark and the title melts away into it, so there is no cut and no bright flash on the way.
    // (Only transform and opacity move, each on the browser's clock; with Reduced motion the title only
    // fades into that dark.) opts.reset: forget saved progress and which hints have been seen.
    async go(cp, opts) {
      if (this.going) return;
      this.going = true;
      window.removeEventListener("keydown", this.onKey);
      if (opts && opts.reset) ["progress", "practiceAt", "blankDemoSeen"].forEach((k) => CQ.store.remove(k));
      CQ.audio.init();
      CQ.settings.apply();
      CQ.screen.fullscreen(); // phones and tablets: the whole screen, held sideways
      const b = this.startBtn;
      const s = scaleOf(b); // (where its pulse has it now, so the press starts there, without a jump)
      b.style.transformOrigin = b.firstChild.style.transformOrigin = `${DISC.x * 100}% ${DISC.y * 100}%`; // it turns and shrinks about its disc's middle
      b.classList.add("t-going"); // (its pulse stops)
      CQ.audio.play("ui.tap"); // the wooden "tok" of the press
      if (!CQ.motion.reduced) await CQ.anim(b, [{ transform: `scale(${s})` }, { transform: "scale(.86)" }], { duration: 130, easing: CQ.EASE.out, essential: true });
      if (CQ.ready) {
        // the rest of the pictures are still on their way: the play button waits, gently, until they are in
        b.classList.add("waiting");
        if (!CQ.motion.reduced) CQ.anim(b, [{ transform: "scale(.86)" }, { transform: "scale(1)" }], { duration: 300, easing: CQ.EASE.out, essential: true });
        await CQ.ready;
        b.classList.remove("waiting");
      }
      await this.absorb(); // ...until the screen is dark
      // under the dark the game begins (and the bands round the stage show its jungle from now on)...
      document.documentElement.classList.remove("on-title");
      CQ.flow.chapter(cp, { noVeil: true });
      await CQ.sleep(90); // (its first picture is drawn)
      // ...and the title melts away into it (the bands round the stage with it)
      this.root.classList.add("t-leaving"); // (taps go to the game now)
      CQ.screen.shade("title", false);
      await CQ.anim(this.root, [{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: CQ.EASE.inOut, essential: true });
      this.close();
    },
    // The absorb (see go). Resolves once the screen is dark.
    absorb() {
      const root = this.root;
      const b = this.startBtn;
      const P = this.playPoint();
      const anims = (this.absorbAnims = []);
      const run = (el, kf, o) => {
        const a = el.animate(kf, Object.assign({ fill: "both", easing: "linear" }, o));
        anims.push(a);
        return a;
      };
      // under the button: the dark coming in, the glow it gathers, the rings closing in; over it: what it
      // draws in, and its last glint
      const under = CQ.el("div", "t-absorb");
      const over = CQ.el("div", "t-absorb over");
      root.insertBefore(under, b);
      b.after(over);
      this.absorbLayers = [under, over];
      clearInterval(this.sparkle); // (the crown's glints stop)
      // the dark it ends in, the game's own dark colour (with Reduced motion the title only fades into
      // it, button and all); the bands round the stage go as dark as the stage, step by step
      const dusk = CQ.el("div", "t-dusk", CQ.motion.reduced ? over : null);
      if (CQ.motion.reduced) {
        CQ.screen.shade("title", 4);
        return run(dusk, [{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: "ease-in-out" }).finished;
      }
      CQ.screen.shade("title", 1);
      this.timers.push(setTimeout(() => this.absorbLayers && CQ.screen.shade("title", 4), TL.dusk));
      const lite = document.documentElement.classList.contains("lite");
      // the dark comes in from the edges, a soft hole round the button closing in on it (the hole's edge
      // is 60 px out per unit of scale: from past the farthest corner to just round the button)
      const drain = CQ.box(CQ.el("div", "t-drain", under), P.x - 300, P.y - 300, 600, 600);
      run(drain, [{ transform: "scale(23)" }, { transform: "scale(3.4)" }], { duration: TL.drain, easing: "cubic-bezier(.4,0,.25,1)" });
      under.appendChild(dusk);
      const dark = run(dusk, [{ opacity: 0 }, { opacity: 1 }], { delay: TL.dusk, duration: TL.duskFor, easing: "ease-in-out" });
      // the glow the button gathers as it springs up, which goes into it with it
      const halo = CQ.pos(CQ.el("div", "t-halo", under), P.x, P.y);
      run(halo, [
        { transform: "scale(.5)", opacity: 0, easing: "cubic-bezier(.3,.8,.4,1)" },
        { transform: "scale(1)", opacity: 1, offset: 0.26 },
        { transform: "scale(1.02)", opacity: 1, offset: 0.29, easing: "cubic-bezier(.55,.085,.68,.53)" },
        { transform: "scale(.06)", opacity: 0.95, offset: 0.85 },
        { transform: "scale(0)", opacity: 0 },
      ], { duration: TL.gone / 0.85 });
      // rings of light closing in on it, one after another
      [140, 300, 460].forEach((d) => {
        const r = CQ.pos(CQ.el("div", "t-suck", under), P.x, P.y);
        run(r, [
          { transform: "scale(2.3)", opacity: 0 },
          { transform: "scale(1.5)", opacity: 0.85, offset: 0.35 },
          { transform: "scale(.22)", opacity: 0 },
        ], { delay: d, duration: 520, easing: "cubic-bezier(.55,.085,.68,.53)" });
      });
      // the button: up (glowing), a little wind back, then it spins away into its own centre, faster and
      // faster (it shrinks; its picture turns, so its shadow stays below it: styles.css)
      const up = TL.up / TL.gone;
      const wind = TL.wind / TL.gone;
      const spin = run(b, [
        { transform: `scale(${scaleOf(b)})`, easing: "cubic-bezier(.3,.8,.4,1)" },
        { transform: "scale(1.13)", offset: up, easing: "ease-in-out" },
        { transform: "scale(1.06)", offset: wind, easing: "cubic-bezier(.55,.085,.68,.53)" },
        { transform: "scale(0)" },
      ], { duration: TL.gone });
      run(b.firstChild, [
        { transform: "rotate(0deg)" },
        { transform: "rotate(0deg)", offset: up, easing: "ease-in-out" },
        { transform: "rotate(-10deg)", offset: wind, easing: "cubic-bezier(.55,.055,.675,.19)" },
        { transform: "rotate(360deg)" },
      ], { duration: TL.gone });
      run(b, [{ opacity: 1 }, { opacity: 1, offset: 0.93 }, { opacity: 0 }], { duration: TL.gone });
      // its sound keeps in step with the button (an animation can begin a frame or two after it is made,
      // so the sound begins with it, from as far as it has got), and the "gulp" comes as it has gone
      spin.ready.then(() => CQ.audio.play("title.absorb", { volume: 0.9, ago: Math.max(0, spin.currentTime || 0) / 1000 }), () => {});
      // the light of the scene drawn into it: golden motes from all round it, and a few leaves from the
      // jungle above, spiralling in faster and faster (each starts inside the stage, where it is seen)
      const edge = (a) => {
        const c = Math.cos(a);
        const sn = Math.sin(a);
        const tx = c > 1e-6 ? (CQ.W - P.x) / c : c < -1e-6 ? -P.x / c : Infinity;
        const ty = sn > 1e-6 ? (CQ.H - P.y) / sn : sn < -1e-6 ? -P.y / sn : Infinity;
        return Math.min(tx, ty);
      };
      // (a mote is a streak of light pointing the way it goes, longer the faster it goes; a leaf tumbles)
      const N = 12;
      const spiral = (cls, o) => {
        const el = CQ.pos(CQ.el("div", cls, over), P.x, P.y);
        const pts = [];
        for (let i = 0; i <= N; i++) {
          const u = i / N;
          const r = o.r * (1 - Math.pow(u, 2.2));
          const a = o.a + o.sweep * u * u;
          pts.push({ u, x: r * Math.cos(a), y: r * Math.sin(a) });
        }
        const step = pts.map((p, i) => {
          const next = pts[Math.min(i + 1, N)];
          const prev = pts[Math.max(i - 1, 0)];
          return { dx: next.x - prev.x, dy: next.y - prev.y, v: Math.hypot(next.x - prev.x, next.y - prev.y) };
        });
        const vmax = Math.max(...step.map((s) => s.v)) || 1;
        let turn = 0;
        const kf = pts.map((p, i) => {
          const k = o.size * (1 - 0.7 * Math.pow(p.u, 1.5));
          let shape;
          if (o.spin != null) shape = `rotate(${(o.spin * p.u * p.u).toFixed(1)}deg) scale(${k.toFixed(3)})`;
          else {
            const d = (Math.atan2(step[i].dy, step[i].dx) * 180) / Math.PI;
            turn = i ? turn + ((((d - turn) % 360) + 540) % 360) - 180 : d; // (the shorter way round)
            const sp = step[i].v / vmax;
            shape = `rotate(${turn.toFixed(1)}deg) scale(${(k * (1 + 1.6 * sp)).toFixed(3)}, ${(k * (1 - 0.25 * sp)).toFixed(3)})`;
          }
          return {
            transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) ${shape}`,
            opacity: Math.max(0, Math.min(1, p.u / 0.15, (1 - p.u) / 0.08)),
          };
        });
        const delay = CQ.rand(0, o.spin != null ? 160 : 220);
        run(el, kf, { delay, duration: CQ.rand(640, 830) - delay });
      };
      const motes = lite ? 10 : 18;
      for (let i = 0; i < motes; i++) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / motes + CQ.rand(-0.2, 0.2);
        spiral("t-mote", { a, r: CQ.clamp(CQ.rand(300, 660), 110, edge(a) - 20), sweep: CQ.rand(1.2, 2), size: CQ.rand(0.75, 1.25) });
      }
      const leaves = lite ? 3 : 6;
      for (let i = 0; i < leaves; i++) {
        const a = -Math.PI + ((i + 0.5) * Math.PI) / leaves + CQ.rand(-0.15, 0.15);
        spiral("t-leaf", { a, r: Math.min(CQ.rand(560, 860), edge(a) + 30), sweep: CQ.rand(1, 1.6), size: CQ.rand(1.1, 1.5), spin: CQ.pick([-1, 1]) * CQ.rand(300, 600) });
      }
      // its last glint, as it closes
      const wink = CQ.pos(CQ.el("div", "t-wink", over), P.x, P.y);
      run(wink, [
        { transform: "scale(0) rotate(0deg)", opacity: 0, easing: "cubic-bezier(.3,.8,.4,1)" },
        { transform: "scale(1.25) rotate(45deg)", opacity: 1, offset: 0.35, easing: "cubic-bezier(.55,.085,.68,.53)" },
        { transform: "scale(0) rotate(110deg)", opacity: 0 },
      ], { delay: TL.wink, duration: 460 });
      return dark.finished;
    },
    // the middle of the play button's wooden disc, on the stage
    playPoint() {
      const pw = PLAY_AT.w;
      const ph = (pw * IMAGES.startButton.h) / IMAGES.startButton.w;
      return { x: PLAY_AT.x - pw / 2 + pw * DISC.x, y: PLAY_AT.y - ph / 2 + ph * DISC.y };
    },
    // The title is gone: everything of it stops (its timers, the crown's glints, Zippy's and Grumble's idle
    // life, the absorb).
    close() {
      this.gen++;
      this.timers.forEach(clearTimeout);
      clearInterval(this.sparkle);
      this.zippySprite.stop();
      this.grumbleSprite.stop();
      this.root.classList.add("hidden");
      (this.absorbAnims || []).forEach((a) => a.cancel());
      (this.absorbLayers || []).forEach((l) => l.remove());
      this.absorbAnims = this.absorbLayers = null;
      CQ.screen.shade("title", false);
    },
  };
  // The crown's spin up in its beam of light (keyframes, worked out once): it grows from small as it rises
  // a little over its pedestal (to 70% of the time), then settles onto it, turning two times round, slower
  // and slower. The turn is drawn by narrowing it (and showing it mirrored as its back turns to us), so it
  // stays flat on the wall: a real turn in 3D would cut through the wall behind it.
  function crownSpin() {
    const N = 48; // (enough steps that each is at most about 45 degrees of the turn)
    const up = (u) => 1 - Math.pow(1 - Math.min(u / 0.7, 1), 2); // 0 -> 1 by 70%, easing out
    const back = (u) => Math.max(0, (u - 0.7) / 0.3); // 0 -> 1 after 70%
    const kf = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const turn = 720 * Math.pow(1 - u, 3); // degrees still to turn
      const k = 0.15 + 0.97 * up(u) - 0.12 * back(u); // .15 -> 1.12 -> 1
      const y = 80 - 126 * up(u) + 46 * back(u); // 80 -> -46 -> 0 px
      const sx = k * Math.cos((turn * Math.PI) / 180);
      kf.push({ transform: `translateY(${y.toFixed(1)}px) scale(${sx.toFixed(3)}, ${k.toFixed(3)})`, opacity: Math.min(1, u / 0.2) });
    }
    return kf;
  }
  // how big an element is drawn now (its transform's scale, as its animation has it at this moment)
  function scaleOf(el) {
    const m = getComputedStyle(el).transform;
    const v = m && m !== "none" ? m.replace(/^[^(]*\(|\)$/g, "").split(",").map(parseFloat) : null;
    if (!v) return 1;
    return Math.hypot(v[0], v[1], v.length === 16 ? v[2] : 0) || 1;
  }

  async function boot() {
    const stage = document.getElementById("stage");
    CQ.stage.init(stage);
    document.title = C().title.name;
    const loading = document.getElementById("loading");
    loading.querySelector(".lb-text").textContent = C().title.loading;
    document.querySelector("#rotate .rot-text").textContent = C().title.rotate;
    const fill = loading.querySelector(".lb-fill");
    // First only what the title screen shows (its pieces, assets/title, Zippy's and Grumble's sheets and
    // the play button), so it appears quickly even on a slow connection; the rest of the pictures load
    // behind the title (CQ.ready), and Play waits for them if it has to.
    const first = Object.keys(IMAGES).filter((k) => /^t[A-Z]/.test(k)).map((k) => IMAGES[k].src)
      .concat([ZIPPY.sheet, GRUMBLE.sheet].map((k) => window.SPRITES[k].src), IMAGES.startButton.src, IMAGES.coin.src);
    const rest = [].concat(
      Object.values(window.IMAGES).map((i) => i.src),
      Object.values(window.SPRITES).map((s) => s.src)
    ).filter((u, i, all) => !first.includes(u) && all.indexOf(u) === i);
    await CQ.preload(first, (p) => (fill.style.width = Math.round(p * 100) + "%"));
    try {
      if (document.fonts && document.fonts.load)
        await Promise.race([
          Promise.all([
            document.fonts.load('800 40px "Baloo 2"'),
            document.fonts.load('600 40px "Baloo 2"'),
            document.fonts.load('italic 400 40px "Swifty Math"', "x"), // the x of the equations
          ]),
          CQ.sleep(2500),
        ]);
    } catch (e) {
      /* fallback fonts are fine */
    }
    CQ.camera.init(document.getElementById("world"), document.getElementById("shake"));
    CQ.world.build(document.getElementById("world"));
    CQ.ui.build(document.getElementById("ui"), document.getElementById("overlay"), document.getElementById("modal"));
    CQ.settings.load();
    CQ.title.build(document.getElementById("title"));
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) CQ.audio.stopSpeech();
    });
    CQ.ready = CQ.preload(rest, (p) => CQ.title.progress(p)).then(() => (CQ.ready = null));
    const open = () => {
      loading.classList.add("done");
      setTimeout(() => loading.remove(), 600);
    };
    if (params.get("autostart")) {
      // for automated tests: straight into the game (no sound until a tap)
      open();
      CQ.title.finish();
      return CQ.title.go(linkCp() || "intro");
    }
    // Straight into the start screen and its opening, out of the dark of the loading screen (asked
    // 2026-11-15: "fir load screen come then start screen come please fix this"; there used to be a screen
    // with only a play button in between, which a tap had to start the opening's sound). Most browsers only
    // let sound start after a tap: where they let it start now, the opening has its sounds; otherwise it
    // plays without them, and the sound begins with the first tap, the play button's. (In a tab opened in
    // the background, the opening waits until the tab is shown.)
    const begin = () => {
      if (soundAllowed()) CQ.audio.init();
      open();
      CQ.title.play();
    };
    if (!document.hidden) return begin();
    const shown = () => {
      if (document.hidden) return;
      document.removeEventListener("visibilitychange", shown);
      begin();
    };
    document.addEventListener("visibilitychange", shown);
  }
  // Can sound start without a tap? (A quick, silent try with a throwaway audio context.)
  function soundAllowed() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      const t = new AC();
      const ok = t.state === "running";
      if (t.close) t.close();
      return ok;
    } catch (e) {
      return false;
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
