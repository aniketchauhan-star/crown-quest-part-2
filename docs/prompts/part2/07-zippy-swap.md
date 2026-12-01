# ChatGPT prompt: Zippy's swap (sprite sheet)

Empty hands: cupped ready to catch, the quick swap, and a "shh!" at sleeping Grumble. Ready (1) when a child drags a bar to him; Swap (4) when he lets go of the bar and grabs the crown; Shh! (7) in the intro's "But wait!" when the light falls on sleeping Grumble. The others are spares.

This sheet replaces Part 1's `zippy_swap` with new, funnier poses. Each frame keeps the job it has in the game, so keep the frame order. Step 7 of 11: the order is in [README.md](README.md).

## How to use it

1. Open ChatGPT (image generation must be available). Start a new chat.
2. Attach these pictures:
   - `docs/prompts/ref/zippy hanging.png`: Zippy's look, his hang by the tail and his size.
3. Paste the prompt below and send it.
4. Download the image, save it as `art/zippy/swap.png` (make the folder if it isn't there), and tell Claude.

## The frames

The sheet is 1536 × 1024: 4 columns × 2 rows, frames numbered left to right, top row first.

| # | Pose | In the game |
|---|---|---|
| 1 | Ready | a bar is coming |
| 2 | Got it | spare |
| 3 | Swoop | spare |
| 4 | Swap | lets go of the bar, grabs the crown |
| 5 | Lift | spare |
| 6 | Ooh | spare |
| 7 | Shh! | intro: "But wait!" |
| 8 | Yesss! | spare |

## The prompt (copy everything in the box)

```
Create ONE sprite sheet for a cartoon children's math game: Zippy the monkey catching, swapping and grabbing things, with EMPTY hands. The game adds the objects (a gold bar and a crown) to his hands later, so draw NO objects at all.

Zippy must be EXACTLY the same character as in the attached picture of him hanging by his tail (zippy hanging.png): the same face, orange-brown fur, cream face, hands, feet and tummy, big round ears with pink insides, long curly tail and proportions, with the same bold dark-brown outline and soft cel shading with glossy highlights. Do not redesign him. Only his pose and face change.

The mood is FUNNY: big, bouncy cartoon expressions and silly poses, like a Saturday-morning cartoon. Cute and silly, never scary, gross or rude. These are NEW poses: use the attached pictures only for how the characters look and how big they are, not for their poses.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows, so each cell is 384 × 512. The frames go left to right, top row first: frames 1–4 in the top row, 5–8 in the bottom row.
- One Zippy per cell, centred, with at least 40 px of empty space around him. Nothing touches or crosses into the next cell.
- In every frame Zippy hangs by his tail exactly like in zippy hanging.png: his tail rises from his back and curls like a question mark at the top centre of the cell, at the same height in every frame (do NOT draw the vine). His body hangs upright below it, head up. Nothing in the frame is higher than the top of that curl.
- Zippy is the same size in all 8 frames, and the same size as in zippy hanging.png: his head is the same size in every frame.
- He faces the viewer, turned slightly to the viewer's right.
- Leave room below him for his arms to reach down.
- His hands are always EMPTY and clearly visible, never hidden behind his body. When he "holds" something, his fingers curl around an empty space about the size of a small gold bar, with nothing drawn inside.
- No objects anywhere: no gold bar, no crown, no coins. No text, numbers, labels, frame borders, grid lines, motion lines, sparkles, stars or shadows. No vine, no balance, no monster, no background.

The 8 frames, left to right, top row first:
1. Ready: he leans down with both hands cupped together, open like a bowl, ready to catch; tongue poking out in concentration, eyes on his hands.
2. Got it: his hands together at his chest, curled round an empty space as if holding a small gold bar; shoulders hunched with excitement, a cheeky grin.
3. Swoop: he swoops down to the viewer's right, both arms stretched down, fists together, mouth open in a happy "wheee".
4. Swap: low down, his hands apart at the same height: one hand opens wide as if letting go, the other closes as if grabbing; his eyes dart to the grabbing hand, tongue out.
5. Lift: one curled hand comes up to his chest, the other hangs open and relaxed; eyes wide with excitement.
6. Ooh: both curled hands under his chin as if hugging something precious, eyes huge and shining, mouth an "ooh".
7. Shh!: he looks down to the viewer's left with wide eyes and holds one finger to his lips: shh! (A monster is asleep down there.)
8. Yesss!: a big fist pump with one hand, eyes squeezed shut, huge grin.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same Zippy at the same size in every frame; the tail curl at the same height in every frame and nothing above it; his hands are empty and clearly visible in every frame; the background is transparent; there are no objects and no text anywhere.
```

## If something goes wrong (follow-up messages for the same chat)

- **He is holding a bar, a crown or coins:**
  > Remove every object from his hands. His hands are empty in all 8 frames; where he "holds" something his fingers curl around an empty space. Keep the poses.
- **His hands are hidden behind his body:**
  > In every frame, keep both hands clearly visible in front of his body. Keep the poses.
- **Zippy hangs upside down, or his tail is in the wrong place:**
  > In every frame, make him hang by his tail like in zippy hanging.png: the tail curls like a question mark at the top centre of the cell, his body upright below it, head up. Keep the poses.
- **Zippy looks different from the reference:**
  > Make Zippy look exactly like zippy hanging.png: the same face, ears, fur colours and outline. Keep the poses.
- **Zippy changes size between frames, or his tail moves up and down:**
  > Draw Zippy at the same size in all 8 frames, with his tail curl at the same height in every frame and nothing above it. Keep the poses.
- **Frames touch, or there are labels, sparkles or motion lines:**
  > Keep exactly 8 frames in a 4 × 2 grid with empty space between them. Remove all text, labels, sparkles, motion lines and anything else that isn't Zippy.
- **The background is not transparent:**
  > Make the background fully transparent, or one flat pure magenta (#FF00FF). Keep everything else the same.

## What happens next

Claude measures where his hands are in each frame (SWAP in js/world.js), so a dragged bar lands between his cupped hands in frame 1 and the swap lines up in frame 4.
