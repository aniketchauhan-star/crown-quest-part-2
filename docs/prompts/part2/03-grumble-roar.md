# ChatGPT prompt: Grumble's roar (sprite sheet)

Springs up with his fur puffed out, puffs up like a balloon, ROARS, glares with arms crossed, then yawns. After a wrong swap: he pops up (3), gets cross (4–6), ROARS with the screen shake (7) and glares (8) while Zippy hands the crown back; then he stands smug (1), yawns (2) and flops back into his funny sleep.

This sheet replaces Part 1's `grumble_roar` with new, funnier poses. Each frame keeps the job it has in the game, so keep the frame order. Step 3 of 11: the order is in [README.md](README.md).

## How to use it

1. Open ChatGPT (image generation must be available). Use the same chat as steps 1 and 2 (or a new chat: the picture below is all it needs).
2. Attach these pictures:
   - `docs/prompts/ref/grumble reference.png`: Grumble's look and size (one frame of his old sheet, at sheet scale).
3. Paste the prompt below and send it.
4. Download the image, save it as `art/grumble/roar.png` (make the folder if it isn't there), and tell Claude.

## The frames

The sheet is 1536 × 1024: 4 columns × 2 rows, frames numbered left to right, top row first.

| # | Pose | In the game |
|---|---|---|
| 1 | Hmph! | stands a moment |
| 2 | Big yawn | yawn, then back to sleep |
| 3 | Boing! | pops up |
| 4 | Grr | gets cross |
| 5 | Grrr! | gets cross |
| 6 | Deep breath | gets cross |
| 7 | ROAR! | ROAR · screen shake |
| 8 | Arms crossed | glares while Zippy gives the crown back |

## The prompt (copy everything in the box)

```
Create ONE sprite sheet for a cartoon children's math game: Grumble, a big purple monster who guards a treasure, has just been woken by an alarm. He springs up, gets cross, ROARS at a cheeky monkey, glares with his arms crossed, then yawns because he is still sleepy. It is funny and cartoonish, never really scary.

Grumble must be EXACTLY the same character as in the attached picture of him standing (grumble reference.png): a big, round, shaggy purple monster with two cream horns curving outwards, small black dot eyes, a tiny dotted nose, two little cream fangs poking up from his bottom lip, thick furry arms with chunky paws, and short legs with big round feet, drawn with the same bold dark outline and soft cel shading. Do not redesign him. Only his pose and face change.

The mood is FUNNY: big, bouncy cartoon expressions and silly poses, like a Saturday-morning cartoon. Cute and silly, never scary, gross or rude. These are NEW poses: use the attached pictures only for how the characters look and how big they are, not for their poses.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows, so each cell is 384 × 512. The frames go left to right, top row first: frames 1–4 in the top row, 5–8 in the bottom row.
- One Grumble per cell, centred, with at least 40 px of empty space around him. Nothing touches or crosses into the next cell.
- He stands on his feet. Draw an invisible floor line near the bottom of every cell, at the same height in every cell: in every frame both his feet stand flat on that line.
- Grumble is the same size in all 8 frames, and the same size as in grumble reference.png: his head is the same size in every frame. Even when his arms are raised, his paws stay inside the cell.
- He faces the viewer.
- No text, letters, numbers, labels, frame borders, grid lines, motion lines, stars or shadows (only the two small puffs of steam in frame 8). No ground, no background, no other objects.

The 8 frames, left to right, top row first:
1. Hmph!: standing tall, fists on his hips, chin up, eyes half shut, a smug, grumpy little smile, as if saying "and stay out!".
2. Big yawn: both arms stretched up high, mouth stretched open as wide as it goes, eyes squeezed shut, tongue curled, a tiny sleepy tear at one eye.
3. Boing!: he has just sprung up: all his fur puffed out on end like a startled cat, eyes huge, arms out, mouth open in a surprised "huh?!".
4. Grr: his fur smooth again; he frowns hard, eyebrows down, fists clenched at his sides, bottom lip pushed out.
5. Grrr!: he leans forward, glaring, fists up in front of him like a boxer, teeth showing.
6. Deep breath: he puffs himself up like a balloon, chest and cheeks full of air, eyes bulging, fists clenched.
7. ROAR!: the big roar: mouth wide open with his fangs showing and his tongue flapping, arms thrown out wide, leaning forward, eyes squeezed shut, his fur blown back by his own roar.
8. Arms crossed: arms folded, one eyebrow raised, glaring up towards the viewer's right, two little white puffs of steam from his nostrils.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same Grumble at the same size in every frame; both feet flat on the same floor line in every frame; nothing crosses into the next cell; the background is transparent; there is no text and nothing else.
```

## If something goes wrong (follow-up messages for the same chat)

- **His feet jump up and down, or a foot is lifted:**
  > In all 8 frames, both his feet stand flat on the same floor line near the bottom of the cell. Keep the poses.
- **He changes size between frames:**
  > Draw Grumble at the same size in all 8 frames, the same size as grumble reference.png. Keep the poses.
- **Raised arms are cut off or cross into the next cell:**
  > Keep his raised arms inside his own cell in frames 2 and 7, with empty space around them. Keep everything else the same.
- **Frames touch, or there are labels or motion lines:**
  > Keep exactly 8 frames in a 4 × 2 grid with empty space between them. Remove all text, labels and motion lines. Keep only the two small puffs of steam in frame 8.
- **He looks too scary:**
  > Make him funny and lovable, like a grumpy teddy bear: round, bouncy shapes and a silly face. Keep the poses.
- **Grumble looks different from the reference:**
  > Make Grumble look exactly like grumble reference.png: the same purple fur, cream horns, little fangs, dot eyes and bold outline. Keep the poses.
- **The background is not transparent:**
  > Make the background fully transparent, or one flat pure magenta (#FF00FF). Keep everything else the same.

## What happens next

Claude lines the frames up on his feet and checks that he is as big as in his sleeping sheet, so nothing jumps when he pops up. The game plays it as now: 3, then 4–6, 7 with the ROAR and the screen shake, 8 while Zippy gives the crown back, then 1, the yawn (2) and the flop back to sleep.
