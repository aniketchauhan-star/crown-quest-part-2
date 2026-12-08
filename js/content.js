/*
 * Zippy's Crown Quest: all words, numbers and feedback live here.
 * Teachers can edit any text or level number in this file without touching the game logic.
 * {n}, {v}, {a}, {b}, {s} are filled in by the game (see the comments next to each block).
 * Every line the game shows is also recorded (assets/vo/, matched by its exact text). If you change
 * the words of a line, record it again: see docs/VOICEOVER.md. Until then it is read by the device voice.
 *
 * Maths in any text: x is set in italics by itself; "x^2" shows a power; "[[x|4]]" is a fraction
 * (x over 4); "{{− 8}}" is the "same on both sides" highlight; "<<+ 4>>" is a red highlight.
 * A highlight lights the numbers only: its + − × ÷ stay plain ("{{− 8}}" shows − then a boxed 8).
 */
window.CONTENT = {
  title: {
    name: "Zippy's Sneaky Swap", // the game's name (asked 2026-12-04), for the browser tab and screen readers (the title screen shows its painted title)
    subtitle: "", // words on a ribbon under the title sign (none since 2026-12-04, asked "remove the part 2 ribbon": no ribbon is shown)
    start: "Start", // the play button's name for screen readers (not shown)
    loading: "Loading the jungle…",
    rotate: "Please turn your device sideways",
  },

  names: {
    grumble: "GRUMBLE",
    grumbleTag: "The treasure guard",
    zippy: "ZIPPY!",
  },

  // Narrator lines (shown in the caption bar and spoken). Part 2 ("The Balanced Treasure"), in the order
  // of the storyboard (Zippy_Crown_Quest_II, 2026-11-30): the intro, three balances (each solved on the
  // balance, then checked, then swapped), then five equations with no balance. {v} = the bar's units.
  lines: {
    // Intro: the storyboard's five opening screens (review of 2026-12-04, "Show start like this with these
    // 5 screens"): Zippy peeks out from behind the tree and spots the treasure; the light on Grumble asleep
    // beside the balance; on the level balance; Zippy takes a closer look and is surprised. The fifth, "There
    // are crowns on both sides!" (all four crowns glowing gently), is Balance 1's first line, b1-1.
    "intro-1": "Zippy has spotted some golden crowns!",
    "intro-2": "Grumble, the wise guardian, watches over these crowns.",
    "intro-3": "He allows only fair swaps. The balance must stay level!",
    "intro-4": "But wait... look closely!",

    // Balance 1: 3x + 2 = x + 10 (the review of 2026-12-04: "Each crown has mass x." taken out, "Both sides
    // have equal mass." and "So, we write…" made one line, the crowns and coins taken off by the child)
    "b1-1": "There are crowns on both sides!",
    "b1-2": "All crowns have the same mass. Let's call it x.",
    "b1-3": "Each coin has a mass of 1 unit.",
    "b1-5": "Together, the three crowns and two coins have a mass of 3x + 2 units.",
    "b1-6": "On this side, one crown and ten coins make x + 10.",
    "b1-7": "Since the balance is level, 3x + 2 = x + 10.",
    "b1-9": "Let's find x to help Zippy swap!",
    "b1-10": "There are crowns on both sides.",
    "b1-11": "Remove one crown from the left side.",
    "b1-11r": "Now remove one crown from the right side.",
    "b1-12": "There are still two coins on the left side.",
    "b1-12l": "Drag the two coins off the left pan.",
    "b1-12r": "Now drag two coins off the right pan.",
    "b1-14": "Divide both sides into two equal groups.",
    "b1-15": "Each crown has a mass of 4 units. So, x = 4!",
    "b1-16": "Let's check if x = 4 is correct.",
    "b1-lhs": "The left-hand side is 14.",
    "b1-rhs": "The right-hand side is 14.",
    "b1-18": "Give Zippy the 4-unit bar.",
    "b1-won": "The balance stays level! Zippy collects a crown!",
    // (shared by the balances: the beam level again once the same is off both pans, and the check)
    "level-again": "The balance is level again!",
    "find-lhs": "Find the value of the left-hand side.",
    "find-rhs": "Now find the value of the right-hand side.",
    "both-equal": "Both sides are equal!",
    "still-level": "The balance is still level.",
    "sol-4": "So, x = 4 is the solution!",

    // Balance 2: 4x + 3 = 2x + 11
    "b2-1": "Another balance! Can we find this crown's mass?",
    "b2-2": "We can drag two crowns off each side.",
    "b2-2l": "Drag two crowns off the left pan.",
    "b2-2r": "Now drag two crowns off the right pan.",
    "b2-3": "Now remove the three extra coins beside the crowns.",
    "b2-3l": "Drag three coins off the left pan.",
    "b2-3r": "Now drag three coins off the right pan.",
    "b2-4": "Two crowns balance eight units.",
    "b2-4b": "But what is the mass of one crown?",
    "b2-4c": "Divide both sides into two equal groups.",
    "b2-5": "Each crown has a mass of 4 units. So, x = 4!",
    "b2-6": "Let's return to the original equation and check our answer.",
    "b2-lhs": "The left-hand side is 19.",
    "b2-rhs": "The right-hand side is 19.",
    "b2-8": "Give Zippy the 4-unit bar.",
    "b2-won": "Another fair swap! Zippy collects the crown!",

    // Balance 3: 3x + 2 = x + 12, the child tries a bar and checks it, as in Part 1 (review of 2026-12-04:
    // "The verification should not be automated"): each side worked out, the crowns made coins, then level
    // (the swap) or tipped (another value)
    "b3-1": "One more crown to collect! Ready to try?",
    "b3-equal": "Both sides are equal. The balance is level!",
    "b3-tipped": "Oops! The balance tipped. Try another value.",
    "b3-won": "Yes! Another crown for Zippy!",

    // Equations with no balance (slides 60–126; each equation's steps are in `equations`, below)
    "q-intro": "We've used balances to find the mass. Can we do it with just equations?",
    "q1-ask": "Find the value of x.",
    "q1-wrong": "Not quite! Let's work through this one together.",
    "q1-1": "We have x on both sides. What if we subtract 2x?",
    "q1-2": "Now, let's subtract 3 from both sides.", // (the storyboard's "Now, what can we subtract 3 from both sides?", its typo mended)
    "q1-3": "Three x remain. Let's divide both sides by three.",
    // (no closing line: the screen "Both sides equal 13. We've found the right value!" was taken out, review
    // of 2026-12-04)
    "q2-ask": "This crown comes with brackets! Can we still find x?",
    "q2-wrong": "Not quite! Let's work through the brackets together.",
    "q2-1": "Multiply both terms inside the bracket by 3.",
    "q2-2": "There's x on both sides. Let's subtract x.",
    "q2-3": "Now subtract six from both sides.",
    "q2-4": "Two x remain. Divide both sides by two.",
    "q2-done": "Both sides match. The guardian approves the swap!",
    "q3-ask": "A minus sign before the bracket! Look carefully.",
    "q3-wrong": "Not quite! Multiply both terms in the bracket by −2.",
    "q3-1": "Now subtract x from both sides.",
    "q3-2": "Remove six from both sides.",
    "q3-3": "Two x remain. Divide both sides by two.",
    "q3-done": "Both sides equal 12. The guardian approves!", // (the storyboard has no closing line here: written like the others)
    "q4-ask": "This crown has fractions. Can we find its mass?",
    "q4-wrong": "Not quite! Let's simplify the fractions together.",
    "q4-1": "The denominators are 3 and 5. Multiply both sides by 15.",
    "q4-2": "Now subtract 3x from both sides.",
    "q4-3": "Add five to both sides.",
    "q4-4": "Divide both sides by two.",
    "q4-done": "Both sides equal 2. The guardian approves!",
    "q5-ask": "Decimals this time! Can we find the crown's mass?",
    "q5-wrong": "Not quite! Let's make these numbers easier to work with.",
    "q5-1": "Multiply both sides by 10 to get whole-number coefficients.",
    "q5-2": "Multiply each term on both sides by 10.",
    "q5-3": "Now subtract 2x from both sides.",
    "q5-4": "Combine the x terms. What do we get?",
    "q5-5": "Next, subtract twelve from both sides.",
    "q5-6": "Three x remain. Divide both sides by three.",
    "q5-7": "One last step! Choose the value of x.",
    "q5-done": "Both sides equal 3.2. The swap is fair!",
    // the child does a step to both sides by dragging it in, the left side first, as the balances' crowns and
    // coins are dragged off the left pan, then the right one (review of 2026-12-04: "Drop in left side…
    // Right side… Before we had add and now in this also add"); said on an equation's first such step
    "q-steps": "Let's solve it step by step.", // (the screen "Drag to both sides": no x chosen first)
    "eq-left": "Drag it to the left side.",
    "eq-right": "Now drag it to the right side.",

    // Finale (heard while Zippy dances: slide 127)
    "fin-1": "We did it! Zippy has collected every crown!",
  },

  // Grumble's noises (comic text) and his one sleepy line.
  grumble: {
    zzz: "Zzz…", // over his head when he is tapped (shown, not spoken)
    tap: "Mmm… five more minutes…",
    stir: "HRRM?",
    roar: "GRRRUMBLE!",
    alarm: "RING! RING!",
  },

  ui: {
    back: "Back",
    next: "Next",
    tried: "Tried",
    skip: "Skip",
    close: "Close",
    paused: "Paused",
    resume: "Resume",
    music: "Music",
    sfx: "Sound effects",
    voice: "Voice",
    reducedMotion: "Reduced motion",
    chapters: "Chapters",
    screens: "All the screens", // the list in the top left corner (read by screen readers)
    replay: "Play this screen again",
    // Part 2: the Choose box of a blank (□: Part 1's answer box with a ?, its answers golden tiles that drop
    // out of it; chooseLabel is what screen readers call it). (The pans' "Left side" and "Right side" names
    // and the "1 unit" tag were taken out: review of 2026-12-04.)
    chooseLabel: "Choose an answer",
    // read by screen readers: a crown or coins waiting to be dragged off their pan (Enter takes them off)
    dragCrown: "Crown: drag it off the pan",
    dragCrowns: "Crowns: drag them off the pan",
    dragCoins: "Coins: drag them off the pan",
    // a step done to both sides, a golden tile to drag into the side that glows ({v}: the step, − 2x)
    dragMark: "{v}: drag it to the side that glows",
    // read by screen readers only (not shown): the question bar's hear-it-again button, the gold bars ({v} = the
    // bar's number) and a Choose box's row of answers
    hearAgain: "Hear it again",
    goldBar: "Gold bar {v}",
    goldBarTried: "Gold bar {v}, already tried",
    answers: "Answers",
    // read by screen readers only: the balance's middle, level or tipped
    balanceLevel: "The balance is level: both sides are equal",
    balanceTipped: "The balance is tipped: the sides are not equal",
  },

  // Every screen of the quest, in order: the list in the top left corner jumps to any of them (and
  // shows which one is on). id = where it starts; n = the badge in front of its name.
  screens: [
    { id: "intro", n: "★", title: "Intro: so many crowns!" },
    { id: "B1", n: "1", title: "Balance 1: 3x + 2 = x + 10" },
    { id: "B2", n: "2", title: "Balance 2: 4x + 3 = 2x + 11" },
    { id: "B3", n: "3", title: "Balance 3: your try, 3x + 2 = x + 12" },
    { id: "Q1", n: "4", title: "Just equations: 2x + 9 = 5x + 3" },
    // (only in this list: the story passes it by; js/flow.js, SHOW_ONLY)
    { id: "Q1D", n: "↔", title: "Drag to both sides: 2x + 9 = 5x + 3" },
    { id: "Q2", n: "5", title: "Brackets: 3(x + 2) = x + 1" },
    { id: "Q3", n: "6", title: "Minus a bracket: 5x − 2(x − 3) = x + 10" },
    { id: "Q4", n: "7", title: "Fractions: (x − 1)/3 = (x + 3)/5" },
    { id: "Q5", n: "8", title: "Decimals: 0.5x + 1.2 = 0.2x + 2.4" },
    { id: "finale", n: "♛", title: "Finale: every crown collected" },
  ],

  // Chapter select (menu). id = where the chapter starts.
  chapters: [
    { id: "intro", title: "Intro", sub: "So many crowns" },
    { id: "B1", title: "The Balances", sub: "Crowns on both sides" },
    { id: "B3", title: "Your Try", sub: "3x + 2 = x + 12" },
    { id: "Q1", title: "Just Equations", sub: "x on both sides" },
    { id: "Q2", title: "Brackets", sub: "Two bracket crowns" },
    { id: "Q4", title: "Fractions & Decimals", sub: "Two last crowns" },
    { id: "finale", title: "Finale", sub: "Every crown collected" },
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
        { say: "b1-10", glow: { crowns: [1, 1] }, glowOn: "crowns", lit: [{ on: "crowns", what: "x", in: "eq" }] },
        { say: "b1-11", drag: { side: "left", crowns: 1 }, takeOn: "one crown", row: "3x + 2 {{− x}} = x + 10 {{− x}}" },
        { say: "b1-11r", drag: { side: "right", crowns: 1 }, takeOn: "one crown" },
        { say: "level-again", beamOn: "level again" },
        { ask: "□ + 2 = 10", options: ["4x", "2x"], answer: "2x" },
        { say: "b1-12", glow: { coins: [2, 0] }, glowOn: "two coins", lit: [{ on: "two coins", what: "2" }] },
        { say: "b1-12l", drag: { side: "left", coins: 2 }, takeOn: "two coins", row: "2x + 2 {{− 2}} = 10 {{− 2}}" },
        { say: "b1-12r", drag: { side: "right", coins: 2 }, takeOn: "two coins" },
        { say: "level-again", beamOn: "level again" },
        { ask: "2x = □", options: ["12", "8"], answer: "8" },
        { say: "b1-14", row: "2x {{÷ 2}} = 8 {{÷ 2}}", rowOn: "Divide both", groups: true, groupsOn: "two equal", groupsRightOn: "equal groups" },
        { ask: "x = □", options: ["4", "8"], answer: "4", final: true, keepOne: true },
        { say: "b1-15", glow: { crowns: [1, 0] }, glowOn: "Each crown", count: { coins: [0, 4] }, countOn: "4 units", lit: [{ on: "x = 4", what: "4" }] },
      ],
      check: {
        say: "b1-16", lhs: "LHS = 3 × {v} + 2 = □", rhs: "RHS = {v} + 10 = □",
        options: { 4: { lhs: ["14", "18"], rhs: ["40", "14"] } },
        lhsIs: "b1-lhs", rhsIs: "b1-rhs", sol: "sol-4",
      },
      give: "b1-18", won: "b1-won", levelOn: "stays level", crownOn: "Zippy collects",
    },
    B2: {
      n: 2, crown: 4, itemScale: 0.62, bars: [3, 4, 5], eq: "4x + 3 = 2x + 11", intro: "b2-1",
      pans: { left: { crowns: 4, coins: 3 }, right: { crowns: 2, coins: 11 } },
      solve: [
        { say: "b2-2", glow: { crowns: [2, 2] }, glowOn: "two crowns", lit: [{ on: "two crowns", what: "xterm", in: "eq" }] },
        { say: "b2-2l", drag: { side: "left", crowns: 2 }, takeOn: "two crowns", row: "4x + 3 {{− 2x}} = 2x + 11 {{− 2x}}" },
        { say: "b2-2r", drag: { side: "right", crowns: 2 }, takeOn: "two crowns" },
        { say: "level-again", beamOn: "level again" },
        { ask: "□ + 3 = 11", options: ["6x", "2x"], answer: "2x" },
        { say: "b2-3", glow: { coins: [3, 3] }, glowOn: "three extra coins", lit: [{ on: "three extra coins", what: "3" }] },
        { say: "b2-3l", drag: { side: "left", coins: 3 }, takeOn: "three coins", row: "2x + 3 {{− 3}} = 11 {{− 3}}" },
        { say: "b2-3r", drag: { side: "right", coins: 3 }, takeOn: "three coins" },
        { say: "level-again", beamOn: "level again" },
        { ask: "2x = □", options: ["14", "8"], answer: "8" },
        { say: "b2-4", glow: { crowns: [2, 0] }, glowOn: "Two crowns", count: { coins: [0, 8] }, countOn: "eight units", lit: [{ on: "Two crowns", what: "xterm" }, { on: "eight units", what: "8" }] },
        { say: "b2-4b", glow: { crowns: [1, 0] }, glowOn: "one crown", lit: [{ on: "one crown", what: "x" }] },
        { say: "b2-4c", row: "2x {{÷ 2}} = 8 {{÷ 2}}", rowOn: "Divide both", groups: true, groupsOn: "two equal", groupsRightOn: "equal groups" },
        { ask: "x = □", options: ["4", "8"], answer: "4", final: true, keepOne: true },
        { say: "b2-5", onlyX: true, glow: { crowns: [1, 0] }, glowOn: "Each crown", count: { coins: [0, 4] }, countOn: "4 units", lit: [{ on: "x = 4", what: "4" }] },
      ],
      check: {
        say: "b2-6", lhs: "LHS = 4 × {v} + 3 = □", rhs: "RHS = 2 × {v} + 11 = □",
        options: { 4: { lhs: ["28", "19"], rhs: ["19", "30"] } },
        lhsIs: "b2-lhs", rhsIs: "b2-rhs", sol: "sol-4",
      },
      give: "b2-8", won: "b2-won", levelOn: "fair swap", crownOn: "Zippy collects",
    },
    // the child chooses a bar, and it is checked: equal, the swap; tipped, another value
    B3: {
      n: 3, crown: 5, itemScale: 0.78, bars: [4, 5, 7], eq: "3x + 2 = x + 12", intro: "b3-1", eqOn: "One more crown",
      pans: { left: { crowns: 3, coins: 2 }, right: { crowns: 1, coins: 12 } },
      check: {
        lhs: "LHS = 3 × {v} + 2 = □", rhs: "RHS = {v} + 12 = □",
        options: {
          4: { lhs: ["14", "18"], rhs: ["48", "16"] },
          5: { lhs: ["21", "17"], rhs: ["17", "60"] },
          7: { lhs: ["23", "27"], rhs: ["84", "19"] },
        },
        equal: "b3-equal", tipped: "b3-tipped", tipOn: "tipped",
      },
      won: "b3-won", levelOn: "Yes", crownOn: "Another crown",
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
   * sentence); none (Q1): the crown is won as x is found, and Next comes. intro: a line before the board's
   * first equation (introOn: the words on which the board comes). eqOn: the words of `ask` on which the
   * equation is written; an exact piece of the line. askLit / a step's lit / doneLit: what the ask line, the
   * step's line and the done line name on the board, lit as it is said (x on "x", the brackets on
   * "brackets", the = on "Both sides equal…").
   * (The wrong answers in a step's Choose list are the slips a learner makes there: adding instead of
   * subtracting, the bracket's second term left unmultiplied, a sign kept.)
   */
  equations: [
    {
      id: "Q1", intro: "q-intro", introOn: "just equations", eq: "2x + 9 = 5x + 3", ask: "q1-ask", eqOn: "Find the value", choices: ["−2", "2", "4"], x: "2", wrong: "q1-wrong",
      askLit: [{ on: "of x", what: "x" }],
      steps: [
        { say: "q1-1", lit: [{ on: "x on both", what: "x" }], row: "2x + 9 {{− 2x}} = 5x + 3 {{− 2x}}", rowOn: "subtract 2x" },
        { ask: "9 = □", options: ["7x + 3", "3x + 3"], answer: "3x + 3" },
        { say: "q1-2", row: "9 {{− 3}} = 3x + 3 {{− 3}}", rowOn: "subtract 3" },
        { ask: "□ = 3x", options: ["12", "6"], answer: "6" },
        { say: "q1-3", lit: [{ on: "Three x", what: "xterm" }], row: "6 {{÷ 3}} = 3x {{÷ 3}}", rowOn: "divide both" },
        { ask: "x = □", options: ["3", "2"], answer: "2" },
      ],
    },
    {
      id: "Q2", eq: "3(x + 2) = x + 1", ask: "q2-ask", eqOn: "brackets", choices: ["−5", "[[−5|2]]", "[[5|2]]"], x: "[[−5|2]]", wrong: "q2-wrong",
      askLit: [{ on: "brackets", what: "brackets" }, { on: "find x", what: "x" }], doneLit: [{ on: "match", what: "=", in: "eq" }],
      steps: [
        { say: "q2-1", lit: [{ on: "both terms", what: "inBracket" }], ask: "□ = x + 1", options: ["3x + 2", "3x + 6"], answer: "3x + 6" },
        { say: "q2-2", lit: [{ on: "x on both", what: "x" }], row: "3x + 6 {{− x}} = x + 1 {{− x}}", rowOn: "subtract x" },
        { ask: "□ = 1", options: ["2x + 6", "4x + 6"], answer: "2x + 6" },
        { say: "q2-3", row: "2x + 6 {{− 6}} = 1 {{− 6}}", rowOn: "subtract six" },
        { ask: "2x = □", options: ["−5", "5"], answer: "−5" },
        { say: "q2-4", lit: [{ on: "Two x", what: "xterm" }], row: "2x {{÷ 2}} = −5 {{÷ 2}}", rowOn: "Divide both" },
        { ask: "x = □", options: ["[[−5|2]]", "[[5|2]]"], answer: "[[−5|2]]" },
      ],
      done: "q2-done",
    },
    {
      id: "Q3", eq: "5x − 2(x − 3) = x + 10", ask: "q3-ask", eqOn: "minus sign", choices: ["−2", "2", "4"], x: "2", wrong: "q3-wrong",
      askLit: [{ on: "minus sign", what: "minusBracket" }, { on: "the bracket", what: "brackets" }], doneLit: [{ on: "equal", what: "=", in: "eq" }],
      steps: [
        { say: "q3-wrong", lit: [{ on: "both terms", what: "inBracket" }], ask: "5x □ = x + 10", options: ["− 2x − 6", "− 2x + 6"], answer: "− 2x + 6" },
        { ask: "□ = x + 10", options: ["3x − 6", "3x + 6"], answer: "3x + 6" },
        { say: "q3-1", row: "3x + 6 {{− x}} = x + 10 {{− x}}", rowOn: "subtract x" },
        { ask: "□ = 10", options: ["2x + 6", "4x + 6"], answer: "2x + 6" },
        { say: "q3-2", row: "2x + 6 {{− 6}} = 10 {{− 6}}", rowOn: "Remove six" },
        { ask: "2x = □", options: ["16", "4"], answer: "4" },
        { say: "q3-3", lit: [{ on: "Two x", what: "xterm" }], row: "2x {{÷ 2}} = 4 {{÷ 2}}", rowOn: "Divide both" },
        { ask: "x = □", options: ["4", "2"], answer: "2" },
      ],
      done: "q3-done",
    },
    {
      id: "Q4", eq: "[[x − 1|3]] = [[x + 3|5]]", ask: "q4-ask", eqOn: "fractions", choices: ["3", "7", "−7"], x: "7", wrong: "q4-wrong",
      askLit: [{ on: "fractions", what: "fractions" }], doneLit: [{ on: "equal", what: "=", in: "eq" }],
      steps: [
        { say: "q4-1", lit: [{ on: "denominators", what: "denominators" }], row: "{{15 × }}[[x − 1|3]] = {{15 × }}[[x + 3|5]]", rowOn: "Multiply both" },
        { ask: "□(x − 1) = 3(x + 3)", options: ["3", "5"], answer: "5" },
        { ask: "5x − 5 = □", options: ["3x + 9", "3x + 3"], answer: "3x + 9" },
        { say: "q4-2", row: "5x − 5 {{− 3x}} = 3x + 9 {{− 3x}}", rowOn: "subtract 3x" },
        { ask: "□ = 9", options: ["2x − 5", "8x − 5"], answer: "2x − 5" },
        { say: "q4-3", row: "2x − 5 {{+ 5}} = 9 {{+ 5}}", rowOn: "Add five" },
        { ask: "2x = □", options: ["4", "14"], answer: "14" },
        { say: "q4-4", row: "2x {{÷ 2}} = 14 {{÷ 2}}", rowOn: "Divide both" },
        { ask: "x = □", options: ["7", "28"], answer: "7" },
      ],
      done: "q4-done",
    },
    {
      id: "Q5", eq: "0.5x + 1.2 = 0.2x + 2.4", ask: "q5-ask", eqOn: "Decimals", choices: ["−4", "4", "2"], x: "4", wrong: "q5-wrong",
      askLit: [{ on: "Decimals", what: "decimals" }], doneLit: [{ on: "equal", what: "=", in: "eq" }],
      steps: [
        { say: "q5-1", row: "{{10 × }}(0.5x + 1.2) = {{10 × }}(0.2x + 2.4)", rowOn: "Multiply both" },
        { say: "q5-2", ask: "5x + 12 = □", options: ["0.2x + 24", "2x + 24"], answer: "2x + 24" },
        { say: "q5-3", row: "5x + 12 {{− 2x}} = 2x + 24 {{− 2x}}", rowOn: "subtract 2x" },
        { say: "q5-4", lit: [{ on: "x terms", what: "xterm" }], ask: "□ = 24", options: ["3x + 12", "7x + 12"], answer: "3x + 12" },
        { say: "q5-5", row: "3x + 12 {{− 12}} = 24 {{− 12}}", rowOn: "subtract twelve" },
        { ask: "3x = □", options: ["36", "12"], answer: "12" },
        { say: "q5-6", lit: [{ on: "Three x", what: "xterm" }], row: "3x {{÷ 3}} = 12 {{÷ 3}}", rowOn: "Divide both" },
        { say: "q5-7", ask: "x = □", options: ["3", "4"], answer: "4" },
      ],
      done: "q5-done",
    },
  ],

  // The finale's words (asked 2026-11-18: "add a mission complete in a magical way in upper side…
  // monkey is dancing for 7 to 8 seconds. And then replay button will come in between"): the title across
  // the top, and the button that plays the quest again from the start
  finale: {
    title: "Mission Complete!",
    replay: "Play again",
    // (the design review's results row, "Crowns", "Equations solved", "Words learned", was taken off:
    // user, 2026-11-25)
  },

  // Sound effects: map any sound cue to a recorded file, e.g. overrides: { "zippy.giggle": "assets/audio/zippy-giggle.mp3" }.
  // (The voice lines are in assets/vo/, see docs/VOICEOVER.md.) The recordings here are made from the
  // ones in art/audio/ by tools/make_sounds.py (asked 2026-11-09: Grumble's snore, Zippy's laugh when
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
      // too real"; Freesound CC0, tools/make_sounds.py, roar)
      "grumble.roar": "assets/audio/grumble-roar.mp3",
      // Zippy's voice: real recordings of one person's monkey imitation, not made sounds (asked
      // 2026-11-20: "Monkey voice is also like this generated by AI… It should look natural"; Freesound
      // CC0, tools/make_sounds.py, ZIPPY); his gulp is a real swallow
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
      // they match with the new sprite sheet"), real recordings too (tools/make_sounds.py, SFX): Grumble's
      // sleep bubble bursting, his snort as he wakes with a start, his flailing on his back, his spring up,
      // his big breath before the roar and his huff of steam; the crown plonked on Zippy's head, pulled
      // over his eyes like a helmet, and a heavy gold bar landing in his hands
      "grumble.pop": "assets/audio/grumble-pop.mp3",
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
      // cymbal). tools/make_music.mjs makes them.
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
    // tools/make_sounds.py prints this list.
    snores: [
      { cue: "grumble.snore1", out: 2.49, len: 3.92 },
      { cue: "grumble.snore2", out: 3.23, len: 5.28 },
      { cue: "grumble.snore3", out: 2.98, len: 4.49 },
      { cue: "grumble.snore4", out: 3.16, len: 4.88 },
      { cue: "grumble.snore5", out: 2.92, len: 4.52 },
    ],
    // The jungle behind the game: a real recording of tropical birds and insects (Freesound CC0 423711),
    // looped from `from` to `to` s (the file has a little of the loop on each side), in place of the made
    // breeze and birds (asked 2026-11-20). tools/make_sounds.py, jungle.
    jungle: { src: "assets/audio/jungle.mp3", from: 0.1, to: 30.1 },
    // The music: Part 2's own (asked 2026-11-30: "change the bg music ... do this nicely"), played on real
    // instruments, a chamber orchestra's recordings (VSCO 2 CE, CC0), in place of the music made in code.
    // One tune runs through it, Zippy's theme: bright on the marimba and flute in the story's opening
    // (title), turned to E minor and tiptoeing on plucked strings, a bassoon and a clarinet past the
    // sleeping Grumble in the levels (game), on trumpets at the end (finale: 120 BPM, a bar is 2 s, so
    // Zippy dances four bars). Each is looped from `from` to `to` s; `level` sets how loud it plays, the
    // same as the made songs did. tools/make_music.mjs makes them and prints from and to.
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
