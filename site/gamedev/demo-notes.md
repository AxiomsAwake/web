# GameDev development demo

Development demo for internal testing. Visual quality, complete gameplay, device coverage and human acceptance remain in progress. Publishing this build is not stable-release approval.

Source: 95d46f830e7397db862f28190983376eb8c545e2

## Recent development changes

- fix: pack planet-reference.html in memory during public-bundle assembly
- ci: stage and pull locked studio-assets in verify-web workflow
- fix(ci): include root /learning/*.md files in verify-web sparse checkout
- fix(ci): include design/ and RTS review in verify-web sparse checkout and skip gdtoolkit subtest when absent
- refactor(multiscale): extract _apply_sculpt_edits in planet_field.gd for line limits
- fix(ci): keep root pins in non-cone sparse checkouts and fix verify-web pre-flight & doc links
- docs(composable-assemblies): update playtest story workflow link
- chore(exemptions): update living-world paths to studio/showcase/living_world
- fix(samples): read lock.addon.path in verify-samples.mjs
- Unify GameDev showcase runtime, multiscale planet capability, and :8770 internal portal
- research(graphics): compare CPU mesh paths and move the camera through a cached harbor
- docs(graphics): trace CPU presentation through the last browser context
