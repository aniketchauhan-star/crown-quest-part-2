# ChatGPT prompt: Zippy grabs the crown (sprite sheet)

Hugs the crown, plonks it on crooked, goes cross-eyed at it and shows off like a silly little king. After a right swap: Mine! (1) while the balance checks, Plonk! (2), Ooh! (3) with the sparkles, then Royal (4) while he waits, now and then pushing the crown back up (8). He celebrates with 5, 6 and 7, and waves Ta-ta! (6) as he swings away.

This sheet replaces Part 1's `zippy_crown` with new, funnier poses. Each frame keeps the job it has in the game, so keep the frame order. Step 4 of 11: the order is in [README.md](README.md).

## How to use it

1. Open ChatGPT (image generation must be available). Start a new chat for each Zippy sheet.
2. Attach these pictures:
   - `docs/prompts/ref/zippy hanging.png`: Zippy's look, his hang by the tail and his size.
   - `docs/prompts/ref/crown.png`: the game's crown, exactly.
3. Paste the prompt below and send it.
4. Download the image, save it as `art/zippy/crown.png` (make the folder if it isn't there), and tell Claude.

## The frames

The sheet is 1536 × 1024: 4 columns × 2 rows, frames numbered left to right, top row first.

| # | Pose | In the game |
|---|---|---|
| 1 | Mine! | holds it after the swap |
| 2 | Plonk! | puts it on |
| 3 | Ooh! | sparkle moment |
| 4 | Royal | idle while wearing it |
| 5 | Cheeky | celebrate |
| 6 | Ta-ta! | waves goodbye · celebrate |
| 7 | Ha ha! | laugh |
| 8 | Oops | now and then while idle |

## The prompt (copy everything in the box)

```
Create ONE sprite sheet for a cartoon children's math game: Zippy the monkey has just won a golden crown. He hugs it, plonks it on his head and shows off like a silly little king.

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
- The crown is the same size in every frame, about as wide as his head. In frame 1 he holds it in his hands, his fingers wrapped around it so it is clearly held, not floating. In frames 2 to 8 it is on his head, between his ears. It covers an eye only where a frame says so.
- No text, numbers, labels, frame borders, grid lines, motion lines, sparkles, stars or shadows. No vine, no balance, no monster, no background. No other objects.

The 8 frames, left to right, top row first:
1. Mine!: he hugs the crown up against his cheek with both hands, nuzzling it, eyes shining, a huge cheeky grin. The whole crown is clearly in his hands, beside his face.
2. Plonk!: he plonks the crown onto his head with both hands; it lands crooked, slipping down over one eye, and he grins.
3. Ooh!: the crown sits straight on his head; he looks up at it, a little cross-eyed with wonder, mouth a big round "O", hands clasped under his chin.
4. Royal: the crown on his head; chin up, nose in the air, eyes half closed, a smug little smile, one hand on his chest like a little king.
5. Cheeky: the crown on his head; double thumbs up, winking, his tongue sticking out.
6. Ta-ta!: the crown on his head; a fancy royal wave with one hand, little finger out, mouth open as if saying "ta-ta!".
7. Ha ha!: the crown on his head; laughing so hard that he holds his tummy with both hands, eyes squeezed shut, and the crown hops up a little off his head (a small gap between the crown and his head).
8. Oops: the crown has slid down over one eye; he pushes it back up with one finger, peeking out from under it with a sheepish grin.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same Zippy at the same size in every frame; the tail curl at the same height in every frame and nothing above it; the crown looks exactly like crown.png and is the same size in every frame; in frame 1 his hands really hold it; the background is transparent; there is no text and nothing else.
```

## If something goes wrong (follow-up messages for the same chat)

- **The crown looks different from crown.png:**
  > Make the crown exactly like the attached crown.png: five gold points with gold balls, three red oval gems with the biggest in the middle, and a gold band at the bottom. Keep everything else the same.
- **In frame 1 the crown floats, or his hands don't hold it:**
  > In frame 1, make his fingers wrap around the crown's band and points, hugging it against his cheek, so it is clearly held. Keep everything else the same.
- **The crown floats above his head, or covers both eyes:**
  > In frames 2 to 8, put the crown right on his head, between his ears. Only frames 2 and 8 have it slipping over one eye; elsewhere both eyes show. Keep the poses.
- **The crown changes size between frames:**
  > Draw the crown at the same size in all 8 frames, about as wide as his head. Keep the poses.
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

Claude cuts it, lines the frames up on the top of his tail, and measures where the crown is in frame 1 (the crown flies off the pan into his hands there) and where it sits on his head (for its sparkle). The game's moments stay the same, with the new poses.
