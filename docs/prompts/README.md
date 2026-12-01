# Prompts

The prompts that made the game's art sheets with ChatGPT, and the prompt the game was first built from.

| Prompt | Made |
|---|---|
| `ChatGPT-Asset-Sheet-Prompt.md` | `art/ui/elements.png`, the interface sheet |
| `ChatGPT-Zippy-Swap-Prompt.md` | `art/zippy/zippy swap.png` |
| `ChatGPT-Zippy-Bar-Prompt.md` | `art/zippy/zippy bar.png` |
| `ChatGPT-Zippy-Crown-Prompt.md` | `art/zippy/zippy crown..png` |
| `ChatGPT-Zippy-Scared-Crown-Prompt.md` | `art/zippy/zippy scared crown.png` |
| `ChatGPT-Zippy-Dance-Prompt.md` | `zippy dance.png`, the finale's dance (reference pictures to attach: `ref/`) |
| `ChatGPT-Title-Screen-Prompt.md` | the title screen, sharp, in 5 pictures: `art/ui/title background.png`, `title zippy.png`, `title sign.png`, `title grumble.png`, `title crown.png` |
| `Zippy-Crown-Quest-Build-Prompt.md` | the first build of the game (14 October 2026) |
| `part2/` | **Part 2's new character sheets** (1 December 2026): 11 prompts, in order, that give Grumble and Zippy new, funnier poses, starting with Grumble asleep on his back with his legs flopped open. The order, the pictures to attach and how the sheets come back into the game: `part2/README.md` |

The prompts above made Part 1's sheets, which Part 2 still uses until the `part2/` sheets are made. When a prompt says "this folder", it means where the pictures are now: `art/` and its folders (`art/zippy`, `art/props`, `art/ui`). To use a remade sheet, save it over the old one there, with the same name, and run `python3 tools/prepare_assets.py`.
