# Qwen4-35B-A3B building 3D scenes on an 8 GB GPU

One local model, different agent harnesses and settings. All scene code was written by the model (Qwen4-35B-A3B UD-Q4_K_XL, served by Strata on an RTX 4060 Ti 8 GB, 256K context, vision on CPU, MTP). The model looked at screenshots of its own page while working.

## Voxel castle, same short prompt

![Castles overview](images/castles-overview.png)
![Gate close-up](images/castles-gate.png)

| # | Setup | Time | Output tokens | tok/s | Scene |
|---|---|---|---|---|---|
| 1 | Claude Code, 3K reasoning cap | 47.9 min | 108K | 62.5 | [open](https://mat773962-design.github.io/qwen-8gb-scenes/scenes/1-claude-code/) |
| 2 | DeepSeek Harness, 3K cap | 20.8 min | 51K | 59.3 | [open](https://mat773962-design.github.io/qwen-8gb-scenes/scenes/2-deepseek-harness/) |
| 3 | OpenCode, no cap (64K ctx) | 17.7 min | 47K | 60.1 | [open](https://mat773962-design.github.io/qwen-8gb-scenes/scenes/3-opencode-no-cap/) |
| 4 | OpenCode + "act fast" rules, effort low | 11.5 min | 34K | 64.3 | [open](https://mat773962-design.github.io/qwen-8gb-scenes/scenes/4-opencode-act-fast/) |
| 5 | OpenCode + "quality first" rules, effort low | 24.8 min | 67K | 59.8 | [open](https://mat773962-design.github.io/qwen-8gb-scenes/scenes/5-opencode-quality-low/) |
| 6 | OpenCode + "quality first" rules, effort high | 28.5 min | 72K | 60.3 | [open](https://mat773962-design.github.io/qwen-8gb-scenes/scenes/6-opencode-quality-high/) |

The rules mattered more than the effort level: dropping "act fast" and asking for two polish passes took reasoning from 13K to 42K tokens, while effort high added only about 10% more.

## Galleon at sea, detailed 45-point spec

![Galleon](images/galleon-hours-and-views.png)

OpenCode, "quality first" rules, effort high: 84 min, 234K output tokens (166K reasoning), 57.9 tok/s, 20 JS files (~2,300 lines), no page errors, 49 self-checked screenshots, peak context 228K with one auto-compaction. [Open the scene](https://mat773962-design.github.io/qwen-8gb-scenes/scenes/7-galleon-detailed-spec/).

Scoring only what is visible in screenshots: 32 points met, 6 partial (flat sails, blobby clouds, floating dolphins, dark hull at night, barely visible stern details, no sun disc), 7 not verified.

## Running a scene

Click a scene link above to run it in the browser (GitHub Pages), or download `scenes/<name>/index.html` and open it locally. Each one is a single self-contained file. `src/` holds the code as the model wrote it; to run that version, put three.js r187 (`three.module.js`, `three.core.js`, `OrbitControls.js`) in a `lib/` folder next to it and serve it over HTTP.

## Engine and KV cache battery

[Basalt-Ada vs Strata, q4_0 vs k8v4](battery/): math, logic, coding and needle-in-a-haystack up to ~256K, with speeds on the same 8 GB card.

## Prompts and rules

- [Castle prompt](prompts/castle-prompt.md)
- [Galleon spec (Spanish original)](prompts/galleon-spec.es.md)
- [OpenCode "quality first" rules (Spanish)](rules/AGENTS.quality-first.es.md)

## Caveats

- One run per setup, and setups were not perfectly identical (later runs used Strata 0.1.76; screenshot tool differed between harnesses).
- The galleon run was restarted once by a loop watchdog (false alarm).
- A cloud AI assistant helped with the test scripts, screenshots, packaging and this write-up. The single-file packaging only rewrites import paths and adds a loading banner.
- Three.js is MIT licensed, (c) three.js authors.
