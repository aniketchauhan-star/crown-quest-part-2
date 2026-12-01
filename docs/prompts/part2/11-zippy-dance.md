# ChatGPT prompt: The crown-tower dance (sprite sheet)

The finale: a silly victory dance with a wobbly tower of three crowns on his head. The finale loops frames 1–8 to the music, one bar of music per loop, on the jungle background.

This sheet replaces Part 1's `zippy_dance` with new, funnier poses. Each frame keeps the job it has in the game, so keep the frame order. Step 11 of 11: the order is in [README.md](README.md).

## How to use it

1. Open ChatGPT (image generation must be available). Start a new chat.
2. Attach these pictures:
   - `docs/prompts/ref/zippy reference.png`: Zippy's face and colours.
   - `docs/prompts/ref/crown.png`: the game's crown, exactly.
3. Paste the prompt below and send it.
4. Download the image, save it as `art/zippy/dance.png` (make the folder if it isn't there), and tell Claude.

## The frames

The sheet is 1536 × 1024: 4 columns × 2 rows, frames numbered left to right, top row first.

| # | Pose | In the game |
|---|---|---|
| 1 | Wiggle | dance |
| 2 | Disco up | dance |
| 3 | Disco down | dance |
| 4 | Noodle arms | dance |
| 5 | Kick | dance |
| 6 | Clap | dance |
| 7 | Shuffle | dance |
| 8 | Ta-da | dance → back to 1 |

## The prompt (copy everything in the box)

```
Create ONE sprite sheet for a cartoon children's math game: the happy ending. Zippy the monkey has won all the crowns and dances a silly victory dance with a wobbly tower of three crowns on his head.

Zippy must be EXACTLY the same character as in the attached picture (zippy reference.png): the same face, orange-brown fur, cream face, hands, feet and tummy, big round ears, long curly tail and proportions, with the same bold dark-brown outline and soft cel shading with glossy highlights. Do not redesign him. In that picture he hangs by his tail; here he STANDS on his own two feet, his tail curling up behind him.

On his head is a tower of three crowns stacked on top of each other, each EXACTLY like the attached crown.png: shiny gold, five points topped with gold balls, three red oval gems with the biggest in the middle, and a gold band along the bottom. The bottom crown sits on his head between his ears; the top one is a little crooked. The tower leans a little with his dance but never falls, never covers his eyes, and is the same three crowns at the same size in every frame.

The mood is FUNNY: big, bouncy cartoon expressions and silly poses, like a Saturday-morning cartoon. Cute and silly, never scary, gross or rude. These are NEW poses: use the attached pictures only for how Zippy and the crown look, not for his pose.

Canvas and layout:
- Wide landscape image, 1536 × 1024, with a fully transparent background. If transparency is not possible, use one flat, solid, pure magenta (#FF00FF) background with no gradient or texture.
- 8 frames in a 4 × 2 grid: 4 equal columns and 2 equal rows, so each cell is 384 × 512. The frames go left to right, top row first: frames 1–4 in the top row, 5–8 in the bottom row.
- One Zippy per cell, centred, with at least 40 px of empty space around him. Nothing touches or crosses into the next cell.
- He stands on his feet. Draw an invisible floor line near the bottom of every cell, at the same height in every cell: in every frame at least one of his feet rests on that line.
- Zippy is the same size in all 8 frames. Draw him a little smaller than in zippy reference.png, so he and his crown tower fit in the cell with at least 40 px of empty space above the top crown.
- He faces the viewer. He is laughing or grinning in every frame.
- No text, numbers, labels, frame borders, grid lines, motion lines, music notes, sparkles, stars or shadows. No ground, no vine, no background. No other objects.

The 8 frames, left to right, top row first:
1. Wiggle: hands on his knees, knees bent, his bottom wiggling to one side, the crown tower leaning the other way.
2. Disco up: one arm pointing up at the sky, the other hand on his hip, hips pushed to the side.
3. Disco down: the same arm now pointing down across his body, the other hand still on his hip.
4. Noodle arms: both arms wiggling out to the sides like wobbly noodles, knees bent, tongue out.
5. Kick: standing on one foot, a high kick to the side, arms out for balance, the tower tilting.
6. Clap: both feet on the floor, knees bent, clapping, eyes squeezed shut, laughing.
7. Shuffle: one foot crossed in front of the other, arms swinging, a big laugh.
8. Ta-da: both feet planted, jazz hands, a big laugh, ready to start again from frame 1.

Before you finish, check: 8 separate frames in a 4 × 2 grid; the same Zippy at the same size in every frame; his feet on the same floor line in every frame; the tower of three crowns on his head in every frame, each crown exactly like crown.png; he is laughing or grinning in every frame; the background is transparent; there is no text and nothing else.
```

## If something goes wrong (follow-up messages for the same chat)

- **The crowns look different from crown.png, or there aren't three:**
  > Stack exactly three crowns on his head, each exactly like the attached crown.png (five gold points with gold balls, three red oval gems, a gold band). Keep the dance.
- **The crown tower falls off or changes between frames:**
  > Keep the same tower of three crowns on his head in all 8 frames. It may lean a little, but it never falls. Keep the dance.
- **He hangs from his tail instead of standing:**
  > He must stand on his own feet in every frame, not hang. His tail curls up behind him. Keep the poses and the crowns.
- **His feet jump up and down, or he changes size:**
  > Draw Zippy at the same size in all 8 frames, with his feet on the same floor line in every frame. Keep the poses.
- **The top crown is cut off by the cell:**
  > Draw Zippy a little smaller, the same size in every frame, so the whole crown tower fits in each cell with empty space above it. Keep the dance.
- **The background is not transparent:**
  > Make the background fully transparent, or one flat pure magenta (#FF00FF). Keep everything else the same.

## What happens next

Claude cuts it and lines the frames up on his feet, so he dances in place without sliding, and resizes the finale so his tower clears the "Mission Complete!" title.
