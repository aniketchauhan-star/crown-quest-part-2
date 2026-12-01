# ChatGPT prompt: Zippy hangs around (sprite sheet)

His everyday look: chilling from his tail like a hammock, blinking and chatting, with a giggle and a head scratch. On screen most of the game: Chilling (7) with a Blink (6) now and then, Chat (8) when he talks, Curious (3), Hee hee (4 with 6) after he sneaks back. His face in frame 7 is the one that peeks out from behind the tree.

This sheet replaces Part 1's `zippy_hold` with new, funnier poses. Each frame keeps the job it has in the game, so keep the frame order. Step 6 of 11: the order is in [README.md](README.md).

## How to use it

1. Open ChatGPT (image generation must be available). Start a new chat.
2. Attach these pictures:
   - `docs/prompts/ref/zippy hanging.png`: Zippy's look, his hang by the tail and his size.
3. Paste the prompt below and send it.
4. Download the image, save it as `art/zippy/hold.png` (make the folder if it isn't there), and tell Claude.

## The frames

The sheet is 1536 × 1024: 4 columns × 2 rows, frames numbered left to right, top row first.

| # | Pose | In the game |
|---|---|---|
| 1 | Head scratch | spare idle move |
| 2 | Big stretch | spare idle move |
| 3 | Curious | curious |
| 4 | Hee hee | giggle after sneaking back |
| 5 | Hello! | spare idle move |
| 6 | Blink | idle blink |
| 7 | Chilling | idle · peek from the tree |
| 8 | Chat | talking |

## The prompt (copy everything in the box)

```
Create ONE sprite sheet for a cartoon children's math game: Zippy the monkey hanging around from his tail, relaxed and cheeky, while he listens, talks and waits.

Zippy must be EXACTLY the same character as in the attached picture of him hanging by his tail (zippy hanging.png): the same face, orange-brown fur, cream face, hands, feet and tummy, big round ears with pink insides, long curly tail and proportions, with the same bold dark-brown outline and soft cel shading with glossy highlights. Do not redesign him. Only his pose and face change.

The mood is FUNNY: big, bouncy cartoon expressions and silly poses, like a Saturday-morning cartoon. Cute and silly, never scary, gross or rude. These are NEW poses: use the attached pictures only for how the characters look and how big they are, not for their poses.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows, so each cell is 384 × 512. The frames go left to right, top row first: frames 1–4 in the top row, 5–8 in the bottom row.
- One Zippy per cell, centred, with at least 40 px of empty space around him. Nothing touches or crosses into the next cell.
- In every frame Zippy hangs by his tail exactly like in zippy hanging.png: his tail rises from his back and curls like a question mark at the top centre of the cell, at the same height in every frame (do NOT draw the vine). His body hangs upright below it, head up. Nothing in the frame is higher than the top of that curl.
- Zippy is the same size in all 8 frames, and the same size as in zippy hanging.png: his head is the same size in every frame.
- He faces the viewer, turned slightly to the viewer's right.
- Frames 6, 7 and 8 are the same picture except for his eyes and mouth: the same body, arms, legs and tail, in the same place.
- No text, numbers, labels, frame borders, grid lines, motion lines, sparkles, stars or shadows. No vine, no balance, no monster, no background. No other objects.

The 8 frames, left to right, top row first:
1. Head scratch: he scratches the top of his head with one finger, looking up, puzzled, tongue poking out.
2. Big stretch: both arms stretched out wide to the sides, a huge yawn, eyes squeezed shut.
3. Curious: he leans forward, one hand cupped behind his ear, eyebrows up, mouth a small "o", looking to the viewer's right.
4. Hee hee: he giggles behind one hand, eyes squeezed shut, shoulders up, legs kicking.
5. Hello!: he waves at the viewer with a big, open-mouthed grin.
6. Blink: exactly like frame 7, but his eyes are closed in a happy blink.
7. Chilling: he hangs relaxed, one hand tucked behind his head, the other resting on his tummy, legs crossed at the ankles, as if lying in a hammock; eyes open, a calm, happy smile, mouth closed.
8. Chat: exactly like frame 7, but his mouth is open as if he is talking.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same Zippy at the same size in every frame; the tail curl at the same height in every frame and nothing above it; frames 6, 7 and 8 differ only in his eyes and mouth; the background is transparent; there is no text and nothing else.
```

## If something goes wrong (follow-up messages for the same chat)

- **Frames 6, 7 and 8 have different poses:**
  > Make frames 6 and 8 exact copies of frame 7, changing only his eyes (closed in 6) and his mouth (open in 8). Keep the other frames.
- **In frame 7 a hand covers his face:**
  > In frame 7, keep his whole face clear: one hand behind his head, the other on his tummy. Keep everything else the same.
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

Claude cuts it and re-measures his face for the peek from behind the tree. Because frames 6, 7 and 8 share one body, his blink and his talking no longer make him twitch. Frames 1, 2 and 5 are spare: Claude can add them to his idle (a scratch, a stretch, a wave) if you want him livelier.
