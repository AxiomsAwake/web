# GameDev development demo

Development demo for internal testing. Visual quality, complete gameplay, device coverage and human acceptance remain in progress. Publishing this build is not stable-release approval.

Source: a36fad3bf56fca70525099ac1d1d494b1a5f3ef1

## Recent development changes

- ci: import Studio resources before sequential gl_compatibility render tests
- fix: isolate Xvfb env in render tests, allow inline SVG favicon, extract showcase GDScript helpers
- feat: overhaul planet, workbench viewport, living world reload, explosions res, UI hygiene guards, and research sites
- Teach whole-interface design through real decisions, visual studies and independent critique
- fix: pack planet-reference.html in memory during public-bundle assembly
- ci: stage and pull locked studio-assets in verify-web workflow
- fix(ci): include root /learning/*.md files in verify-web sparse checkout
- fix(ci): include design/ and RTS review in verify-web sparse checkout and skip gdtoolkit subtest when absent
- refactor(multiscale): extract _apply_sculpt_edits in planet_field.gd for line limits
- fix(ci): keep root pins in non-cone sparse checkouts and fix verify-web pre-flight & doc links
- docs(composable-assemblies): update playtest story workflow link
- chore(exemptions): update living-world paths to studio/showcase/living_world
