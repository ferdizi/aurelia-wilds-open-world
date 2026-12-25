# Aurelia Wilds — Open World Explorer

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/ferdizi/aurelia-wilds-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/ferdizi/aurelia-wilds-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

A big, bright open world you cross on foot, on horseback, and by boat.
Follow the **golden route** from Sunpetal Meadow, through Emberbrook
Village and Whisperpine Forest, sail across Mirror Lake to the lighthouse,
and climb to the glowing **Aurelia Tower** that shines on the horizon from
the very first screen.

Entered in the make.fun open world bounty:
https://make.fun/bounty/best-open-world-game-20261224-0000

## The world

- **6 regions**: Sunpetal Meadow, Emberbrook Village, Whisperpine Forest,
  Mirror Lake, Amber Dunes and Aurelia Peaks, each announced as you enter.
- **8 labeled landmarks**: Trailhead camp, the village, the Old Windmill,
  the forest, the lake dock, the lighthouse, the Amber Oasis and the tower,
  every one with a name plate and a live distance readout.
- **A golden route ribbon** with marching chevrons runs the whole journey,
  mirrored on the always-on minimap and the full world map (press **M**).
- **3 quests** with a progress panel, a compass strip with a quest diamond,
  and an on-screen arrow pointing to your next goal.
- **Vehicles**: press **F** to ride a galloping horse on land or board a
  sailboat on Mirror Lake. **Space** jumps, hold it to glide.
- **Villagers** wander and talk in speech bubbles; press **E** to chat,
  light the **4 shrines** to heal, and collect **42 star shards**.
- **Living sky**: day cycle with sun, moon and stars, drifting clouds,
  passing rain showers, and the tower glowing on the horizon with a
  distance label so your goal is never lost.

## Controls

| Key | Action |
| --- | --- |
| WASD / Arrow keys | Move |
| Shift | Sprint / gallop |
| Space | Jump, hold to glide |
| F | Ride horse / board boat / dismount |
| E | Talk, light shrines, inspect landmarks |
| M | Full world map |
| N | Sound on / off |

## Running it

The game is static files with no build step and no network requests.
Serve the `game/` folder with any static server and open `index.html`
in desktop Chrome. `node main.ts` copies `game/` and `screenshots/` to
`MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json`.

## Source layout

- `game/src/world-map.js` — regions, landmarks, golden route, nature scatter
- `game/src/hero-controller.js` — the caped hero, movement, jump and glide
- `game/src/landmark-renderer.js` — tower, village, windmill, lighthouse, labels
- `game/src/quest-system.js` — quests, quest panel, toasts, confetti
- `game/src/minimap.js` — minimap, full map overlay, compass strip
- `game/src/weather-cycle.js` — sky, day cycle, clouds, rain, horizon tower
- `game/src/npc-villagers.js` — wandering villagers and speech bubbles
- `game/src/mount-and-boat.js` — horse, sailboat and vehicle speeds
- `game/src/audio-synth.js` — synthesized fanfares, chimes and ambient music
- `game/src/main.js` — game loop, input, HUD, screenshot poses

All art is drawn in code on a canvas; all sound is synthesized with
WebAudio. No external assets, fonts or libraries.
