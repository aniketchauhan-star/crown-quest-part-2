<div align="center">

# 👑 Zippy's Sneaky Swap

*Zippy's Crown Quest, Part 2*

**Class 8 linear equations with the variable on both sides, on a balance scale and then with equations alone.**

[![Live demo](https://img.shields.io/badge/▶_Play-live_demo-00C7B7?style=for-the-badge)](https://crown-quest-ten.vercel.app)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=flat-square&logo=pwa&logoColor=white)

<img src="assets/title/logo.webp" width="70%" alt="Zippy's Sneaky Swap title sign: a wooden board with leaves and golden lettering">

<img src="assets/title/zippy.webp" height="150" alt="Zippy the monkey, mid-swing">
&nbsp;&nbsp;
<img src="assets/title/crown.webp" height="110" alt="The golden crown">
&nbsp;&nbsp;
<img src="assets/title/grumble.webp" height="150" alt="Grumble, the purple monster who guards the treasure">

</div>

## About

Zippy's Crown Quest is a story-led browser game that teaches **linear equations in one
variable** to Class 8 learners (ages 12–14). In Part 2 the guardian's treasure room is full of
crowns, and he only allows fair swaps: Zippy the monkey may take a crown only by giving a gold
bar of exactly its mass. If the balance tips, an alarm wakes Grumble, the sleepy monster who
guards the treasure. Now there are crowns on **both** pans, so the balance becomes an equation
with x on both sides, solved by doing the same to both sides; then five more crowns are won with
equations alone.

## Highlights

- **Three balances, then five equations.** Balance 1 (3x + 2 = x + 10) and Balance 2
  (4x + 3 = 2x + 11) are worked through on the balance, step by step, and checked by putting x back
  in; in Balance 3 (3x + 2 = x + 12) the child tries any bar and checks it. Then x on both sides,
  brackets, a minus before a bracket, fractions and decimals, with no balance at all
- **A balance that really weighs things.** Pans tip by the mass on them. The child drags the same
  crowns or coins off one pan (the balance tips) and then the other (it is level again), and each step
  is written beside the balance as it happens; the crowns and coins stand in neat rows, easy to count
- **Choose boxes.** A blank in the working is a box: tapped, its answers drop out under it as
  golden tiles, and the child drags (or taps) one in. Wrong answers shake and are struck out; after
  two misses the right one glows
- **The same to both sides, by hand.** In the equations, a step done to both sides (− 2x, ÷ 3, 15 ×)
  is a golden tile: the child drags it into the left side, then into the right side, as the crowns
  and coins are dragged off the left pan, then the right one, on the balances
- **Help when it is needed.** On an equation a wrong first answer is worked through together,
  a row at a time
- **Teacher-friendly.** A screens list and a replay button sit at the top left, chapter links
  like `index.html#B2` jump straight in, and Esc pauses the game
- **Runs anywhere.** Works offline from `index.html`, keeps a 16:9 stage on any screen, installs
  full screen on tablets, and supports reduced motion and a light mode for slow devices

## How to play

1. Press **Play** on the title screen and meet the crowns, Zippy and Grumble. (On the title screen, tap Zippy,
   Grumble or the crown to hear them.)
2. Solve the first two balances step by step: drag the crowns and coins off the pans, choose what
   goes in each blank, check the answer, then give Zippy the 4-unit bar and he swaps it for a crown.
3. On Balance 3, give Zippy any bar and work out each side with it: if the balance stays level he
   swaps it; if it tips, try another value.
4. Solve the five equations: choose x. Tap **Next** after each solved one.
5. Watch Zippy dance in the finale.

## Tech stack

- **HTML5, CSS3 and vanilla JavaScript** with no framework and no build step
- **Web Audio API** plays the recorded music and sound effects; the browser's speech synthesis as a fallback
  for any line without a clip
- **Voice-over** as Ogg Opus clips plus AAC `.m4a` copies for Apple devices
- **WebP** images, with fonts embedded in `styles.css` so the game works offline
- **Web app manifest** for full-screen, landscape launch from a home screen

## Run locally

```bash
git clone https://github.com/aniketchauhan-star/crown-quest.git
cd crown-quest
npx serve .
```

Then open the address it prints. You can also just double-click `index.html`, since the game
runs straight from the folder.

| Shortcut | What it does |
|---|---|
| `index.html#B2` | Start at a chapter: `intro`, `B1`–`B3` (the balances), `Q1`–`Q5` (the equations), `Q1D` (Q1 dragged to both sides, step by step: never reached in the story), `finale` |
| `?qa=1` | Show **Next** on every screen for testing, and `Q1D` in the screens list and between ◀ ▶ |
| `?sound=0` | No sound at all (for automated tests) |
| Esc | Pause, with Music, Sound effects, Voice and Reduced motion switches (the voice holds mid-line and goes on from there) |

## Project structure

```
crown-quest/
├── index.html            # page shell and script order
├── styles.css            # all styling, with the fonts embedded
├── p2.css                # the styles of what Part 2 adds
├── manifest.webmanifest  # full-screen, landscape install on phones and tablets
├── js/
│   ├── content.js        # every word, voice line, balance, equation and answer (edit here)
│   ├── flow.js           # the story: intro, the three balances, the equations, finale
│   ├── part2.js          # the equations' board and the Choose box of a blank
│   ├── engine.js         # stage scaling, tweens, camera, dragging, pause, save
│   ├── world.js          # jungle layers, Zippy, Grumble, the balance, gold bars
│   ├── ui.js             # captions, hints, menu, screens list, the balances' working
│   ├── activities.js     # the side view, rows written in, the finale
│   ├── tiles.js          # the answer tiles of a Choose box
│   ├── audio.js / voice.js / vo_lines.js   # sound, voice playback and word timings
│   └── main.js           # loading and the animated title screen
└── assets/               # WebP art, sound effects (audio/) and voice clips (vo/)
```

All game text and numbers live in `js/content.js`, so they can be changed without touching the
game logic. Only one of Part 2's 80 voice lines is recorded so far, in a man's real voice like all
of Part 1; the rest are read by the device's own voice (a man's, where the device has one) until
they are recorded.

## Credits

- Design & development: **Aniket Chauhan**, UI/UX Designer & Developer
- Design review feedback: Karan
- Sound effects and the jungle ambience are cut from recordings, most of them Freesound CC0
  (public domain) clips
- The music and its chimes are played on the recordings of a chamber orchestra,
  [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) (CC0, public domain)
- Fonts: Baloo 2 (SIL Open Font License) and Swifty Math for the x, based on Latin Modern Math
  (GUST Font License, see `assets/fonts/GUST-FONT-LICENSE.txt`)
