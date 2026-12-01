# ChatGPT prompt: Zippy gets a fright (sprite sheet)

Yikes!, peek-a-boo through his fingers, curled into a ball, tiptoeing away in mid-air. Yikes! (1) as the crown jumps out of his hands back to the pan; then he hides (3 and 7 in turn) as he swings away. The others are spares.

This sheet replaces Part 1's `zippy_scared` with new, funnier poses. Each frame keeps the job it has in the game, so keep the frame order. Step 10 of 11: the order is in [README.md](README.md).

## How to use it

1. Open ChatGPT (image generation must be available). Start a new chat.
2. Attach these pictures:
   - `docs/prompts/ref/zippy hanging.png`: Zippy's look, his hang by the tail and his size.
3. Paste the prompt below and send it.
4. Download the image, save it as `art/zippy/scared.png` (make the folder if it isn't there), and tell Claude.

## The frames

The sheet is 1536 × 1024: 4 columns × 2 rows, frames numbered left to right, top row first.

| # | Pose | In the game |
|---|---|---|
| 1 | Yikes! | the crown jumps back |
| 2 | Gritted teeth | spare |
| 3 | Peek-a-boo | hides as he swings away |
| 4 | Shaky | spare |
| 5 | Oops | spare |
| 6 | Tiptoe | spare |
| 7 | Curl up | hides as he swings away |
| 8 | Phew | spare |

## The prompt (copy everything in the box)

```
Create ONE sprite sheet for a cartoon children's math game: Zippy the monkey gets a fright from a roaring monster and hides as he swings away. It is a cartoon "uh-oh", funny and cute, never really frightening.

Zippy must be EXACTLY the same character as in the attached picture of him hanging by his tail (zippy hanging.png): the same face, orange-brown fur, cream face, hands, feet and tummy, big round ears with pink insides, long curly tail and proportions, with the same bold dark-brown outline and soft cel shading with glossy highlights. Do not redesign him. Only his pose and face change.

The mood is FUNNY: big, bouncy cartoon expressions and silly poses, like a Saturday-morning cartoon. Cute and silly, never scary, gross or rude. These are NEW poses: use the attached pictures only for how the characters look and how big they are, not for their poses.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows, so each cell is 384 × 512. The frames go left to right, top row first: frames 1–4 in the top row, 5–8 in the bottom row.
- One Zippy per cell, centred, with at least 40 px of empty space around him. Nothing touches or crosses into the next cell.
- In every frame Zippy hangs by his tail exactly like in zippy hanging.png: his tail rises from his back and curls like a question mark at the top centre of the cell, at the same height in every frame (do NOT draw the vine). His body hangs upright below it, head up. Nothing in the frame is higher than the top of that curl.
- Zippy is the same size in all 8 frames, and the same size as in zippy hanging.png: his head is the same size in every frame.
- He faces the viewer, turned slightly to the viewer's right.
- No text, numbers, labels, frame borders, grid lines, motion lines, sparkles, stars or shadows (only the one small sweat drop in frame 4). No vine, no balance, no monster, no background. No other objects.

The 8 frames, left to right, top row first:
1. Yikes!: he jolts with fright: eyes popping wide, mouth open in a yell, arms and legs flung out stiff, fur standing on end.
2. Gritted teeth: he hugs himself with a nervous, toothy grimace, knees together.
3. Peek-a-boo: he covers his eyes with both hands and peeks out between his fingers with one eye.
4. Shaky: knees knocking, teeth chattering, one small blue sweat drop.
5. Oops: he slaps one hand over his mouth, eyes wide, cheeks pink.
6. Tiptoe: he pulls up his legs and tiptoes in the air as if sneaking away, a finger on his lips, eyes looking sideways.
7. Curl up: he curls up into a ball, hugging his knees, eyes squeezed shut, only his face, ears and tail showing.
8. Phew: he wipes his forehead with the back of his hand, eyes closed, a relieved, crooked grin.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same Zippy at the same size in every frame; the tail curl at the same height in every frame and nothing above it; the background is transparent; there is no text and nothing else.
```

## If something goes wrong (follow-up messages for the same chat)

- **He looks too frightened or sad:**
  > Make his scared faces funny and cute, like a cartoon "uh-oh". Keep the poses.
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

Claude cuts it and lines the frames up on the top of his tail. Every moment keeps its frames.
