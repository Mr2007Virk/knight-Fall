import { TaskKind, MonsterKind } from "@/engine/arenaConfig";
export interface WizardFieldTask { kind: TaskKind; title: string; wizardLine: string; goalCount: number; actionHint: string; }
export interface GlobalQuickRiddle { id: string; question: string; options: [string, string, string]; answerIndex: number; mantraWord: string; }
export interface ArmorCodexEntry { slotIndex: number; armorName: string; heritageNote: string; perkSummary: string; monsterTarget: MonsterKind; monsterName: string; howToKill: string; }
export const WIZARD_TASKS: WizardFieldTask[] = [
  { kind: "traps", title: "Smash 3 Iron Bear Traps", wizardLine: "Scouts rigged this hall! Smash 3 bear traps with your blade before they snap shut.", goalCount: 3, actionHint: "Walk close and Left-Click / J to smash traps" },
  { kind: "braziers", title: "Ignite 3 Watch Braziers", wizardLine: "Shadow Raiders lurk in the dark! Strike 3 unlit braziers to flood the hall with fire.", goalCount: 3, actionHint: "Slash 3 dark braziers to light them" },
  { kind: "totems", title: "Shatter 3 War Totems", wizardLine: "Break all 3 cursed supply totems around the stone pillars to weaken the pack!", goalCount: 3, actionHint: "Slash all 3 glowing totems" },
  { kind: "hold_zone", title: "Hold the Beacon Ring", wizardLine: "Stand inside the golden beacon circle until it hits 100 percent charge!", goalCount: 100, actionHint: "Stay inside the golden ring to charge" }
];
export const QUICK_RIDDLES: GlobalQuickRiddle[] = [
  { id: "pit", question: "The more you dig and take away from me, the bigger I grow. What am I?", options: ["A Pit", "A Sword", "A Torch"], answerIndex: 0, mantraWord: "PIT" },
  { id: "map", question: "I have cities with no houses, forests with no trees, and rivers with no water. What am I?", options: ["A Shield", "A Map", "A Crown"], answerIndex: 1, mantraWord: "MAP" },
  { id: "shadow", question: "I follow every step you take in torchlight, yet vanish in total darkness. What am I?", options: ["Your Shadow", "Cold Wind", "Iron Armor"], answerIndex: 0, mantraWord: "SHADOW" },
  { id: "fire", question: "Feed me dry wood and I live; pour cold water on me and I die at once. What am I?", options: ["Stone Pillar", "Campfire", "Silver Coin"], answerIndex: 1, mantraWord: "FIRE" },
  { id: "steps", question: "The faster you run across the cavern floor, the more of me you leave behind. What am I?", options: ["Gold Rings", "Arrows", "Footsteps"], answerIndex: 2, mantraWord: "STEPS" },
  { id: "echo", question: "Call out to me in an empty vault and I answer back without a mouth. What am I?", options: ["An Echo", "A Padlock", "A War Helm"], answerIndex: 0, mantraWord: "ECHO" }
];
export const ARMOR_AND_BEAST_CODEX: ArmorCodexEntry[] = [
  { slotIndex: 0, armorName: "Khanda Broadsword", heritageNote: "Double-edged ancient Indian steel cleaver.", perkSummary: "+40pct wider slash arc and 2x flank crits.", monsterTarget: "stalker", monsterName: "Venom Stalker", howToKill: "Bait its lunge, Dodge-Roll (Space) sideways, and slash its exposed flank for 2x Crit damage." },
  { slotIndex: 1, armorName: "Kavacha Chestplate", heritageNote: "Forged royal lamellar war-cuirass.", perkSummary: "-30pct incoming monster hit damage.", monsterTarget: "raider", monsterName: "Shadow Raider", howToKill: "Fight cloaked raiders near lit Fire Braziers—torchlight breaks their stealth and slows them." },
  { slotIndex: 2, armorName: "Rajput Crowned Helm", heritageNote: "Crested war-helm with iron nasal guard.", perkSummary: "Unlocks floor seal hints and faster sprint.", monsterTarget: "juggernaut", monsterName: "Iron Juggernaut", howToKill: "Frontal armor blocks 50pct damage! Bait its charge into a Stone Pillar to stun it, or roll behind it." },
  { slotIndex: 3, armorName: "Mirror Aegis Shield", heritageNote: "Polished Dhal buckler inlaid with sun-gold.", perkSummary: "Full Holy Knight aura + shockwave on dodge.", monsterTarget: "boss", monsterName: "Sanctum Sovereign", howToKill: "Roll outside the red slam ring, then land 3 fast strikes while its heavy weapon is stuck in stone." }
];
export function dealRoomMission(seed: number, room: number) {
  const s = Math.abs(Math.floor(seed) + room * 131);
  return { task: WIZARD_TASKS[s % WIZARD_TASKS.length], riddle: QUICK_RIDDLES[(s + room * 17) % QUICK_RIDDLES.length], codex: ARMOR_AND_BEAST_CODEX[Math.min(3, Math.max(0, (room - 1) % 4))] };
}
