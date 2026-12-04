# Design: 60fps Canvas Arena & Wizard Mission Loop

- **Simulation (`src/engine/arenaSim.ts`):** Decouples 60fps physics, dodge-roll invulnerability frames, Aegis shockwaves, trap/brazier/totem/beacon props, and boss slam rings from React state.
- **Renderer (`src/components/GameCanvas.tsx`):** Renders beveled dungeon stone tiles, 4 flickering corner fire-braziers with radial light gradients, articulated warrior gear layers (`0..4` relics), and dual-camera Y/RY projection.
- **Tactical Progression (`src/stockpile/wizardMissions.ts`):** Maps Rooms 1-4 to Khanda Broadsword, Kavacha Chestplate, Rajput Crowned Helm, and Mirror Aegis Shield alongside monster counterplay tips.