import { TAG_BY_ID } from "@/stockpile/preferences30";

export type DemonSpecies = "betal" | "rakshasa" | "naga" | "garuda" | "yaksha" | "asura_fiend";
export type HazardStyle = "inferno" | "frost" | "flood" | "gale" | "quake" | "void";
export type DemonBias = "balanced" | "betal_pack" | "rakshasa_pack" | "naga_pack" | "asura_guard";
export type KnightBuildStyle = "aegis_tank" | "khanda_berserker" | "shockwave_sage" | "crit_lancer" | "swift_ranger" | "battle_healer";

export const ALL_SIX_DEMONS: DemonSpecies[] = [
  "betal",
  "rakshasa",
  "naga",
  "garuda",
  "yaksha",
  "asura_fiend"
];

export const DEMON_SPECIES_META: Record<DemonSpecies, {
  name: string;
  role: string;
  spritePath: string;
  auraColor: string;
  slashColor: string;
  hp: number;
  speed: number;
  dmg: number;
  radius: number;
}> = {
  betal: {
    name: "Winged Betal",
    role: "Ash-grey corpse spirit with torn bat-wings",
    spritePath: "/sprites/demon_betal.png",
    auraColor: "#22d3ee",
    slashColor: "#67e8f9",
    hp: 108,
    speed: 124,
    dmg: 13,
    radius: 18
  },
  rakshasa: {
    name: "Horned Rakshasa",
    role: "Crimson boar-tusked cannibal war-demon",
    spritePath: "/sprites/demon_rakshasa.png",
    auraColor: "#ef4444",
    slashColor: "#fb923c",
    hp: 148,
    speed: 90,
    dmg: 18,
    radius: 22
  },
  naga: {
    name: "Patala Naga",
    role: "Cobra-hooded emerald serpent blade-striker",
    spritePath: "/sprites/demon_naga.png",
    auraColor: "#10b981",
    slashColor: "#34d399",
    hp: 122,
    speed: 110,
    dmg: 15,
    radius: 19
  },
  garuda: {
    name: "Storm Garuda",
    role: "Golden-winged celestial raptor warrior",
    spritePath: "/sprites/demon_garuda.png",
    auraColor: "#f59e0b",
    slashColor: "#fde047",
    hp: 114,
    speed: 130,
    dmg: 14,
    radius: 19
  },
  yaksha: {
    name: "Gilded Yaksha",
    role: "Ancient temple sandstone-and-gold mace golem",
    spritePath: "/sprites/demon_yaksha.png",
    auraColor: "#d97706",
    slashColor: "#fbbf24",
    hp: 164,
    speed: 78,
    dmg: 20,
    radius: 23
  },
  asura_fiend: {
    name: "Four-Armed Asura",
    role: "Obsidian magma-cracked 4-armed scimitar fiend",
    spritePath: "/sprites/demon_asura_fiend.png",
    auraColor: "#f97316",
    slashColor: "#fb7185",
    hp: 154,
    speed: 96,
    dmg: 19,
    radius: 22
  }
};

export interface WorldVisualAndCombatTheme {
  worldLabel: string;
  subLabel: string;
  isOppositeWorld: boolean;
  difficultyMult: number;
  stoneBase: string;
  stoneLight: string;
  stoneDark: string;
  wallMortar: string;
  rugPrimary: string;
  rugBorder: string;
  mandalaStroke: string;
  torchGlowRgba: string;
  torchCore: string;
  knightPlume: string;
  knightCape: string;
  knightPlateLight: string;
  knightPlateTrim: string;
  knightShieldFace: string;
  knightBuild: KnightBuildStyle;
  footmanTurban: string;
  footmanGambeson: string;
  footmanShield: string;
  betalSkin: string;
  betalWing: string;
  rakshasaSkin: string;
  rakshasaArmor: string;
  bossPlate: string;
  bossPlume: string;
  hazard: HazardStyle;
  demonBias: DemonBias;
  preferredDemons: DemonSpecies[];
  playerSpeedMult: number;
  playerDmgMult: number;
  playerArmorMult: number;
  healOnClear: number;
  activeTagLabels: string[];
}

export function resolveWorldTheme(activeTagIds: string[], isInverted: boolean): WorldVisualAndCombatTheme {
  const set = new Set(activeTagIds);
  const labels = activeTagIds.map((id) => TAG_BY_ID[id]?.label).filter((x): x is string => Boolean(x));

  let worldLabel = isInverted ? "Shattered Opposite-Realm Bastion" : "Royal Sandstone Spirit Fort";
  let stoneBase = "#9a6b4c"; let stoneLight = "#b38260"; let stoneDark = "#5c3a24"; let wallMortar = "#3d2416";
  let rugPrimary = "#881337"; let rugBorder = "#d97706"; let mandalaStroke = "rgba(120, 68, 38, 0.55)";
  let torchGlowRgba = "rgba(251, 146, 60, 0.34)"; let torchCore = "#f59e0b";

  if (set.has("mood_haunting") || set.has("haunting")) {
    worldLabel = isInverted ? "Inverted Crypt of Dread" : "Haunting Moon-Slate Fort";
    stoneBase = "#475569"; stoneLight = "#64748b"; stoneDark = "#1e293b"; wallMortar = "#0f172a";
    rugPrimary = "#4c1d95"; rugBorder = "#a78bfa"; mandalaStroke = "rgba(167, 139, 250, 0.35)";
    torchGlowRgba = "rgba(139, 92, 246, 0.30)"; torchCore = "#c084fc";
  } else if (set.has("mood_radiant") || set.has("surya_radiant")) {
    worldLabel = isInverted ? "Scorched Solar Garrison" : "Radiant Surya Citadel";
    stoneBase = "#b88358"; stoneLight = "#cfa074"; stoneDark = "#784c2a"; wallMortar = "#4a2c15";
    rugPrimary = "#9f1239"; rugBorder = "#fbbf24"; torchCore = "#fde047";
  } else if (set.has("mood_abyssal") || set.has("abyssal_shadow")) {
    worldLabel = isInverted ? "Abyssal Patala Black-Keep" : "Deep Obsidian Garrison";
    stoneBase = "#334155"; stoneLight = "#475569"; stoneDark = "#0f172a"; wallMortar = "#020617";
    rugPrimary = "#1e3a8a"; rugBorder = "#38bdf8"; torchGlowRgba = "rgba(56, 189, 248, 0.28)"; torchCore = "#38bdf8";
  }

  let hazard: HazardStyle = "inferno";
  if (set.has("elem_frost") || set.has("himalayan_frost")) { hazard = "frost"; torchCore = "#7dd3fc"; }
  else if (set.has("elem_agni") || set.has("agni_inferno")) { hazard = "inferno"; torchCore = "#f97316"; }
  else if (set.has("elem_jala")) { hazard = "flood"; torchCore = "#38bdf8"; }
  else if (set.has("elem_marut")) { hazard = "gale"; torchCore = "#a3e635"; }
  else if (set.has("elem_bhumi") || set.has("ashen_desert")) { hazard = "quake"; torchCore = "#d97706"; }
  else if (set.has("elem_akasha") || set.has("toxic_mire")) { hazard = "void"; torchCore = "#e879f9"; }

  let knightBuild: KnightBuildStyle = "khanda_berserker";
  let knightPlume = "#be123c"; let knightCape = "#881337"; let knightPlateLight = "#e2e8f0";
  let knightPlateTrim = "#f59e0b"; let knightShieldFace = "#475569";
  let playerSpeedMult = 1.0; let playerDmgMult = 1.0; let playerArmorMult = 1.0; let healOnClear = 28;

  if (set.has("build_aegis") || set.has("heavy_warden")) {
    knightBuild = "aegis_tank"; knightPlume = "#1d4ed8"; knightCape = "#1e3a8a";
    playerArmorMult = isInverted ? 0.9 : 0.72;
  } else if (set.has("build_khadga") || set.has("pure_iron")) {
    knightBuild = "khanda_berserker"; playerDmgMult = isInverted ? 0.94 : 1.22;
  } else if (set.has("build_mantra") || set.has("arcane_mystic")) {
    knightBuild = "shockwave_sage"; knightPlume = "#7e22ce"; knightCape = "#581c87";
  } else if (set.has("build_shadow") || set.has("swift_striker")) {
    knightBuild = "swift_ranger"; knightPlume = "#0ea5e9"; playerSpeedMult = isInverted ? 0.94 : 1.18;
  } else if (set.has("build_prana")) {
    knightBuild = "battle_healer"; healOnClear = isInverted ? 18 : 46;
  }

  if (isInverted) {
    stoneBase = "#4a1d28"; stoneLight = "#6b2837"; stoneDark = "#260b12"; wallMortar = "#140509";
    torchGlowRgba = "rgba(225, 29, 72, 0.36)";
  }

  const preferredDemons: DemonSpecies[] = [];
  if (set.has("beast_pisacha") || set.has("betal_crypts") || set.has("pishacha_grounds")) preferredDemons.push("betal");
  if (set.has("beast_rakshasa") || set.has("rakshasa_keep")) preferredDemons.push("rakshasa");
  if (set.has("beast_naga") || set.has("naga_caverns")) preferredDemons.push("naga");
  if (set.has("beast_garuda")) preferredDemons.push("garuda");
  if (set.has("beast_yaksha") || set.has("yaksha_vaults")) preferredDemons.push("yaksha");
  if (set.has("beast_asura") || set.has("asura_arena")) preferredDemons.push("asura_fiend");

  if (preferredDemons.length === 0) {
    preferredDemons.push(...ALL_SIX_DEMONS);
  } else {
    for (const sp of ALL_SIX_DEMONS) {
      if (!preferredDemons.includes(sp)) preferredDemons.push(sp);
    }
  }

  const demonBias: DemonBias =
    preferredDemons[0] === "betal" ? "betal_pack" :
    preferredDemons[0] === "rakshasa" ? "rakshasa_pack" :
    preferredDemons[0] === "naga" ? "naga_pack" : "balanced";

  const subLabel = labels.length > 0
    ? `${isInverted ? "OPPOSITE REALM (1.5x): " : "Active Resonance: "}${labels.slice(0, 5).join(" • ")}`
    : isInverted ? "OPPOSITE REALM (1.5x HOSTILE) — 6 Mythic Demon Lineages" : "Royal Spirit Fort — 6 Mythic Demon Lineages";

  return {
    worldLabel, subLabel, isOppositeWorld: isInverted, difficultyMult: isInverted ? 1.45 : 1.0,
    stoneBase, stoneLight, stoneDark, wallMortar, rugPrimary, rugBorder, mandalaStroke,
    torchGlowRgba, torchCore, knightPlume, knightCape, knightPlateLight, knightPlateTrim, knightShieldFace,
    knightBuild,
    footmanTurban: isInverted ? "#4c0519" : "#7c2d12",
    footmanGambeson: isInverted ? "#571b27" : "#785c44",
    footmanShield: isInverted ? "#881337" : "#6b4f3a",
    betalSkin: "#6d28d9", betalWing: "#4c1d95",
    rakshasaSkin: "#b91c1c", rakshasaArmor: "#d97706",
    bossPlate: isInverted ? "#3b0764" : "#292524",
    bossPlume: isInverted ? "#f43f5e" : "#9f1239",
    hazard, demonBias, preferredDemons,
    playerSpeedMult, playerDmgMult, playerArmorMult, healOnClear, activeTagLabels: labels
  };
}