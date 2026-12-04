# Knight-Fall (v1.1) — Dual-Camera 2D Warrior Action-RPG

![Knight-Fall Banner](public/knight-fall-cover-16x9.png)

**Kiroween 2026 Hackathon — Primary Category: Costume Contest** | **License: MIT**

**Knight-Fall** is a browser-based 60fps 2D dark-fantasy warrior action-RPG where a **30-Polarity World-Shifter** synthesizes custom subterranean gauntlets, outfits your initiate piece-by-piece in **Ancient Indian Royal Armor**, and shatters every chosen modifier into its **`1.5x` polar opposite** when a floor-seal ritual fails.

## Key Features & Controls
- **Live Dual-Camera Toggle (`V` Key):** Switch mid-fight between **3/4 Westland Action View** and **90-deg Classic GTA Overhead View**.
- **Tactical Combat (`WASD` Move • `Left-Click / J` Cleave • `Space` Dodge-Roll • `M` Mute SFX):** Flank Venom Stalkers for `2x` crits, fight cloaked Shadow Raiders near lit Fire Braziers, and bait Iron Juggernauts into Stone Pillars for stuns!
- **Randomized Wizard Field Missions & Indian Royal Armor:** Smash traps, ignite watch braziers, shatter war totems, or charge beacons to unlock the **Khanda Broadsword**, **Kavacha Chestplate**, **Rajput Crowned Helm**, and **Mirror Aegis Shield**.
- **Zero-Key Offline Resilience + Live Groq Qwen 3 Proxy:** Runs 100% offline out of the box (`localStorage` + `0ms` stockpile JSON), and streams live `<1.5s` room omens via `/api/flavor` when `GROQ_API_KEY` is configured.

## How We Built Knight-Fall with Kiro (`/.kiro`)
1. **Foundation Steering (`.kiro/steering/` + `AGENTS.md`):** Enforced our `<5s` Costume Contest UI clarity rule, zero-key offline boot guardrails, and strict engine/UI separation across every session.
2. **Spec-Driven Engineering (`.kiro/specs/`):** Authored EARS `requirements.md`, `design.md`, and `tasks.md` specs for both `world-shift-and-inversion` and `dual-camera-warrior-arena` (`9/9` tasks completed).
3. **Zero-Credit Automated Agent Hooks (`.kiro/hooks/` + `npm run kiro:check`):** Configured Kiro 1.0 `PostFileSave` command hooks (`verify-world-matrix.json` & `typecheck-on-save.json`) and a zero-install local CLI harness (`scripts/kiro-harness.mjs`) to run our `fast-check` property-based test suite (`npm test`) and `tsc --noEmit` automatically while keeping production Next.js 100% free of runtime vendor lock-in.

## Quickstart (Zero API Keys Required)

    git clone https://github.com/Mr2007Virk/knight-Fall.git
    cd knight-Fall
    npm install
    npm run kiro:check
    npm run dev

Open **http://localhost:3000** and press **`V`** inside Room 1 to toggle camera perspectives live!