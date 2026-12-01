# ChatGPT prompt: Grumble's funny sleep (sprite sheet)

On his back, legs flopped wide open, a sleep bubble growing and popping on his nose. Loops the whole time he guards the treasure: two slow breaths, in on frames 2 and 6 and out on 4 and 8. His recorded snore plays in step with them.

This sheet replaces Part 1's `grumble_sleep` with new, funnier poses. Each frame keeps the job it has in the game, so keep the frame order. Step 1 of 11: the order is in [README.md](README.md).

## How to use it

1. Open ChatGPT (image generation must be available). Start a new chat, and make all three Grumble sheets (steps 1, 2 and 3) in it, in order, so he keeps the same look and size.
2. Attach these pictures:
   - `docs/prompts/ref/grumble reference.png`: Grumble's look and size (one frame of his old sheet, at sheet scale).
3. Paste the prompt below and send it.
4. Download the image, save it as `art/grumble/sleep.png` (make the folder if it isn't there), and tell Claude.

## The frames

The sheet is 1024 × 1536: 2 columns × 4 rows, frames numbered left to right, top row first.

| # | Pose | In the game |
|---|---|---|
| 1 | Snooze | rest |
| 2 | Breathe in | breath in · snore starts |
| 3 | Big bubble | full breath |
| 4 | Pop! | breath out · snore out |
| 5 | Dreamy | rest |
| 6 | Foot up | breath in · snore starts |
| 7 | Big snore | full breath |
| 8 | Flop | breath out · snore out |

## The prompt (copy everything in the box)

```
Create ONE sprite sheet for a cartoon children's math game: Grumble, a big purple monster who guards a treasure, is fast asleep in a FUNNY, sprawled-out pose. The 8 frames loop: he breathes slowly in and out, twice, while a sleep bubble grows and pops on his nose.

Grumble must be EXACTLY the same character as in the attached picture of him standing (grumble reference.png): a big, round, shaggy purple monster with two cream horns curving outwards, small black dot eyes, a tiny dotted nose, two little cream fangs poking up from his bottom lip, thick furry arms with chunky paws, and short legs with big round feet, drawn with the same bold dark outline and soft cel shading. Do not redesign him. Only his pose and face change.

The mood is FUNNY: big, bouncy cartoon expressions and silly poses, like a Saturday-morning cartoon. Cute and silly, never scary, gross or rude. These are NEW poses: use the attached pictures only for how the characters look and how big they are, not for their poses.

His pose (the same in all 8 frames, as if the camera is fixed on him):
- He lies flat on his BACK, tummy up, stretched out sideways across his cell, seen from the front and a little from above.
- His head is on the viewer's right, resting on the ground and tilted towards the viewer, so his whole face shows. His big round tummy is in the middle, pointing up at the sky.
- His legs are on the viewer's left and wide open like a frog's: knees bent and flopped out to the sides, the soles of both big feet showing, toes spread.
- One arm is flung up over his head; the other paw rests on his tummy.
- Eyes shut, mouth hanging open in a snore, tongue flopped out of one corner of his mouth, his little fangs showing.
- His head, body, arms and legs stay in exactly the same place and at the same size in every frame. Only his tummy (rising and falling), his face, the sleep bubble, the paw on his tummy and one foot change.
- The sleep bubble is a clean, shiny, see-through bubble, like a soap bubble, blown from one nostril.

Canvas and layout:
- Tall portrait image, 1024 × 1536, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a grid of 2 equal columns and 4 equal rows, so each cell is wide and short (512 × 384), which fits a monster lying down. The frames go left to right, top row first: frames 1–2 in the top row, 3–4 in the second row, 5–6 in the third row, 7–8 in the bottom row.
- One Grumble per cell, centred, with at least 30 px of empty space around him. Nothing touches or crosses into the next cell.
- Grumble is the same size in all 8 frames, and the same size as in grumble reference.png: his head is the same size in every frame.
- No text, letters (no Z's), numbers, labels, frame borders, grid lines, motion lines, stars or shadows. No ground, no background, no other objects.

The 8 frames, left to right, top row first:
1. Snooze: tummy low, mouth open, a tiny sleep bubble on the tip of his nose.
2. Breathe in: his tummy puffs up bigger and rounder; the bubble grows to the size of a plum; his mouth opens wider.
3. Big bubble: tummy at its roundest; the bubble is huge and shiny, as big as his fist; his cheeks puff out.
4. Pop!: the bubble bursts into a few tiny droplets; his tummy sinks; his lips flap with a little white puff of breath; one foot twitches.
5. Dreamy: tummy low; he smiles in his sleep and the paw on his tummy gives it a lazy scratch; a small shiny drop of drool at the corner of his mouth.
6. Foot up: his tummy puffs up; one foot lifts up into the air, toes curling.
7. Big snore: tummy at its roundest; head tipped back, mouth wide open, tongue wiggling; the toes of the lifted foot wiggle.
8. Flop: his tummy sinks, the foot flops back down, a little white puff of breath. Frame 8 leads straight back into frame 1.

Before you finish, check: 8 separate frames in 2 columns and 4 rows on a 1024 × 1536 canvas; the same Grumble at the same size in every frame; in every frame he lies on his back with his legs wide open and his head on the viewer's right; his body does not move from frame to frame; the bubble grows in frames 1–3 and pops in frame 4; the background is transparent; there are no letters, no text and nothing else.
```

## If something goes wrong (follow-up messages for the same chat)

- **He is curled up, or lying on his tummy:**
  > He must lie on his BACK, tummy up, with his legs wide open like a frog's and the soles of his feet showing, and his head on the viewer's right. Keep everything else the same.
- **His body moves or changes size from frame to frame:**
  > Keep his head, body, arms and legs in exactly the same place and size in all 8 frames. Only his tummy, his face, the bubble, the paw on his tummy and one foot change. Keep the poses.
- **His face is hidden or upside down:**
  > Tilt his head towards the viewer so his whole sleeping face shows, the right way up. Keep everything else the same.
- **The bubble is missing, messy or the wrong size:**
  > Make the sleep bubble a clean, shiny, see-through bubble like a soap bubble at his nostril: tiny in frame 1, plum-sized in frame 2, as big as his fist in frame 3, bursting in frame 4. Keep everything else the same.
- **The grid is wrong (4 × 2, or frames touching):**
  > Make it exactly 8 frames in 2 columns and 4 rows on a 1024 × 1536 canvas, with empty space around each frame. Remove any letters, text, lines or shadows.
- **He looks too scary:**
  > Make him funny and lovable, like a grumpy teddy bear: round, bouncy shapes and a silly face. Keep the poses.
- **Grumble looks different from the reference:**
  > Make Grumble look exactly like grumble reference.png: the same purple fur, cream horns, little fangs, dot eyes and bold outline. Keep the poses.
- **The background is not transparent:**
  > Make the background fully transparent, or one flat pure magenta (#FF00FF). Keep everything else the same.

## What happens next

Claude teaches the cutting tool (tools/prepare_assets.py) this 2 × 4 layout, lines the frames up on his body so he breathes in place, and moves him a little to the right so his open legs show beside the tree. His snore stays in step: in on frames 2 and 6, out on the Pop! (4) and Flop (8). His comic words and speech bubble move to his face, now on the right. Swap this sheet in together with step 2, because waking up starts from this pose.
