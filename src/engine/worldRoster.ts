import { DEMON_SPECIES_META, WorldVisualAndCombatTheme } from "@/engine/worldTheme";

export interface CastMemberCard {
  role: "HERO" | "HUMAN GUARD" | "REVIVED DEMONS" | "SANCTUM BOSS";
  name: string;
  subtitle: string;
  trait: string;
  badgeColor: string;
}

export interface WorldCharacterRoster {
  realmBanner: string;
  realmRuleSummary: string;
  heroTitle: string;
  guardFactionTitle: string;
  bossTitle: string;
  cards: [CastMemberCard, CastMemberCard, CastMemberCard, CastMemberCard];
}

export function buildWorldRoster(activeTags: string[], theme: WorldVisualAndCombatTheme): WorldCharacterRoster {
  void activeTags;
  const leadDemons = theme.preferredDemons.slice(0, 3).map((d) => DEMON_SPECIES_META[d].name).join(", ");
  const heroTitle = theme.isOppositeWorld
    ? "Banished Pariah Knight"
    : theme.hazard === "frost"
      ? "Himavat Frost-Knight"
      : "Surya-Kavacha Rajput Knight";
  const guardFactionTitle = theme.isOppositeWorld ? "Blood-Oath Executioner" : "Maru Dacoit Footman";
  const bossTitle = theme.isOppositeWorld ? "Ascended Overlord Asura-Kaal" : "Senapati Asura General";

  return {
    realmBanner: theme.isOppositeWorld ? "OPPOSITE-PREFERENCE REALM (1.5x PENANCE)" : "WESTLAND-STYLE ISOMETRIC SPIRIT FORT",
    realmRuleSummary: `Slain ${guardFactionTitle}s burst in spirit-fire and revive into all 6 painted Indian Demon lineages (${leadDemons} & more)!`,
    heroTitle,
    guardFactionTitle,
    bossTitle,
    cards: [
      {
        role: "HERO",
        name: heroTitle,
        subtitle: "Fluid Strafe & Combat Stance",
        trait: "Articulated scissor-stride legs, velocity body-lean, Dhal shield guard & Khanda cleave arcs.",
        badgeColor: "#fbbf24"
      },
      {
        role: "HUMAN GUARD",
        name: `${guardFactionTitle}s`,
        subtitle: "Campfire Sentries (? → !)",
        trait: "Patrol and warm by the courtyard fire. Strike before 100% Alert for a 2.2x Ambush Crit!",
        badgeColor: "#f59e0b"
      },
      {
        role: "REVIVED DEMONS",
        name: "6 Mythic Demon Lineages",
        subtitle: leadDemons,
        trait: "Betal, Rakshasa, Naga, Garuda, Yaksha & 4-Armed Asura—each with fluid custom locomotion!",
        badgeColor: "#c084fc"
      },
      {
        role: "SANCTUM BOSS",
        name: bossTitle,
        subtitle: theme.isOppositeWorld ? "Room 9 Permadeath Titan" : "Room 5 Sinhasan Warlord",
        trait: "Step 3 Sanctum Seals (0.45s boot-charge) to summon. Falling in Room 5 triggers Opposite Patala!",
        badgeColor: "#ef4444"
      }
    ]
  };
}