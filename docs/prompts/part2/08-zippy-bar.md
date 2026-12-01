# ChatGPT prompt: Zippy and the gold bar (sprite sheet)

Oof, it's heavy! Hugs it, squints at it like a jeweller, lifts it like a trophy, puts it down carefully. Oof! (1) as he catches a bar, then Hold (2); Reach down (6) and Careful… (7) to put it on the pan; Not this one (8) to hand back a wrong bar. 3, 4 and 5 are spares.

This sheet replaces Part 1's `zippy_bar` with new, funnier poses. Each frame keeps the job it has in the game, so keep the frame order. Step 8 of 11: the order is in [README.md](README.md).

## How to use it

1. Open ChatGPT (image generation must be available). Start a new chat.
2. Attach these pictures:
   - `docs/prompts/ref/zippy hanging.png`: Zippy's look, his hang by the tail and his size.
   - `docs/prompts/ref/gold bar.png`: the game's gold bar, exactly.
3. Paste the prompt below and send it.
4. Download the image, save it as `art/zippy/bar.png` (make the folder if it isn't there), and tell Claude.

## The frames

The sheet is 1536 × 1024: 4 columns × 2 rows, frames numbered left to right, top row first.

| # | Pose | In the game |
|---|---|---|
| 1 | Oof! | catch |
| 2 | Hold | hold |
| 3 | Talk | spare |
| 4 | Squint | spare |
| 5 | Champion | spare |
| 6 | Reach down | reaches to the pan |
| 7 | Careful… | puts it down |
| 8 | Not this one | hands back a wrong bar |

## The prompt (copy everything in the box)

```
Create ONE sprite sheet for a cartoon children's math game: Zippy the monkey holding a gold bar, with funny, bouncy expressions.

Zippy must be EXACTLY the same character as in the attached picture of him hanging by his tail (zippy hanging.png): the same face, orange-brown fur, cream face, hands, feet and tummy, big round ears with pink insides, long curly tail and proportions, with the same bold dark-brown outline and soft cel shading with glossy highlights. Do not redesign him. Only his pose and face change.

The gold bar must be EXACTLY the attached gold bar (gold bar.png): the same shiny gold trapezoid ingot with its big sloped front face, light top face, darker right end and dark outline. It is BLANK: no number, no letters, no marks, in every frame.

The most important rule: the bar's big front face must be fully visible in every frame, facing the viewer, with NOTHING over its middle. A number will be printed there later. Zippy holds the bar only by its two short ends: his fingers wrap round the left and right ends of the bar, and his thumbs may rest on the top face near the ends. No fingers, thumbs, paws, fur or shadows cover the middle of the front face.

The mood is FUNNY: big, bouncy cartoon expressions and silly poses, like a Saturday-morning cartoon. Cute and silly, never scary, gross or rude. These are NEW poses: use the attached pictures only for how the characters look and how big they are, not for their poses.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows, so each cell is 384 × 512. The frames go left to right, top row first: frames 1–4 in the top row, 5–8 in the bottom row.
- One Zippy per cell, centred, with at least 40 px of empty space around him. Nothing touches or crosses into the next cell.
- In every frame Zippy hangs by his tail exactly like in zippy hanging.png: his tail rises from his back and curls like a question mark at the top centre of the cell, at the same height in every frame (do NOT draw the vine). His body hangs upright below it, head up. Nothing in the frame is higher than the top of that curl.
- Zippy is the same size in all 8 frames, and the same size as in zippy hanging.png: his head is the same size in every frame.
- He faces the viewer, turned slightly to the viewer's right.
- The gold bar is the same size in every frame: a bit wider than his head. It never covers his face.
- No text, numbers, labels, frame borders, grid lines, motion lines, sparkles, stars or shadows. No vine, no balance, no monster, no background. No other objects.

The 8 frames, left to right, top row first:
1. Oof!: the bar has just landed in his hands and it's heavy: his arms dip, knees pull up, cheeks puffed out, eyes wide.
2. Hold: he holds the bar in front of his tummy by its two ends, a proud, happy grin, eyebrows up.
3. Talk: the same as frame 2, but his mouth is open as if he is talking.
4. Squint: he holds the bar out in front of him, tilts his head and squints at it like a jeweller, tongue poking out of the corner of his mouth.
5. Champion: he lifts the bar above his head with both arms like a trophy, a huge grin; his face is fully visible below it, and the bar stays lower than the top of his tail curl.
6. Reach down: he leans forward and down, arms stretched, holding the bar out below him by its two ends, tongue out in concentration.
7. Careful…: the bar low in front of him, his fingers just letting go, one eye shut, biting his lip.
8. Not this one: he holds the bar out to the side with both hands, as if handing it back, with an embarrassed grin and pink cheeks.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same Zippy at the same size in every frame; the tail curl at the same height in every frame and nothing above it; the bar looks exactly like gold bar.png, is the same size in every frame, and is blank; in every frame his hands hold the bar only by its two ends and the middle of its front face is completely clear; the background is transparent; there is no text and nothing else.
```

## If something goes wrong (follow-up messages for the same chat)

- **Fingers or paws cover the middle of the bar:**
  > In every frame, his hands hold the bar only by its two short ends. The middle of the bar's front face must be completely clear and facing the viewer. Keep the poses.
- **The bar has a number, letters or marks on it:**
  > Make the gold bar completely blank in every frame: no numbers, letters or marks. Keep everything else the same.
- **The bar looks different from gold bar.png, or changes size:**
  > Make the bar exactly like the attached gold bar.png, the same size in all 8 frames, a bit wider than his head. Keep the poses.
- **Zippy hangs upside down, or his tail is in the wrong place:**
  > In every frame, make him hang by his tail like in zippy hanging.png: the tail curls like a question mark at the top centre of the cell, his body upright below it, head up. Keep the poses.
- **Zippy looks different from the reference:**
  > Make Zippy look exactly like zippy hanging.png: the same face, ears, fur colours and outline. Keep the poses.
- **Zippy changes size between frames, or his tail moves up and down:**
  > Draw Zippy at the same size in all 8 frames, with his tail curl at the same height in every frame and nothing above it. Keep the poses.
- **The background is not transparent:**
  > Make the background fully transparent, or one flat pure magenta (#FF00FF). Keep everything else the same.

## What happens next

No hand measuring needed: the cutting tool finds the gold bar in each frame by its colour and measures it, so the bar's number lands on its front face and bars flying to and from his hands match.
