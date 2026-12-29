# Big Game Hunters · Companion
Version 1.0 — initial source snapshot: **v110 dev · Weight Class** (network protocol 162)
Game repository: https://github.com/oapk32/big-game-hunters
Pinned source at creation: 67b984461816769defc8186faf27cf0d8e1ccf83

## Start on Windows
1. Extract the entire ZIP into a new folder **outside** the existing game repository.
2. Install Node.js 24 or newer if it is not already installed.
3. Double-click `START-WINDOWS.bat`. The app opens at http://127.0.0.1:8765.
4. Leave the console open while using the companion. Close it to stop.

No npm installation, AI calls, game launcher modification or Git credentials needed for the current public game repository. If the browser opens too early, reload the page once. Use `START-OFFLINE.bat` to skip automatic network checks and retain the bundled snapshot. The companion is local-only; it is not yet a shared website or separately hosted Git repository.

## Three tools
- Developer dashboard: source version, entity counts, boss HP, difficulty multipliers, baseline class comparison, source change review and extraction warnings.
- Hunter's codex: search classes, talents, boss parts, crafting recipes, gear stats, materials, champion techniques, regions, mobs and difficulties.
- DPS laboratory: class/level, talents, refined gear, target and damage type, ability values, duration, uptime, crit and user-configurable action cadence, hit count and target count. Estimates direct damage, not actual combat recordings.

The starting snapshot indexes 21 classes, 23 boss definitions, 115 gear records, 453 talent records, 41 champion techniques, 10 maps and 6 small-monster definitions. Records can be incomplete when their logic is created dynamically.

## Updates
On startup and every five minutes while running, the companion checks the public GitHub `main/build.json`. The Refresh data button checks immediately. A changed SHA triggers download of `dev.html`, size/hash consistency checks, extraction, stat validation for all classes, and a version-diff report. A new snapshot is committed locally only after validation. If GitHub is inaccessible or extraction fails, the last working snapshot stays available.

The game repo is never written to. The companion does not install hooks, edit files, push commits, call Claude or spend AI usage. If Claude changes a supported declaration or adds compatible data, it can appear on the next refresh automatically. New mechanics that require new simulation logic are flagged by changed source fingerprints; they still need a companion adapter. Fingerprints detect changes, not their semantic meaning. The dashboard's review queue can include unrelated changes too.

The optional command `node refresh.cjs --file "C:\path\to\dev.html"` imports a local game build without altering it. `node test.cjs` runs the included checks. `node refresh.cjs --force` re-extracts the remote source.

## Accuracy and scope
- Core stats and many tooltip damage values are calculated with selected source-derived functions, plus explicitly recognized overrides. The source projection isn't the complete live game engine.
- DPS is a scenario estimate, particularly for pet/summon, combo, positioning, proc, resource, special talent, transformation, multiplayer, champion and weight mechanics. Paragon is not yet simulated. Runtime-only talents are labelled and not fully modeled. Legendary, set and other gear effects may be incomplete.
- Boss HP is the raw indexed definition, not necessarily every live encounter's final effective HP. Equipment and material drops are partial where references are runtime-generated.
- Initial extraction reports three unresolved runtime data updates; those are visible in the dashboard. No live leaderboard/player telemetry has been connected.
- Automated checks passed for all 21 stat profiles, rendering functions for all views, stat modifications, local HTTP endpoints and the local refresh pipeline. The environment had no working Chromium binary and no direct GitHub raw connection, so visual browser checks and end-to-end remote refresh are not verified here.
- No game art, textures, fonts or music are bundled; visual styling is original CSS inspired by the game's theme. The companion is intended for private use.

## Source layout
`server.cjs` local API and static web server; `extract.cjs` source projection; `refresh.cjs` refresh/diff logic; `data/` baseline snapshot and projected stat engine; `public/` interface; `test.cjs` regression checks.

## Mobile player portal (GitHub Pages)
The companion repository is independent of the game. The public website includes the codex and browser-native DPS calculator; the developer dashboard runs locally using the Windows launchers above. No account data, private telemetry or dashboard review data are deployed. Source code is public just like the original game repository.

Enable Pages in the companion repository Settings → Pages → Build and deployment → Source → GitHub Actions. The included workflow deploys on pushes to main, manually, and roughly every two hours. It reads the public game manifest and validates new snapshots before publishing; cached validated snapshots survive intermittent refresh failures. GitHub may delay scheduled runs. The Reload data button reloads the published snapshot, not the live game source.
