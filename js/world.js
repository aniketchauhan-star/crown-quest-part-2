/*
 * Zippy's Crown Quest: the world.
 * The jungle lake background, Grumble, Zippy, the balance scale, the gold bars on their pedestals,
 * and the "give a bar to Zippy" drag controller. All positions are stage units (1920 x 1080).
 */
(function () {
  "use strict";
  const CQ = window.CQ;
  const L = CQ.L;
  const IM = () => window.IMAGES;
  const deg = Math.PI / 180;

  // ================================================================== world construction
  CQ.world = {
    build(root) {
      this.root = root;
      // the jungle lake, in layers (made from the pictures in art/background/ by tools/make_scene_art.py (in git: da54eb3^),
      // uncluttered by tools/clear_background.py), and,
      // only when a side view looks past its right edge (CQ.ASIDE.free), its mirror image there (see
      // mirrorBackground), in the same layer, so the two blur as one picture
      this.decor = CQ.el("div", "layer bg-scene", root);
      this.bgImgs = buildBackground(CQ.el("div", "bg-here", this.decor));
      if (CQ.ASIDE && CQ.ASIDE.free) mirrorBackground(CQ.el("div", "bg-beyond", this.decor));
      const tree = this.bgImgs.bgTree;
      CQ.peek.build(tree.parentNode, tree); // Zippy peeking out from behind the tree trunk
      this.balanceLayer = CQ.el("div", "layer balance-layer", root);
      this.grumbleLayer = CQ.el("div", "layer grumble-layer", root);
      this.barLayer = CQ.el("div", "layer bar-layer", root);
      this.zippyLayer = CQ.el("div", "layer zippy-layer", root);
      this.fx = CQ.el("div", "layer fx-layer", root);
      this.drag = CQ.el("div", "layer drag-layer", root);
      // the darks under the bright balance: "look" for a look-here moment (CQ.focus: a light fade),
      // "home" for a look at the words under it (CQ.focus, text), "aside" for the formula screen
      // (Balance.present); one fades into the other when they hand over
      this.shadeLook = CQ.el("div", "world-shade look", root);
      this.shadeHome = CQ.el("div", "world-shade home", root);
      this.shadeAside = CQ.el("div", "world-shade aside", root);
      this.dark = CQ.el("div", "world-dark", root); // the intro fades in from dark
      CQ.balance = new Balance(this.balanceLayer);
      CQ.grumble = new Grumble(this.grumbleLayer);
      CQ.bars = new Bars(this.barLayer);
      CQ.zippy = new Zippy(this.zippyLayer);
      CQ.dropRing.build(this.drag);
    },
    darkness(level, dur) {
      CQ.screen.shade("dark", level > 0.5 ? 2 : false);
      return CQ.anim(this.dark, [{ opacity: getComputedStyle(this.dark).opacity }, { opacity: level }], {
        duration: dur || 600,
        easing: "ease-out",
        essential: true,
      });
    },
  };

  // The jungle lake, layer by layer (BG_LAYERS in assets/sprites.js, back to front), each with its own
  // idle motion, so the scene looks alive and natural (asked 2026-11-06). Since 2026-11-30 the scene is
  // the new art (art/background/, tools/make_scene_art.py (in git: da54eb3^)): the sky (with the hills' tops), the clouds,
  // the land (the rest of the landscape, its sky cut away, so the clouds pass behind the hills), the
  // branch and the tree. Since 2026-12-08 the background of the balance is uncluttered (asked: "remove
  // the mountains and 1 cloud only there and remove fars trees ... i need background unclutterd";
  // tools/clear_background.py): no mountains and no forest across the lake, which meets the sky at a
  // level horizon, and one cloud, which glides above the balance, never behind it. So now: the sky (down
  // to the horizon), the cloud, the land (the lake, the paving and the lawns), the branch and the tree.
  //  - "drift": the cloud glides slowly across the sky, and comes round again (bgClouds);
  //  - "shimmer": the light on the lake's ripples shifts all the time, and glints come and go (bgWater);
  //  - "crown": a tree's leafy top sways in the breeze, bending from the middle of the trunk, while the
  //    trunk and roots stay put (bgCrown): the big tree (from 2026-11-23 to 11-26 there was a second one
  //    at the right edge, too much: crown quest/tools/make_background.py, "One tree, and its branch at the top right");
  //  - "branch": the leafy branch overhead sways from where it joins its tree, in gusts (since 2026-11-26
  //    it hangs into the top right corner, turned round, from a tree out of the picture);
  //  - "sway": a plant sways from its foot (none since 2026-11-26: the bush at the front right is gone).
  // Birds fly across the sky now and then, behind the branch and the tree (bgBirds). (Since 2026-11-23
  // there is no stone arch at the right: crown quest/tools/make_background.py.)
  // It all rests while the scene is blurred, and stays still with Reduced motion and in light mode.
  // The tree, the branch and the birds stand in front of the open landscape (sky, lake, paving; until
  // 2026-12-08 hills and a forest too), in a box of their own (.bg-props), which fades away under the
  // dark of a side view (the formula screen, the check, Levels 8–9's working: #world.presenting in
  // styles.css). There the right tree's trunk and a bush stood behind the maths (both gone since
  // 2026-11-26), and past the scene's edge (its mirror, mirrorBackground) there was no tree, so the faint
  // jungle under the dark was busy on one side and empty on the other (user, 2026-11-25, with the check
  // screen: "the background… is like cluttered… make uncluttered, but the left and right should balance
  // equal"). Now only the open landscape is there, the same from edge to edge, its lawns and all, and the
  // tree and the branch come back as the dark lifts. (On 2026-12-08 and 12-09 the dark gave way to the
  // scene itself, sharp and light, with no grass; the dark came back on 2026-12-09: "Make like before,
  // fade black… the grass should there".)
  const PROPS = ["crown", "branch", "sway"];
  const swayDelay = (i) => (-(i * 1.37) % 6).toFixed(2) + "s"; // no two sway in step
  function buildBackground(layer) {
    const imgs = {};
    let props = null;
    (window.BG_LAYERS || []).forEach((ly, i) => {
      // (the props come last, in front: one box for a run of them, so their order stays as it was)
      const at = !PROPS.includes(ly.anim) ? layer : props && props === layer.lastElementChild ? props : (props = CQ.el("div", "bg-props", layer));
      if (ly.anim === "drift") return (imgs[ly.key] = bgClouds(at, ly));
      if (ly.anim === "crown") return (imgs[ly.key] = bgCrown(at, ly, i));
      const img = CQ.img(ly.key, ly.anim && ly.anim !== "shimmer" ? "anim-" + ly.anim : "", at);
      CQ.box(img, ly.x, ly.y, ly.w, ly.h);
      if (ly.anim) img.style.animationDelay = swayDelay(i);
      if (ly.anim === "shimmer") bgWater(at, ly);
      imgs[ly.key] = img;
    });
    const branch = imgs.bgBranch;
    bgBirds(branch ? branch.parentNode : props || layer, branch);
    return imgs;
  }
  // Past the scene's right edge, its mirror image, so it carries on there with no seam. It is only built
  // when a side view looks past the edge (CQ.ASIDE.free: the balance at the left of the screen, as from
  // 2026-11-07 to 11-08 and again since 11-13), and there it is blurred and dark, under the maths. The
  // open landscape is mirrored (still copies, turned round with this box), and the cloud is nowhere
  // near the edge. A prop is not mirrored, which would stand a second trunk against the tree there: a
  // prop that reaches past the edge (the branch at the top right; the right tree until 2026-11-26)
  // carries on past it instead, swaying in step, so it is never cut off in a straight line while a view
  // glides past the edge (with the other props it fades away on a side view). (Until 2026-11-25 this
  // showed only the sky's colour, a flat dark band beside the jungle: its pictures were not placed.
  // crown-quest-1b placed them and carried the tree on past the edge, the user having asked "show a
  // background in this blank screen".)
  // The box reaches SEAM px back over the scene, its pictures that end at the edge drawn that much wider,
  // so the join is always covered: unblurred (light mode), the two edges met in a faint dark hairline.
  const SEAM = 2;
  function mirrorBackground(layer) {
    CQ.box(layer, CQ.W - SEAM, 0, CQ.W + SEAM, CQ.H); // turned round about its middle: stage x X is 2W − X here
    let props = null;
    (window.BG_LAYERS || []).forEach((ly, i) => {
      if (ly.anim === "drift") return;
      const w = ly.x + ly.w >= CQ.W ? Math.max(ly.w, CQ.W + SEAM - ly.x) : ly.w;
      if (!PROPS.includes(ly.anim)) return CQ.box(CQ.img(ly.key, "", layer), ly.x, ly.y, w, ly.h);
      if (ly.x + ly.w > CQ.W) carryOn(props || (props = CQ.el("div", "bg-props", layer)), ly, i);
    });
  }
  // A prop carried on past the edge: this box is turned round as a whole, so the picture goes in at the
  // mirrored place (stage x X is 2W − X here), turned round once more unless it was turned round already.
  function carryOn(layer, ly, i) {
    const at = Object.assign({}, ly, { x: 2 * CQ.W - ly.x - ly.w, mirror: !ly.mirror });
    if (ly.anim === "crown") return bgCrown(layer, at, i);
    const box = at.mirror ? CQ.box(CQ.el("div", "bg-mirror", layer), at.x, at.y, ly.w, ly.h) : null;
    const img = CQ.img(ly.key, "anim-" + ly.anim, box || layer);
    CQ.box(img, box ? 0 : at.x, box ? 0 : at.y, ly.w, ly.h);
    img.style.animationDelay = swayDelay(i);
  }
  // A picture's soft mask (both spellings: Safari still wants -webkit-).
  function softMask(el, mask) {
    Object.assign(el.style, { maskImage: mask, webkitMaskImage: mask, maskRepeat: "no-repeat", webkitMaskRepeat: "no-repeat", maskSize: "100% 100%", webkitMaskSize: "100% 100%" });
  }
  // The cloud: two copies of the cloud band, one screen width apart, glide right together; after one
  // screen width the second copy is where the first began, so the band comes round without a jump.
  function bgClouds(layer, ly) {
    const strip = CQ.el("div", "bg-clouds", layer);
    CQ.box(strip, ly.x, ly.y, ly.w, ly.h);
    [0, -CQ.W].forEach((x) => CQ.box(CQ.img(ly.key, "", strip), x, 0, ly.w, ly.h));
    return strip;
  }
  // The water (asked 2026-11-23: "make a movements of the water"; until then a few faint wave lines and
  // glints): the light on the lake's ripples is two sheets of thin bright streaks that drift slowly past
  // each other, one each way, rising and falling a little and brightening and fading in turns, so the
  // light on the water shifts all the time; and now and then a glint where the sun catches it. Far out
  // the streaks are thin and short, near the shore longer and brighter. They are drawn just after the
  // lake, so the paving, the lawn and everything in front of the water still covers them, and they fade
  // in past the bushes on its left bank (styles.css, .bg-water).
  // Since 2026-11-30 the landscape is one picture (bgLand), so the shore is drawn over the light again:
  // bgShore, the lake's strip of that picture with its open water cut out (the far bank, the bushes, the
  // grass and the paving; measured on the lake by tools/make_scene_art.py (in git: da54eb3^)), the next layer, in the water's
  // box. So the light is only on the water, never on the banks. The lake now runs from edge to edge.
  // (Since 2026-12-08 there is no far bank: the lake meets the sky at a level horizon, stage y 627, 4 px
  // under the top of this box, and the shore's strip is clear above it: tools/clear_background.py.)
  const WATER = () => IM().bgShore || { x: 610, y: 643, w: 1310, h: 106 }; // stage px (the shore's box; the old open water without it)
  const RIPPLES = [
    // sheet, streaks in 1310 px of water (more on wider water), seed (the same streaks every time)
    ["a", 24, 11],
    ["b", 17, 29],
  ];
  const GLINTS = [
    // stage x, y, width, seconds, delay: on water that shows round the balance
    [236, 668, 44, 6.1, 0.4],
    [438, 702, 50, 5.4, 2.2],
    [646, 712, 52, 5.6, 0],
    [1000, 670, 40, 4.8, 1.9],
    [992, 728, 58, 6.2, 3.4],
    [1168, 690, 46, 5.1, 0.8],
    [1530, 668, 56, 6.6, 2.6],
    [1612, 724, 66, 4.6, 4.1],
    [1722, 686, 50, 5.9, 1.3],
    [1818, 712, 60, 5.3, 3.0],
    [1886, 664, 42, 6.0, 4.6],
  ];
  function bgWater(layer) {
    const box = CQ.el("div", "bg-water", layer);
    const water = WATER();
    CQ.box(box, water.x, water.y, water.w, water.h);
    bgRipples(box, water);
  }
  function bgRipples(box, water) {
    RIPPLES.forEach(([cls, per, seed]) => {
      const n = Math.round((per * water.w) / 1310);
      // two frames' widths of streaks, the same in both halves, so the sheet drifts round without a jump
      const sheet = CQ.el("div", "bg-ripples " + cls, box);
      CQ.box(sheet, 0, 0, water.w * 2, water.h);
      const rnd = seeded(seed);
      for (let i = 0; i < n; i++) {
        const near = rnd(); // 0 far out, 1 by the shore
        const w = 24 + 70 * near + 50 * near * rnd();
        const h = 1.5 + 2.4 * near;
        const x = w / 2 + rnd() * (water.w - w);
        const y = 7 + near * (water.h - 16);
        const alpha = (0.35 + 0.4 * near).toFixed(2);
        [0, water.w].forEach((dx) => {
          const s = CQ.el("i", "", sheet);
          CQ.box(s, x + dx - w / 2, y - h / 2, w, h);
          s.style.opacity = alpha;
        });
      }
    });
    GLINTS.forEach(([x, y, w, secs, delay]) => {
      const g = CQ.el("i", "bg-glint", box);
      CQ.box(g, x - water.x - w / 2, y - water.y - 3, w, 6);
      g.style.animationDuration = secs + "s";
      g.style.animationDelay = -delay + "s";
    });
  }
  // a small seeded random number generator (mulberry32): the same numbers for the same seed
  function seeded(seed) {
    let t = seed >>> 0;
    return () => {
      t = (t + 0x6d2b79f5) >>> 0;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Birds (asked 2026-11-23: "make some birds"): now and then a few fly across the sky, far off over the
  // lake. Three come in at the right edge, under the branch there, and climb into the big tree's leaves;
  // later two fly out of the leaves and away out of the right edge, under the branch. Each bird flaps a
  // few times and glides, at its own pace, and each flock rises and falls a little as it goes. A flight
  // is a CSS animation with a long wait after it (styles.css, .bird-flock), so the birds rest with the
  // rest of the scene while it is blurred, and stay away with Reduced motion and in light mode. They fly
  // behind the branch and the tree (and Zippy), in front of the cloud (until 2026-12-08, the clouds and
  // the hills). (Until 2026-11-26 they slipped behind the corner of leaves of a tree at the right edge.)
  const FLOCKS = [
    // flock, its birds: x, y from the leader, size, seconds to flap and glide, delay
    ["f1", [[0, 0, 1, 2.4, 0.3], [34, -13, 0.88, 2.7, 1.2], [62, 10, 0.8, 2.2, 0.7]]],
    ["f2", [[0, 0, 0.8, 2.6, 0.5], [-30, 12, 0.72, 2.3, 1.6]]],
  ];
  // one bird, facing left: two wings (each turns about its shoulder) and the body over them. A wing's
  // picture sits in a plain element that does the turning: Chrome can't turn an <svg> itself on the
  // compositor, and would paint it again every frame.
  const BIRD =
    '<div class="bird-bob">' +
    '<i class="bird-wing l"><svg viewBox="0 0 18 8" aria-hidden="true"><path d="M17.5 4.6C14.5 2.2 11.8 1.1 9 1.4 6 1.7 3 2.9 0 4.2 3.2 3.9 6 3.7 8.8 3.8 12 3.9 14.8 5 17.5 6.6Z"/></svg></i>' +
    '<i class="bird-wing r"><svg viewBox="0 0 18 8" aria-hidden="true"><path d="M0.5 4.6C3.5 2.2 6.2 1.1 9 1.4 12 1.7 15 2.9 18 4.2 14.8 3.9 12 3.7 9.2 3.8 6 3.9 3.2 5 0.5 6.6Z"/></svg></i>' +
    '<svg class="bird-body" viewBox="0 0 12 6" aria-hidden="true"><ellipse cx="6.6" cy="3.5" rx="3.6" ry="1.9"/><circle cx="3.2" cy="2.9" r="1.55"/><path d="M1.9 2.7 0.3 3.1 1.9 3.5Z"/><path d="M9.2 3.1 12 2.2 11.3 3.6 12 5 9.2 4.1Z"/></svg>' +
    "</div>";
  function bgBirds(layer, before) {
    const sky = CQ.el("div", "bg-birds");
    layer.insertBefore(sky, before || null);
    FLOCKS.forEach(([cls, birds]) => {
      const drift = CQ.el("div", "bird-drift", CQ.el("div", "bird-flock " + cls, sky));
      birds.forEach(([x, y, size, secs, delay]) => {
        const b = CQ.el("div", "bird", drift);
        b.innerHTML = BIRD;
        Object.assign(b.style, { left: x + "px", top: y + "px", scale: String(size), animationDelay: (-2.3 * delay).toFixed(2) + "s" });
        b.style.setProperty("--flap", secs + "s");
        b.style.setProperty("--at", -delay + "s");
      });
    });
  }
  // A tree: the leafy top sways in the breeze and the trunk and roots stay put. The picture is drawn
  // twice, cut across the middle of the trunk (CROWN.cut, where the trunk is solid and nothing else is
  // near): the lower copy keeps the trunk and roots, the upper one the top, fading out over CROWN.blend
  // across the cut. The top bends about the trunk at the cut (CROWN.pivotX; in a mirrored picture, as
  // far from its right side), so where the two meet nothing moves and no join shows. CROWN is in parts
  // of the picture's width and height, as the tree is drawn at more than one size (since 2026-11-23:
  // 1040 x 1096 px until then, cut at 650 px, pivot 300 px).
  // A tree drawn turned round ("mirror": from 2026-11-23 to 11-26 the tree at the right edge was the big
  // tree's own picture; and a tree carried on past the edge, carryOn) has its two copies in a box that
  // turns them round together (.bg-mirror), so the picture is loaded once and its top bends about its
  // own trunk, as the big tree's does.
  // (The returned picture is the lower one: Zippy peeks out from behind both of the big tree's.)
  // Since 2026-11-30 the tree is the new art (935 x 948, drawn whole, its top no longer cut off), standing
  // where the old one stood (its trunk within 3 px of the old one's): the cut is at the same place on the
  // stage (y 387, across the solid trunk), and so is the pivot (x 133).
  const CROWN = { cut: 563 / 948, blend: 62 / 948, pivotX: 277 / 935 };
  function bgCrown(layer, ly, i) {
    const top = (CROWN.cut - CROWN.blend / 2) * ly.h;
    const end = (CROWN.cut + CROWN.blend / 2) * ly.h;
    let at = layer;
    let [x, y] = [ly.x, ly.y];
    if (ly.mirror) {
      at = CQ.box(CQ.el("div", "bg-mirror", layer), ly.x, ly.y, ly.w, ly.h);
      [x, y] = [0, 0];
    }
    const trunk = CQ.img(ly.key, "bg-trunk", at);
    CQ.box(trunk, x, y, ly.w, ly.h);
    softMask(trunk, `linear-gradient(to bottom, transparent ${top - 1}px, #000 ${top}px)`);
    const crown = CQ.img(ly.key, "bg-crown", at);
    CQ.box(crown, x, y, ly.w, ly.h);
    softMask(crown, `linear-gradient(to bottom, #000 ${top}px, transparent ${end}px)`);
    const pivotX = ly.flip ? 1 - CROWN.pivotX : CROWN.pivotX;
    crown.style.transformOrigin = `${pivotX * ly.w}px ${CROWN.cut * ly.h}px`;
    crown.style.animationDelay = swayDelay(i);
    return trunk;
  }

  // ================================================================== Zippy peeking from behind the tree
  // After a wrong swap, before a new level and at the start, Zippy checks on Grumble: only his head leans
  // out from behind the tree trunk, tilted, has a look, and goes back behind it (asked 2026-12-04: "the
  // monkey shouldn't come [full body from] behind the tree. Only his face tiltedly come"; from 2026-12-01
  // all of him swung out on his tail, and before that his head came out in a soft oval that showed his
  // hands blurred). A copy of his sprite sits in the background, just behind the tree, so the trunk hides
  // him until his head comes out; a mask keeps his whole head and both ears, with a sharp edge that runs
  // just outside the head's own dark outline (asked 2026-12-04: "make that full face, without any
  // blurriness and any cut things": until then an oval with a soft rim kept his head, fading his hair
  // away where his tail rises out of it and blurring his chin), and he leans out about his chin, so his
  // chin stays by the trunk and the top of his head tips out. He sets off from a standstill and slows to
  // a stop (2026-12-01: "abruptness"), a little past the tilt, settling back to it.
  const PEEK = {
    frame: 7, // zippy_hold frame 7: eyes open, smiling, hands together (Part 2's sheet, 2026-12-01: "Chilling")
    face: { x: 188, y: 282 }, // his face centre in that frame (sprite pixels; frames 6 and 8 share his head)
    chin: { x: 190, y: 322 }, // he leans out about this point, under his chin (sprite pixels)
    // The head kept (x, y pairs, sprite pixels; frames 6, 7 and 8 alike), its edge measured off the
    // picture's pixels. Along the top: over the line of his hair (y 142) where his tail rises out of it,
    // up the edge of a tuft to its point (150, 128) and along its top, so the hair keeps the outline it
    // was drawn with and nothing of the tail is left. Down the right, through nothing. Then, right to
    // left, under his cheek and jaw (the body below is cut away), round the fur over his arm and under
    // his far ear. Up the left, through nothing.
    head: [
      0, 142, 154, 142, 154, 143, 160, 143, 160, 142.5, 159, 141.5, 158, 140, 157, 138.5, 156, 137.5, 155, 135.5, 154, 134.5, 153, 133.5,
      152, 132.5, 151, 131.5, 150, 129.5, 150, 128, 358, 128,
      358, 301, 268.5, 301, 266, 304.3, 264, 305.3, 262, 307.3, 260, 309.3, 258, 310.3, 256, 311.3, 254, 313.3, 252, 314.3, 250, 315.3,
      248, 316.3, 246, 317.3, 244, 318.3, 242, 317.3, 240, 318.3, 238, 319.3, 236, 320.3, 234, 322.3, 228, 323.3, 226, 324.3, 224, 324.3,
      222, 325.3, 218, 326.3, 212, 326.3, 210, 327.3, 206, 327.3, 204, 328.3, 194, 328.3, 192, 329.3, 172, 329.3, 170, 331.3, 168, 331.3,
      166, 330.3, 164, 329.3, 162, 328.3, 160, 328.3, 158, 327.3, 154, 327.3, 152, 328.3, 146, 328.3, 144, 327.3, 142, 326.3, 140, 326.3,
      139.6, 324.6, 137.6, 323.6, 137.6, 322, 133.8, 322, 133.8, 324, 129.5, 324, 129.5, 322, 125.6, 320.6, 124.6, 318.6, 121.6, 316.6,
      119.6, 314.6, 118.6, 312.6, 117.6, 310.6, 115.6, 308.6, 115.6, 306.6, 114, 305.7, 112.6, 306.6, 108.6, 308.6, 106.6, 310.6,
      104.6, 312.6, 102.6, 314.6, 100.6, 316.6, 99.6, 318.6, 98.6, 320.6, 97.6, 322.6, 96.8, 324.6, 96.8, 327.8, 91, 328, 90.6, 334, 0, 334,
    ],
    y: 452, // stage: his chin (his eyes are at y ~397, where the trunk is narrowest, its edge at x ~249)
    hidden: 128, // stage x of his chin with all his head behind the trunk...
    // ...and as he leans out: all his face clear of the trunk, only the edge of his far ear behind it, his
    // jaw against the bark (252 and 28° until 2026-12-04, "make that full face": his near cheek was hidden)
    out: 276,
    tilt: 36, // degrees, the top of his head tipped out (his head leans back a little in the frame itself)
    over: 3.5, // how far past the tilt he leans before he settles (degrees)
    outMs: 900, // how long he takes to lean out...
    backMs: 560, // ...and to go back
  };
  CQ.peek = {
    build(layer, before) {
      const k = L.ZIPPY.scale;
      const s = window.SPRITES.zippy_hold;
      this.el = CQ.el("div", "zippy-peek hidden");
      layer.insertBefore(this.el, before || null);
      this.sprite = new CQ.Sprite(this.el, "peek-sprite", k);
      this.sprite.show("zippy_hold", PEEK.frame);
      // the head's shape, drawn over the frame's cell as it is (sharp at any size)
      const h = PEEK.head;
      let d = "";
      for (let i = 0; i < h.length; i += 2) d += (i ? "L" : "M") + h[i] + " " + h[i + 1];
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s.w} ${s.h}" preserveAspectRatio="none"><path d="${d}Z"/></svg>`;
      const mask = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
      Object.assign(this.sprite.el.style, {
        maskImage: mask,
        webkitMaskImage: mask,
        maskSize: "100% 100%",
        webkitMaskSize: "100% 100%",
        maskRepeat: "no-repeat",
        webkitMaskRepeat: "no-repeat",
      });
      // the point he leans about and his face, from the box's corner (the sprite's anchor)
      this.pivot = { x: (PEEK.chin.x - s.ax) * k, y: (PEEK.chin.y - s.ay) * k };
      this.face = { x: (PEEK.face.x - PEEK.chin.x) * k, y: (PEEK.face.y - PEEK.chin.y) * k }; // from the pivot
      this.el.style.transformOrigin = `${this.pivot.x.toFixed(1)}px ${this.pivot.y.toFixed(1)}px`;
    },
    // his chin at (x, PEEK.y), his head tipped out by tilt degrees about it
    place(x, tilt) {
      const p = this.pivot;
      this.el.style.transform = `translate(${(x - p.x).toFixed(1)}px, ${(PEEK.y - p.y).toFixed(1)}px) rotate(${(tilt || 0).toFixed(2)}deg)`;
    },
    // out from behind the trunk (smiling), and back again
    out() {
      this.sprite.show("zippy_hold", PEEK.frame);
      this.el.classList.remove("hidden");
      if (CQ.motion.reduced) {
        // (no lean: he is simply there, fading in)
        this.place(PEEK.out, PEEK.tilt);
        return CQ.anim(this.el, [{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: CQ.EASE.out, essential: true }).then(() => true);
      }
      this.el.style.opacity = "";
      this.place(PEEK.hidden, 0);
      this.el.style.willChange = "transform";
      return CQ.tween(
        PEEK.outMs,
        (k) => {
          const u = CQ.ease.sine(k); // (from a standstill to a standstill)
          // the tilt runs a little ahead and past, and settles back as he stops
          const lean = Math.min(1, k * 1.25);
          const tilt = PEEK.tilt * CQ.ease.sine(lean) + PEEK.over * Math.sin(Math.PI * Math.max(0, (k - 0.35) / 0.65));
          this.place(CQ.lerp(PEEK.hidden, PEEK.out, u), tilt);
        },
        CQ.ease.linear,
        "peek"
      ).then((ok) => {
        this.el.style.willChange = "";
        return ok;
      });
    },
    back() {
      CQ.stopTween("peek");
      if (CQ.motion.reduced)
        return CQ.anim(this.el, [{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: CQ.EASE.in, essential: true }).then(() => this.hide());
      this.el.style.willChange = "transform";
      return CQ.tween(
        PEEK.backMs,
        (k) => {
          const u = CQ.ease.sine(k);
          this.place(CQ.lerp(PEEK.out, PEEK.hidden, u), PEEK.tilt * (1 - u));
        },
        CQ.ease.linear,
        "peek"
      ).then(() => this.hide());
    },
    hide() {
      if (!this.el) return;
      CQ.stopTween("peek");
      this.el.classList.add("hidden");
      this.el.style.opacity = "";
      this.el.style.willChange = "";
    },
    // another face while he is out (zippy_hold's frames: 8, all smiles, his mouth open: "ooh, look!"; frame
    // 5's wave would be cut off by the mask); none: his smile again
    expression(frame) {
      if (this.sprite) this.sprite.show("zippy_hold", frame || PEEK.frame);
    },
    // his face, out beside the trunk (for the comic words beside him)
    center() {
      const a = PEEK.tilt * deg;
      const f = this.face;
      return {
        x: PEEK.out + f.x * Math.cos(a) - f.y * Math.sin(a),
        y: PEEK.y + f.x * Math.sin(a) + f.y * Math.cos(a),
      };
    },
    // He blinks at Grumble, twice, with a funny "bwip-bwip" (asked 2026-11-09): frame 6 has the same
    // smile with his eyes shut (in Part 2's sheet the two frames lie exactly over each other).
    async blink(times) {
      CQ.audio.play("zippy.blink");
      for (let i = 0; i < (times || 2); i++) {
        this.sprite.show("zippy_hold", 6);
        await CQ.sleep(110);
        this.sprite.show("zippy_hold", PEEK.frame);
        await CQ.sleep(190);
      }
    },
  };

  // ================================================================== the drop ring around Zippy's hands
  CQ.dropRing = {
    build(layer) {
      this.el = CQ.el("div", "drop-ring hidden", layer);
      CQ.pos(this.el, 0, 0); // (it follows Zippy's hands by translate, a transform: show)
      this.off = null;
    },
    show() {
      this.el.classList.remove("hidden", "hot");
      if (!this.off)
        this.off = CQ.ticker.add(() => {
          const p = CQ.zippy.holdPoint();
          this.el.style.translate = `${p.x}px ${p.y}px`;
        });
    },
    hot(on) {
      this.el.classList.toggle("hot", !!on);
    },
    hide() {
      this.el.classList.add("hidden");
      if (this.off) this.off();
      this.off = null;
    },
  };

  // ================================================================== Grumble
  class Grumble {
    constructor(layer) {
      const G = L.GRUMBLE;
      this.k = G.scale;
      this.x = G.x;
      this.y = G.y;
      this.rig = CQ.el("div", "grumble-rig", layer);
      CQ.pos(this.rig, this.x, this.y);
      // his shadow on the ground (it stays put when he squashes, and narrows when he stands up); since a
      // look on 2026-12-04 ("add a shadow on grumble": it was so faint it hardly showed on the grass) darker,
      // a little wider than him and deeper, reaching out from under his curled-up body (styles.css)
      this.shadow = CQ.el("div", "grumble-shadow", this.rig);
      const sw = window.SPRITES.grumble_sleep.w * this.k * 1.04; // (asleep, curled up in a ball, he fills his frame's width)
      const sh = sw * 0.22;
      CQ.box(this.shadow, -sw / 2, -sh * 0.36, sw, sh);
      this.squash = CQ.el("div", "grumble-squash", this.rig);
      this.sprite = new CQ.Sprite(this.squash, "grumble-sprite", this.k);
      this.sprite.show("grumble_sleep", 1);
      this.loud = 0; // snores still to be heard out loud (see snore)
      this.loudVol = 1;
      this.snoreN = 0; // which recorded snore is next (CONTENT.audio.snores, in turn)
      this.snoreEnd = 0; // when the snore being heard ends (see quiet)
      this.heardAt = -1e9; // when the last one was heard
      this.state = "sleep";
      this.lastTap = 0;
      this.sprite.el.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        this.tapped();
      });
    }
    // Body centre in world coordinates (for the spotlight). Asleep (his sleep sheet since 2026-12-04: curled
    // up on his tummy like a furry ball, his chin on his paws, asked "the grumple should sleep like this")
    // his middle is 140 sheet pixels up from his tummy; standing he is 355 pixels tall.
    center() {
      return { x: this.x, y: this.y - (this.state === "awake" ? 180 : 140) * this.k };
    }
    // Just over his head, for his comic words and speech bubble (sheet pixels from his anchor, at his
    // size): awake, over his horns; otherwise over his face in his waking sheet (on his back), which is
    // what shows whenever these words come (stir, tapped), never his curled-up sleep.
    head() {
      const k = this.k;
      return this.state === "awake" ? { x: this.x + 6 * k, y: this.y - 332 * k } : { x: this.x + 87 * k, y: this.y - 205 * k };
    }
    // He sleeps quietly: his breathing and his Zzz show he is asleep. He snores out loud only when
    // asked, once: when a level begins, and when the story talks about him (snore); never while a voice
    // speaks (then the snore waits for the next breath), and the voices wait for it (quiet). A snore is one of
    // the recorded ones (the user's own, asked 2026-11-09: CONTENT.audio.snores, in turn), and its
    // breath stretches to fit it: he breathes in as the snore starts (frame 2), out as its snore out
    // starts (frame 4), and the next breath waits until it has ended. (No recordings: the made snore.)
    sleep() {
      this.state = "sleep";
      this.rig.classList.remove("standing");
      this.squash.style.transform = "";
      let aloud = false;
      let rec = null; // the recorded snore of this breath
      const recs = (CONTENT.audio && CONTENT.audio.snores) || [];
      const breath = [700, 600, 800, 900]; // each frame's time (read as each frame shows: see CQ.Sprite)
      this.sprite.play("grumble_sleep", [1, 2, 3, 4, 5, 6, 7, 8], breath, {
        loop: true,
        onFrame: (f) => {
          if (f === 2 || f === 6) {
            aloud = this.loud > 0 && !CQ.audio.speaking(); // (never over a voice: asked 2026-11-09)
            rec = aloud && recs.length ? recs[this.snoreN++ % recs.length] : null;
            breath[1] = rec ? Math.round((rec.out * 1000 * 600) / 1400) : 600; // frames 2 and 3 span the
            breath[2] = rec ? Math.round((rec.out * 1000 * 800) / 1400) : 800; // time to its snore out
            if (aloud) {
              CQ.audio.play(rec ? rec.cue : "grumble.snoreIn", { volume: this.loudVol });
              this.snoreEnd = performance.now() + (rec ? rec.len * 1000 : 2600);
            }
            // (no Z floats up from his head any more: a lone Z under Zippy read as a stray letter, review,
            // 2026-11-13, twice: "Remove the stray 'Z' beneath Zippy". His closed eyes, his breathing and
            // his snore say he is asleep.)
          }
          if (f === 4 || f === 8) {
            breath[3] = rec ? Math.max(900, Math.round((rec.len - rec.out) * 1000) + 150) : 900; // until it ends
            if (aloud) {
              // (frames 4 and 8: a puff of breath from his mouth as he snores out. No bubble on his nose any
              // more, nor its pop: asked 2026-12-08, "do not show a nose water and bubble… only wind coming
              // from mouth")
              if (!rec) CQ.audio.play("grumble.snoreOut", { volume: this.loudVol * 0.85 });
              aloud = false;
              this.loud--;
              this.heardAt = performance.now();
            }
            rec = null;
          }
        },
      });
    }
    // n snores out loud (1 by default: asked 2026-11-09, "only 1 snore"), starting with a new breath
    // at once. Ignored while he is snoring already, or if he snored only a moment ago, so a level's start
    // and a line about him never add up; force: a moment that is all about him snores anyway.
    snore(n, vol, force) {
      if (CQ.ff.on) return; // (not while the story runs on to a step: CQ.ff)
      if (this.loud > 0 || (!force && performance.now() - this.heardAt < 9000)) return;
      this.loud = n || 1;
      this.loudVol = vol || 1;
      if (this.state === "sleep") this.sleep(); // a fresh breath: the snore comes in a moment
    }
    // Resolves once he is quiet: no snore waiting and the last one ended. Every voice line waits for
    // this, so no voice is ever mixed with a snore (asked 2026-11-09: "snore voice should not come when
    // question template voice come… only 1 snore then question template voice come").
    quiet() {
      if (CQ.ff.on) return Promise.resolve(); // (the story runs on to a step: CQ.ff)
      const t0 = performance.now();
      return new Promise((res) => {
        const tick = () => {
          const waiting = this.state === "sleep" && this.loud > 0;
          if ((waiting || performance.now() < this.snoreEnd) && performance.now() - t0 < 9000) setTimeout(tick, 80);
          else res();
        };
        tick();
      });
    }
    // Quiet again at once (a new chapter, a restart).
    hush() {
      this.loud = 0;
      this.heardAt = -1e9;
      this.snoreEnd = 0;
    }
    // Woken with a start (a near miss, a tap, a wrong swap): the sleep bubble bursts on his nose, he snorts
    // and jerks. His waking sheet lies another way from his sleeping one (on his back, feet towards us:
    // Part 2's sheets, 2026-12-01; asleep he is curled up on his tummy), so the jerk carries him from one
    // pose to the other; its frame 1 is never shown.
    jolt() {
      CQ.audio.play("grumble.snort");
      if (CQ.motion.reduced) return;
      CQ.anim(this.squash, [{ transform: "scale(1, 1)" }, { transform: "scale(1.08, .88)" }, { transform: "scale(.97, 1.05)" }, { transform: "scale(1, 1)" }], {
        duration: 280,
        easing: "ease-out",
      });
    }
    // ...and back into his sprawl when it was only a near miss: a soft squash as he flops down again
    settle() {
      if (CQ.motion.reduced) return;
      CQ.anim(this.squash, [{ transform: "scale(1.05, .93)" }, { transform: "scale(1, 1)" }], { duration: 300, easing: "ease-out" });
    }
    // A near miss: the bubble pops, he snorts, one eye opens (who's there?), he mumbles, and back to sleep.
    async stir() {
      if (this.state !== "sleep") return;
      this.state = "stir";
      this.loud = 0; // (awake: no snore waiting)
      this.sprite.stop();
      this.jolt();
      await this.sprite.play("grumble_wake", [2, 3], 150);
      if (this.state !== "stir") return;
      CQ.audio.play("grumble.mumble");
      CQ.comic(CONTENT.grumble.stir, this.head(), { color: "purple", size: 70 });
      this.sprite.show("grumble_wake", 4);
      await CQ.sleep(1000);
      if (this.state !== "stir") return;
      await this.sprite.play("grumble_wake", [4, 3, 2], 150);
      if (this.state === "stir") {
        this.settle();
        this.sleep();
      }
    }
    // A wrong swap: the bubble pops, he snorts, both eyes pop open with his fur on end, he flails on his
    // back like an upturned beetle and springs up (boing!), gets cross, puffs himself up with a big
    // breath, ROARS, huffs steam with his arms crossed, stands a moment, yawns and flops back to sleep.
    // hooks.afterRoar runs while he is standing (Zippy swaps the crown back then).
    async wakeUp(hooks) {
      hooks = hooks || {};
      const gen = CQ.gen;
      const stale = () => gen !== CQ.gen; // the level was restarted: stop quietly
      this.state = "awake-ing";
      this.loud = 0; // (awake: no snore waiting)
      this.sprite.stop();
      this.jolt();
      await this.sprite.play("grumble_wake", [2, 3, 4, 5, 6, 7, 8], 105, {
        onFrame: (f) => f === 5 && CQ.audio.play("grumble.flail"),
      });
      if (stale()) return;
      this.state = "awake";
      this.rig.classList.add("standing");
      CQ.audio.play("grumble.boing");
      CQ.audio.play("dust.puff");
      CQ.fx.dust(CQ.world.fx, this.x, this.y - 10, 9);
      this.sprite.show("grumble_roar", 3);
      CQ.anim(this.squash, [{ transform: "scale(1.15, .8)" }, { transform: "scale(.92, 1.12)" }, { transform: "scale(1,1)" }], {
        duration: 380,
        easing: CQ.EASE.back,
        essential: true,
      });
      if (hooks.onStand) hooks.onStand();
      await CQ.sleep(380);
      if (stale()) return;
      // cross (4, 5), then he puffs himself up like a balloon (6), the breath in lasting until the roar
      CQ.audio.play("grumble.inhale");
      await this.sprite.play("grumble_roar", [4, 5], 130);
      if (stale()) return;
      this.sprite.show("grumble_roar", 6);
      await CQ.sleep(450);
      if (stale()) return;
      this.sprite.show("grumble_roar", 7);
      CQ.audio.play("grumble.roar");
      CQ.audio.play("grumble.stomp");
      CQ.camera.shake(16, 650);
      // the word at his wide-open mouth (sheet pixels from his feet)
      CQ.comic(CONTENT.grumble.roar, { x: this.x + 20 * this.k, y: this.y - 215 * this.k }, { color: "purple", size: 88, dur: 1300 });
      if (hooks.onRoar) hooks.onRoar();
      await CQ.sleep(800);
      if (stale()) return;
      // arms crossed, glaring, steam huffing out of his nose
      this.sprite.show("grumble_roar", 8);
      CQ.audio.play("grumble.huff");
      await CQ.sleep(300);
      if (stale()) return;
      if (hooks.afterRoar) await hooks.afterRoar();
      if (stale()) return;
      // awake, he stands there a moment (facing front: he doesn't turn to look left and right)
      this.sprite.show("grumble_roar", 1);
      await CQ.sleep(1000);
      if (stale()) return;
      this.sprite.show("grumble_roar", 2);
      CQ.audio.play("grumble.yawn");
      await CQ.sleep(1000);
      if (stale()) return;
      if (hooks.beforeSleep) await hooks.beforeSleep();
      if (stale()) return;
      CQ.audio.play("grumble.flop");
      CQ.fx.dust(CQ.world.fx, this.x, this.y - 10, 8);
      this.sleep();
      CQ.anim(this.squash, [{ transform: "scale(1.1, .82)" }, { transform: "scale(1,1)" }], {
        duration: 420,
        easing: CQ.EASE.back,
        essential: true,
      });
      if (hooks.onAsleep) hooks.onAsleep();
    }
    tapped() {
      const now = performance.now();
      if (this.state !== "sleep" || now - this.lastTap < 3500) return;
      this.lastTap = now;
      const h = this.head();
      // Only short sounds and a bubble: tapping him must never cut off the narrator. The bubble pops, he
      // snorts, opens an eye a crack and mumbles, and sleeps on.
      CQ.comic(CONTENT.grumble.zzz, h, { color: "purple", size: 54 });
      CQ.bubble.flash(CONTENT.grumble.tap, h, { who: "grumble" });
      this.state = "stir";
      this.loud = 0; // (awake: no snore waiting)
      this.sprite.stop();
      this.jolt();
      this.sprite
        .play("grumble_wake", [2, 3, 3, 3, 2], 220, { onFrame: (f, i) => i === 1 && CQ.audio.play("grumble.mumble") })
        .then(() => {
          if (this.state === "stir") {
            this.settle();
            this.sleep();
          }
        });
    }
  }

  // ================================================================== Zippy's vine (tree bails.png)
  // Zippy hangs by his tail from the longest green vine in tree bails.png. It comes down from above
  // the screen and its pointed end sits in the curl of his tail; the vine is drawn behind him, so his
  // tail wraps in front of it.
  const VINE = {
    key: "vineE",
    scale: 0.6,
    end: { x: 117, y: 808 }, // the vine's pointed end in vine-e.png
    top: { x: 85, y: 44 }, // the middle of its top (the strand leans a little)
  };
  // Where the vine's end sits in the curl of Zippy's tail, measured from the top of his tail in
  // source-art pixels (the same "?" curl appears in every pose).
  const VINE_END_SRC = { x: 4, y: 120 };
  const VINE_LEAN = Math.atan2(VINE.top.x - VINE.end.x, VINE.end.y - VINE.top.y);
  // Vine end position for a Zippy sprite drawn at `scale` whose tail top is at (x, y).
  CQ.vineEndFor = (x, y, scale) => ({ x: x + VINE_END_SRC.x * scale, y: y + VINE_END_SRC.y * scale });
  CQ.makeVine = function (parent, cls) {
    const im = IMAGES[VINE.key];
    const e = CQ.img(VINE.key, "hang-vine" + (cls ? " " + cls : ""), parent);
    e.style.width = im.w * VINE.scale + "px";
    e.style.height = im.h * VINE.scale + "px";
    e.style.transformOrigin = `${VINE.end.x * VINE.scale}px ${VINE.end.y * VINE.scale}px`;
    e.style.left = e.style.top = "0px"; // (CQ.placeVine moves it by translate: a transform, never left or top)
    return e;
  };
  // Put the vine's end at (x, y), pointing up at `angle` (radians, clockwise from straight up).
  CQ.placeVine = function (e, x, y, angle) {
    e.style.translate = `${x - VINE.end.x * VINE.scale}px ${y - VINE.end.y * VINE.scale}px`;
    e.style.transform = `rotate(${((angle || 0) - VINE_LEAN).toFixed(4)}rad)`;
  };

  // ================================================================== Zippy
  // Where Zippy's hands are, measured from the tip of his tail, in source-art pixels (scaled at use).
  // (Part 2's sheets, measured 2026-12-01; the reach sheet is still Part 1's.)
  const HOLD_SRC = {
    zippy_hold: { x: 68, y: 384 },
    zippy_reach: { x: 67, y: 489 },
    zippy_laugh: { x: 45, y: 330 },
    zippy_scared: { x: 36, y: 334 },
  };
  const HOLD_OFFSET = {};
  Object.keys(HOLD_SRC).forEach((k) => {
    HOLD_OFFSET[k] = { x: HOLD_SRC[k].x * L.ZIPPY.scale, y: HOLD_SRC[k].y * L.ZIPPY.scale };
  });
  // His swap sheet (art/zippy/swap.png) has empty hands. grip is where his hands are in each frame, in
  // the cut frame's own pixels (assets/zippy/swap.png): frame 1 is between his cupped hands (a bar comes
  // to him there), frame 4 his grabbing fist. Nothing is put in his hands on this sheet: he holds a bar
  // with his bar sheet (below) and the crown with his crown sheet (hugged to his cheek) or, in a fright,
  // his scared crown sheet; those sheets draw it in his fingers. Part 2's sheet (2026-12-01): 1 ready,
  // 2 got it, 3 swoop, 4 swap, 5 lift, 6 ooh, 7 shh!, 8 yesss. Re-measure if the sheet is replaced.
  const SWAP = {
    grip: [null, [215, 448], [180, 385], [215, 460], [222, 440], [150, 382], [195, 378], [190, 385], [190, 400]],
  };
  function swapOffset(frame) {
    const S = window.SPRITES.zippy_swap;
    const g = SWAP.grip[frame] || SWAP.grip[2];
    return { x: (g[0] - S.ax) * L.ZIPPY.scale, y: (g[1] - S.ay) * L.ZIPPY.scale };
  }
  // After a level's last swap Zippy puts the crown on his own head and wears it while he celebrates and
  // swings away (art/zippy/crown.png, Part 2's, 2026-12-01: 1 mine! (hugged to his cheek), 2 plonk! (it
  // lands crooked over one eye), 3 ooh! (cross-eyed at it), 4 royal, 5 cheeky, 6 ta-ta! (a royal wave),
  // 7 ha ha! (the crown hops), 8 oops (pushing it back up)). Where it sits on his head, from the tip of
  // his tail (sheet pixels), for its sparkle:
  const CROWN_HEAD = { x: 21, y: 152 };
  // (joy: ha ha!, the crown hopping, as the crown goes on: review of 2026-12-10, "As he collects show him
  // happy"; it was ooh!, cross-eyed at it, then royal)
  const CROWN_POSE = { crownLift: 1, crownOn: 2, joy: 7 };
  // In frame 1 he hugs the crown to his cheek, and he holds the crown he has just won like that until he
  // puts it on. Its centre, width and tilt (degrees, clockwise) in the cut frame's pixels: the crown he
  // grabs from the pan flies there. (Measured by the crown's gold and the line of its three gems.)
  const CROWN_LIFT = { x: 238, y: 302, w: 150, tilt: 15 };
  // Caught with the crown after a wrong swap (art/zippy/scared-crown.png): 1 busted!, 2 eek grin, 3 who,
  // me? (hidden behind his back), 4 shaky knees, 5 helmet (pulled down over his eyes), 6 gulp, 7 yikes!
  // (flung up high), 8 sorry! (held out). Where the crown is in each frame (centre x, y and its width,
  // in the cut frame's pixels), so it lands in his hands in frame 1 and jumps back to the pan from them.
  const SCARED_CROWN = [null, [218, 346, 166], [198, 350, 147], [62, 354, 81], [176, 349, 154], [154, 212, 202], [193, 360, 163], [155, 140, 177], [209, 334, 149]];
  const SCARED_POSE = { crownUhOh: 1, crownTeeth: 2, crownGlance: 3, crownShake: 4, crownHide: 5, crownGulp: 6, crownEek: 7, crownSorry: 8 };
  // Holding a gold bar (zippy bar.png): his fingers hold a blank bar by its ends, and the game prints the
  // bar's number on its front face. 1 catch, 2 hold, 3 talk, 4 think, 5 show it off, 6 reach down, 7 put
  // it down, 8 give it back. GEOM.zippyBar (measured by crown quest/tools/prepare_assets.py) says for each frame where
  // the bar is (cx, cy, w), the middle of its front face (fx, fy), the face's height (fh) and the bar's
  // tilt, in the cut frame's pixels.
  const BAR_POSE = { barCatch: 1, hold: 2, idle: 2, barThink: 4, barShow: 5, reachBar: 6, putDown: 7, giveBack: 8 };
  const BAR_NUM = 0.75; // the number's size, as a part of the front face's height
  const BAR_FULL = 1.08; // the whole bar's width, as a part of the gold that shows between his fingers
  const barGeom = (frame) => window.GEOM.zippyBar[(frame || 2) - 1] || window.GEOM.zippyBar[1];
  // Zippy leaves the picture (after a wrong swap, and after each level he wins) and swings back in. He
  // stays hanging from his vine and swings in big curves; the top of the vine (A) slides along above
  // the screen, so each big swing carries him out of the picture or into it.
  const OFF_X = -560; // the vine's top when Zippy is out of the picture
  const OFF_TH = -85; // ...and the vine's angle there: he is high up on the left, beyond the edge
  const TILT = 0.35; // how much his body leans with the vine (more in a big swing)
  class Zippy {
    constructor(layer) {
      const Z = L.ZIPPY;
      this.k = Z.scale;
      this.A = { x: Z.ax, y: Z.ay };
      this.baseLen = Z.len;
      this.len = Z.len;
      this.theta = 0;
      this.swayAmp = 2.2;
      this.swayT = 0;
      this.sway = 0;
      this.tilt = TILT;
      // the green vine he hangs from (drawn behind him, so his tail wraps in front of it)
      this.vine = CQ.makeVine(layer, "zippy-vine");
      this.tipOff = CQ.vineEndFor(0, 0, this.k);
      this.rig = CQ.el("div", "zippy-rig", layer);
      this.body = CQ.el("div", "zippy-body", this.rig);
      this.sprite = new CQ.Sprite(this.body, "zippy-sprite", this.k);
      this.heldEl = CQ.el("div", "held hidden", this.body);
      this.held = null;
      this.wearing = false; // the crown he won is on his head (until the level ends)
      this.poseName = "";
      this.lastTap = 0;
      this.sprite.onShow = () => this.placeHeld(); // what he holds follows his hands, frame by frame
      this.pose("idle");
      CQ.ticker.add((dt) => this.update(dt));
      this.sprite.el.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        this.tapped();
      });
    }
    get P() {
      const th = (this.theta + this.sway) * deg;
      return { x: this.A.x + this.len * Math.sin(th), y: this.A.y + this.len * Math.cos(th) };
    }
    update(dt) {
      this.swayT += dt;
      this.sway = this.swayAmp * Math.sin(this.swayT * 1.7);
      const th = this.theta + this.sway;
      const P = this.P;
      // The vine swings from A (above the screen); its pointed end sits in the curl of his tail.
      const a = -th * this.tilt * deg;
      const o = this.tipOff;
      const ex = P.x + o.x * Math.cos(a) - o.y * Math.sin(a);
      const ey = P.y + o.x * Math.sin(a) + o.y * Math.cos(a);
      CQ.placeVine(this.vine, ex, ey, Math.atan2(this.A.x - ex, ey - this.A.y));
      this.rig.style.transform = `translate(${P.x}px, ${P.y}px) rotate(${-th * this.tilt}deg)`;
    }
    // Where he holds things now (or in another sheet and frame), from the tip of his tail.
    holdOffset(sheet, frame) {
      sheet = sheet || this.sprite.sheet;
      if (sheet === "zippy_swap") return swapOffset(frame || this.sprite.frame);
      if (sheet === "zippy_bar") {
        // the middle of the bar's front face, where its number is
        const S = window.SPRITES.zippy_bar;
        const g = barGeom(frame || this.sprite.frame);
        return { x: (g.fx - S.ax) * this.k, y: (g.fy - S.ay) * this.k };
      }
      if (sheet === "zippy_scared_crown") {
        const S = window.SPRITES.zippy_scared_crown;
        const c = SCARED_CROWN[frame || this.sprite.frame] || SCARED_CROWN[1];
        return { x: (c[0] - S.ax) * this.k, y: (c[1] - S.ay) * this.k };
      }
      if (sheet === "zippy_crown") {
        // the crown lifted up in both hands (frame 1)
        const S = window.SPRITES.zippy_crown;
        return { x: (CROWN_LIFT.x - S.ax) * this.k, y: (CROWN_LIFT.y - S.ay) * this.k };
      }
      return HOLD_OFFSET[sheet] || HOLD_OFFSET.zippy_hold;
    }
    holdPoint(sheet, frame) {
      const P = this.P;
      const o = this.holdOffset(sheet, frame);
      const a = -(this.theta + this.sway) * this.tilt * deg;
      return { x: P.x + o.x * Math.cos(a) - o.y * Math.sin(a), y: P.y + o.x * Math.sin(a) + o.y * Math.cos(a) };
    }
    // The bar in his hands in a frame of his bar sheet (by default the frame on show, or his "hold"
    // frame): barOffset is its middle from the tip of his tail; barBox is its middle on the stage, its
    // width and its tilt. Bars flying to and from his hands match it.
    barOffset(frame) {
      const S = window.SPRITES.zippy_bar;
      const g = barGeom(frame);
      return { x: (g.cx - S.ax) * this.k, y: (g.cy - S.ay) * this.k };
    }
    barBox(frame) {
      frame = frame || (this.sprite.sheet === "zippy_bar" ? this.sprite.frame : 2);
      const o = this.barOffset(frame);
      const P = this.P;
      const a = -(this.theta + this.sway) * this.tilt * deg;
      return {
        x: P.x + o.x * Math.cos(a) - o.y * Math.sin(a),
        y: P.y + o.x * Math.sin(a) + o.y * Math.cos(a),
        w: barGeom(frame).w * BAR_FULL * this.k,
        tilt: barGeom(frame).tilt - (this.theta + this.sway) * this.tilt,
      };
    }
    // Generous drop zone around Zippy for little fingers.
    zone() {
      const m = this.sprite.metrics();
      const P = this.P;
      return { x0: P.x - m.ax - 120, y0: P.y - m.ay - 60, x1: P.x - m.ax + m.w + 130, y1: P.y - m.ay + m.h + 150 };
    }
    // Body centre in world coordinates (for bubbles, spotlight, name tags).
    center() {
      const P = this.P;
      const m = this.sprite.metrics();
      return { x: P.x + m.w / 2 - m.ax, y: P.y + m.h * 0.55 };
    }
    pose(name) {
      const s = this.sprite;
      this.poseName = name;
      s.stop(); // a still pose must not be overwritten by the animation that was playing
      if (SCARED_POSE[name] || name === "crownNervous") {
        // scared, with the crown in his hands (the sheet draws it)
        if (name === "crownNervous") s.play("zippy_scared_crown", [2, 3, 2, 6, 4, 2], [420, 380, 420, 380, 460, 380], { loop: true });
        else s.show("zippy_scared_crown", SCARED_POSE[name]);
        this.placeHeld();
        return;
      }
      if (CROWN_POSE[name] || this.wearing) {
        this.crownPose(name);
        this.placeHeld();
        return;
      }
      if (this.held && this.held.type === "crown") {
        // the crown he has just won, lifted up in both hands (his crown sheet draws it)
        s.show("zippy_crown", CROWN_POSE.crownLift);
        this.placeHeld();
        return;
      }
      if (this.held && this.held.type === "bar" && (BAR_POSE[name] || name === "holdTalk" || name === "talk")) {
        // holding a gold bar: his bar sheet draws it, and its number is printed on it (placeHeld)
        if (name === "holdTalk" || name === "talk") s.play("zippy_bar", [3, 2], 170, { loop: true });
        else s.show("zippy_bar", BAR_POSE[name]);
        this.placeHeld();
        return;
      }
      switch (name) {
        case "idle":
          s.play("zippy_hold", [7, 7, 7, 6, 7, 7, 7, 7], [650, 650, 650, 140, 650, 650, 650, 650], { loop: true });
          break;
        case "talk":
          s.play("zippy_hold", [8, 7], 170, { loop: true });
          break;
        case "ready": // a bar is on its way: hands open, ready to take it
          s.show("zippy_swap", 1);
          break;
        case "hold": // his hands at his chest
        case "holdTalk":
          s.show("zippy_swap", 2);
          break;
        case "reachBar": // swinging over with the bar held out in both fists
          s.show("zippy_swap", 3);
          break;
        case "exchange": // one hand lets go of the bar, the other grabs the crown
          s.show("zippy_swap", 4);
          break;
        case "lift":
          s.show("zippy_swap", 5);
          break;
        case "ooh":
          s.show("zippy_swap", 6);
          break;
        case "look":
          s.show("zippy_swap", 7);
          break;
        case "yes":
          s.show("zippy_swap", 8);
          break;
        case "curious":
          s.show("zippy_hold", 3);
          break;
        case "reach":
          s.play("zippy_reach", [5, 2, 3], 130);
          break;
        case "grab":
          s.show("zippy_reach", 1);
          break;
        case "point":
          s.play("zippy_reach", [2, 2, 2, 4], [700, 700, 700, 300], { loop: true });
          break;
        case "laugh":
          s.play("zippy_laugh", [6, 2, 6, 2, 4, 6, 2], 150, { loop: true });
          break;
        case "celebrate":
          s.play("zippy_laugh", [1, 7, 3, 8, 5], 190, { loop: true });
          break;
        case "swing":
          s.show("zippy_laugh", 1);
          break;
        case "cheeky":
          s.play("zippy_hold", [4, 6], 220, { loop: true }); // eyes closed, grinning: "hee hee"
          break;
        case "shock":
          s.show("zippy_scared", 1);
          break;
        case "nervous":
          s.play("zippy_scared", [2, 4], 220, { loop: true });
          break;
        case "hide":
          s.play("zippy_scared", [3, 7], 280, { loop: true });
          break;
        case "phew":
          s.show("zippy_scared", 8);
          break;
        case "oops":
          s.show("zippy_scared", 5);
          break;
        default:
          s.show("zippy_hold", 7);
      }
      this.placeHeld();
    }
    // His poses with the crown on his head (zippy crown.png); everyday names map to the nearest one.
    crownPose(name) {
      const s = this.sprite;
      const C = "zippy_crown";
      if (CROWN_POSE[name]) return s.show(C, CROWN_POSE[name]);
      switch (name) {
        case "idle":
        case "hold":
          return s.play(C, [4, 4, 4, 8, 4, 4], [900, 900, 900, 700, 900, 900], { loop: true }); // proud, now and then he straightens it
        case "talk":
        case "holdTalk":
          return s.play(C, [6, 4], 320, { loop: true });
        case "laugh":
          return s.play(C, [7, 5, 7, 6], 230, { loop: true });
        case "celebrate":
          return s.play(C, [5, 6, 7, 4], 260, { loop: true });
        case "swing": // waving goodbye as he swings off
          return s.show(C, 6);
        case "yes":
          return s.show(C, 5);
        case "ooh":
          return s.show(C, 3);
        default:
          return s.show(C, 4);
      }
    }
    // He puts on (or loses) the crown he won: his poses use the crown sheet while it is on his head.
    wear(on) {
      this.wearing = !!on;
      if (on) this.setHeld(null);
      this.pose(this.poseName || "idle");
    }
    // The crown in his hands on the stage (its centre, width and tilt): lifted up in both hands (crown
    // sheet), or clutched in fright (the scared crown sheet's first frame).
    crownInHands(scared) {
      const p = this.holdPoint(scared ? "zippy_scared_crown" : "zippy_crown", 1);
      const c = scared ? { w: SCARED_CROWN[1][2], tilt: 0 } : CROWN_LIFT;
      return { x: p.x, y: p.y, w: c.w * this.k, tilt: c.tilt - (this.theta + this.sway) * this.tilt };
    }
    // How wide the crown in his hands is drawn now (scared crown sheet), in stage pixels.
    heldCrownW() {
      const c = SCARED_CROWN[this.sprite.sheet === "zippy_scared_crown" ? this.sprite.frame : 1] || SCARED_CROWN[1];
      return c[2] * this.k;
    }
    // Where the crown on his head is now (world), for its sparkle.
    headPoint() {
      const P = this.P;
      const o = { x: CROWN_HEAD.x * this.k, y: CROWN_HEAD.y * this.k };
      const a = -(this.theta + this.sway) * this.tilt * deg;
      return { x: P.x + o.x * Math.cos(a) - o.y * Math.sin(a), y: P.y + o.x * Math.sin(a) + o.y * Math.cos(a) };
    }
    setHeld(spec) {
      this.held = spec;
      if (spec && spec.type === "bar") {
        this.heldEl.className = "held hbar";
        this.heldEl.innerHTML = `<span class="num">${spec.value}</span>`;
      } else {
        // nothing, or the crown (his crown sheets draw it in his hands)
        this.heldEl.className = "held hidden";
        this.heldEl.innerHTML = "";
      }
      this.placeHeld();
    }
    placeHeld() {
      // A bar on his bar sheet: the sheet draws the bar, so only its number goes on (on its front face,
      // as big as the face allows, tilted with the bar). Anywhere else the whole bar is drawn.
      const bar = !!(this.held && this.held.type === "bar");
      const onSheet = bar && this.sprite.sheet === "zippy_bar";
      this.heldEl.classList.toggle("hbar", bar && !onSheet);
      this.heldEl.classList.toggle("hnum", onSheet);
      const g = onSheet ? barGeom(this.sprite.frame) : null;
      this.heldEl.style.fontSize = g ? (g.fh * BAR_NUM * this.k).toFixed(1) + "px" : "";
      this.heldEl.style.setProperty("--tilt", (g ? g.tilt : 0) + "deg");
      const o = this.holdOffset();
      CQ.pos(this.heldEl, o.x, o.y);
    }
    moveTo(theta, len, dur, ease) {
      const a = { th: this.theta, len: this.len };
      return CQ.tween(
        dur,
        (k) => {
          this.theta = a.th + (theta - a.th) * k;
          this.len = a.len + (len - a.len) * k;
        },
        ease || CQ.ease.inOut,
        "zippy"
      );
    }
    home(dur) {
      this.swayAmp = 2.2;
      return this.moveTo(0, this.baseLen, dur == null ? 400 : dur);
    }
    // Vine angle + length that put a point of Zippy on a target: his hands in a sheet (its name), or
    // any point given from the tip of his tail.
    solveFor(target, grip) {
      const o = typeof grip === "string" ? HOLD_OFFSET[grip] : grip;
      let th = 0;
      let len = this.len;
      for (let i = 0; i < 5; i++) {
        const a = -th * this.tilt * deg;
        const ox = o.x * Math.cos(a) - o.y * Math.sin(a);
        const oy = o.x * Math.sin(a) + o.y * Math.cos(a);
        const px = target.x - ox;
        const py = target.y - oy;
        th = Math.atan2(px - this.A.x, py - this.A.y) / deg;
        len = Math.hypot(px - this.A.x, py - this.A.y);
      }
      return { th, len };
    }
    swingTo(target, dur, grip) {
      this.swayAmp = 0;
      const s = this.solveFor(target, grip || "zippy_reach");
      return this.moveTo(s.th, s.len, dur || 650, CQ.ease.inOut);
    }
    ready(on) {
      if (on) {
        this.pose("ready");
        this.swayAmp = 1;
        this.moveTo(0, this.baseLen + 35, 420, CQ.ease.out); // reach down a little (stays clear of Grumble)
      } else {
        this.pose(this.held ? "hold" : "idle");
        this.home(460);
      }
    }
    async catchBar(value) {
      this.setHeld({ type: "bar", value });
      this.pose("barCatch"); // his fingers close round its ends: oof, it's heavy...
      if (CQ.ff.on) this.pose("hold"); // (at once while the story runs on to a step: CQ.ff)
      else setTimeout(() => this.poseName === "barCatch" && this.pose("hold"), 380); // ...and he holds it
      CQ.audio.play("bar.catch"); // the gold's dull thud in his hands, under his "uh!"
      CQ.audio.play("zippy.catch");
      CQ.anim(this.body, [{ transform: "translateY(0)" }, { transform: "translateY(22px) scale(1.04,.96)" }, { transform: "translateY(0)" }], {
        duration: 360,
        easing: CQ.EASE.back,
        keep: false,
      });
      await this.home(480);
    }
    tapped() {
      const now = performance.now();
      if (now - this.lastTap < 2500 || CQ.Give.dragging) return;
      if (!["idle", "hold"].includes(this.poseName)) return;
      this.lastTap = now;
      const prev = this.poseName;
      CQ.audio.play("zippy.giggle");
      CQ.bubble.flash(CONTENT.names.zippy.replace("!", ""), this.center(), { who: "name" });
      if (!this.held) {
        this.pose("laugh");
        setTimeout(() => {
          if (this.poseName === "laugh") this.pose(prev);
        }, 900);
      }
    }
    // Intro: Zippy drops in from above the screen on his tree root and swings to a stop.
    async dropIn() {
      this.swayAmp = 0;
      this.setHeld(null);
      this.pose("swing");
      this.setVisible(true);
      const y0 = -900; // starts fully above the screen
      const yEnd = L.ZIPPY.ay;
      this.A.y = y0;
      this.theta = -40;
      CQ.audio.play("zippy.whee");
      // (a tween stopped (false) means a jump has put him where the new screen wants him: the drop ends there)
      const fell = await CQ.tween(
        800,
        (k) => {
          this.A.y = CQ.lerp(y0, yEnd, k);
          this.theta = CQ.lerp(-40, 24, k);
        },
        CQ.ease.out,
        "zippy"
      );
      if (!fell) return false;
      const settled = await CQ.tween(
        1800,
        (k, t) => {
          const tt = t * 1.8;
          this.theta = 24 * Math.exp(-2.3 * tt) * Math.cos(2 * Math.PI * 0.95 * tt);
        },
        CQ.ease.linear,
        "zippy"
      );
      if (!settled) return false;
      this.theta = 0;
      this.swayAmp = 2.2;
      this.pose("idle");
    }
    // Out of the picture on his vine: a little swing back to the right for a run-up, then one big swing
    // down and up to the left that carries him away over the left edge.
    // Resolves false if it was cut short (a jump: CQ.stopTweens), and then goes no further.
    async swingAway(dur) {
      this.swayAmp = 0;
      const a = { th: this.theta, len: this.len };
      const ready = await CQ.tween(
        280,
        (k) => {
          this.theta = CQ.lerp(a.th, 20, k);
          this.len = CQ.lerp(a.len, this.baseLen, k);
        },
        CQ.ease.out,
        "zippy"
      );
      if (!ready) return false; // (cut short: the new screen has him where it wants him)
      const x0 = this.A.x;
      return CQ.tween(
        dur || 1100,
        (k) => {
          const sw = CQ.ease.sine(k); // like a pendulum: fastest at the bottom of the swing
          this.theta = CQ.lerp(20, OFF_TH, sw);
          this.tilt = CQ.lerp(TILT, 0.6, sw);
          this.A.x = CQ.lerp(x0, OFF_X, CQ.ease.in(k)); // the swing carries him off at the end
        },
        CQ.ease.linear,
        "zippy"
      );
    }
    // Out of the picture, ready to swing back in (a new level).
    offstage() {
      CQ.stopTween("zippy");
      this.swayAmp = 0;
      this.A.x = OFF_X;
      this.theta = OFF_TH;
      this.tilt = 0.6;
      this.len = this.baseLen;
      this.update(0);
    }
    // In from the left edge on his vine: one big swing down and up to the right, then smaller swings
    // that settle at home (like his first entrance). Resolves false if it was cut short (a jump), and
    // then goes no further.
    async swingBack() {
      const x0 = this.A.x;
      const th0 = Math.min(this.theta, -30);
      this.swayAmp = 0;
      this.len = this.baseLen;
      const swung = await CQ.tween(
        1200,
        (k) => {
          this.A.x = CQ.lerp(x0, L.ZIPPY.ax, CQ.ease.out(k)); // the swing brings him in, then he swings on the spot
          this.theta = CQ.lerp(th0, 26, CQ.ease.sine(k));
          this.tilt = CQ.lerp(0.6, TILT, k);
        },
        CQ.ease.linear,
        "zippy"
      );
      if (!swung) return false; // (cut short: the new screen has him where it wants him)
      const settled = await CQ.tween(
        1600,
        (k, t) => {
          const tt = t * 1.6;
          this.theta = 26 * Math.exp(-2.4 * tt) * Math.cos(2 * Math.PI * 0.9 * tt);
        },
        CQ.ease.linear,
        "zippy"
      );
      if (!settled) return false;
      this.A.x = L.ZIPPY.ax;
      this.theta = 0;
      this.tilt = TILT;
      this.swayAmp = 2.2;
      return true;
    }
    setVisible(on) {
      this.rig.style.visibility = on ? "visible" : "hidden";
      this.vine.style.visibility = on ? "visible" : "hidden";
    }
    // In front of the balance while he takes the crown (js/flow.js, swapOnPan): he, what he carries and
    // the sparkles round him are drawn over it, even while it is still lifted over a look that has just
    // ended (styles.css, #world.zippy-front; asked 2026-11-17: he and the crown went behind it).
    front(on) {
      CQ.world.root.classList.toggle("zippy-front", !!on);
    }
    reset() {
      this.front(false);
      this.A = { x: L.ZIPPY.ax, y: L.ZIPPY.ay };
      this.theta = 0;
      this.tilt = TILT;
      this.wearing = false;
      this.len = this.baseLen;
      this.swayAmp = 2.2;
      this.setHeld(null);
      this.setVisible(true);
      this.body.style.transform = "";
      this.pose("idle");
    }
  }

  // ================================================================== balance (art: new balance .png)
  // The balance is put together from the parts of "new balance .png" (cut into assets/balance/ by
  // crown quest/tools/prepare_assets.py), laid out like the user's picture of the finished balance. Sizes are
  // "balance units": the whole balance, with everything on its pans, is drawn at scale S around the
  // pivot (the hub's centre). The parts are drawn at ART_K of their art size. ART says where they go,
  // in pixels measured on the sheet (GEOM.balance has where each cut part was on it).
  // Back to front: floor shadow, base, the leaves at the post's foot, post, pans (plate, rope hanger,
  // the things on the plate), beam (it tips), hub (it stays upright: the beam turns behind it). The
  // sheet's two leaves beside the hub (balLeafL/R) are left out. Re-measure ART if the sheet is replaced.
  const GB = window.GEOM.balance;
  const ART_K = 0.795; // sheet pixels -> balance units
  // The pans are bigger than on the sheet (asked 2026-12-04: Part 2's crowns and coins ran out past the
  // plates' ends, "make a balance slightly big so that… bricks and coins are inside"; Balance 2's left pan,
  // four crowns and three coins, was 449 units across on a plate 351 wide). Each plate is drawn PAN.W times
  // as wide and PAN.H times as deep (it stays a round plate, only a little flatter), its two ropes spread
  // to land as far out on it as on the sheet's plate (hangerCanvas), and the beam is longer (ART.R), so
  // the plates keep about the room they had beside the post. Everything on the pans is the same size.
  // (1.35 until the review of 2026-12-04, "Increase the width of both pans slightly and keep all objects
  // within them": with the crowns side by side, never over one another, and the coins in neat rows,
  // Balance 2's left pan, four crowns and three coins, needs 553 units; its beam a little longer, ART.R, so
  // the wider plates stay clear of the post)
  // (1.65 x 1.12 until a later look on 2026-12-04, "the balance left and right plates are too big… make them
  // small, not too much": now about a ninth narrower and a little flatter, as narrow as the widest pans
  // allow with their coins still in neat rows beside the crowns, Balance 3's two coins side by side by its
  // three crowns and Balance 2's three coins two and one; the beam shorter to match, ART.R)
  const PAN = { W: 1.48, H: 1.05 };
  const ART = {
    pivot: { x: 1124.5, y: 171.5 }, // the hub's centre
    R: 485, // pivot to each hanging point, under the rope wrapped round the beam (425, as on the sheet, until the wider pans of 2026-12-04; then 480, then 505 for the widest plates)
    hangY: 58, // ...just below the beam: the hanger's knot tucks behind it
    beam: { axisY: 167, wrapL: 139, wrapR: 869, cutL: 170, cutR: 840 }, // between the cuts it is stretched, so the wraps sit at ±R
    knot: { x: 658.5, y: 254 }, // the top of the rope hanger's knot: it hangs from the hanging point
    ropeEnd: 682, // where the hanger's ropes end, on the plate's top
    // the hanger's ropes, on its picture: each strand 43 px thick, its middle 0.458 px further out for each
    // px down from the knot, -21.5 px at the knot, the strands parting 60 px below it
    rope: { slope: 0.458, x0: -21.5, half: 21.5, part: 60 },
    plate: { x: 253, y: 434, top: 488 }, // the plate's centre, its top edge, and the line across its top (where the ropes land)
    post: { x: 1414, y: 24, at: 100 }, // the post's centre and top; its top goes `at` below the pivot, behind the hub
    base: { x: 1075, y: 432, at: 603 }, // the base's centre and top; its top goes `at` below the pivot
    feet: { x: 200, y: 922, k: 0.62, dx: 95, at: 683 }, // the three leaves (bottom centre), twice beside the post's foot; the post hides each inner leaf
  };
  const BAL = {
    // drawn size (1 = full size): 0.77 since 2026-11-23 (design review: "Make the scale the hero. Make it
    // ~10–15% bigger"; it was 0.7). GROW: how much bigger than before; the side views that frame the
    // balance zoom in that much less (CQ.ASIDE, Level 4's and 8's views, js/flow.js), so they look as
    // they did.
    S: 0.77,
    R: ART.R * ART_K, // pivot to each hanging point
    HANG_Y: ART.hangY * ART_K,
    PLATE_LINE: (ART.ropeEnd - ART.knot.y - 5) * ART_K, // hanging point down to the line across the plate's top
  };
  // Things stand on the plate's top, a little in front of the line across it. (The plate grows about that
  // line: it reaches a little higher behind the things on it, and further down in front.)
  BAL.ITEMS_Y = BAL.PLATE_LINE + 7 * ART_K * PAN.H;
  BAL.PAN_BOTTOM = BAL.PLATE_LINE + (IM().balPlate.h - (ART.plate.top - ART.plate.y)) * ART_K * PAN.H; // hanging point down to the plate's bottom
  // The ropes spread out (hangerCanvas): below where they part, each goes SPREAD px further out for each
  // px down, so it lands on the wider plate as far out as on the sheet's (PAN.W times as far from the middle).
  const ropeLen = ART.ropeEnd - ART.knot.y;
  BAL.SPREAD = ((ART.rope.slope * ropeLen + ART.rope.x0) * (PAN.W - 1)) / (ropeLen - ART.rope.part);
  // A rope's middle, d below the hanging point (past where they part), is ±(slope × d + x0) across from it.
  // Labels pinned to things on a pan keep their words off them (js/flow.js, offRopes).
  BAL.ROPE = {
    slope: ART.rope.slope + BAL.SPREAD,
    x0: (ART.rope.x0 - BAL.SPREAD * ART.rope.part) * ART_K,
    half: ART.rope.half * ART_K,
    top: ART.rope.part * ART_K,
  };
  BAL.FLOOR = (ART.base.at + IM().balBase.h) * ART_K; // pivot down to the bottom of the base
  BAL.HUB_R = (IM().balHub.w / 2) * ART_K;
  BAL.GROW = BAL.S / 0.7;
  // Coins on a pan rest on one another (coinPile, below): side by side their rims just meet (COIN_TOUCH,
  // centre to centre), and a coin above sits in the dip between two below, touching both. PLATE_ROOM: how
  // far the things on a plate can spread, rim to rim.
  BAL.COIN_TOUCH = L.COIN_W - 2;
  BAL.PLATE_ROOM = IM().balPlate.w * ART_K * PAN.W - 6;
  // pivot out to a plate's far end (the side view frames the whole balance by it: js/activities.js, CQ.ASIDE)
  BAL.REACH = BAL.R + (IM().balPlate.w / 2) * ART_K * PAN.W;
  CQ.BAL = BAL;

  // A pile of n coins standing on edge, the way round things rest on one another (asked 2026-11-27: the
  // rows of 5 stood one straight above another with a gap, so the top row hung in the air, "make this
  // like they rest in each other, natural look"; the rows of 5 came from the design review of
  // 2026-11-23, "Lay them out in a clear grid (rows of 5, like a ten-frame)", and the coins still never
  // cover one another where there is room). The bottom row stands on the plate; each coin above sits in
  // the dip between two coins of the row under it, touching both, so each row has a coin fewer than the
  // row below and sits in its middle (5 + 2 for 7, 5 + 4 + 2 for 11). base: the most coins in the bottom
  // row (more if n coins could not rest on that many: coinBase); step: centre to centre along a row (less
  // than COIN_TOUCH on a crowded pan: the coins of a row then overlap a little, like a fanned heap, and
  // still rest on one another). Gives each coin's centre x from the pile's middle, its bottom y (up is
  // negative), its row and its place in the row, in counting order: the bottom row first, left to right.
  function coinBase(n, base) {
    let b = Math.min(n, base);
    while ((b * (b + 1)) / 2 < n) b++;
    return b;
  }
  function coinPile(n, base, step) {
    const touch = BAL.COIN_TOUCH;
    const rise = Math.sqrt(touch * touch - (step / 2) * (step / 2)); // up a row: the dip's depth
    const out = [];
    let below = null; // the x's of the row under this one
    for (let r = 0, left = n; left > 0; r++) {
      let xs;
      if (!below) {
        const k = coinBase(n, base);
        xs = Array.from({ length: k }, (_, i) => (i - (k - 1) / 2) * step);
      } else {
        const dips = below.slice(1).map((x, j) => (below[j] + x) / 2);
        const k = Math.min(dips.length, left);
        const from = Math.floor((dips.length - k) / 2);
        xs = dips.slice(from, from + k);
      }
      xs.forEach((x, i) => out.push({ x, y: -r * rise, row: r, i }));
      below = xs;
      left -= xs.length;
    }
    return out;
  }
  // how wide such a pile is: its bottom row
  const coinPileW = (n, base, step) => (n ? (coinBase(n, base) - 1) * step + L.COIN_W : 0);
  // Part 2's coins in neat rows, so they can be counted at a glance (review of 2026-12-04: "the coins on the
  // right are stacked in a pyramid. Arrange them neatly so that the learner can count them easily without
  // extra cognitive effort"): one row of up to 6; more in two rows, or three, as even as they can be, the
  // fuller rows at the bottom (10: 5 + 5, 11: 6 + 5, 14: 5 + 5 + 4, 19: 7 + 7 + 5), each row standing on
  // the one under it (a full row right on top of the one below, a shorter one in the dips between its
  // coins), never more than `avail` across. per: coins in a row (a group's two rows, for one). Gives the
  // grid's width and each coin's centre x from its middle, its bottom y (up is negative), and its row, in
  // counting order: the bottom row first, left to right.
  function coinRows(n, avail, per) {
    if (!n) return { w: 0, h: 0, pos: [] };
    const STEP = BAL.COIN_TOUCH;
    const fits = (k) => (k - 1) * STEP + L.COIN_W <= avail;
    if (!per) {
      for (let r = 1; r <= 4; r++) {
        per = Math.ceil(n / r);
        if ((r === 1 && n > 6) || (per > 6 && r < 3)) continue;
        if (fits(per) || r === 4) break;
      }
    }
    const sizes = [];
    for (let left = n; left > 0; left -= per) sizes.push(Math.min(per, left));
    const pos = [];
    let y = 0;
    sizes.forEach((s, r) => {
      if (r) y -= (sizes[r - 1] - s) % 2 ? Math.sqrt(STEP * STEP - (STEP / 2) * (STEP / 2)) : STEP; // (in the dips, or right on top)
      for (let i = 0; i < s; i++) pos.push({ x: (i - (s - 1) / 2) * STEP, y, row: r });
    });
    return { w: (sizes[0] - 1) * STEP + L.COIN_W, h: L.COIN_W - y, pos };
  }
  // On-pan sizes in stage pixels (for bars and crowns flying to and from the pans).
  L.PAN_BAR_PX = L.PAN_BAR_W * BAL.S;
  L.CROWN_PX = L.CROWN_W * BAL.S;

  // Draw an image onto a canvas as soon as it is ready (it is preloaded, so normally at once).
  const imgCache = {};
  function artImage(key) {
    if (!imgCache[key]) {
      const i = new Image();
      i.src = IM()[key].src;
      imgCache[key] = i;
    }
    return imgCache[key];
  }
  function whenReady(img, fn) {
    if (img.complete && img.naturalWidth) fn();
    else img.addEventListener("load", fn, { once: true });
  }

  // One part at ART_K (times k, or [across, down]: a plate, PAN): its point (ax, ay) on the sheet lands at
  // (x, y), in balance units. turn: degrees, about that point.
  function part(key, parent, ax, ay, x, y, cls, k, turn) {
    const kx = ART_K * (Array.isArray(k) ? k[0] : k || 1);
    const ky = ART_K * (Array.isArray(k) ? k[1] : k || 1);
    const im = IM()[key];
    const o = GB[key];
    const e = CQ.img(key, "bal-art " + (cls || ""), parent);
    const ox = (ax - o.x) * kx;
    const oy = (ay - o.y) * ky;
    Object.assign(e.style, { width: im.w * kx + "px", height: im.h * ky + "px", left: x - ox + "px", top: y - oy + "px" });
    if (turn) {
      e.style.transformOrigin = `${ox}px ${oy}px`;
      e.style.transform = `rotate(${turn}deg)`;
    }
    return e;
  }

  // The beam, with its middle (between the two rope wraps) stretched so the wraps sit at ±R. It
  // turns about the pivot: the point midway between the wraps, on its axis.
  function beamCanvas(cls) {
    const B = ART.beam;
    const im = IM().balBeam;
    const o = GB.balBeam;
    const cutL = B.cutL - o.x;
    const cutR = B.cutR - o.x;
    const mid = 2 * ART.R - (B.cutL - B.wrapL) - (B.wrapR - B.cutR); // the stretched middle's width
    const W = Math.round(cutL + mid + (im.w - cutR));
    const c = document.createElement("canvas");
    c.width = W;
    c.height = im.h;
    c.className = "bal-art " + (cls || "bal-beam");
    whenReady(artImage("balBeam"), () => {
      const g = c.getContext("2d");
      const img = artImage("balBeam");
      g.drawImage(img, 0, 0, cutL, im.h, 0, 0, cutL, im.h); // left end + wrap
      g.drawImage(img, cutL, 0, cutR - cutL, im.h, cutL, 0, mid, im.h); // the middle, stretched
      g.drawImage(img, cutR, 0, im.w - cutR, im.h, cutL + mid, 0, im.w - cutR, im.h); // right wrap + end
    });
    const k = ART_K;
    const cx = B.wrapL - o.x + ART.R; // the pivot, in the canvas
    const cy = B.axisY - o.y;
    Object.assign(c.style, { width: W * k + "px", height: im.h * k + "px", left: -cx * k + "px", top: -cy * k + "px" });
    c.style.transformOrigin = `${cx * k}px ${cy * k}px`;
    return c;
  }

  // A pan's rope hanger, its knot at the hanging point (0, 0) and its two ropes spread out to land on the
  // wider plate as far out as on the sheet's (BAL.SPREAD): each row of the picture below where the ropes
  // part is drawn with its left half moved left and its right half moved right, the more the lower it is,
  // so the ropes stay straight and as thick as they were, and the knot is just as on the sheet.
  function hangerCanvas() {
    const im = IM().balHanger;
    const o = GB.balHanger;
    const cx = Math.round(ART.knot.x - o.x); // the knot's middle, in the picture (the gap between the ropes below it)
    const top = ART.knot.y - o.y; // the knot's top
    const shift = (y) => BAL.SPREAD * Math.max(0, y - top - ART.rope.part); // how far out a rope goes, at row y
    const out = Math.ceil(shift(im.h)); // ...at the ropes' ends, the most
    const W = im.w + 2 * out;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = im.h;
    c.className = "bal-art bal-hanger";
    whenReady(artImage("balHanger"), () => {
      const g = c.getContext("2d");
      const img = artImage("balHanger");
      for (let y = 0; y < im.h; y++) {
        const s = shift(y);
        if (!s) g.drawImage(img, 0, y, im.w, 1, out, y, im.w, 1); // the knot, whole
        else {
          g.drawImage(img, 0, y, cx, 1, out - s, y, cx, 1); // the left rope
          g.drawImage(img, cx, y, im.w - cx, 1, out + cx + s, y, im.w - cx, 1); // the right rope
        }
      }
    });
    const k = ART_K;
    Object.assign(c.style, { width: W * k + "px", height: im.h * k + "px", left: -(out + ART.knot.x - o.x) * k + "px", top: -top * k + "px" });
    return c;
  }

  // The parts that stay still, behind the pans: base, the leaves at the post's foot, and the post.
  function standParts(parent) {
    const A = ART;
    const k = ART_K;
    part("balBase", parent, A.base.x, A.base.y, 0, A.base.at * k, "bal-base");
    [-1, 1].forEach((side) => part("balLeaves", parent, A.feet.x, A.feet.y, side * A.feet.dx * k, A.feet.at * k, "bal-feet", A.feet.k));
    part("balPost", parent, A.post.x, A.post.y, 0, A.post.at * k, "bal-post");
  }
  // The hub, in front of the beam.
  function hubPart(parent) {
    return part("balHub", parent, ART.pivot.x, ART.pivot.y, 0, 0, "bal-hub");
  }
  // One pan, at its hanging point (its group follows the beam): the plate, its rope hanger, and the
  // things on the plate in front of both.
  function panParts(group) {
    part("balPlate", group, ART.plate.x, ART.plate.top, 0, BAL.PLATE_LINE, "bal-plate", [PAN.W, PAN.H]);
    group.appendChild(hangerCanvas());
    const items = CQ.el("div", "bal-items", group);
    CQ.pos(items, 0, BAL.ITEMS_Y);
    return items;
  }
  // A soft shadow on the floor under the base, in a warm pool of light that spreads round the balance
  // (design review, 2026-11-23: "Make the scale the hero… add a soft vignette or a light pool under it").
  function shadows(parent) {
    const pool = CQ.el("div", "bal-pool", parent);
    const pr = (IM().balBase.w / 2) * ART_K * 3.1;
    CQ.box(pool, -pr, BAL.FLOOR - 120, pr * 2, 240);
    const sh = CQ.el("div", "bal-shadow", parent);
    const rx = (IM().balBase.w / 2) * ART_K * 1.05;
    CQ.box(sh, -rx, BAL.FLOOR - 18, rx * 2, 36);
  }

  // A pan's things for Part 2's balances: { crowns, coins, bar } -> item specs, the crowns first (or a gold
  // bar of `bar` units in each crown's place: the check, "3 × 4 + 2"), then the coins beside them
  CQ.panSpecs = function (p, bar) {
    const out = [];
    for (let i = 0; i < (p.crowns || 0); i++) out.push(bar ? { type: "bar", value: bar, slot: "main" } : { type: "crown" });
    for (let i = 0; i < (p.coins || 0); i++) out.push({ type: "coin", slot: "extra" });
    return out;
  };

  // ================================================================== Balance scale
  class Balance {
    constructor(layer) {
      const BX = L.BX;
      const PY = L.PIVOT_Y;
      this.layer = layer;
      this.R = BAL.R;
      this.angle = 0;
      this.vel = 0;
      this.target = 0;
      this.items = { left: [], right: [] };
      this.rows = [4, 4, 4];
      this.crownMass = 5;
      this.itemK = 1; // crowns and bars are drawn smaller in Level 9, so two crowns and a bar fit on a pan
      this.counting = false;
      this.countN = 0;

      // Everything below is placed relative to the pivot inside one scaled container.
      this.rig = CQ.el("div", "bal-rig", layer);
      this.rig.style.transform = `translate(${BX}px, ${PY}px) scale(${BAL.S})`;
      const rig = this.rig;
      shadows(rig);
      standParts(rig);
      this.sides = {};
      ["left", "right"].forEach((side) => {
        const g = CQ.el("div", "bal-side " + side, rig);
        this.sides[side] = { g, items: panParts(g) };
      });
      this.beam = rig.appendChild(beamCanvas());
      // its light as = comes in: the same beam again, just after it, with a still glow, shown by its opacity
      // (styles.css, .bal-beam-glow: only opacity moves)
      this.beamGlow = rig.appendChild(beamCanvas("bal-beam-glow"));
      this.hub = hubPart(rig);
      this.level = true;
      this.setEmblem(true, true);
      // The level's equation (x + 3 = 9), and after a swap its answer, for screen readers only: it is not
      // shown over the balance (asked 2026-11-05), so the scene keeps to the balance. The equation is
      // written out where it is worked with: the formula screen, the check, Levels 8–9's steps.
      this.sign = CQ.el("div", "eq-sign sr-only", layer);
      this.pendingClang = false;
      CQ.ticker.add((dt) => this.step(dt));
      this.apply();
    }
    step(dt) {
      const k = 32; // a soft spring: the beam tips and settles slowly enough to watch
      const c = 6.2;
      const acc = -k * (this.angle - this.target) - c * this.vel;
      this.vel += acc * dt;
      this.angle += this.vel * dt;
      if (Math.abs(this.angle - this.target) < 0.02 && Math.abs(this.vel) < 0.02) {
        this.angle = this.target;
        this.vel = 0;
      }
      if (this.pendingClang && Math.abs(this.angle - this.target) < Math.abs(this.target) * 0.12) {
        this.pendingClang = false;
        CQ.audio.play("balance.clang");
      }
      this.apply();
    }
    // Balance units (relative to the pivot) -> stage position.
    toWorld(p) {
      return { x: L.BX + p.x * BAL.S, y: L.PIVOT_Y + p.y * BAL.S };
    }
    apply() {
      const th = this.angle * deg;
      const c = Math.cos(th);
      const s = Math.sin(th);
      this.beam.style.transform = this.beamGlow.style.transform = `rotate(${this.angle}deg)`;
      // the hanging points (just under the beam) turn with it about the pivot
      const hy = BAL.HANG_Y;
      this.localEnds = {
        left: { x: -this.R * c - hy * s, y: -this.R * s + hy * c },
        right: { x: this.R * c - hy * s, y: this.R * s + hy * c },
      };
      // stage positions of the two hanging points (used by labels, flights and Zippy)
      this.ends = { left: this.toWorld(this.localEnds.left), right: this.toWorld(this.localEnds.right) };
      this.sides.left.g.style.transform = `translate(${this.localEnds.left.x}px, ${this.localEnds.left.y}px)`;
      this.sides.right.g.style.transform = `translate(${this.localEnds.right.x}px, ${this.localEnds.right.y}px)`;
    }
    makeItem(spec) {
      const im = IM();
      let el;
      let w;
      let h;
      if (spec.type === "crown") {
        // (its picture as a background, not an <img>, so its light can be a layer behind it: styles.css)
        el = CQ.el("div", "pan-item crown");
        el.style.backgroundImage = 'url("' + IMAGES.crown.src + '")';
        w = this.crownW();
        h = (w * im.crown.h) / im.crown.w;
      } else if (spec.type === "coin") {
        el = CQ.el("div", "pan-item coin", null, '<span class="one">1</span><span class="count"></span>');
        w = h = L.COIN_W;
      } else {
        el = CQ.el("div", "pan-item pbar", null, `<span class="num">${spec.value}</span>`);
        w = (spec.w || L.PAN_BAR_W) * this.itemK;
        if (this.itemK !== 1) el.firstChild.style.fontSize = Math.round(54 * Math.sqrt(this.itemK)) + "px"; // small bars keep a readable number
        h = (w * im.bar.h) / im.bar.w;
      }
      el.style.width = w + "px";
      el.style.height = h + "px";
      const it = { type: spec.type, value: spec.value, el, w, h, slot: spec.slot || (spec.type === "crown" ? "main" : "extra") };
      if (spec.type === "coin") {
        el.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          this.countCoin(it);
        });
      }
      return it;
    }
    // A heavier crown is a bigger crown. Its width goes with the cube root of its mass (like a real
    // gold crown: twice the gold is 1.26 times as wide), L.CROWN_W at 5 units.
    crownW() {
      return L.CROWN_W * this.itemK * Math.cbrt(this.crownMass / 5);
    }
    // A faded ("ghost") item is only a reminder of where something was: it has no mass.
    mass(side) {
      return this.items[side].reduce((m, it) => m + (it.ghost ? 0 : it.type === "coin" ? 1 : it.type === "bar" ? it.value : this.crownMass), 0);
    }
    ghost(it, on) {
      it.ghost = !!on;
      it.el.classList.toggle("ghost", !!on);
    }
    setPan(side, specs, opts) {
      opts = opts || {};
      this.sides[side].items.innerHTML = "";
      if (opts.rows) this.rows = opts.rows;
      this.items[side] = specs.map((s) => this.makeItem(s));
      this.items[side].forEach((it) => this.sides[side].items.appendChild(it.el));
      this.layout(side);
    }
    addItem(side, spec, index) {
      const it = this.makeItem(spec);
      if (index == null) this.items[side].push(it);
      else this.items[side].splice(index, 0, it);
      this.sides[side].items.appendChild(it.el);
      this.layout(side);
      return it;
    }
    removeItem(it) {
      ["left", "right"].forEach((side) => {
        const i = this.items[side].indexOf(it);
        if (i >= 0) this.items[side].splice(i, 1);
      });
      it.el.remove();
    }
    // The swap: a new thing stands in another's place on the same pan. It starts hidden (it shows when
    // what flies there lands), and the rest of the pan glides over to make room instead of jumping.
    // keepOld: the old thing stays on show where it is (no longer weighed) until the caller removes its
    // element, so the pan is never empty while the new one is on its way.
    replaceItem(old, spec, keepOld) {
      const side = this.sideOf(old);
      const at = this.items[side].indexOf(old);
      const was = new Map(this.items[side].map((it) => [it, { x: it.x, y: it.y }]));
      this.items[side].splice(at, 1);
      if (!keepOld) old.el.remove();
      const it = this.addItem(side, spec, at);
      it.el.style.visibility = "hidden";
      this.items[side].forEach((o) => {
        const p = was.get(o);
        if (!p || (p.x === o.x && p.y === o.y)) return;
        CQ.anim(o.el, [{ transform: `translate(${p.x - o.x}px, ${p.y - o.y}px)` }, { transform: "translate(0px, 0px)" }], {
          duration: 420,
          easing: CQ.EASE.out,
          keep: false,
        });
      });
      return it;
    }
    sideOf(it) {
      return this.items.left.includes(it) ? "left" : "right";
    }
    find(side, pred) {
      return this.items[side].find(pred);
    }
    layout(side) {
      const items = this.items[side];
      const pos = this.p2 ? this.layoutP2(items, side) : side === "left" ? this.layoutLeft(items) : this.layoutRight(items);
      items.forEach((it, i) => {
        const p = pos[i] || { x: 0, y: 0, z: 1 };
        it.x = p.x;
        it.y = p.y;
        CQ.box(it.el, p.x - it.w / 2, p.y - it.h, it.w, it.h);
        it.el.style.zIndex = p.z || 1;
      });
    }
    layoutLeft(items) {
      const res = new Map();
      // a pile of coins (coinPile) with its middle at x (the coins of a row further right in front)
      const pile = (coins, base, step, x) =>
        coinPile(coins.length, base, step).forEach((p, i) => res.set(coins[i], { x: x + p.x, y: p.y, z: 3 + p.row * 6 + p.i }));
      // Coins gathered into one group (a value put in for x, with the coins that were beside it): one
      // pile, like the right pan's.
      const group = items.filter((it) => it.slot === "group");
      pile(group, 5, BAL.COIN_TOUCH, 0);
      const rest = items.filter((it) => it.slot !== "group");
      const main = rest.filter((it) => it.slot === "main");
      const subst = rest.filter((it) => it.slot === "subst"); // coins put in for x, where the crown stood
      const extra = rest.filter((it) => it.slot !== "main" && it.slot !== "subst");
      const coins = extra.filter((it) => it.type === "coin");
      const bars = extra.filter((it) => it.type === "bar");
      // The coins put in for x and the coins beside them are two groups, well apart, so 4 + 3 can be seen
      // on the pan (review, 2026-11-13: "Show four replacement coins and three additional coins as distinct
      // groups"). Each is a pile as narrow as coins can rest (two in the bottom row, more where they could
      // not hold the rest), and where the two, or the crown and its coins, would run past the plate's
      // rims, the two groups first come a little closer, then the coins of a row overlap a little (the
      // same size as ever: a coin weighs 1 unit on either pan), never so much that a coin's 1, or its
      // count when counted, is covered (Level 6's check, 8 or 7 coins for x and 4 beside them, the most).
      const two = subst.length > 0 && coins.length > 0;
      // Part 2: coins shared into two equal groups ("split both sides into two equal groups"): two piles,
      // a little apart (it.grp "a" / "b", set by js/flow.js)
      const grpA = coins.filter((it) => it.grp === "a");
      const grpB = coins.filter((it) => it.grp === "b");
      const split = grpA.length > 0 && grpB.length > 0;
      const GRP_GAP = 30;
      // (three or four crowns side by side, Part 2's balances, overlap a little more so they fit the plate)
      const MAIN_GAP = main.length > 2 ? -18 : -10;
      const crownsW = main.reduce((w, m) => w + m.w, 0) + Math.max(0, main.length - 1) * MAIN_GAP;
      const coinsW = (step) => (split ? coinPileW(grpA.length, 2, step) + GRP_GAP + coinPileW(grpB.length, 2, step) : coinPileW(coins.length, 2, step));
      const widths = (step, twoGap) => {
        const subW = coinPileW(subst.length, 2, step);
        const extraW = Math.max(coinsW(step), bars.length ? bars[0].w : 0);
        const mainW = crownsW + subW;
        const gap = mainW && extraW ? (two ? twoGap : 8) : 0;
        return { subW, extraW, mainW, gap, all: mainW + gap + extraW };
      };
      let step = BAL.COIN_TOUCH;
      const over = (twoGap) => widths(step, twoGap).all - BAL.PLATE_ROOM;
      const twoGap = Math.max(20, 30 - Math.max(0, over(30)));
      const gaps = (subst.length ? coinBase(subst.length, 2) - 1 : 0) + (coins.length ? coinBase(coins.length, 2) - 1 : 0);
      if (over(twoGap) > 0 && gaps) step = Math.max(L.COIN_W * 0.7, step - over(twoGap) / gaps);
      const w = widths(step, twoGap);
      // the crown (or crowns, side by side: two crowns overlap a little), or the coins put in for x in
      // its place, then what lies beside them
      let x0 = -w.all / 2;
      let mx = x0;
      main.forEach((m) => {
        res.set(m, { x: mx + m.w / 2, y: 0, z: 2 });
        mx += m.w + MAIN_GAP;
      });
      pile(subst, 2, step, x0 + w.subW / 2);
      x0 += w.mainW + w.gap;
      if (split) {
        const wa = coinPileW(grpA.length, 2, step);
        const wb = coinPileW(grpB.length, 2, step);
        const c0 = x0 + (w.extraW - (wa + GRP_GAP + wb)) / 2;
        pile(grpA, 2, step, c0 + wa / 2);
        pile(grpB, 2, step, c0 + wa + GRP_GAP + wb / 2);
      } else pile(coins, 2, step, x0 + w.extraW / 2);
      bars.forEach((b, i) => res.set(b, { x: x0 + w.extraW / 2, y: -i * 64, z: 3 + i }));
      return items.map((it) => res.get(it));
    }
    layoutRight(items) {
      // Part 2: crowns on the right pan too (x + 10), or coins in two groups: laid out like the left pan,
      // the crowns first and the coins beside them
      if (items.some((it) => it.slot === "main" || it.grp)) return this.layoutLeft(items);
      const coins = items.filter((it) => it.type === "coin");
      const bars = items.filter((it) => it.type !== "coin");
      const res = new Map();
      if (bars.length) {
        const total = bars.reduce((s, b) => s + b.w, 0) + (bars.length - 1) * 12;
        let x = -total / 2;
        bars.forEach((b) => {
          res.set(b, { x: x + b.w / 2, y: 0, z: 2 });
          x += b.w + 12;
        });
      }
      // one pile resting on the plate, up to 5 in the bottom row (coinPile: 5 + 2 for 7, 5 + 4 + 2 for 11;
      // fewer than 6: one row, in the middle)
      coinPile(coins.length, 5, BAL.COIN_TOUCH).forEach((p, i) => res.set(coins[i], { x: p.x, y: p.y, z: 3 + p.row * 6 + p.i }));
      return items.map((it) => res.get(it));
    }
    // Part 2's pans (review of 2026-12-04: "The crowns on the left are overlapping… Arrange them neatly"; "keep
    // all objects within them"): the crowns, or the gold bars in their places, side by side and never over
    // one another, then the coins beside them in neat rows (coinRows), all of it in the middle of the plate,
    // a little in from its rims. Shared into two equal groups (it.grp "a" / "b", set by js/flow.js), each
    // group is a block of its own, its coins in two rows, the two blocks a little apart, and where each
    // stands is kept (this.blocks) for the dashed box round it (groupBoxes).
    layoutP2(items, side) {
      const res = new Map();
      const room = BAL.PLATE_ROOM - 16;
      const CG = 4; // between two crowns
      const GAP = 14; // between the crowns and the coins
      const block = (list, avail, grouped) => {
        const main = list.filter((it) => it.slot === "main");
        const coins = list.filter((it) => it.type === "coin");
        const mainW = main.reduce((w, m) => w + m.w, 0) + Math.max(0, main.length - 1) * CG;
        const gap = main.length && coins.length ? GAP : 0;
        const per = grouped && coins.length > 2 ? Math.ceil(coins.length / 2) : 0;
        const grid = coinRows(coins.length, avail - mainW - gap, per);
        const h = Math.max(grid.h, ...main.map((m) => m.h), 0);
        return { main, coins, mainW, gap, grid, w: mainW + gap + grid.w, h };
      };
      const place = (b, x0) => {
        let x = x0;
        b.main.forEach((m) => {
          res.set(m, { x: x + m.w / 2, y: 0, z: 2 });
          x += m.w + CG;
        });
        const gx = x0 + b.mainW + b.gap + b.grid.w / 2;
        b.coins.forEach((c, i) => {
          const p = b.grid.pos[i];
          res.set(c, { x: gx + p.x, y: p.y, z: 3 + p.row * 8 + i });
        });
      };
      const grouped = items.some((it) => it.grp);
      this.blocks = this.blocks || {};
      if (grouped) {
        const GRP = 40; // between the two groups
        const A = block(items.filter((it) => it.grp !== "b"), (room - GRP) / 2, true);
        const B = block(items.filter((it) => it.grp === "b"), (room - GRP) / 2, true);
        const x0 = -(A.w + GRP + B.w) / 2;
        place(A, x0);
        place(B, x0 + A.w + GRP);
        this.blocks[side] = [
          { g: "a", x0, x1: x0 + A.w, h: A.h },
          { g: "b", x0: x0 + A.w + GRP, x1: x0 + A.w + GRP + B.w, h: B.h },
        ];
      } else {
        const b = block(items, room, false);
        place(b, -b.w / 2);
        this.blocks[side] = null;
      }
      return items.map((it) => res.get(it));
    }
    // A dashed box round each of a pan's two equal groups (as the storyboard drew them, review of
    // 2026-12-04: "Show grouping like this"), the first group's lilac, the second's pink, a soft tint in
    // each, behind the things in it; it pops in round them (they have glided into their groups by then).
    // off: they go.
    groupBoxes(side, on) {
      const host = this.sides[side].items;
      host.querySelectorAll(".grp-box").forEach((e) => {
        if (on !== false) return e.remove();
        CQ.anim(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: CQ.EASE.in, keep: false }).then(() => e.remove());
      });
      if (on === false || !this.blocks || !this.blocks[side]) return;
      const PAD = 12;
      this.blocks[side].forEach((bk, i) => {
        const e = CQ.el("div", "grp-box grp-" + bk.g);
        host.insertBefore(e, host.firstChild);
        CQ.box(e, bk.x0 - PAD, -bk.h - PAD, bk.x1 - bk.x0 + 2 * PAD, bk.h + PAD + 6);
        const kf = CQ.motion.reduced
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { opacity: 0, transform: "scale(.85)" },
              { opacity: 1, transform: "scale(1)" },
            ];
        CQ.anim(e, kf, { duration: 320, delay: i * 120, easing: CQ.EASE.back, keep: false });
      });
    }
    // World position of an item's centre (follows the beam).
    itemCenter(it) {
      const e = this.localEnds[this.sideOf(it)];
      return this.toWorld({ x: e.x + it.x, y: e.y + BAL.ITEMS_Y + it.y - it.h / 2 });
    }
    evaluate(opts) {
      opts = opts || {};
      const d = this.mass("right") - this.mass("left");
      const t = d === 0 ? 0 : Math.sign(d) * Math.min(16, 10 + 2 * Math.abs(d));
      const changed = t !== this.target;
      this.target = t;
      if (opts.instant || CQ.ff.on) {
        this.angle = t;
        this.vel = 0;
        this.apply();
      } else if (changed && t !== 0) {
        CQ.audio.play("balance.creak");
        this.pendingClang = true;
      }
      this.setEmblem(d === 0, opts.instant || CQ.ff.on);
      return d;
    }
    wobble(v) {
      if (CQ.ff.on) return;
      this.vel += v || 9;
    }
    // Level or not: said for screen readers on the hub, and a flash at the hub when it changes.
    setEmblem(eq, quiet) {
      const was = this.level;
      this.level = eq;
      this.hub.alt = eq ? CONTENT.ui.balanceLevel : CONTENT.ui.balanceTipped;
      if (!quiet && was !== eq) this.flashEmblem();
    }
    flashEmblem() {
      CQ.anim(this.hub, [{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], {
        duration: 520,
        easing: CQ.EASE.back,
        keep: false,
        essential: true,
      });
      CQ.fx.ring(this.layer, L.BX, L.PIVOT_Y, this.level ? "#2BB673" : "#C8473B"); // with the balance, wherever it stands
    }
    // The formula screen: the balance stays bright and sharp in its place while the rest of the scene
    // goes dark, darkest at the right where the maths is written (styles.css, #world.presenting; the view
    // glides to it in CQ.notebook). false brings the scene back. instant: at once (a chapter jump).
    present(on, instant) {
      const root = CQ.world.root;
      if (instant) root.classList.add("snap");
      root.classList.toggle("presenting", !!on);
      if (instant) {
        void root.offsetWidth;
        root.classList.remove("snap");
      }
    }
    setSign(text) {
      this.sign.textContent = text ? CQ.speakable(text) : "";
    }
    // Coin counting: tap coins to count them (1, 2, 3…), rising clinks. The running count shows on
    // the coin's own face, so a coin in the row above can never hide it.
    markCount(it, n) {
      it.counted = true;
      it.el.classList.add("counted");
      const c = it.el.querySelector(".count");
      c.textContent = n;
      c.classList.toggle("two", n >= 10);
    }
    countCoin(it) {
      if (!this.counting || it.counted) return;
      this.countN++;
      this.markCount(it, this.countN);
      CQ.audio.play("coin.clink", { index: this.countN });
    }
    clearCounts() {
      this.countN = 0;
      ["left", "right"].forEach((side) =>
        this.items[side].forEach((it) => {
          if (it.type !== "coin") return;
          it.counted = false;
          it.el.classList.remove("counted");
          it.el.querySelector(".count").textContent = "";
          it.el.querySelector(".count").classList.remove("two");
        })
      );
    }
    glowItems(side, pred, on) {
      this.items[side].forEach((it) => {
        if (!pred || pred(it)) it.el.classList.toggle("glow", on !== false);
      });
    }
    clearGlow() {
      ["left", "right"].forEach((s) => this.items[s].forEach((it) => it.el.classList.remove("glow")));
    }
    // Each pan, its plate and all on it, glows in its side's colour: the left like the LHS (teal), the
    // right like the RHS (orange). (on false: stops. only "left" or "right": that pan alone, the other off.)
    glowSides(on, only) {
      [
        ["left", "glow-lhs"],
        ["right", "glow-rhs"],
      ].forEach(([side, cls]) => {
        const plate = this.sides[side] && this.sides[side].g.querySelector(".bal-plate");
        const lit = on !== false && (!only || only === side);
        [plate, ...this.items[side].map((it) => it.el)].forEach((el) => el && el.classList.toggle(cls, lit));
      });
    }
    // While a line is about one pan ("Remove 1 crown from the left side.", "Find the value of the right-hand
    // side."), the other pan, its plate, ropes and all on it, steps back (asked 2026-12-08: "when talking
    // about another side then fade another side"; p2.css, .bal-side.p2-aside). side: the pan talked about;
    // null: both pans as they were.
    onlySide(side) {
      ["left", "right"].forEach((s) => this.sides[s].g.classList.toggle("p2-aside", !!side && s !== side));
    }
    // Set up a whole level instantly and level the beam.
    setup(cfg) {
      this.crownMass = cfg.crown;
      this.itemK = cfg.itemScale || 1;
      this.p2 = !!cfg.pans; // (laid out by layoutP2)
      this.blocks = {};
      // Part 2: crowns and coins on both pans, cfg.pans = { left: { crowns, coins }, right: { crowns, coins } }
      if (cfg.pans) {
        ["left", "right"].forEach((side) => this.setPan(side, CQ.panSpecs(cfg.pans[side])));
        this.counting = false;
        this.clearCounts();
        this.evaluate({ instant: true });
        this.setSign(null);
        return;
      }
      const left = [];
      for (let i = 0; i < (cfg.crowns || 1); i++) left.push({ type: "crown" });
      if (cfg.leftBar) left.push({ type: "bar", value: cfg.leftBar, slot: "extra" });
      for (let i = 0; i < (cfg.left || 0); i++) left.push({ type: "coin", slot: "extra" });
      this.setPan("left", left);
      const right = [];
      if (cfg.rightBar) right.push({ type: "bar", value: cfg.rightBar, w: 170 });
      const rows = cfg.right || [];
      const n = rows.reduce((a, b) => a + b, 0);
      for (let i = 0; i < n; i++) right.push({ type: "coin" });
      this.setPan("right", right, { rows: rows.length ? rows : [4] });
      this.counting = false;
      this.clearCounts();
      this.evaluate({ instant: true });
      this.setSign(null);
    }
  }

  // ================================================================== gold bars on wooden stools
  // The stool art (props/brick-stand.png): a bar rests on its plank top, at y = L.BAR_BASE.
  const STAND = { w: L.STAND_W, h: (L.STAND_W * IM().brickStand.h) / IM().brickStand.w };
  STAND.rest = STAND.h * L.STAND_REST;
  CQ.placeStand = (el, x) => CQ.box(el, x - STAND.w / 2, L.BAR_BASE - STAND.rest, STAND.w, STAND.h);
  const BAR_H = (L.BAR_W * IM().bar.h) / IM().bar.w; // a bar on its stand
  // A faded copy of a gold bar (the one left on its stand while it is dragged, the hint hand's).
  function barGhost(v, cls) {
    const g = CQ.el("div", "gbar bar-ghost" + (cls ? " " + cls : ""), null, `<span class="num">${v}</span>`);
    g.style.width = L.BAR_W + "px";
    g.style.height = BAR_H + "px";
    return g;
  }

  class Bars {
    constructor(layer) {
      this.layer = layer;
      this.list = [];
    }
    setup(values, opts) {
      opts = opts || {};
      this.clear();
      // (opts.order: the order they stood in before, when a screen is set up afresh for a step back or
      // on: CQ.beats; the order is kept, this.order)
      const order = opts.order && opts.order.length === values.length ? opts.order.slice() : opts.shuffle === false ? values.slice() : CQ.shuffle(values);
      this.order = order.slice();
      const xs = [L.BX - 270, L.BX, L.BX + 270];
      order.forEach((v, i) => {
        const x = xs[i];
        // the stool: the bar rests on its plank top
        const ped = CQ.el("div", "pedestal", this.layer);
        CQ.placeStand(ped, x);
        const slot = CQ.el("div", "bar-slot", this.layer);
        slot.setAttribute("role", "button");
        slot.setAttribute("aria-label", CQ.fmt(window.CONTENT.ui.goldBar, { v }));
        slot.style.width = L.BAR_W + "px";
        slot.style.height = BAR_H + "px";
        const g = CQ.el("div", "gbar", slot, `<span class="num">${v}</span>`);
        const tag = CQ.el("div", "tried-tag", slot, CONTENT.ui.tried);
        const bar = { value: v, slot, g, ped, tag, home: { x, y: L.BAR_BASE - BAR_H / 2 }, cur: null, state: "idle" };
        CQ.pos(slot, bar.home.x, bar.home.y);
        this.list.push(bar);
        CQ.Give.bind(bar);
      });
      this.refresh();
    }
    clear() {
      this.list.forEach((b) => {
        b.slot.remove();
        b.ped.remove();
      });
      this.list = [];
    }
    // Level 9 has two bars of the same value: prefer the one Zippy holds, then one still on its pedestal.
    get(v) {
      const all = this.list.filter((b) => b.value === v);
      return all.find((b) => b.state === "held") || all.find((b) => b.state === "idle") || all[0];
    }
    refresh() {
      this.list.forEach((b) => {
        const can = CQ.Give.can(b);
        b.slot.classList.toggle("locked", !can);
        b.slot.tabIndex = can ? 0 : -1;
      });
    }
    markTriedBar(b) {
      if (!b) return;
      const v = b.value;
      b.state = "tried";
      b.slot.classList.add("tried");
      b.slot.classList.remove("gone", "glow");
      b.slot.setAttribute("aria-label", CQ.fmt(window.CONTENT.ui.goldBarTried, { v }));
      this.refresh();
    }
    glow(v, on) {
      const b = this.get(v);
      if (b) b.slot.classList.toggle("glow", on !== false);
    }
    clearGlow() {
      this.list.forEach((b) => b.slot.classList.remove("glow"));
    }
    setVisible(on, dur) {
      this.list.forEach((b) => {
        [b.slot, b.ped].forEach((e) => {
          e.style.transition = `opacity ${dur || 500}ms ease`;
          e.style.opacity = on ? "" : "0";
          e.style.pointerEvents = on ? "" : "none";
        });
      });
    }
    center(v) {
      const b = this.get(v);
      return b ? { x: b.home.x, y: b.home.y } : { x: L.BX, y: L.BAR_BASE - BAR_H / 2 };
    }
    // The faded copy the hint hand carries from a bar to Zippy (screen coordinates, in the UI layer).
    carried(v) {
      const c = CQ.el("div", "hand-carry");
      c.appendChild(barGhost(v));
      return c;
    }
  }

  // A floating copy of a gold bar (for flights between pedestal, Zippy and pans).
  CQ.barFlyer = function (value, width) {
    const e = CQ.el("div", "gbar flying", null, `<span class="num">${value}</span>`);
    const w = width || L.BAR_W;
    e.style.width = w + "px";
    e.style.height = (w * IM().bar.h) / IM().bar.w + "px";
    e.style.fontSize = Math.round(w * 0.29) + "px";
    return e;
  };
  CQ.crownFlyer = function (width) {
    const e = CQ.img("crown", "crown-flyer");
    e.style.width = (width || L.CROWN_PX) + "px";
    return e;
  };

  // ================================================================== giving a bar to Zippy (drag, tap or keyboard)
  CQ.Give = {
    allowed: null,
    onGive: null,
    busy: false,
    dragging: false,
    heldBar: null, // the pedestal bar Zippy is holding
    enable(values, onGive) {
      this.allowed = new Set(values);
      this.onGive = onGive;
      this.busy = false;
      CQ.bars.refresh(); // which bar to give is the child's own choice: no hint floats off any bar
    },
    disable() {
      this.allowed = null;
      this.onGive = null;
      CQ.bars.refresh();
    },
    can(bar) {
      return !!(this.allowed && this.allowed.has(bar.value) && bar.state === "idle" && !this.busy);
    },
    // a bar is picked up (dragged, tapped or chosen with the keyboard): the flow's onPick, if any
    picked() {
      try {
        if (this.onPick) this.onPick();
      } catch (e) {
        console.error(e);
      }
    },
    bind(bar) {
      let grab = null;
      CQ.drag(bar.slot, {
        enabled: () => this.can(bar),
        start: (pt) => {
          this.picked();
          const w = CQ.camera.toWorld(pt);
          grab = { dx: bar.home.x - w.x, dy: bar.home.y - w.y };
          bar.cur = { x: bar.home.x, y: bar.home.y };
          this.dragging = true;
          // a faded copy stays on the stand: where the bar came from (and goes back to)
          if (!bar.restGhost) {
            bar.restGhost = barGhost(bar.value, "rest");
            CQ.bars.layer.insertBefore(bar.restGhost, bar.slot);
            CQ.pos(bar.restGhost, bar.home.x, bar.home.y);
          }
          bar.slot.getAnimations().forEach((a) => a.id === "home" && a.cancel()); // (still on its way home)
          bar.slot.classList.add("dragging");
          CQ.audio.play("bar.pick");
          CQ.zippy.ready(true);
          CQ.dropRing.show();
          CQ.hand.stop();
        },
        move: (pt) => {
          const w = CQ.camera.toWorld(pt);
          bar.cur = { x: w.x + grab.dx, y: w.y + grab.dy };
          CQ.pos(bar.slot, bar.cur.x, bar.cur.y);
          CQ.dropRing.hot(this.inZone(bar));
        },
        end: () => {
          this.dragging = false;
          if (this.inZone(bar)) this.catch(bar);
          else this.returnHome(bar);
        },
        // the pointer taken away mid-drag: back to its stand, not given
        cancel: () => {
          this.dragging = false;
          this.returnHome(bar);
        },
        tap: () => {
          this.dragging = false;
          this.picked();
          this.catch(bar);
        },
        key: () => {
          this.picked();
          this.catch(bar);
        },
      });
    },
    inZone(bar) {
      const z = CQ.zippy.zone();
      const c = bar.cur || bar.home;
      return c.x > z.x0 && c.x < z.x1 && c.y > z.y0 && c.y < z.y1;
    },
    // (a jump while the bar flies or he catches it: the new screen has its own bars, set up afresh, and
    // nothing here is done any more: no bar is held, nothing is given)
    async catch(bar) {
      if (this.busy || !this.allowed) return;
      const gen = CQ.gen;
      this.busy = true;
      CQ.bars.refresh();
      CQ.dropRing.hide();
      CQ.hand.stop();
      const z = CQ.zippy;
      const old = this.heldBar;
      if (old && old !== bar && z.held && z.held.type === "bar") {
        z.setHeld(null);
        this.tossBack(old);
      }
      bar.slot.classList.remove("dragging");
      const from = bar.cur || bar.home;
      bar.state = "held";
      bar.slot.classList.add("gone");
      this.dropRestGhost(bar);
      CQ.pos(bar.slot, bar.home.x, bar.home.y);
      bar.cur = null;
      z.pose("ready"); // hands open as it comes
      const to = z.barBox(1); // it lands where his fingers close round it (his catch frame)
      await CQ.fly(CQ.world.drag, CQ.barFlyer(bar.value), from, to, { duration: 520, arc: -80, scaleTo: to.w / L.BAR_W });
      if (gen !== CQ.gen) return;
      await z.catchBar(bar.value);
      if (gen !== CQ.gen) return;
      this.heldBar = bar;
      this.busy = false;
      CQ.bars.refresh();
      const cb = this.onGive;
      if (cb) cb(bar.value);
    },
    // After a level swap the held bar is on the pan for good.
    useHeld() {
      const b = this.heldBar;
      this.heldBar = null;
      if (b) b.state = "used";
      CQ.bars.refresh();
    },
    returnHome(bar) {
      bar.slot.classList.remove("dragging");
      CQ.dropRing.hide();
      CQ.zippy.ready(false);
      CQ.audio.play("bar.return");
      const from = bar.cur || bar.home;
      bar.cur = null;
      // home at once, and from where it was by translate (a transform), easing out
      CQ.pos(bar.slot, bar.home.x, bar.home.y);
      CQ.anim(bar.slot, [{ translate: `${from.x - bar.home.x}px ${from.y - bar.home.y}px` }, { translate: "0px 0px" }], {
        duration: 460,
        easing: CQ.EASE.out,
        keep: false,
        id: "home", // (picked up again on the way: it stops, under the finger)
      }).then(() => bar.slot.classList.contains("dragging") || this.dropRestGhost(bar));
    },
    dropRestGhost(bar) {
      if (bar.restGhost) bar.restGhost.remove();
      bar.restGhost = null;
    },
    // Zippy throws a bar he is holding back onto its pedestal.
    async tossBack(bar, opts) {
      opts = opts || {};
      const gen = CQ.gen;
      if (this.heldBar === bar) this.heldBar = null;
      CQ.audio.play("bar.return");
      const box = CQ.zippy.barBox(); // from his hands, at the size he holds it
      const from = opts.from || box;
      const scaleFrom = opts.scaleFrom != null ? opts.scaleFrom : box.w / L.BAR_W;
      await CQ.fly(CQ.world.drag, CQ.barFlyer(bar.value), from, bar.home, { duration: 780, arc: -170, scaleFrom, filterFrom: opts.filterFrom, numFrom: opts.numFrom });
      if (gen !== CQ.gen) return; // (a jump meanwhile: the bars are set up afresh)
      CQ.audio.play("bar.place");
      bar.slot.classList.remove("gone");
      if (opts.tried) CQ.bars.markTriedBar(bar);
      else if (bar.state === "held") bar.state = "idle";
      CQ.bars.refresh();
    },
  };
})();
