# ChatGPT prompt: Grumble wakes up (sprite sheet)

One eye opens; then a fright: he flails on his back like an upturned beetle and scrambles up. A near miss plays frames 1→4→1 (one eye opens, he mumbles, goes back to sleep). A tap on him plays 1→3→1. A wrong swap plays 1→8 fast, then he pops up into the roar sheet.

This sheet replaces Part 1's `grumble_wake` with new, funnier poses. Each frame keeps the job it has in the game, so keep the frame order. Step 2 of 11: the order is in [README.md](README.md).

## How to use it

1. Open ChatGPT (image generation must be available). Use the same chat as step 1, and attach the sleeping sheet you saved there again, so frame 1 matches it exactly.
2. Attach these pictures:
   - `art/grumble/sleep.png`: the funny sleeping sheet you made in step 1.
   - `docs/prompts/ref/grumble reference.png`: Grumble's look and size (one frame of his old sheet, at sheet scale).
3. Paste the prompt below and send it.
4. Download the image, save it as `art/grumble/wake.png` (make the folder if it isn't there), and tell Claude.

## The frames

The sheet is 1024 × 1536: 2 columns × 4 rows, frames numbered left to right, top row first.

| # | Pose | In the game |
|---|---|---|
| 1 | Still asleep | start of every wake |
| 2 | Snrk! | near miss · tap |
| 3 | One eye | near miss · tap |
| 4 | Who's there? | near miss: he mumbles |
| 5 | Wide awake! | wrong swap |
| 6 | Upturned beetle | wrong swap |
| 7 | Sit up | wrong swap |
| 8 | Spring | wrong swap → pops up |

## The prompt (copy everything in the box)

```
Create ONE sprite sheet for a cartoon children's math game: Grumble, a big purple monster, wakes up from his funny sleep. In frames 1–4 he only half wakes (one eye opens); in frames 5–8 he gets a real fright, flails on his back like an upturned beetle and scrambles up.

Grumble must be EXACTLY the same character, drawn the same way, as in the two attached pictures: the funny sleeping sheet (grumble sleep.png) and the picture of him standing (grumble reference.png). Do not redesign him.

Frame 1 must be EXACTLY frame 1 of the attached sleeping sheet (grumble sleep.png): the same pose (on his back, legs wide open like a frog's, head on the viewer's right), the same place in the cell and the same size.

The mood is FUNNY: big, bouncy cartoon expressions and silly poses, like a Saturday-morning cartoon. Cute and silly, never scary, gross or rude. Apart from frame 1, which copies the sleeping sheet, these are new poses.

Canvas and layout:
- Tall portrait image, 1024 × 1536, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a grid of 2 equal columns and 4 equal rows, so each cell is wide and short (512 × 384), which fits a monster lying down. The frames go left to right, top row first: frames 1–2 in the top row, 3–4 in the second row, 5–6 in the third row, 7–8 in the bottom row.
- One Grumble per cell, centred, with at least 30 px of empty space around him. Nothing touches or crosses into the next cell.
- Grumble is the same size in all 8 frames, and the same size as in grumble reference.png: his head is the same size in every frame.
- In frames 1–4 his body does not move at all: only his face, the bubble and the paw on his tummy change. In frames 5–8 he stays in the middle of his cell, and the lowest part of him rests on the same invisible floor line in every frame.
- No text, letters (no Z's), numbers, labels, frame borders, grid lines, motion lines, stars or shadows. No ground, no background, no other objects.

The 8 frames, left to right, top row first:
1. Still asleep: exactly frame 1 of grumble sleep.png: on his back, legs wide open, a tiny bubble on his nose.
2. Snrk!: the bubble pops on his nose; his face scrunches up, nose wrinkled, eyes still shut. His body does not move.
3. One eye: one eye opens a crack, bleary and grumpy; the other stays shut; his tongue is still out. His body does not move.
4. Who's there?: that eye is now wide open and rolls to look around; the other stays shut; his mouth is a wobbly, grumpy line; the paw on his tummy scratches it. His body does not move.
5. Wide awake!: both eyes pop wide open; all his fur stands up on end, puffed out like a startled cat; he is still on his back.
6. Upturned beetle: still on his back, his arms and legs kick and flail in the air, eyes wide, mouth open in a yelp.
7. Sit up: he rolls up and sits on his bottom, legs out in front of him, fur messy, blinking, dazed.
8. Spring: he crouches low on his two feet, knees bent, fists clenched, frowning, about to jump up.

Before you finish, check: 8 separate frames in 2 columns and 4 rows on a 1024 × 1536 canvas; frame 1 is exactly frame 1 of grumble sleep.png; frames 1–4 have the same body pose; the same Grumble at the same size in every frame; the background is transparent; there are no letters, no text and nothing else.
```

## If something goes wrong (follow-up messages for the same chat)

- **Frame 1 doesn't match the sleeping sheet:**
  > Make frame 1 exactly like frame 1 of grumble sleep.png: the same pose, the same place in the cell and the same size. Keep the other frames.
- **His body moves in frames 1–4:**
  > In frames 1–4, keep his body exactly as in frame 1. Change only his eyes, his mouth, the bubble and the paw on his tummy. Keep frames 5–8.
- **Frames 7–8 don't fit in their cells:**
  > Make frames 7 and 8 lower: he sits on his bottom (7) and crouches low (8), at the same size as the other frames, with empty space around him. Keep everything else.
- **The grid is wrong (4 × 2, or frames touching):**
  > Make it exactly 8 frames in 2 columns and 4 rows on a 1024 × 1536 canvas, with empty space around each frame. Remove any letters, text, lines or shadows.
- **He looks too scary:**
  > Make him funny and lovable, like a grumpy teddy bear: round, bouncy shapes and a silly face. Keep the poses.
- **Grumble looks different from the reference:**
  > Make Grumble look exactly like grumble reference.png: the same purple fur, cream horns, little fangs, dot eyes and bold outline. Keep the poses.
- **The background is not transparent:**
  > Make the background fully transparent, or one flat pure magenta (#FF00FF). Keep everything else the same.

## What happens next

Claude cuts it like the sleeping sheet and puts frame 1 exactly over the sleeping pose, so nothing jumps when he stirs. The near miss, the tap and the wrong swap keep their frames (above); after frame 8 he pops up into the roar sheet with the dust puff, as now.
