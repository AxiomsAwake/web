# Credits and research

**Direction and source material:** the repository owner, rmkn85, supplied the game brief, room choice and three reference photographs.

**New implementation:** original game code, procedural meshes, WebGL shaders, diagrams, interface, puzzle design and text were generated in ChatGPT for this project under the owner's direction. No claim is made that the owner manually authored the generated code, or that generated contributions necessarily qualify for copyright in every jurisdiction.

**Inspiration, not source assets:** *Crimson Room*, the point-and-click room escape game by Toshimitsu Takagi / Takagism. This project adopts the small-room observation → discovery → inventory → mechanism → escape loop. It is not a remake, sequel or affiliated product. No Crimson Room art, audio, character, dialogue, code or puzzle solution has been copied.

Research consulted 5 September 2026:

- [Crimson Room — overview](https://en.wikipedia.org/wiki/Crimson_Room): small-room first-person inspection, item discovery and escape-loop reference.
- [Crimson Room — MobyGames record](https://www.mobygames.com/game/84539/crimson-room/): reference-game context.
- [Create browser-based games — OpenAI](https://learn.chatgpt.com/use-cases/browser-games): the owner's requested workflow reference, emphasizing a defined plan, browser interaction tests and visual iteration.

## The Crispery Room and local assets

The family, story and rooms surrounding the fitted kitchen are fictional. The original cut-paper coast, orange trees, ceramics, family drawing, surface prints, interface and two souvenir postcards are drawn locally from project source. Web Audio produces the surf, swallows, footsteps, paper, pouring, kitchen sounds and oven bell. The game uses no music, recorded voices, stock art, downloaded fonts or remote textures.

Three.js 0.180.0, copyright 2010–2025 three.js authors, is distributed under the MIT licence. Both HTML entry points include the full upstream notice. AxiomsAwake/GameDev supplies the selected rendering, input, geometry, save, motion, assembly, room-rule, browser authoring and build components. The game runs without a CDN, account, backend or analytics. Playwright and its engines are used only during verification.

The original photographs are not embedded in the deliverable or publicly uploaded. New architectural dimensions and unseen surfaces are explicitly marked as assumptions in `docs/RECONSTRUCTION.md`.


## Kitchen chapter correction (version 2)
The owner clarified that only detachable clutter should be removed. The kitchen chapter restores cabinetry, countertops, appliances and attached lighting and replaces the previous abstract puzzle chain with original food-preparation, cooking, baking and serving puzzles. Cabinet/appliance interiors are invented. No photographed person or household clutter is reproduced.

## Modular delivery and Hearth House (3.1)
The six-room Hearth House and procedural wood/tile/stone/metal treatments are original synthetic project content, not unseen household reconstruction or stock assets. Shared geometry and packaging are maintained in AxiomsAwake/GameDev under the same source-specific private terms and selected by game-libs.lock.json. No new runtime CDN, telemetry or remote content service was added. Geometry export carries vertex colours, not a copy of game shaders or reference photographs.
