/*
 * Zippy's Crown Quest: the game's data (its balances, equations and sounds) and which words each part of
 * it shows, by key. The words themselves are in locales/locales.json, English only, under "en" (?lan= in
 * the address picks a language: js/i18n.js): T("key") reads one, CQ.T("key", { v }) a line (js/engine.js).
 * Teachers can edit any word there, or any level number here, without touching the game logic. After
 * changing locales.json, run python3 tools/gen_locales.py, so that the game opened from disk (file://)
 * reads the same words (locales/locales.js).
 * {n}, {v}, {a}, {b}, {s} in a line are filled in by the game (see the comments next to each block).
 * A line with a recording plays it (assets/vo/<language>/<key>.mp3, made in Aamir's studio: CLAUDE.md; its
 * word timings in js/vo_lines.js). If you change the words of a recorded line, record it again; until then
 * it is read by the device voice.
 * The …On words below (glowOn, rowOn, a lit's on…) are pieces of the English lines: each mark comes as the
 * voice says them. A translation needs them in its own words too (a piece not found in its line comes as
 * the line begins).
 *
 * Maths in any text: x is set in italics by itself; "x^2" shows a power; "[[x|4]]" is a fraction
 * (x over 4); "{{− 8}}" is the "same on both sides" highlight; "<<+ 4>>" is a red highlight.
 * A highlight lights the numbers only: its + − × ÷ stay plain ("{{− 8}}" shows − then a boxed 8).
 */
window.CONTENT = {
  title: {
    name: T("titleName"), // the game's name (asked 2026-12-04), for the browser tab and screen readers (the title screen shows its painted title)
    subtitle: T("titleSubtitle"), // words on a ribbon under the title sign (none since 2026-12-04, asked "remove the part 2 ribbon": no ribbon is shown)
    start: T("titleStart"), // the play button's name for screen readers (not shown)
    loading: T("titleLoading"),
    rotate: T("titleRotate"),
  },

  names: {
    grumble: T("nameGrumble"),
    grumbleTag: T("nameGrumbleTag"),
    zippy: T("nameZippy"),
  },

  // The narrator's lines (shown in the caption bar and spoken) are in locales/locales.json, by key: CQ.say("b1L5")
  // shows and says one, CQ.T("b1L5") reads it (js/engine.js). Part 2 ("The Balanced Treasure"), in the order of
  // the storyboard (Zippy_Crown_Quest_II, 2026-11-30): the intro, three balances (each solved on the balance,
  // then checked, then swapped), then five equations with no balance. {v} = the bar's units. Notes on them:
  //   intro1–intro4: the storyboard's five opening screens (review of 2026-12-04, "Show start like this with
  //     these 5 screens"): Zippy peeks out from behind the tree and spots the treasure; the light on Grumble
  //     asleep beside the balance; on the level balance; Zippy takes a closer look and is surprised. The
  //     fifth, "There are crowns on both sides!" (all four crowns glowing gently), is Balance 1's first line,
  //     b1L1.
  //   b1…: Balance 1, 3x + 2 = x + 10 (the review of 2026-12-04: "Each crown has mass x." taken out, "Both
  //     sides have equal mass." and "So, we write…" made one line, the crowns and coins taken off by the
  //     child). levelAgain, findLhs, findRhs, bothEqual, stillLevel, sol4: shared by the balances (the beam
  //     level again once the same is off both pans, and the check).
  //   b2…: Balance 2, 4x + 3 = 2x + 11. b3…: Balance 3, 3x + 2 = x + 12, the child tries a bar and checks it,
  //     as in Part 1 (review of 2026-12-04: "The verification should not be automated"): each side worked
  //     out, the crowns made coins, then level (the swap) or tipped (another value).
  //   qIntro, q1…q5: the equations with no balance (slides 60–126; each equation's steps are in `equations`,
  //     below). q1L2 is the storyboard's "Now, what can we subtract 3 from both sides?", its typo mended. Q1
  //     has no closing line (the screen "Both sides equal 13. We've found the right value!" was taken out,
  //     review of 2026-12-04); the storyboard has none for Q3 either: q3Done is written like the others.
  //   qSteps, eqLeft, eqRight: the child does a step to both sides by dragging it in, the left side first, as
  //     the balances' crowns and coins are dragged off the left pan, then the right one (review of
  //     2026-12-04: "Drop in left side… Right side… Before we had add and now in this also add"); said on an
  //     equation's first such step (qSteps: on the screen "Drag to both sides", where no x is chosen first).
  //   fin1: the finale, heard while Zippy dances (slide 127).
  //   Numbers show in digits ("subtract 6", "2 coins": QA of 2026-12-08); the studio's script spells them
  //   out for the voice.

  // Grumble's noises (comic text) and his one sleepy line.
  grumble: {
    zzz: T("grumbleZzz"), // over his head when he is tapped (shown, not spoken)
    tap: T("grumbleTap"),
    stir: T("grumbleStir"),
    roar: T("grumbleRoar"),
    alarm: T("grumbleAlarm"),
  },

  ui: {
    back: T("uiBack"),
    next: T("uiNext"),
    tried: T("uiTried"),
    skip: T("uiSkip"),
    close: T("uiClose"),
    paused: T("uiPaused"),
    resume: T("uiResume"),
    music: T("uiMusic"),
    sfx: T("uiSfx"),
    voice: T("uiVoice"),
    reducedMotion: T("uiReducedMotion"),
    chapters: T("uiChapters"),
    screens: T("uiScreens"), // the list in the top left corner (read by screen readers)
    replay: T("uiReplay"),
    // Part 2: the Choose box of a blank (□: Part 1's answer box with a ?, its answers golden tiles that drop
    // out of it; chooseLabel is what screen readers call it). (The pans' "Left side" and "Right side" names
    // and the "1 unit" tag were taken out: review of 2026-12-04.)
    chooseLabel: T("uiChooseLabel"),
    // read by screen readers: a crown or coins waiting to be dragged off their pan (Enter takes them off)
    dragCrown: T("uiDragCrown"),
    dragCrowns: T("uiDragCrowns"),
    dragCoins: T("uiDragCoins"),
    // a step done to both sides, a golden tile to drag into the side that glows ({v}: the step, − 2x)
    dragMark: T("uiDragMark"),
    // read by screen readers only (not shown): the question bar's hear-it-again button, the gold bars ({v} = the
    // bar's number) and a Choose box's row of answers
    hearAgain: T("uiHearAgain"),
    goldBar: T("uiGoldBar"),
    goldBarTried: T("uiGoldBarTried"),
    answers: T("uiAnswers"),
    // read by screen readers only: the balance's middle, level or tipped
    balanceLevel: T("uiBalanceLevel"),
    balanceTipped: T("uiBalanceTipped"),
  },

  // Every screen of the quest, in order: the list in the top left corner jumps to any of them (and
  // shows which one is on). id = where it starts; n = the badge in front of its name.
  screens: [
    { id: "intro", n: "★", title: T("screenIntro") },
    { id: "B1", n: "1", title: T("screenB1") },
    { id: "B2", n: "2", title: T("screenB2") },
    { id: "B3", n: "3", title: T("screenB3") },
    { id: "Q1", n: "4", title: T("screenQ1") },
    // (only in this list: the story passes it by; js/flow.js, SHOW_ONLY)
    { id: "Q1D", n: "↔", title: T("screenQ1D") },
    { id: "Q2", n: "5", title: T("screenQ2") },
    { id: "Q3", n: "6", title: T("screenQ3") },
    { id: "Q4", n: "7", title: T("screenQ4") },
    { id: "Q5", n: "8", title: T("screenQ5") },
    { id: "Q6", n: "9", title: T("screenQ6") },
    { id: "Q7", n: "10", title: T("screenQ7") },
    { id: "Q8", n: "11", title: T("screenQ8") },
    { id: "Q9", n: "12", title: T("screenQ9") },
    { id: "finale", n: "♛", title: T("screenFinale") },
  ],

  // Chapter select (menu). id = where the chapter starts.
  chapters: [
    { id: "intro", title: T("chapterIntro"), sub: T("chapterIntroSub") },
    { id: "B1", title: T("chapterB1"), sub: T("chapterB1Sub") },
    { id: "B3", title: T("chapterB3"), sub: T("chapterB3Sub") },
    { id: "Q1", title: T("chapterQ1"), sub: T("chapterQ1Sub") },
    { id: "Q2", title: T("chapterQ2"), sub: T("chapterQ2Sub") },
    { id: "Q4", title: T("chapterQ4"), sub: T("chapterQ4Sub") },
    { id: "Q6", title: T("chapterQ6"), sub: T("chapterQ6Sub") },
    { id: "Q7", title: T("chapterQ7"), sub: T("chapterQ7Sub") },
    { id: "Q8", title: T("chapterQ8"), sub: T("chapterQ8Sub") },
    { id: "Q9", title: T("chapterQ9"), sub: T("chapterQ9Sub") },
    { id: "finale", title: T("chapterFinale"), sub: T("chapterFinaleSub") },
  ],

  /*
   * Part 2's balances (js/flow.js). crown = each crown's hidden mass (x). pans = what is on each pan to begin
   * with (crowns and 1-unit coins, laid out neatly: the crowns side by side, the coins in rows; js/world.js,
   * Balance.layoutP2). bars = the three gold bars. itemScale = smaller crowns so three or four fit a pan.
   * eq = the balance's equation.
   * solve = the steps worked on the balance, beside the working, one after another, each mark on the words
   * of its line that name it (the learning-section skill: nothing appears before it is spoken of):
   *   say: the line; glow: { crowns: [left, right], coins: [left, right] } lit on glowOn; count: those lit
   *   one after another, as if counted, on countOn; row: written in the working on rowOn; groups: both sides
   *   shared into two equal groups, each in a dashed box, the left pan on groupsOn and the right one on
   *   groupsRightOn; ask: a row with a blank (□) and its Choose list (options, answer); final: that row is
   *   the answer; keepOne: once it is answered, one group stays on each pan; onlyX: as the line begins, the
   *   working goes but for x = …; lit: what the line names in the working, lit as it is said ([{ on, what,
   *   in }]: on = the words, what = "x", "xterm" (3x, lit as one term), "=", a number…; in: "eq" for the
   *   equation's row, otherwise the newest row; js/engine.js, CQ.lit). beamOn: the level beam lights up on
   *   those words ("The balance is level again!").
   *   drag: { side, crowns, coins } the child drags that many crowns or coins off that pan once the line is
   *   said (the review of 2026-12-04: "User removes one crown. The balance tilts…"; a group of coins goes in
   *   one drag). The left pan's first: the balance tips and the step's row is written, the − x on its left
   *   side only; then the right pan's: its − x comes on the row's right side and the balance is level again.
   *   takeOn: the words naming them, on which they start to glow and pulse until they are off.
   *   about: the pan a line is about ("left", "right"; a drag step's is its drag's side), and aboutOn its words
   *   ("left side", "right pan"): from them the other pan fades back until the step is done (asked
   *   2026-12-08: "when talking about another side then fade another side"; CQ.balance.onlySide).
   *   A cue (…On) is an exact piece of the line's words.
   * check = x put back in (the review of 2026-12-04), each line its own screen: say (Balance 1, 2: the
   * balance as it began comes back, and the equation), then "Find the value of the left-hand side." with the
   * left pan lit and lhs written, its blank a Choose box; the same for the right-hand side; lhsIs, rhsIs:
   * "The left-hand side is 14." with that row lit; "Both sides are equal!" both lit, every crown made coins
   * at once ({v} of them); "The balance is still level." the beam lit; sol: "So, x = 4 is the solution!",
   * x = 4 written and lit. options: for each value a bar can have, the Choose lists of the two blanks (in
   * the order shown; the right answer is worked out from the row). Balance 3: the child's bar, whichever it
   * is (equal / tipped: what is said once the crowns are coins; the balance tips on "tipped").
   * give = the line asking for the 4-unit bar (the other two fade, only it can be given: review of
   * 2026-12-04), and Zippy swaps it for a crown by himself, as in Part 1. won = the line as he collects the
   * crown: levelOn / crownOn = its words on which the balance chimes level, and on which he puts it on.
   * Balance 3: intro, eqOn (its equation written over the balance as the line names the crown).
   */
  levels: {
    B1: {
      n: 1, crown: 4, itemScale: 0.8, bars: [3, 4, 5], eq: "3x + 2 = x + 10",
      pans: { left: { crowns: 3, coins: 2 }, right: { crowns: 1, coins: 10 } },
      solve: [
        { say: "b1L10", glow: { crowns: [1, 1] }, glowOn: "crowns", lit: [{ on: "crowns", what: "x", in: "eq" }] },
        { say: "b1L11", drag: { side: "left", crowns: 1 }, takeOn: "1 crown", aboutOn: "left side", row: "3x + 2 {{− x}} = x + 10 {{− x}}" },
        { say: "b1L11r", drag: { side: "right", crowns: 1 }, takeOn: "1 crown", aboutOn: "right side" },
        { say: "levelAgain", beamOn: "level again" },
        { ask: "□ + 2 = 10", options: ["4x", "2x"], answer: "2x" },
        { say: "b1L12", glow: { coins: [2, 0] }, glowOn: "2 coins", about: "left", aboutOn: "left side", lit: [{ on: "2 coins", what: "2" }] },
        { say: "b1L12l", drag: { side: "left", coins: 2 }, takeOn: "2 coins", aboutOn: "left pan", row: "2x + 2 {{− 2}} = 10 {{− 2}}" },
        { say: "b1L12r", drag: { side: "right", coins: 2 }, takeOn: "2 coins", aboutOn: "right pan" },
        { say: "levelAgain", beamOn: "level again" },
        { ask: "2x = □", options: ["12", "8"], answer: "8" },
        { say: "b1L14", row: "2x {{÷ 2}} = 8 {{÷ 2}}", rowOn: "Divide both", groups: true, groupsOn: "2 equal", groupsRightOn: "equal groups" },
        { ask: "x = □", options: ["4", "8"], answer: "4", final: true, keepOne: true },
        { say: "b1L15", glow: { crowns: [1, 0] }, glowOn: "Each crown", count: { coins: [0, 4] }, countOn: "4 units", lit: [{ on: "x = 4", what: "4" }] },
      ],
      check: {
        say: "b1L16", lhs: T("lhs") + " = 3 × {v} + 2 = □", rhs: T("rhs") + " = {v} + 10 = □",
        options: { 4: { lhs: ["14", "18"], rhs: ["40", "14"] } },
        lhsIs: "b1Lhs", rhsIs: "b1Rhs", sol: "sol4",
      },
      give: "b1L18", won: "b1Won", levelOn: "stays level", crownOn: "Zippy collects",
    },
    B2: {
      n: 2, crown: 4, itemScale: 0.62, bars: [3, 4, 5], eq: "4x + 3 = 2x + 11", intro: "b2L1",
      pans: { left: { crowns: 4, coins: 3 }, right: { crowns: 2, coins: 11 } },
      solve: [
        { say: "b2L2", glow: { crowns: [2, 2] }, glowOn: "2 crowns", lit: [{ on: "2 crowns", what: "xterm", in: "eq" }] },
        { say: "b2L2l", drag: { side: "left", crowns: 2 }, takeOn: "2 crowns", aboutOn: "left pan", row: "4x + 3 {{− 2x}} = 2x + 11 {{− 2x}}" },
        { say: "b2L2r", drag: { side: "right", crowns: 2 }, takeOn: "2 crowns", aboutOn: "right pan" },
        { say: "levelAgain", beamOn: "level again" },
        { ask: "□ + 3 = 11", options: ["6x", "2x"], answer: "2x" },
        { say: "b2L3", glow: { coins: [3, 3] }, glowOn: "3 extra coins", lit: [{ on: "3 extra coins", what: "3" }] },
        { say: "b2L3l", drag: { side: "left", coins: 3 }, takeOn: "3 coins", aboutOn: "left pan", row: "2x + 3 {{− 3}} = 11 {{− 3}}" },
        { say: "b2L3r", drag: { side: "right", coins: 3 }, takeOn: "3 coins", aboutOn: "right pan" },
        { say: "levelAgain", beamOn: "level again" },
        { ask: "2x = □", options: ["14", "8"], answer: "8" },
        { say: "b2L4", glow: { crowns: [2, 0] }, glowOn: "2 crowns", count: { coins: [0, 8] }, countOn: "8 units", lit: [{ on: "2 crowns", what: "xterm" }, { on: "8 units", what: "8" }] },
        { say: "b2L4b", glow: { crowns: [1, 0] }, glowOn: "1 crown", lit: [{ on: "1 crown", what: "x" }] },
        { say: "b2L4c", row: "2x {{÷ 2}} = 8 {{÷ 2}}", rowOn: "Divide both", groups: true, groupsOn: "2 equal", groupsRightOn: "equal groups" },
        { ask: "x = □", options: ["4", "8"], answer: "4", final: true, keepOne: true },
        { say: "b2L5", onlyX: true, glow: { crowns: [1, 0] }, glowOn: "Each crown", count: { coins: [0, 4] }, countOn: "4 units", lit: [{ on: "x = 4", what: "4" }] },
      ],
      check: {
        say: "b2L6", lhs: T("lhs") + " = 4 × {v} + 3 = □", rhs: T("rhs") + " = 2 × {v} + 11 = □",
        options: { 4: { lhs: ["28", "19"], rhs: ["19", "30"] } },
        lhsIs: "b2Lhs", rhsIs: "b2Rhs", sol: "sol4",
      },
      give: "b2L8", won: "b2Won", levelOn: "fair swap", crownOn: "Zippy collects",
    },
    // the child chooses a bar, and it is checked: equal, the swap; tipped, another value
    B3: {
      n: 3, crown: 5, itemScale: 0.78, bars: [4, 5, 7], eq: "3x + 2 = x + 12", intro: "b3L1", eqOn: "1 more crown",
      pans: { left: { crowns: 3, coins: 2 }, right: { crowns: 1, coins: 12 } },
      check: {
        lhs: T("lhs") + " = 3 × {v} + 2 = □", rhs: T("rhs") + " = {v} + 12 = □",
        options: {
          4: { lhs: ["14", "18"], rhs: ["48", "16"] },
          5: { lhs: ["21", "17"], rhs: ["17", "60"] },
          7: { lhs: ["23", "27"], rhs: ["84", "19"] },
        },
        equal: "b3Equal", tipped: "b3Tipped", tipOn: "tipped",
      },
      won: "b3Won", levelOn: "Yes", crownOn: "Another crown",
    },
  },

  /*
   * Equations with no balance (js/part2.js, CQ.activityEquation): each crown is an equation. The child
   * chooses x (ask: the line, choices); a wrong value works through it together (wrong: the line, then
   * steps). A step: say (its line), row (written under the rows before, one column: review of 2026-12-04,
   * "Do not split the screen. Show below."; rowOn: as the voice says those words of the line, otherwise as
   * the line begins), ask (a row with a blank, □, and its Choose list: options, answer). Every row that
   * simplifies is an ask (review of 2026-12-04: "the dropdown should be for every step we are simplifying");
   * the rows that do the same to both sides are written with their two marks ({{− 2x}}) left empty, and the
   * child drags the mark into the left side, then into the right one (js/part2.js, dropBoth). The first step may say the wrong line
   * itself (say: the same key as wrong). done: the line as the crown is won (the crown comes on its second
   * sentence); none (Q1): the crown is won as x is found, and Next comes. checkRow: x put back into both
   * sides, written under the equation and x as the done line begins, so its "Both sides equal 15" is there
   * to see (QA of 2026-12-08). intro: a line before the board's
   * first equation (introOn: the words on which the board comes). eqOn: the words of `ask` on which the
   * equation is written; an exact piece of the line. askLit / a step's lit / doneLit: what the ask line, the
   * step's line and the done line name on the board, lit as it is said (x on "x", the brackets on
   * "brackets", the check row's = on "Both sides equal…"; in: "eq", the equation, else the newest row).
   * (The wrong answers in a step's Choose list are the slips a learner makes there: adding instead of
   * subtracting, the bracket's second term left unmultiplied, a sign kept.)
   */
  equations: [
    {
      id: "Q1", intro: "qIntro", introOn: "just equations", eq: "2x + 9 = 5x + 3", ask: "q1Ask", eqOn: "Find the value", choices: ["−2", "2", "4"], x: "2", wrong: "q1Wrong",
      askLit: [{ on: "of x", what: "x" }],
      steps: [
        { say: "q1L1", lit: [{ on: "x on both", what: "x" }], row: "2x + 9 {{− 2x}} = 5x + 3 {{− 2x}}", rowOn: "subtract 2x" },
        { ask: "9 = □", options: ["7x + 3", "3x + 3"], answer: "3x + 3" },
        { say: "q1L2", row: "9 {{− 3}} = 3x + 3 {{− 3}}", rowOn: "subtract 3" },
        { ask: "□ = 3x", options: ["12", "6"], answer: "6" },
        { say: "q1L3", lit: [{ on: "3x", what: "xterm" }], row: "6 {{÷ 3}} = 3x {{÷ 3}}", rowOn: "divide both" },
        { ask: "x = □", options: ["3", "2"], answer: "2" },
      ],
    },
    {
      id: "Q2", eq: "3(x + 2) = x + 12", ask: "q2Ask", eqOn: "brackets", choices: ["−3", "3", "6"], x: "3", wrong: "q2Wrong",
      askLit: [{ on: "brackets", what: "brackets" }, { on: "find x", what: "x" }],
      checkRow: "3(3 + 2) = 15 = 3 + 12", doneLit: [{ on: "equal", what: "=" }, { on: "15", what: "15" }],
      steps: [
        { say: "q2L1", lit: [{ on: "both terms", what: "inBracket" }], ask: "□ = x + 12", options: ["3x + 2", "3x + 6"], answer: "3x + 6" },
        { say: "q2L2", lit: [{ on: "x on both", what: "x" }], row: "3x + 6 {{− x}} = x + 12 {{− x}}", rowOn: "subtract x" },
        { ask: "□ = 12", options: ["2x + 6", "4x + 6"], answer: "2x + 6" },
        { say: "q2L3", row: "2x + 6 {{− 6}} = 12 {{− 6}}", rowOn: "subtract 6" },
        { ask: "2x = □", options: ["18", "6"], answer: "6" },
        { say: "q2L4", lit: [{ on: "2x", what: "xterm" }], row: "2x {{÷ 2}} = 6 {{÷ 2}}", rowOn: "Divide both" },
        { ask: "x = □", options: ["6", "3"], answer: "3" },
      ],
      done: "q2Done",
    },
    {
      id: "Q3", eq: "5x − 2(x − 3) = x + 10", ask: "q3Ask", eqOn: "minus sign", choices: ["−2", "2", "4"], x: "2", wrong: "q3Wrong",
      askLit: [{ on: "minus sign", what: "minusBracket" }, { on: "the bracket", what: "brackets" }],
      checkRow: "5 × 2 − 2(2 − 3) = 12 = 2 + 10", doneLit: [{ on: "equal", what: "=" }, { on: "12", what: "12" }],
      steps: [
        { say: "q3Wrong", lit: [{ on: "both terms", what: "inBracket" }], ask: "5x □ = x + 10", options: ["− 2x − 6", "− 2x + 6"], answer: "− 2x + 6" },
        { ask: "□ = x + 10", options: ["3x − 6", "3x + 6"], answer: "3x + 6" },
        { say: "q3L1", row: "3x + 6 {{− x}} = x + 10 {{− x}}", rowOn: "subtract x" },
        { ask: "□ = 10", options: ["2x + 6", "4x + 6"], answer: "2x + 6" },
        { say: "q3L2", row: "2x + 6 {{− 6}} = 10 {{− 6}}", rowOn: "Remove 6" },
        { ask: "2x = □", options: ["16", "4"], answer: "4" },
        { say: "q3L3", lit: [{ on: "2x", what: "xterm" }], row: "2x {{÷ 2}} = 4 {{÷ 2}}", rowOn: "Divide both" },
        { ask: "x = □", options: ["4", "2"], answer: "2" },
      ],
      done: "q3Done",
    },
    {
      id: "Q4", eq: "[[x − 1|3]] = [[x + 3|5]]", ask: "q4Ask", eqOn: "fractions", choices: ["3", "7", "−7"], x: "7", wrong: "q4Wrong",
      askLit: [{ on: "fractions", what: "fractions" }],
      checkRow: "[[7 − 1|3]] = 2 = [[7 + 3|5]]", doneLit: [{ on: "equal", what: "=" }, { on: "2", what: "2" }],
      steps: [
        { say: "q4L1", lit: [{ on: "denominators", what: "denominators" }], row: "{{15 × }}[[x − 1|3]] = {{15 × }}[[x + 3|5]]", rowOn: "Multiply both" },
        { ask: "□(x − 1) = 3(x + 3)", options: ["3", "5"], answer: "5" },
        { ask: "5x − 5 = □", options: ["3x + 9", "3x + 3"], answer: "3x + 9" },
        { say: "q4L2", row: "5x − 5 {{− 3x}} = 3x + 9 {{− 3x}}", rowOn: "subtract 3x" },
        { ask: "□ = 9", options: ["2x − 5", "8x − 5"], answer: "2x − 5" },
        { say: "q4L3", row: "2x − 5 {{+ 5}} = 9 {{+ 5}}", rowOn: "Add 5" },
        { ask: "2x = □", options: ["4", "14"], answer: "14" },
        { say: "q4L4", row: "2x {{÷ 2}} = 14 {{÷ 2}}", rowOn: "Divide both" },
        { ask: "x = □", options: ["7", "28"], answer: "7" },
      ],
      done: "q4Done",
    },
    {
      id: "Q5", eq: "0.5x + 1.2 = 0.2x + 2.4", ask: "q5Ask", eqOn: "Decimals", choices: ["−4", "4", "2"], x: "4", wrong: "q5Wrong",
      askLit: [{ on: "Decimals", what: "decimals" }],
      checkRow: "0.5 × 4 + 1.2 = 3.2 = 0.2 × 4 + 2.4", doneLit: [{ on: "equal", what: "=" }, { on: "3.2", what: "3.2" }],
      steps: [
        { say: "q5L1", row: "{{10 × }}(0.5x + 1.2) = {{10 × }}(0.2x + 2.4)", rowOn: "Multiply both" },
        { say: "q5L2", ask: "5x + 12 = □", options: ["0.2x + 24", "2x + 24"], answer: "2x + 24" },
        { say: "q5L3", row: "5x + 12 {{− 2x}} = 2x + 24 {{− 2x}}", rowOn: "subtract 2x" },
        { say: "q5L4", lit: [{ on: "x terms", what: "xterm" }], ask: "□ = 24", options: ["3x + 12", "7x + 12"], answer: "3x + 12" },
        { say: "q5L5", row: "3x + 12 {{− 12}} = 24 {{− 12}}", rowOn: "subtract 12" },
        { ask: "3x = □", options: ["36", "12"], answer: "12" },
        { say: "q5L6", lit: [{ on: "3x", what: "xterm" }], row: "3x {{÷ 3}} = 12 {{÷ 3}}", rowOn: "Divide both" },
        { say: "q5L7", ask: "x = □", options: ["3", "4"], answer: "4" },
      ],
      done: "q5Done",
    },
  ],

  /*
   * Q6, the delivery carts: a word problem with the same equation as Q1, 2x + 9 = 5x + 3 (storyboard "Two
   * Delivery Carts", 2026-12-08: "this is the 6th question"; js/carts.js). Its screens, in the
   * storyboard's order, each thing on the words that name it (…On: an exact piece of the English line):
   *   1 q6Mission: Zippy jumps in on "Zippy"; the treasure boxes, one by one, on "treasure boxes"
   *   2 q6Carts: Cart A rolls in from the left on "delivery carts", then Cart B from the right
   *   3 q6Charges: on "charges" each cart goes into its card, its fixed charge and its charge per box one by
   *     one (fixed, perBox: coins)
   *   4 q6Question: Zippy wonders; both cards lit on "both carts"; his thought, Cart A = Cart B, on "cost
   *     the same"
   *   5 q6Variable: the boxes on the cards lit on "number of boxes"; "Number of boxes = x" on "boxes x"
   *   6 q6Form: a Choose box of the three equations (formChoices), a first try. Right: on to 8. Wrong (as
   *     in the storyboard, no words: the box goes red and shakes): 7A q6CartAHelp, Cart A's total worked
   *     out under its card, Cart B's card faded back (rows: Charge per box…, x boxes: □ coins, Add the
   *     fixed charge…, Cart A: □; its blanks Choose boxes, boxesChoices, totalChoices); 7B q6CartBHelp, the
   *     same for Cart B; 7C q6Same, the two totals come together as the equation, its = on "2x + 9 ="
   *   8 q6Solve: the cards go, the equation by itself, x lit on "value of x"; a Choose box of the number of
   *     boxes (xChoices, shown as "2 boxes"), a first try. Right: on to 10. Wrong: 9 q6Together, worked
   *     through a row at a time (solve: as an equation's steps, content.js equations, each row with a
   *     blank a Choose box; q6S1 and q6S2 are not on the storyboard: they say what each step does)
   *  10 q6Done: the carts come back, each with its charge for 2 boxes (check, = value coins), written one
   *     after the other on "Both carts"; the 2s lit on "2 boxes"; the crown is won, and Next comes
   * art: the pictures, each with its size in px (w, h). The castle, the carts and the box are painted (2026-12-08,
   * from the prompts on claude.ai): the two carts on one canvas, at one height, each right-aligned (its
   * handle reaching left), so that at one width they are one size. Zippy's four poses are painted (2026-12-08,
   * for Q6 and Q7: assets/zippy/pose-*.webp, cut from one sheet, each the same size, his feet on one line).
   */
  carts: {
    id: "Q6",
    eq: "2x + 9 = 5x + 3",
    formChoices: ["2x + 9 = 5x + 3", "9x + 2 = 3x + 5", "2x + 9 = 5x − 3"],
    x: "2",
    xChoices: ["−2", "2", "4"],
    carts: [
      { id: "A", name: "q6CartA", fixed: 9, perBox: 2, total: "2x + 9", boxesChoices: ["2x", "x + 2"], totalChoices: ["2x + 9", "9x + 2"], check: "2(2) + 9", value: 13 },
      { id: "B", name: "q6CartB", fixed: 3, perBox: 5, total: "5x + 3", boxesChoices: ["5x", "x + 5"], totalChoices: ["5x + 3", "3x + 5"], check: "5(2) + 3", value: 13 },
    ],
    solve: [
      { say: "q6S1", ask: "2x − 5x = □", options: ["3 − 9", "3 + 9"], answer: "3 − 9" },
      { ask: "−3x = □", options: ["−6", "6"], answer: "−6" },
      { say: "q6S2", lit: [{ on: "by −3", what: "xterm" }], ask: "x = □", options: ["2", "−2"], answer: "2", final: true },
    ],
    on: {
      zippy: "Zippy", boxes: "treasure boxes", carts: "delivery carts", charges: "charges", both: "both carts",
      same: "cost the same", number: "number of boxes", x: "boxes x", cartA: "Cart A's", cartB: "Cart B's",
      bothSame: "Both carts", equation: "equation is", equals: "2x + 9 =", valueX: "value of x", done: "Both carts",
      two: "2 boxes",
    },
    art: {
      // (the castle without its two banners, which sat under the buttons at the top corners (asked 2026-12-08:
      // "should not overlap with each other"): castle.webp, its bricks carried on over where they hung, row by
      // row. torches: where each painted torch's flame meets its cup (x, y) and how wide a flame of its own is
      // drawn over it, to burn (js/carts.js, backdrop))
      castle: { src: "assets/carts/castle-wall.webp", w: 1920, h: 1080, torches: [{ x: 115, y: 507, w: 128 }, { x: 1808, y: 507, w: 128 }] },
      // (name: the middle of its name's pill, as a share of the picture's width and height: on the body's
      // planks, between the cover and the wheels)
      cartA: { src: "assets/carts/cart-a.webp", w: 960, h: 651, name: [0.61, 0.585] },
      cartB: { src: "assets/carts/cart-b.webp", w: 960, h: 651, name: [0.61, 0.565] },
      box: { src: "assets/carts/box.webp", w: 480, h: 367 },
      coin: { src: "assets/props/coin.webp", w: 222, h: 220 },
      zippyTalk: { src: "assets/zippy/pose-talk.webp", w: 560, h: 580 }, // 1: "Zippy needs to move…"
      zippyThink: { src: "assets/zippy/pose-think.webp", w: 560, h: 580 }, // 4: "At what number of boxes…?"
      zippyPoint: { src: "assets/zippy/pose-point.webp", w: 560, h: 580 }, // 5: "Let's call the number of boxes x."
      zippyCheer: { src: "assets/zippy/pose-cheer.webp", w: 560, h: 580 }, // 10: "Both carts cost the same…"
    },
  },

  /*
   * Q7, Zippy's target game: a word problem, 3(x + 2) = x + 1 (storyboard "Zippy's target game", 9 panels,
   * 2026-12-08; js/targets.js). Its screens, in the storyboard's order, each thing on the words that name it
   * (on: an exact piece of the English line):
   *   1 q7Challenge: Zippy jumps in on "Zippy"; the target stands up on "target game"
   *   2 q7Scores: on "scores" the rounds card (its 3 targets one by one, "Score in each round: x + 2
   *     points"), then the final score card (the trophy, "Total score: x + 1 points")
   *   3 q7Question: Zippy wonders; the rounds card lit on "3 rounds"; his thought, 3 targets = trophy, on
   *     "same as"; the final score card lit on "final score"; the x on both cards on "value of x"
   *   4 q7Form: a Choose box of the three equations (formChoices), a first try. Right: on to 7. Wrong (as in
   *     the storyboard, no words: the box goes red and shakes): 5 q7RoundsHelp, the final score card faded
   *     back, (x + 2) written under the rounds card for each round as its target is lit (terms), a brace
   *     under them, their total a Choose box (roundsChoices); 6 q7FinalHelp, the trophy under its card, x + 1
   *     written on its plate, and the two scores come together as the equation, its = on "3(x + 2) ="
   *   7 q7Solve: the cards go, the equation by itself, x lit on "value of x"; a Choose box of x (xChoices), a
   *     first try. Right: on to 9. Wrong: 8 q7Together, worked through a row at a time (solve, each row with
   *     a blank a Choose box; q7S1 to q7S3 are not on the storyboard: they say what each step does)
   *   9 q7Done: x = −5/2 stays, over Zippy cheering; the target stands up; the arrow flies into it, the
   *     crown is won, and Next comes
   * (The storyboard's panel 8 reads "3x − x •= 1 − 6": a slip, written here 3x − x = 1 − 6. Its monkey wears
   * a scarf and a backpack, and its castle has torches and banners: the game's own Zippy and its castle here,
   * its torches burning.)
   * art: the pictures, each with its size in px (w, h): painted (2026-12-08; the prompts are on claude.ai),
   * cut out of their magenta (assets/targets/); the castle is Q6's.
   */
  targets: {
    id: "Q7",
    eq: "3(x + 2) = x + 1",
    rounds: 3,
    perRound: "x + 2",
    final: "x + 1",
    formChoices: ["3(x + 2) = x + 1", "3x + 2 = x + 1", "3(x − 2) = x + 1"],
    terms: "(x + 2) + (x + 2) + (x + 2)",
    roundsChoices: ["3(x + 2)", "3x + 2"],
    roundsTotal: "3(x + 2)",
    ask: "x = □",
    x: "−[[5|2]]",
    xChoices: ["−5", "−[[5|2]]", "[[5|2]]"],
    solve: [
      { say: "q7S1", lit: [{ on: "both terms", what: "inBracket" }], ask: "□ = x + 1", options: ["3x + 6", "3x + 2"], answer: "3x + 6" },
      { say: "q7S2", lit: [{ on: "and 6", what: "6" }], ask: "3x − x = □", options: ["1 − 6", "1 + 6"], answer: "1 − 6" },
      { ask: "2x = □", options: ["−5", "5"], answer: "−5" },
      { say: "q7S3", lit: [{ on: "by 2", what: "xterm" }], ask: "x = □", options: ["−[[5|2]]", "[[5|2]]"], answer: "−[[5|2]]", final: true },
    ],
    on: {
      zippy: "Zippy", target: "target game", scores: "scores", rounds: "3 rounds", same: "same as",
      final: "final score", x: "value of x", plate: "x + 1 points", equation: "equation is", equals: "3(x + 2) =",
      valueX: "value of x", answer: "x is",
    },
    art: {
      castle: { src: "assets/carts/castle-wall.webp", w: 1920, h: 1080, torches: [{ x: 115, y: 507, w: 128 }, { x: 1808, y: 507, w: 128 }] }, // (Q6's castle)
      target: { src: "assets/targets/target.webp", w: 897, h: 1184 },
      arrow: { src: "assets/targets/arrow.webp", w: 900, h: 198 },
      trophy: { src: "assets/targets/trophy.webp", w: 760, h: 831 },
      zippyTalk: { src: "assets/zippy/pose-talk.webp", w: 560, h: 580 }, // 1: "Zippy is playing…"
      zippyThink: { src: "assets/zippy/pose-think.webp", w: 560, h: 580 }, // 3: "…What is the value of x?"
      zippyCheer: { src: "assets/zippy/pose-cheer.webp", w: 560, h: 580 }, // 9: "The value of x is −5/2."
    },
  },

  /*
   * Q8, the locked treasure chest: a word problem, (x − 1)/3 = (x + 3)/5 (Q4's equation), x = 7 (storyboard
   * "The Discovery … Unlock the Treasure", 7 panels, 2026-12-08; js/chest.js, chest.css). Its screens, in the
   * storyboard's order, each thing on the words that name it (on: an exact piece of the English line):
   *   1 q8Discovery: Zippy jumps in, pointing, on "Zippy"; the chest drops onto the flagstones on "locked
   *     treasure chest", its padlock rattling; two little scrolls pop up on its lid on "two clues"
   *   2 q8Clues: Zippy and the chest make way; on "two clues" each little scroll flies to its place and opens
   *     out into its clue (clues: name; parts, its words, a key for each half, so each can be lit), its name,
   *     then its words written in
   *   3 q8Challenge: the clues go up to the top and Zippy wonders under them; both clues lit on "Both
   *     clues"; his thought, Clue 1 = Clue 2, on "same result", its = lit
   *   4 q8Variable: he points; "Secret number = x" beside him on "secret number x", its x lit. q8Form: the tag
   *     goes up under the clues; a Choose box of the three equations (formChoices), a first try. Right: on to
   *     6. Wrong (as in the storyboard, no words: the box goes red and shakes):
   *   5A q8Clue1Help: Clue 2 faded back, Clue 1 lit (helpOn); an arrow from it, its first half lit and
   *     written under it (first), then its second half lit and a Choose box of the fraction (options,
   *     fraction: the wrong one the other clue's divisor, the slip in the second equation of formChoices)
   *   5B q8Clue2Help: the same for Clue 2. 5C q8Same: both clues lit on "Both clues"; on "equation is" the
   *     two fractions fly together into the equation, and its = comes
   *   6 q8Solve: the clues and the room go (the equation by itself, as Q1 to Q7), the equation glides up and
   *     grows, Zippy beside it as the line begins; then it is solved together, a row at a time, as the
   *     storyboard's working (solve, as an equation's steps, content.js equations, each row with a blank a
   *     Choose box; the lines are not on the storyboard: they say what each step does, q4L1 and q4L4 Q4's
   *     own for the same steps; what "3x" is: that term alone, js/chest.js)
   *   7 q8Done: the working goes but x = 7, which glides up, and the room comes back; as the line begins Zippy
   *     jumps in pointing and the chest drops back in; the 7 lit on "is 7"; then the 7 flies into the padlock,
   *     which clicks open and drops away, and the lid opens in a burst of light and gold coins: the crown is
   *     won, Zippy cheers, and Next comes
   * (The storyboard's monkey wears a vest and a scarf, and its room is a dark dungeon: the game's own Zippy
   * here, in a bright treasure room.)
   * art: the pictures, each with its size in px (w, h): painted (2026-12-08; the prompts are on claude.ai),
   * trimmed and aligned in assets/chest/ (the chest shut and open on one canvas, the padlock locked and open
   * on one, Zippy's four poses on one, his feet on one line).
   */
  chest: {
    id: "Q8",
    eq: "[[x − 1|3]] = [[x + 3|5]]",
    formChoices: ["[[x − 1|3]] = [[x + 3|5]]", "[[x − 1|5]] = [[x + 3|3]]", "[[x + 1|3]] = [[x + 3|5]]"],
    clues: [
      { name: "q8Clue1", parts: ["q8Clue1a", "q8Clue1b"], help: "q8Clue1Help", helpOn: "first clue", first: "x − 1", fraction: "[[x − 1|3]]", options: ["[[x − 1|3]]", "[[x − 1|5]]"] },
      { name: "q8Clue2", parts: ["q8Clue2a", "q8Clue2b"], help: "q8Clue2Help", helpOn: "second clue", first: "x + 3", fraction: "[[x + 3|5]]", options: ["[[x + 3|5]]", "[[x + 3|3]]"] },
    ],
    x: "7",
    solve: [
      { say: "q4L1", lit: [{ on: "denominators", what: "denominators", in: "eq" }], ask: "□(x − 1) = 3(x + 3)", options: ["3", "5"], answer: "5" },
      { ask: "5x − 5 = □", options: ["3x + 9", "3x + 3"], answer: "3x + 9" },
      { say: "q8S2", lit: [{ on: "3x", what: "3x" }, { on: "add 5", what: "5" }], ask: "5x − 3x = □", options: ["9 + 5", "9 − 5"], answer: "9 + 5" },
      { ask: "2x = □", options: ["14", "4"], answer: "14" },
      { say: "q4L4", lit: [{ on: "by 2", what: "xterm" }], ask: "x = □", options: ["7", "28"], answer: "7", final: true },
    ],
    on: {
      zippy: "Zippy", chest: "locked treasure chest", clues: "two clues", cards: "two clues", both: "Both clues",
      same: "same result", x: "secret number x", bothSame: "Both clues", equation: "equation is", seven: "is 7",
    },
    art: {
      // (the room without its banner, which sat under Back at the top right: room.webp, its bricks carried on
      // over where it hung; its torches burn, as the castle's: js/carts.js, backdrop)
      room: { src: "assets/chest/room-wall.webp", w: 1920, h: 1080, torches: [{ x: 81, y: 369, w: 140 }, { x: 1841, y: 369, w: 140 }] },
      chestClosed: { src: "assets/chest/chest-closed.webp", w: 760, h: 698 },
      chestOpen: { src: "assets/chest/chest-open.webp", w: 760, h: 698 },
      lock: { src: "assets/chest/lock.webp", w: 320, h: 421 },
      lockOpen: { src: "assets/chest/lock-open.webp", w: 320, h: 421 },
      scrollTall: { src: "assets/chest/scroll-tall.webp", w: 480, h: 629 }, // 1: on the lid; 3: in Zippy's thought
      scrollWide: { src: "assets/chest/scroll-wide.webp", w: 1100, h: 617 }, // 2 on: the clues
      zippyPoint: { src: "assets/chest/zippy-point.webp", w: 565, h: 660 }, // 1, 4, 7
      zippyThink: { src: "assets/chest/zippy-think.webp", w: 565, h: 660 }, // 3
      zippyExplain: { src: "assets/chest/zippy-explain.webp", w: 565, h: 660 }, // 6
      zippyCheer: { src: "assets/chest/zippy-cheer.webp", w: 565, h: 660 }, // 7
    },
  },

  /*
   * Q9, the castle race: a word problem, 0.5x + 1.2 = 0.2x + 2.4 (Q5's equation), x = 4 (storyboard "The
   * Castle Race … Conclusion", 9 panels, 2026-12-09; js/race.js, race.css). Its screens, in the storyboard's
   * order, each thing on the words that name it (on: an exact piece of the English line):
   *   1 q9Race: Zippy pops up on the castle wall on "Zippy"; the "Castle Race" banner rises on the wall on
   *     "race"; on "two runners" Runner A and Runner B run in along their lanes
   *   2 q9Runners: Zippy and the banner go; on "two runners" each runner goes into its card, its head start
   *     and its speed one by one (runners: start, speed, km)
   *   3 q9Question: Zippy wonders under the cards; both cards lit on "both runners"; his thought, Runner A =
   *     Runner B, on "same distance", its = lit
   *   4 q9Variable: he points; "Time = x hours" beside him on "x hours", its x lit
   *   5 q9Form: the tag goes up under the cards; a Choose box of the three equations (formChoices), a first
   *     try. Right: on to 7. Wrong (as in the storyboard, no words: the box goes red and shakes):
   *   6 q9Understand: both cards lit on "each runner"; then each runner's distance under its card, the other
   *     card faded back: its speed lit and "In x hours: □ km" (inXChoices), then its head start lit and
   *     "Distance = □" (distanceChoices), each blank a Choose box; q9Same (not on the storyboard: it says
   *     where the equation comes from, as Q6's q6Same): both cards lit on "distances are equal", and on
   *     "equation is" the two distances fly together into the equation, its = on "0.5x + 1.2 ="
   *   7 q9Solve: the cards and the track go (the equation by itself, as Q1 to Q8), the equation glides up
   *     and grows, Zippy beside it as the line begins; then it is solved together, a row at a time (solve,
   *     as an equation's steps, content.js equations, each row with a blank a Choose box; q9S1 and q9S3 are
   *     not on the storyboard: they say what each step does)
   *   8 q9Check: the working goes but x = 4, which glides up, and the track comes back; a check card for
   *     each runner on "each runner"; the 4 lit on "4 hours"; then each card's working written in, a row at
   *     a time (check: 0.5(4) + 1.2, = 2.0 + 1.2, = 3.2 km)
   *   9 q9Watch (not on the storyboard: it says what the race shows): the cards go; on "race" the start line,
   *     the runners at their head starts (1.2 km and 2.4 km from it) and the clock (0 hours) come; the race
   *     is run, the clock counting the hours, each runner at its own speed, to where they meet. q9Equal: both
   *     runners lit on "Both runners"; the finish flag on "3.2 km", its sign lit. q9Done: the clock's 4 hours
   *     lit on "After 4 hours", both runners lit on "both runners"; they cheer, Zippy cheers on the wall, the
   *     crown is won, and Next comes
   * (The storyboard's monkey wears a scarf and a backpack: the game's own Zippy here.)
   * art: the pictures, each with its size in px (w, h): painted (2026-12-09; the prompts are on claude.ai),
   * cut out and aligned in assets/race/: the track without the banners that hung over its corners (they sat
   * under the buttons at the top: painted out, its sky and hills carried on), each runner's four poses on one
   * canvas, their feet on one line (feet: px from the top). wall: the stage y of the wall's top, where
   * Zippy, the banner and the flag stand; lanes: the stage y where each lane's runner stands.
   */
  race: {
    id: "Q9",
    eq: "0.5x + 1.2 = 0.2x + 2.4",
    formChoices: ["0.5x + 1.2 = 0.2x + 2.4", "0.5x + 2.4 = 0.2x + 1.2", "0.5x − 1.2 = 0.2x − 2.4"],
    runners: [
      {
        id: "A", name: "q9RunnerA", start: "1.2", speed: "0.5",
        inX: "0.5x", inXChoices: ["0.5x", "x + 0.5"], distance: "0.5x + 1.2", distanceChoices: ["0.5x + 1.2", "1.2x + 0.5"],
        check: ["0.5(4) + 1.2", "2.0 + 1.2"],
      },
      {
        id: "B", name: "q9RunnerB", start: "2.4", speed: "0.2",
        inX: "0.2x", inXChoices: ["0.2x", "x + 0.2"], distance: "0.2x + 2.4", distanceChoices: ["0.2x + 2.4", "2.4x + 0.2"],
        check: ["0.2(4) + 2.4", "0.8 + 2.4"],
      },
    ],
    x: "4",
    hours: 4, // (the race: the clock counts up to it)
    meet: "3.2", // km: where they meet, the checks' answer and the flag's sign
    solve: [
      { say: "q9S1", lit: [{ on: "0.2x", what: "0.2x", in: "eq" }, { on: "and 1.2", what: "1.2", in: "eq" }], ask: "0.5x − 0.2x = □", options: ["2.4 − 1.2", "2.4 + 1.2"], answer: "2.4 − 1.2" },
      { ask: "0.3x = □", options: ["1.2", "3.6"], answer: "1.2" },
      { say: "q9S3", lit: [{ on: "by 0.3", what: "0.3x" }], ask: "x = □", options: ["4", "0.4"], answer: "4", final: true },
    ],
    on: {
      zippy: "Zippy", race: "race", runners: "two runners", cards: "two runners", both: "both runners",
      same: "same distance", x: "x hours", each: "each runner", equal: "distances are equal", equation: "equation is",
      equals: "0.5x + 1.2 =", checkEach: "each runner", four: "4 hours", watch: "race", bothMeet: "Both runners",
      meet: "3.2 km", after: "After 4 hours", bothDone: "both runners",
    },
    art: {
      track: { src: "assets/race/track.webp", w: 1920, h: 1080, wall: 622, lanes: [878, 1034] },
      banner: { src: "assets/race/banner.webp", w: 1102, h: 699, cloth: [0.086, 0.333, 0.913, 0.568] }, // (its cloth: x, y, x, y shares)
      flag: { src: "assets/race/flag.webp", w: 505, h: 903, sign: [0.071, 0.398, 0.927, 0.544], pole: 0.307 }, // (its sign; its pole's middle)
      runnerAReady: { src: "assets/race/runner-a-ready.webp", w: 391, h: 581, feet: 574 },
      runnerARun1: { src: "assets/race/runner-a-run1.webp", w: 391, h: 581, feet: 574 },
      runnerARun2: { src: "assets/race/runner-a-run2.webp", w: 391, h: 581, feet: 574 },
      runnerACheer: { src: "assets/race/runner-a-cheer.webp", w: 391, h: 581, feet: 574 },
      runnerBReady: { src: "assets/race/runner-b-ready.webp", w: 391, h: 581, feet: 574 },
      runnerBRun1: { src: "assets/race/runner-b-run1.webp", w: 391, h: 581, feet: 574 },
      runnerBRun2: { src: "assets/race/runner-b-run2.webp", w: 391, h: 581, feet: 574 },
      runnerBCheer: { src: "assets/race/runner-b-cheer.webp", w: 391, h: 581, feet: 574 },
      // (Zippy's poses are Q6's, one size, his feet on one line)
      zippyTalk: { src: "assets/zippy/pose-talk.webp", w: 560, h: 580 }, // 1, 9: watching from the wall; 7
      zippyThink: { src: "assets/zippy/pose-think.webp", w: 560, h: 580 }, // 3
      zippyPoint: { src: "assets/zippy/pose-point.webp", w: 560, h: 580 }, // 4
      zippyCheer: { src: "assets/zippy/pose-cheer.webp", w: 560, h: 580 }, // 9
    },
  },

  // The finale's words (asked 2026-11-18: "add a mission complete in a magical way in upper side…
  // monkey is dancing for 7 to 8 seconds. And then replay button will come in between"): the title across
  // the top, and the button that plays the quest again from the start
  finale: {
    title: T("finaleTitle"),
    replay: T("finaleReplay"),
    // (the design review's results row, "Crowns", "Equations solved", "Words learned", was taken off:
    // user, 2026-11-25)
  },

  // Sound effects: map any sound cue to a recorded file, e.g. overrides: { "zippy.giggle": "assets/audio/zippy-giggle.mp3" }.
  // (The voice lines are in assets/vo/, see crown quest/docs/VOICEOVER.md.) The recordings here are made from the
  // ones in art/audio/ by crown quest/tools/make_sounds.py (asked 2026-11-09: Grumble's snore, Zippy's laugh when
  // he wins a crown, and the wooden ring of the alarm when the balance tips). Since 2026-11-20 EVERY
  // sound is a real recording, never a made one (asked: "In all game you are using AI generated voice,
  // replace with natural... Sound effects. With same sound effects"; Freesound CC0, make_sounds.py SFX).
  audio: {
    overrides: {
      "zippy.win": "assets/audio/zippy-win-laugh.mp3", // Zippy laughs when he has won the crown
      alarm: "assets/audio/alarm-wood-ring.mp3", // the alarm when the balance tips: a wooden ring, twice (asked 2026-11-09)
      // every shower of confetti (an equation solved, an activity's last answer, a crown won): a real
      // pop and real paper confetti falling, not a made sound (asked 2026-11-19: "should not like it's
      // generated by AI")
      confetti: "assets/audio/confetti.mp3",
      // Grumble's roar (a wrong swap wakes him, the title, the intro's cloud): a real recorded creature
      // roar, not the made one (asked 2026-11-20: "The raw [roar] of monster is like made by AI… make it
      // too real"; Freesound CC0, crown quest/tools/make_sounds.py, roar)
      "grumble.roar": "assets/audio/grumble-roar.mp3",
      // Zippy's voice: real recordings of one person's monkey imitation, not made sounds (asked
      // 2026-11-20: "Monkey voice is also like this generated by AI… It should look natural"; Freesound
      // CC0, crown quest/tools/make_sounds.py, ZIPPY); his gulp is a real swallow
      "zippy.giggle": "assets/audio/zippy-giggle.mp3",
      "zippy.whee": "assets/audio/zippy-whee.mp3",
      "zippy.eek": "assets/audio/zippy-eek.mp3",
      "zippy.hmm": "assets/audio/zippy-hmm.mp3",
      "zippy.catch": "assets/audio/zippy-catch.mp3",
      "zippy.gulp": "assets/audio/zippy-gulp.mp3",
      // Grumble's sounds: a real man snoring in a studio, a real yawn, a cartoon grumble performed by a
      // person, a heavy stomp and a body falling on dirt (asked 2026-11-20: "The voice you are using for
      // grumble like he sleep again... should also add a natural voice. Not AI generated voice")
      "grumble.snore1": "assets/audio/grumble-snore-1.mp3",
      "grumble.snore2": "assets/audio/grumble-snore-2.mp3",
      "grumble.snore3": "assets/audio/grumble-snore-3.mp3",
      "grumble.snore4": "assets/audio/grumble-snore-4.mp3",
      "grumble.snore5": "assets/audio/grumble-snore-5.mp3",
      "grumble.mumble": "assets/audio/grumble-mumble.mp3",
      "grumble.yawn": "assets/audio/grumble-yawn.mp3",
      "grumble.stomp": "assets/audio/grumble-stomp.mp3",
      "grumble.flop": "assets/audio/grumble-flop.mp3",
      "dust.puff": "assets/audio/dust-puff.mp3",
      // the moments of Part 2's new character sheets (asked 2026-12-01: "choose a best sound effects new so
      // they match with the new sprite sheet"), real recordings too (crown quest/tools/make_sounds.py, SFX): Grumble's
      // snort as he wakes with a start, his flailing on his back, his spring up,
      // his big breath before the roar and his huff of steam; the crown plonked on Zippy's head, pulled
      // over his eyes like a helmet, and a heavy gold bar landing in his hands
      "grumble.snort": "assets/audio/grumble-snort.mp3",
      "grumble.flail": "assets/audio/grumble-flail.mp3",
      "grumble.boing": "assets/audio/grumble-boing.mp3",
      "grumble.inhale": "assets/audio/grumble-inhale.mp3",
      "grumble.huff": "assets/audio/grumble-huff.mp3",
      "crown.plonk": "assets/audio/crown-plonk.mp3",
      "zippy.helmet": "assets/audio/zippy-helmet.mp3",
      "bar.catch": "assets/audio/bar-catch.mp3",
      "zippy.blink": "assets/audio/zippy-blink.mp3", // two real mouth pops, "bwip-bwip"
      "slide.up": "assets/audio/slide-up.mp3", // a real slide whistle
      "slide.down": "assets/audio/slide-down.mp3",
      // every other sound effect: real recordings of the real things (gold ingots, coins, wood, metal,
      // a glockenspiel, a marimba, a triangle, wind chimes, a jaw harp, a torch, a trumpet, a timpani…)
      "bar.pick": "assets/audio/bar-pick.mp3",
      "bar.place": "assets/audio/bar-place.mp3",
      "bar.return": "assets/audio/bar-return.mp3",
      "bar.merge": "assets/audio/bar-merge.mp3",
      "coin.clink": "assets/audio/coin-clink.mp3", // a little higher with each coin counted (js/audio.js, play)
      "balance.creak": "assets/audio/balance-creak.mp3",
      "balance.clang": "assets/audio/balance-clang.mp3",
      "balance.level": "assets/audio/balance-level.mp3",
      "ui.tap": "assets/audio/ui-tap.mp3",
      "ui.pop": "assets/audio/ui-pop.mp3",
      "ui.swoosh": "assets/audio/ui-swoosh.mp3",
      "thought.pop": "assets/audio/thought-pop.mp3",
      "name.burst": "assets/audio/name-burst.mp3",
      "torch.fwoom": "assets/audio/torch-fwoom.mp3",
      // Part 2's own chimes (asked 2026-11-30), played on the music's instruments, in its key, G major, so
      // they ring with it: correct (glockenspiel and marimba, D then G), focus.in (harp, D G B),
      // tryagain (low marimba, G then E), balance.level (a struck glockenspiel and harp chord),
      // crown.sparkle (a glockenspiel glissando) and fanfare (trumpets, horns, trombone, timpani,
      // cymbal). tools/make_music.mjs (in git: da54eb3^) makes them.
      correct: "assets/audio/correct.mp3",
      "focus.in": "assets/audio/focus-in.mp3",
      tryagain: "assets/audio/tryagain.mp3",
      "crown.sparkle": "assets/audio/crown-sparkle.mp3",
      fanfare: "assets/audio/fanfare.mp3",
      "scroll.open": "assets/audio/scroll-open.mp3",
      "title.boom": "assets/audio/title-boom.mp3",
      "title.absorb": "assets/audio/title-absorb.mp3",
    },
    // Grumble's recorded snores, one after another: each is a snore in, a pause and a snore out, which
    // starts `out` s in; it lasts `len` s. His breathing follows each one (js/world.js, sleep).
    // crown quest/tools/make_sounds.py prints this list.
    snores: [
      { cue: "grumble.snore1", out: 2.49, len: 3.92 },
      { cue: "grumble.snore2", out: 3.23, len: 5.28 },
      { cue: "grumble.snore3", out: 2.98, len: 4.49 },
      { cue: "grumble.snore4", out: 3.16, len: 4.88 },
      { cue: "grumble.snore5", out: 2.92, len: 4.52 },
    ],
    // The jungle behind the game: a real recording of tropical birds and insects (Freesound CC0 423711),
    // looped from `from` to `to` s (the file has a little of the loop on each side), in place of the made
    // breeze and birds (asked 2026-11-20). crown quest/tools/make_sounds.py, jungle.
    jungle: { src: "assets/audio/jungle.mp3", from: 0.1, to: 30.1 },
    // The music: Part 2's own (asked 2026-11-30: "change the bg music ... do this nicely"), played on real
    // instruments, a chamber orchestra's recordings (VSCO 2 CE, CC0), in place of the music made in code.
    // One tune runs through it, Zippy's theme: bright on the marimba and flute in the story's opening
    // (title), turned to E minor and tiptoeing on plucked strings, a bassoon and a clarinet past the
    // sleeping Grumble in the levels (game), on trumpets at the end (finale: 120 BPM, a bar is 2 s, so
    // Zippy dances four bars). Each is looped from `from` to `to` s; `level` sets how loud it plays, the
    // same as the made songs did. tools/make_music.mjs (in git: da54eb3^) makes them and prints from and to.
    music: {
      title: { src: "assets/audio/music-intro.mp3", from: 0.1, to: 64.7154, level: 1 },
      game: { src: "assets/audio/music-game.mp3", from: 0.1, to: 83.5783, level: 0.95 },
      finale: { src: "assets/audio/music-finale.mp3", from: 0.1, to: 32.1, level: 1.1 },
    },
    // Zippy's win laugh lasts this long (s): he laughs only while it is heard, and his next line waits for
    // it (reviews of 2026-11-13 and 2026-11-18: "reduce the timing of Zippy's laugh"; it was 5.6, then 2.77)
    winLaugh: 1.75,
  },
};
