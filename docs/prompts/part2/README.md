# Part 2's new character sheets

Part 2 was built on Part 1's character sheets, so Grumble and Zippy move exactly as they did in Part 1. These 11 ChatGPT prompts give them new, funnier poses for Part 2. The request (2026-12-01): Grumble sleeping in a funny way with his legs open, Zippy's poses changed too, a new sheet for the crown moments, every sheet different from Part 1.

**Every frame keeps the job it has in the game.** Frame 4 of Grumble's sleep is still his snore out, frame 1 of the crown sheet is still where the crown lands in Zippy's hands, frame 8 of the scared crown sheet is still where it jumps back to the pan from. Only the poses are new, so the game's timing, sounds and story stay as they are. When a sheet arrives, Claude re-measures the points that sheet needs (each prompt's "What happens next" says which).

The same prompts are on the **Crown Quest Pose Studio** page (https://claude.ai/artifact/G8Jc51r8v2LHxvUMeQsLoZ), with each sheet's frame plan drawn as its real grid, the pictures to attach (drag them into ChatGPT or copy them), copy buttons and a "Made it" tick per sheet. The page and these files come from one source, so they say the same thing.

## Status

All 11 were made on 2026-12-01 and are in the game (`art/grumble/`, `art/zippy/`; how they were cut and fitted, and their new sound effects: "Part 2's own character sheets" in `docs/DESIGN-NOTES.md`). What came back differently from the prompts, worth knowing if one is made again:
- The backgrounds are see-through as asked, but the characters are only 99 % opaque; the cutting tool makes them solid.
- The waking sheet came out about a tenth bigger than his others; the tool shrinks it (`scale` in `SHEETS`).
- Its frame 1 lies another way from the sleeping sheet's frame 1 (feet towards us), so the game never shows it: every wake starts with a jolt into frame 2.
- The dance is smaller than Part 1's (as the prompt asked, for the crown tower), so the finale shows it bigger.

## The order

| Step | Prompt | Replaces | Layout | Save as |
|---|---|---|---|---|
| 1 | [Grumble's funny sleep](01-grumble-sleep.md) | `grumble_sleep` | 1024 × 1536, 2 × 4 | `art/grumble/sleep.png` |
| 2 | [Grumble wakes up](02-grumble-wake.md) | `grumble_wake` | 1024 × 1536, 2 × 4 | `art/grumble/wake.png` |
| 3 | [Grumble's roar](03-grumble-roar.md) | `grumble_roar` | 1536 × 1024, 4 × 2 | `art/grumble/roar.png` |
| 4 | [Zippy grabs the crown](04-zippy-crown.md) | `zippy_crown` | 1536 × 1024, 4 × 2 | `art/zippy/crown.png` |
| 5 | [Caught with the crown](05-zippy-scared-crown.md) | `zippy_scared_crown` | 1536 × 1024, 4 × 2 | `art/zippy/scared-crown.png` |
| 6 | [Zippy hangs around](06-zippy-hold.md) | `zippy_hold` | 1536 × 1024, 4 × 2 | `art/zippy/hold.png` |
| 7 | [Zippy's swap](07-zippy-swap.md) | `zippy_swap` | 1536 × 1024, 4 × 2 | `art/zippy/swap.png` |
| 8 | [Zippy and the gold bar](08-zippy-bar.md) | `zippy_bar` | 1536 × 1024, 4 × 2 | `art/zippy/bar.png` |
| 9 | [Zippy laughs and cheers](09-zippy-laugh.md) | `zippy_laugh` | 1536 × 1024, 4 × 2 | `art/zippy/laugh.png` |
| 10 | [Zippy gets a fright](10-zippy-scared.md) | `zippy_scared` | 1536 × 1024, 4 × 2 | `art/zippy/scared.png` |
| 11 | [The crown-tower dance](11-zippy-dance.md) | `zippy_dance` | 1536 × 1024, 4 × 2 | `art/zippy/dance.png` |

- **Grumble first, in one ChatGPT chat**, 1 → 2 → 3, so he keeps one look and size. Sheets 1 and 2 go into the game together: waking up starts from the sleeping pose, and frame 1 of the wake sheet copies frame 1 of the sleep.
- **Each Zippy sheet stands alone**: a new chat each, any order. 4 and 5 are the crown moments; 6 is the pose he is in for most of the game.
- **Not remade:** Zippy's reach sheet (`zippy_reach`). Part 2 never shows it.

Grumble's sleep and wake sheets are 2 columns × 4 rows on a tall canvas, so each cell is wide and short (512 × 384) for a monster lying on his back. Every other sheet keeps the usual 4 × 2.

## The pictures to attach

In `docs/prompts/ref/`:

- `grumble reference.png`: frame 1 of Grumble's Part 1 roar sheet, cut out at sheet scale, for his look and size.
- `zippy hanging.png`: frame 2 of Zippy's Part 1 swap sheet, cut out at sheet scale, for his look, his hang by the tail and his size.
- `zippy reference.png` and `crown.png`: as before (Part 1's dance prompt).
- `gold bar.png`: the gold bar, Part 1's `art/props/number bricks.png`.

The two single frames are cut out on their own so ChatGPT copies how the characters look and how big they are without copying Part 1's poses. They came from Part 1's history (`git show f865940^:"art/grumble/when fail then monster roar .png"` and `…:"art/zippy/zippy swap.png"` in the `crown quest` folder).

## Bringing a sheet back

Save it as shown in the table and tell Claude. Then:

1. The cutting tool, `tools/prepare_assets.py`, learns the new file names and the 2 × 4 layout of Grumble's lying-down sheets, and cuts each sheet into its strip in `assets/` (Zippy lined up on the top of his tail, Grumble and the dance on their feet or body).
2. Claude re-measures what the sheet needs in `js/world.js`: Grumble's head, middle and shadow (sleep and wake), `PEEK` (hold), `SWAP` (swap), `CROWN_LIFT` and `CROWN_HEAD` (crown), `SCARED_CROWN` (scared crown); the gold bar is measured by the tool itself. Grumble moves a little to the right so his open legs show beside the tree.
3. The game is played through silently to check each moment still lands on its frame.

A sheet that hasn't been made yet keeps Part 1's poses, so the game works the whole way through.
