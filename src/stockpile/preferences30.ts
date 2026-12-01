export type AxisCategory = "mood" | "element" | "beast" | "trial" | "build";
export interface PreferenceTag { id: string; pairId: string; pole: "A" | "B"; category: AxisCategory; categoryLabel: string; label: string; description: string; color: string; oppositeId: string; }
export interface PolarPair { pairId: string; category: AxisCategory; categoryLabel: string; poleA: PreferenceTag; poleB: PreferenceTag; }
export interface GuestOmenBadge { id: string; label: string; invertedLabel: string; color: string; invertedColor: string; }
export const POLAR_PAIRS_15: PolarPair[] = [
  {
    "pairId": "mood_pair_1",
    "category": "mood",
    "categoryLabel": "Realm Mood",
    "poleA": {
      "id": "mood_haunting",
      "pairId": "mood_pair_1",
      "pole": "A",
      "category": "mood",
      "categoryLabel": "Realm Mood",
      "label": "Haunting Shmashana",
      "description": "Ash-choked cremation grounds",
      "color": "#7c3aed",
      "oppositeId": "mood_radiant"
    },
    "poleB": {
      "id": "mood_radiant",
      "pairId": "mood_pair_1",
      "pole": "B",
      "category": "mood",
      "categoryLabel": "Realm Mood",
      "label": "Radiant Devaloka",
      "description": "Golden vaults of judgment",
      "color": "#f59e0b",
      "oppositeId": "mood_haunting"
    }
  },
  {
    "pairId": "mood_pair_2",
    "category": "mood",
    "categoryLabel": "Realm Mood",
    "poleA": {
      "id": "mood_abyssal",
      "pairId": "mood_pair_2",
      "pole": "A",
      "category": "mood",
      "categoryLabel": "Realm Mood",
      "label": "Abyssal Patala",
      "description": "Bioluminescent serpent caverns",
      "color": "#1e3a8a",
      "oppositeId": "mood_festive"
    },
    "poleB": {
      "id": "mood_festive",
      "pairId": "mood_pair_2",
      "pole": "B",
      "category": "mood",
      "categoryLabel": "Realm Mood",
      "label": "Sovereign Utsava",
      "description": "Crimson courts lit by brass lamps",
      "color": "#ec4899",
      "oppositeId": "mood_abyssal"
    }
  },
  {
    "pairId": "mood_pair_3",
    "category": "mood",
    "categoryLabel": "Realm Mood",
    "poleA": {
      "id": "mood_forsaken",
      "pairId": "mood_pair_3",
      "pole": "A",
      "category": "mood",
      "categoryLabel": "Realm Mood",
      "label": "Forsaken Ruins",
      "description": "Shattered bone-root pillars",
      "color": "#64748b",
      "oppositeId": "mood_sacred"
    },
    "poleB": {
      "id": "mood_sacred",
      "pairId": "mood_pair_3",
      "pole": "B",
      "category": "mood",
      "categoryLabel": "Realm Mood",
      "label": "Sacred Sanctum",
      "description": "Incense halls of Vedic chant",
      "color": "#10b981",
      "oppositeId": "mood_forsaken"
    }
  },
  {
    "pairId": "element_pair_1",
    "category": "element",
    "categoryLabel": "Elemental Hazard",
    "poleA": {
      "id": "elem_frost",
      "pairId": "element_pair_1",
      "pole": "A",
      "category": "element",
      "categoryLabel": "Elemental Hazard",
      "label": "Himalayan Frost",
      "description": "Rime stones chilling stamina",
      "color": "#38bdf8",
      "oppositeId": "elem_agni"
    },
    "poleB": {
      "id": "elem_agni",
      "pairId": "element_pair_1",
      "pole": "B",
      "category": "element",
      "categoryLabel": "Elemental Hazard",
      "label": "Agni Inferno",
      "description": "Molten sacrificial braziers",
      "color": "#ef4444",
      "oppositeId": "elem_frost"
    }
  },
  {
    "pairId": "element_pair_2",
    "category": "element",
    "categoryLabel": "Elemental Hazard",
    "poleA": {
      "id": "elem_jala",
      "pairId": "element_pair_2",
      "pole": "A",
      "category": "element",
      "categoryLabel": "Elemental Hazard",
      "label": "Subterranean Jala",
      "description": "Black-water abyssal currents",
      "color": "#0ea5e9",
      "oppositeId": "elem_marut"
    },
    "poleB": {
      "id": "elem_marut",
      "pairId": "element_pair_2",
      "pole": "B",
      "category": "element",
      "categoryLabel": "Elemental Hazard",
      "label": "Tempest Vayu",
      "description": "Razor wind corridors",
      "color": "#a3e635",
      "oppositeId": "elem_jala"
    }
  },
  {
    "pairId": "element_pair_3",
    "category": "element",
    "categoryLabel": "Elemental Hazard",
    "poleA": {
      "id": "elem_bhumi",
      "pairId": "element_pair_3",
      "pole": "A",
      "category": "element",
      "categoryLabel": "Elemental Hazard",
      "label": "Crushing Shilatala",
      "description": "Tremor-split basalt plates",
      "color": "#d97706",
      "oppositeId": "elem_akasha"
    },
    "poleB": {
      "id": "elem_akasha",
      "pairId": "element_pair_3",
      "pole": "B",
      "category": "element",
      "categoryLabel": "Elemental Hazard",
      "label": "Void Akasha",
      "description": "Gravity-warping ether rifts",
      "color": "#c084fc",
      "oppositeId": "elem_bhumi"
    }
  },
  {
    "pairId": "beast_pair_1",
    "category": "beast",
    "categoryLabel": "Patala Denizen",
    "poleA": {
      "id": "beast_naga",
      "pairId": "beast_pair_1",
      "pole": "A",
      "category": "beast",
      "categoryLabel": "Patala Denizen",
      "label": "Venomous Naga",
      "description": "Coiled serpent wardens",
      "color": "#22c55e",
      "oppositeId": "beast_garuda"
    },
    "poleB": {
      "id": "beast_garuda",
      "pairId": "beast_pair_1",
      "pole": "B",
      "category": "beast",
      "categoryLabel": "Patala Denizen",
      "label": "Solar Garuda",
      "description": "Sun-fire winged talons",
      "color": "#eab308",
      "oppositeId": "beast_naga"
    }
  },
  {
    "pairId": "beast_pair_2",
    "category": "beast",
    "categoryLabel": "Patala Denizen",
    "poleA": {
      "id": "beast_rakshasa",
      "pairId": "beast_pair_2",
      "pole": "A",
      "category": "beast",
      "categoryLabel": "Patala Denizen",
      "label": "Blood Rakshasa",
      "description": "Fierce shape-shifting stalkers",
      "color": "#dc2626",
      "oppositeId": "beast_yaksha"
    },
    "poleB": {
      "id": "beast_yaksha",
      "pairId": "beast_pair_2",
      "pole": "B",
      "category": "beast",
      "categoryLabel": "Patala Denizen",
      "label": "Gilded Yaksha",
      "description": "Heavy bronze vault sentinels",
      "color": "#fbbf24",
      "oppositeId": "beast_rakshasa"
    }
  },
  {
    "pairId": "beast_pair_3",
    "category": "beast",
    "categoryLabel": "Patala Denizen",
    "poleA": {
      "id": "beast_pisacha",
      "pairId": "beast_pair_3",
      "pole": "A",
      "category": "beast",
      "categoryLabel": "Patala Denizen",
      "label": "Shadow Pisacha",
      "description": "Flickering sanctum wraiths",
      "color": "#9333ea",
      "oppositeId": "beast_asura"
    },
    "poleB": {
      "id": "beast_asura",
      "pairId": "beast_pair_3",
      "pole": "B",
      "category": "beast",
      "categoryLabel": "Patala Denizen",
      "label": "Iron Asura",
      "description": "Dark bronze juggernauts",
      "color": "#f97316",
      "oppositeId": "beast_pisacha"
    }
  },
  {
    "pairId": "trial_pair_1",
    "category": "trial",
    "categoryLabel": "Betal Trial Style",
    "poleA": {
      "id": "trial_riddle",
      "pairId": "trial_pair_1",
      "pole": "A",
      "category": "trial",
      "categoryLabel": "Betal Trial Style",
      "label": "Cryptic Betal Riddle",
      "description": "Paradoxes of the hanging spirit",
      "color": "#8b5cf6",
      "oppositeId": "trial_reflex"
    },
    "poleB": {
      "id": "trial_reflex",
      "pairId": "trial_pair_1",
      "pole": "B",
      "category": "trial",
      "categoryLabel": "Betal Trial Style",
      "label": "Blade Trap Gauntlet",
      "description": "Split-second pendulum halls",
      "color": "#f43f5e",
      "oppositeId": "trial_riddle"
    }
  },
  {
    "pairId": "trial_pair_2",
    "category": "trial",
    "categoryLabel": "Betal Trial Style",
    "poleA": {
      "id": "trial_memory",
      "pairId": "trial_pair_2",
      "pole": "A",
      "category": "trial",
      "categoryLabel": "Betal Trial Style",
      "label": "Vedic Sigil Recall",
      "description": "Sacred mantra stone sequences",
      "color": "#06b6d4",
      "oppositeId": "trial_endurance"
    },
    "poleB": {
      "id": "trial_endurance",
      "pairId": "trial_pair_2",
      "pole": "B",
      "category": "trial",
      "categoryLabel": "Betal Trial Style",
      "label": "Crimson Attrition",
      "description": "Survive escalating waves",
      "color": "#b91c1c",
      "oppositeId": "trial_memory"
    }
  },
  {
    "pairId": "trial_pair_3",
    "category": "trial",
    "categoryLabel": "Betal Trial Style",
    "poleA": {
      "id": "trial_karma",
      "pairId": "trial_pair_3",
      "pole": "A",
      "category": "trial",
      "categoryLabel": "Betal Trial Style",
      "label": "Dharma Dilemma",
      "description": "Sacrifice vs power altars",
      "color": "#14b8a6",
      "oppositeId": "trial_wager"
    },
    "poleB": {
      "id": "trial_wager",
      "pairId": "trial_pair_3",
      "pole": "B",
      "category": "trial",
      "categoryLabel": "Betal Trial Style",
      "label": "Blood Pact Wager",
      "description": "Stake vitality for relics",
      "color": "#e11d48",
      "oppositeId": "trial_karma"
    }
  },
  {
    "pairId": "build_pair_1",
    "category": "build",
    "categoryLabel": "Holy Knight Aspect",
    "poleA": {
      "id": "build_aegis",
      "pairId": "build_pair_1",
      "pole": "A",
      "category": "build",
      "categoryLabel": "Holy Knight Aspect",
      "label": "Kavacha Bulwark",
      "description": "Sacred golden poise plate",
      "color": "#60a5fa",
      "oppositeId": "build_khadga"
    },
    "poleB": {
      "id": "build_khadga",
      "pairId": "build_pair_1",
      "pole": "B",
      "category": "build",
      "categoryLabel": "Holy Knight Aspect",
      "label": "Khadga Berserker",
      "description": "Twin-blade lethal speed",
      "color": "#fb7185",
      "oppositeId": "build_aegis"
    }
  },
  {
    "pairId": "build_pair_2",
    "category": "build",
    "categoryLabel": "Holy Knight Aspect",
    "poleA": {
      "id": "build_mantra",
      "pairId": "build_pair_2",
      "pole": "A",
      "category": "build",
      "categoryLabel": "Holy Knight Aspect",
      "label": "Mantra Mystic",
      "description": "Chant shockwaves and range",
      "color": "#a78bfa",
      "oppositeId": "build_astra"
    },
    "poleB": {
      "id": "build_astra",
      "pairId": "build_pair_2",
      "pole": "B",
      "category": "build",
      "categoryLabel": "Holy Knight Aspect",
      "label": "Vajra Striker",
      "description": "Thunderbolt critical lances",
      "color": "#facc15",
      "oppositeId": "build_mantra"
    }
  },
  {
    "pairId": "build_pair_3",
    "category": "build",
    "categoryLabel": "Holy Knight Aspect",
    "poleA": {
      "id": "build_shadow",
      "pairId": "build_pair_3",
      "pole": "A",
      "category": "build",
      "categoryLabel": "Holy Knight Aspect",
      "label": "Chhaya Stalker",
      "description": "Phantom hazard phase-steps",
      "color": "#94a3b8",
      "oppositeId": "build_prana"
    },
    "poleB": {
      "id": "build_prana",
      "pairId": "build_pair_3",
      "pole": "B",
      "category": "build",
      "categoryLabel": "Holy Knight Aspect",
      "label": "Prana Paladin",
      "description": "Vitality-healing consecration",
      "color": "#34d399",
      "oppositeId": "build_shadow"
    }
  }
];
export const PREFERENCES_30: PreferenceTag[] = [
  {
    "id": "mood_haunting",
    "pairId": "mood_pair_1",
    "pole": "A",
    "category": "mood",
    "categoryLabel": "Realm Mood",
    "label": "Haunting Shmashana",
    "description": "Ash-choked cremation grounds",
    "color": "#7c3aed",
    "oppositeId": "mood_radiant"
  },
  {
    "id": "mood_radiant",
    "pairId": "mood_pair_1",
    "pole": "B",
    "category": "mood",
    "categoryLabel": "Realm Mood",
    "label": "Radiant Devaloka",
    "description": "Golden vaults of judgment",
    "color": "#f59e0b",
    "oppositeId": "mood_haunting"
  },
  {
    "id": "mood_abyssal",
    "pairId": "mood_pair_2",
    "pole": "A",
    "category": "mood",
    "categoryLabel": "Realm Mood",
    "label": "Abyssal Patala",
    "description": "Bioluminescent serpent caverns",
    "color": "#1e3a8a",
    "oppositeId": "mood_festive"
  },
  {
    "id": "mood_festive",
    "pairId": "mood_pair_2",
    "pole": "B",
    "category": "mood",
    "categoryLabel": "Realm Mood",
    "label": "Sovereign Utsava",
    "description": "Crimson courts lit by brass lamps",
    "color": "#ec4899",
    "oppositeId": "mood_abyssal"
  },
  {
    "id": "mood_forsaken",
    "pairId": "mood_pair_3",
    "pole": "A",
    "category": "mood",
    "categoryLabel": "Realm Mood",
    "label": "Forsaken Ruins",
    "description": "Shattered bone-root pillars",
    "color": "#64748b",
    "oppositeId": "mood_sacred"
  },
  {
    "id": "mood_sacred",
    "pairId": "mood_pair_3",
    "pole": "B",
    "category": "mood",
    "categoryLabel": "Realm Mood",
    "label": "Sacred Sanctum",
    "description": "Incense halls of Vedic chant",
    "color": "#10b981",
    "oppositeId": "mood_forsaken"
  },
  {
    "id": "elem_frost",
    "pairId": "element_pair_1",
    "pole": "A",
    "category": "element",
    "categoryLabel": "Elemental Hazard",
    "label": "Himalayan Frost",
    "description": "Rime stones chilling stamina",
    "color": "#38bdf8",
    "oppositeId": "elem_agni"
  },
  {
    "id": "elem_agni",
    "pairId": "element_pair_1",
    "pole": "B",
    "category": "element",
    "categoryLabel": "Elemental Hazard",
    "label": "Agni Inferno",
    "description": "Molten sacrificial braziers",
    "color": "#ef4444",
    "oppositeId": "elem_frost"
  },
  {
    "id": "elem_jala",
    "pairId": "element_pair_2",
    "pole": "A",
    "category": "element",
    "categoryLabel": "Elemental Hazard",
    "label": "Subterranean Jala",
    "description": "Black-water abyssal currents",
    "color": "#0ea5e9",
    "oppositeId": "elem_marut"
  },
  {
    "id": "elem_marut",
    "pairId": "element_pair_2",
    "pole": "B",
    "category": "element",
    "categoryLabel": "Elemental Hazard",
    "label": "Tempest Vayu",
    "description": "Razor wind corridors",
    "color": "#a3e635",
    "oppositeId": "elem_jala"
  },
  {
    "id": "elem_bhumi",
    "pairId": "element_pair_3",
    "pole": "A",
    "category": "element",
    "categoryLabel": "Elemental Hazard",
    "label": "Crushing Shilatala",
    "description": "Tremor-split basalt plates",
    "color": "#d97706",
    "oppositeId": "elem_akasha"
  },
  {
    "id": "elem_akasha",
    "pairId": "element_pair_3",
    "pole": "B",
    "category": "element",
    "categoryLabel": "Elemental Hazard",
    "label": "Void Akasha",
    "description": "Gravity-warping ether rifts",
    "color": "#c084fc",
    "oppositeId": "elem_bhumi"
  },
  {
    "id": "beast_naga",
    "pairId": "beast_pair_1",
    "pole": "A",
    "category": "beast",
    "categoryLabel": "Patala Denizen",
    "label": "Venomous Naga",
    "description": "Coiled serpent wardens",
    "color": "#22c55e",
    "oppositeId": "beast_garuda"
  },
  {
    "id": "beast_garuda",
    "pairId": "beast_pair_1",
    "pole": "B",
    "category": "beast",
    "categoryLabel": "Patala Denizen",
    "label": "Solar Garuda",
    "description": "Sun-fire winged talons",
    "color": "#eab308",
    "oppositeId": "beast_naga"
  },
  {
    "id": "beast_rakshasa",
    "pairId": "beast_pair_2",
    "pole": "A",
    "category": "beast",
    "categoryLabel": "Patala Denizen",
    "label": "Blood Rakshasa",
    "description": "Fierce shape-shifting stalkers",
    "color": "#dc2626",
    "oppositeId": "beast_yaksha"
  },
  {
    "id": "beast_yaksha",
    "pairId": "beast_pair_2",
    "pole": "B",
    "category": "beast",
    "categoryLabel": "Patala Denizen",
    "label": "Gilded Yaksha",
    "description": "Heavy bronze vault sentinels",
    "color": "#fbbf24",
    "oppositeId": "beast_rakshasa"
  },
  {
    "id": "beast_pisacha",
    "pairId": "beast_pair_3",
    "pole": "A",
    "category": "beast",
    "categoryLabel": "Patala Denizen",
    "label": "Shadow Pisacha",
    "description": "Flickering sanctum wraiths",
    "color": "#9333ea",
    "oppositeId": "beast_asura"
  },
  {
    "id": "beast_asura",
    "pairId": "beast_pair_3",
    "pole": "B",
    "category": "beast",
    "categoryLabel": "Patala Denizen",
    "label": "Iron Asura",
    "description": "Dark bronze juggernauts",
    "color": "#f97316",
    "oppositeId": "beast_pisacha"
  },
  {
    "id": "trial_riddle",
    "pairId": "trial_pair_1",
    "pole": "A",
    "category": "trial",
    "categoryLabel": "Betal Trial Style",
    "label": "Cryptic Betal Riddle",
    "description": "Paradoxes of the hanging spirit",
    "color": "#8b5cf6",
    "oppositeId": "trial_reflex"
  },
  {
    "id": "trial_reflex",
    "pairId": "trial_pair_1",
    "pole": "B",
    "category": "trial",
    "categoryLabel": "Betal Trial Style",
    "label": "Blade Trap Gauntlet",
    "description": "Split-second pendulum halls",
    "color": "#f43f5e",
    "oppositeId": "trial_riddle"
  },
  {
    "id": "trial_memory",
    "pairId": "trial_pair_2",
    "pole": "A",
    "category": "trial",
    "categoryLabel": "Betal Trial Style",
    "label": "Vedic Sigil Recall",
    "description": "Sacred mantra stone sequences",
    "color": "#06b6d4",
    "oppositeId": "trial_endurance"
  },
  {
    "id": "trial_endurance",
    "pairId": "trial_pair_2",
    "pole": "B",
    "category": "trial",
    "categoryLabel": "Betal Trial Style",
    "label": "Crimson Attrition",
    "description": "Survive escalating waves",
    "color": "#b91c1c",
    "oppositeId": "trial_memory"
  },
  {
    "id": "trial_karma",
    "pairId": "trial_pair_3",
    "pole": "A",
    "category": "trial",
    "categoryLabel": "Betal Trial Style",
    "label": "Dharma Dilemma",
    "description": "Sacrifice vs power altars",
    "color": "#14b8a6",
    "oppositeId": "trial_wager"
  },
  {
    "id": "trial_wager",
    "pairId": "trial_pair_3",
    "pole": "B",
    "category": "trial",
    "categoryLabel": "Betal Trial Style",
    "label": "Blood Pact Wager",
    "description": "Stake vitality for relics",
    "color": "#e11d48",
    "oppositeId": "trial_karma"
  },
  {
    "id": "build_aegis",
    "pairId": "build_pair_1",
    "pole": "A",
    "category": "build",
    "categoryLabel": "Holy Knight Aspect",
    "label": "Kavacha Bulwark",
    "description": "Sacred golden poise plate",
    "color": "#60a5fa",
    "oppositeId": "build_khadga"
  },
  {
    "id": "build_khadga",
    "pairId": "build_pair_1",
    "pole": "B",
    "category": "build",
    "categoryLabel": "Holy Knight Aspect",
    "label": "Khadga Berserker",
    "description": "Twin-blade lethal speed",
    "color": "#fb7185",
    "oppositeId": "build_aegis"
  },
  {
    "id": "build_mantra",
    "pairId": "build_pair_2",
    "pole": "A",
    "category": "build",
    "categoryLabel": "Holy Knight Aspect",
    "label": "Mantra Mystic",
    "description": "Chant shockwaves and range",
    "color": "#a78bfa",
    "oppositeId": "build_astra"
  },
  {
    "id": "build_astra",
    "pairId": "build_pair_2",
    "pole": "B",
    "category": "build",
    "categoryLabel": "Holy Knight Aspect",
    "label": "Vajra Striker",
    "description": "Thunderbolt critical lances",
    "color": "#facc15",
    "oppositeId": "build_mantra"
  },
  {
    "id": "build_shadow",
    "pairId": "build_pair_3",
    "pole": "A",
    "category": "build",
    "categoryLabel": "Holy Knight Aspect",
    "label": "Chhaya Stalker",
    "description": "Phantom hazard phase-steps",
    "color": "#94a3b8",
    "oppositeId": "build_prana"
  },
  {
    "id": "build_prana",
    "pairId": "build_pair_3",
    "pole": "B",
    "category": "build",
    "categoryLabel": "Holy Knight Aspect",
    "label": "Prana Paladin",
    "description": "Vitality-healing consecration",
    "color": "#34d399",
    "oppositeId": "build_shadow"
  }
];
export const TAG_BY_ID: Record<string, PreferenceTag> = Object.fromEntries(PREFERENCES_30.map((t) => [t.id, t]));
export const GUEST_PRESET_OMENS: GuestOmenBadge[] = [
  {
    "id": "omen_asura",
    "label": "Abyssal Patala",
    "invertedLabel": "Radiant Devaloka",
    "color": "#1e3a8a",
    "invertedColor": "#f59e0b"
  },
  {
    "id": "omen_agni",
    "label": "Agni Inferno",
    "invertedLabel": "Himalayan Frost",
    "color": "#ef4444",
    "invertedColor": "#38bdf8"
  },
  {
    "id": "omen_rakshasa",
    "label": "Blood Rakshasa",
    "invertedLabel": "Gilded Yaksha",
    "color": "#dc2626",
    "invertedColor": "#fbbf24"
  }
];
