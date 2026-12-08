# The learning-section skill in Zippy's Crown Quest

`SKILL.md` is written for the shared `Pages`/`Beats` engine. Crown Quest has its own engine (`CQ.*`, no
GSAP), so every rule of the skill applies here through the pieces below. Where this page and the skill
disagree, the **standing decisions** at the end win: the user made them on review.

## The skill's names, in this game

| Skill | Crown Quest |
|---|---|
| `Flow.wait / anim / once` (the scene clock) | `CQ.run` (`R.wait(ms)`, `R.when(promise)`, `R.hold(ms)`). A chapter jump or replay cancels it (`CQ.run.restart`), so every beat awaits through it |
| `K.say(key, mood, along)` | `CQ.say(id, { advance })`: `"auto"` / `"hold"` move on by themselves; `"none"` for an instruction the child answers |
| `K.onPhrase(key, phrase, fn)` | `onSaid(CQ.T(id), phrase, fn)` / `await R.when(untilSaid(text, phrase))` in `js/flow.js`; `CQ.caption.when(text, phrase)` elsewhere. The phrase must be an exact, case-sensitive piece of the line; it fires as the voice begins the phrase's last word (with no voice, when a voice would) |
| Cues in the step data | `js/content.js`: balance steps `glowOn` (+ `keep`), `countOn`, `rowOn`, `groupsOn`, `groupsRightOn`, `removeOn`, `check.checkOn`; a level's `tapOn`, `barOn`, `levelOn`, `crownOn`; equation steps `rowOn`, an equation's `eqOn`, `introOn` |
| `Beats.*`, `M.to` | `CQ.anim` (Web Animations, transform/opacity; `keep:false` hands styles back), `CQ.flip` (layout glides), `CQ.writeIn` (a row written by hand), `CQ.fly` |
| `M.dur`, reduced motion | `CQ.motion.reduced`; `CQ.anim` shortens long tweens itself, `essential:true` keeps one that must play |
| Eases | `CQ.EASE.out` to arrive, `.in` to leave, `.inOut` to travel, `.back` for a landing pop |
| Highlight | pan items `.glow` (`b.glowItems`, `glowThings`), pans in their side's colour (`b.glowSides`: LHS teal, RHS orange), `look()` / `CQ.focus` (the rest dims). Clear one before lighting the next |
| "Stand aside" pane | `CQ.eqBoard.open()` (balance to the left, working on the right); `.show()` / `.set()` write rows; finished rows step back (`.done`) |
| Controls | the Choose box (`CQ.chooseBlank` + `CQ.choose`, `js/part2.js`: Part 1's answer box, its answers golden number tiles from `js/tiles.js`), gold bars (`giveBar`), crowns (`tapCrown`) |
| Hand nudge | `CQ.idle.arm(fn, ms)` + `CQ.hand.tapAt / drag`; it stops on the first touch |
| Wrong / right | `CQ.answer.wrong(el)` / `CQ.answer.right(el)` |
| `K.praise()` | confetti and its sound (`praise()` in `js/activities.js`; `CQ.fx.confetti` + `CQ.audio.play("confetti")`) |
| `T('key')`, `locales.json` | `CQ.T(id)` over `js/content.js` (lines, ui, levels, equations) |
| `voiceOver.en.files` | `js/vo_lines.js` + `assets/vo/` (see `crown quest/docs/VOICEOVER.md`) |
| `reset()` / `stage(i)` | `resetScene(cp)` in `js/flow.js`: a jump from the screens list opens on a true board |
| Skip / Replay | → or PageDown (and Next with `?qa=1`) skips a line; the screens list and replay button sit top left |

## How Part 2 keeps the skill

- **Marks on their words.** A row of working lands as the line says its operation (`rowOn: "subtract 2x"`),
  not as the line begins. Where the storyboard shows a row a slide early (Balance 1's
  "3x + 2 − x = x + 10 − x" with "A crown on each side!"), the row goes with the line that names it
  ("What if we remove one from both?"). The check's gold bars arrive on "Let's check!" / "make sure"; an
  equation's check note arrives on "Both sides…" and its crown on the line's second sentence.
- **The voice is the clock** (user, 2026-12-01: "the audio will say X, then X come, then other words if
  other words say, then come with voiceover"). On a balance, a step's glow, its row, then what the balance
  does (groups made, things taken off) each wait for their own words and nothing else: the balance does
  NOT wait for the row to finish (it used to, so things came off a second after the line had ended);
  words close together bring their things close together. A beat with no cue words comes as the voice
  begins its line, never when the line is asked for (`CQ.caption.when`: a line can wait for Grumble's
  snore). A row the line reads out word for word ("So, we write 3x + 2 = x + 10.") is written with the
  voice, part by part (`CQ.eqBoard.set(row, { along: lineText })`, `CQ.writeAlong`). Anything the voice
  names should come on its words: when a line names something nothing shows, give it a beat.
- **One by one** (user, 2026-12-01: "show them one by one so that user can understand everything easily").
  Things named together still come one after another: crowns counted on "Three crowns", an x under each
  crown (on the plate's front: over the crowns, between a pan's ropes, only one label fits), the check's crowns made bars one side at a time, the left pan's groups then the right's
  (`oneByOne` + `lightUp` in `js/flow.js`, gaps `CQ.PACE.each / count / side`). A look that keeps the
  balance in view while that happens is `look(() => [])`: the scene calms and NOTHING lights, so each
  named thing can light by itself. `look(<a pan or a list>)` lights all of it at once, so use it only when
  all of it is being named. An equation or strip waits for its line's words too (`eqOn`), and a control
  for the words that ask for it (`tapOn`), since a line can start late (it waits for Grumble's snore).
- **One thing lit.** When the next part is named, the previous glow goes off (crowns, then coins).
  When "equal" is said, the pans' glow passes to the level beam.
- **The activity.** A Choose box is a button: Enter/Space drops its tiles out; ← → ↑ ↓ Home End move between them,
  Enter/Space sends one in (a tile is also dragged in, or tapped). The hand
  shows the tap after 8 s idle (straight away the first time ever). The last answer of a set (x, on a
  balance or an equation) gets confetti; every other right answer gets the green, tick, chime and burst.
- **New step data** needs its cue words checked against the line. Every `…On` must be a substring of
  `lines[say]`; run the check in the hand-over notes, or the mark falls back to the line's first word.

## Standing decisions (these override the skill)

- **Wrong answer: no words.** The screen shakes, red light comes in from its corners, the "try again"
  sound plays, the control goes red for a beat and the option is struck out. After two misses, the right
  option glows (user, 2026-11-19). The skill's "Not quite!" is used only where the storyboard writes the
  line (an equation's first try `q1-wrong`…, Balance 3's `b3-wrong`).
- **Right answer: no words.** Green, tick, chime and a sparkle burst (review, 2026-11-07). Only the last
  answer of a set adds praise (confetti).
- **The instruction is never repeated** after a miss; the hand nudge alone helps (review, 2026-11-07).
- **Narrated screens move on by themselves.** There is no Next except between equations (user, 2026-11-23).
- **Captions:** the whole line sits in one bar sized to it and is typed word by word with the voice
  (2026-11-18/19). It is not split into a piece per sentence.
- **Zippy is not the narrator.** The skill's mood rule covers his reactions (celebrating a win, eek on a
  tip, curious while a balance is explained), not every narrator line.
