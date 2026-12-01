# ChatGPT prompt: Caught with the crown (sprite sheet)

Busted! Hides it behind his back, wears it as a helmet, flings it up at the ROAR, hands it back. After a wrong swap: Busted! (1) as the crown lands in his hands; he fidgets (2, 3, 6, 4) while the alarm rings, hides under it (5) as Grumble gets up, jumps at the ROAR (7), then says Sorry! (8) and the crown jumps out of his hands back onto the pan.

This sheet replaces Part 1's `zippy_scared_crown` with new, funnier poses. Each frame keeps the job it has in the game, so keep the frame order. Step 5 of 11: the order is in [README.md](README.md).

## How to use it

1. Open ChatGPT (image generation must be available). Start a new chat.
2. Attach these pictures:
   - `docs/prompts/ref/zippy hanging.png`: Zippy's look, his hang by the tail and his size.
   - `docs/prompts/ref/crown.png`: the game's crown, exactly.
3. Paste the prompt below and send it.
4. Download the image, save it as `art/zippy/scared-crown.png` (make the folder if it isn't there), and tell Claude.

## The frames

The sheet is 1536 × 1024: 4 columns × 2 rows, frames numbered left to right, top row first.

| # | Pose | In the game |
|---|---|---|
| 1 | Busted! | the crown lands in his hands |
| 2 | Eek grin | while the alarm rings |
| 3 | Who, me? | while the alarm rings |
| 4 | Shaky knees | while the alarm rings |
| 5 | Helmet | Grumble gets up |
| 6 | Gulp | while the alarm rings |
| 7 | YIKES! | the ROAR |
| 8 | Sorry! | gives it back: the crown jumps to the pan |

## The prompt (copy everything in the box)

```
Create ONE sprite sheet for a cartoon children's math game: Zippy the monkey is caught holding a golden crown after a wrong swap. An alarm rings, and a sleepy monster wakes up and roars. Zippy panics in funny ways, then hands the crown back. It is a cartoon "uh-oh", never really frightening.

Zippy must be EXACTLY the same character as in the attached picture of him hanging by his tail (zippy hanging.png): the same face, orange-brown fur, cream face, hands, feet and tummy, big round ears with pink insides, long curly tail and proportions, with the same bold dark-brown outline and soft cel shading with glossy highlights. Do not redesign him. Only his pose and face change.

The crown must be EXACTLY the attached crown (crown.png): shiny gold, five points each topped with a gold ball, three red oval gems on the front (the middle gem is the biggest) and a gold band along the bottom. Same shape, colours and gems in every frame. Do not add or change anything on it.

The mood is FUNNY: big, bouncy cartoon expressions and silly poses, like a Saturday-morning cartoon. Cute and silly, never scary, gross or rude. These are NEW poses: use the attached pictures only for how the characters look and how big they are, not for their poses.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows, so each cell is 384 × 512. The frames go left to right, top row first: frames 1–4 in the top row, 5–8 in the bottom row.
- One Zippy per cell, centred, with at least 40 px of empty space around him. Nothing touches or crosses into the next cell.
- In every frame Zippy hangs by his tail exactly like in zippy hanging.png: his tail rises from his back and curls like a question mark at the top centre of the cell, at the same height in every frame (do NOT draw the vine). His body hangs upright below it, head up. Nothing in the frame is higher than the top of that curl.
- Zippy is the same size in all 8 frames, and the same size as in zippy hanging.png: his head is the same size in every frame.
- He faces the viewer, turned slightly to the viewer's right.
- The crown is the same size in every frame, about as wide as his head. He really holds it with his hands (fingers wrapped around its band or points) in every frame except frame 5, where he wears it pulled down over his eyes. In frames 1 and 8 the whole crown is clearly visible in his hands.
- No text, numbers, labels, frame borders, grid lines, motion lines, sparkles, stars or shadows (only the one small sweat drop in frame 2). No vine, no balance, no monster, no background. No other objects.

The 8 frames, left to right, top row first:
1. Busted!: he freezes, hugging the crown to his chest with both hands, eyes popping wide, mouth a tiny "o", every hair of his fur standing on end.
2. Eek grin: he squeezes the crown tight against his chest with a huge, nervous, clenched-teeth grin, eyebrows high, one small blue sweat drop flying off his head.
3. Who, me?: he hides the crown behind his back (its top peeks out beside him), looks away with an innocent face, lips pursed as if whistling.
4. Shaky knees: he clutches the crown in both trembling hands, knees knocked together, teeth chattering.
5. Helmet: he pulls the crown down over his head like a helmet, down to his nose, so only his nose and wobbly mouth show beneath it.
6. Gulp: he hugs the crown, eyes rolled up nervously, a big gulp in his throat, cheeks blushing.
7. YIKES!: a jolt of fright: he flings the crown up above his head in both hands (still lower than the top of his tail curl), eyes squeezed shut, mouth wide open, his ears and fur blown back as if by a gust of wind.
8. Sorry!: he holds the crown out in front of him with both hands, as if giving it back, with a big embarrassed toothy grin and one eye squeezed shut.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same Zippy at the same size in every frame; the tail curl at the same height in every frame and nothing above it; the crown looks exactly like crown.png and is the same size in every frame; his hands really hold it in every frame except frame 5; the background is transparent; there is no text and nothing else.
```

## If something goes wrong (follow-up messages for the same chat)

- **The crown looks different from crown.png:**
  > Make the crown exactly like the attached crown.png: five gold points with gold balls, three red oval gems with the biggest in the middle, and a gold band at the bottom. Keep everything else the same.
- **The crown floats, or his hands don't hold it:**
  > In every frame except frame 5, make his fingers wrap around the crown's band or points so he is clearly holding it. Keep everything else the same.
- **In frame 3 the crown can't be seen at all:**
  > In frame 3, let the top of the crown peek out from behind his back, beside his body. Keep everything else the same.
- **The crown changes size between frames:**
  > Draw the crown at the same size in all 8 frames, about as wide as his head. Keep the poses.
- **He looks too frightened or sad:**
  > Make his scared faces funny and cute, like a cartoon "uh-oh". Keep the poses and the crown.
- **Zippy hangs upside down, or his tail is in the wrong place:**
  > In every frame, make him hang by his tail like in zippy hanging.png: the tail curls like a question mark at the top centre of the cell, his body upright below it, head up. Keep the poses.
- **Zippy looks different from the reference:**
  > Make Zippy look exactly like zippy hanging.png: the same face, ears, fur colours and outline. Keep the poses.
- **Zippy changes size between frames, or his tail moves up and down:**
  > Draw Zippy at the same size in all 8 frames, with his tail curl at the same height in every frame and nothing above it. Keep the poses.
- **The background is not transparent:**
  > Make the background fully transparent, or one flat pure magenta (#FF00FF). Keep everything else the same.

## What happens next

Claude cuts it and measures where the crown is in every frame (SCARED_CROWN in js/world.js), so the crown lands in his hands in frame 1 and jumps back to the pan from his hands in frame 8. Every moment keeps its frame.
