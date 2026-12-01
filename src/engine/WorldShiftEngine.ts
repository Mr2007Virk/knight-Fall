import { POLAR_PAIRS_15, TAG_BY_ID, GUEST_PRESET_OMENS, PreferenceTag } from "@/stockpile/preferences30";

export interface RealmCard {
  id: string;
  title: string;
  subtitle: string;
  primaryTags: PreferenceTag[];
  invertedTags: PreferenceTag[];
  ambientColor: string;
  invertedColor: string;
  difficultyMultiplier: number;
  isGuestPreset: boolean;
}

export function seededRng(seed: number): () => number {
  let s = Math.abs(Math.floor(seed)) % 2147483647;
  if (s === 0) s = 1234567;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function validatePreferences(tagIds: string[]): { valid: boolean; reason?: string } {
  if (tagIds.length < 3 || tagIds.length > 10) {
    return { valid: false, reason: "Select between 3 and 10 preference tags." };
  }
  const seenPairs = new Set<string>();
  const seenIds = new Set<string>();
  for (const id of tagIds) {
    const tag = TAG_BY_ID[id];
    if (!tag) return { valid: false, reason: "Unknown tag: " + id };
    if (seenIds.has(id)) return { valid: false, reason: "Duplicate tag: " + id };
    if (seenPairs.has(tag.pairId)) return { valid: false, reason: "Cannot pick both poles of " + tag.pairId };
    seenIds.add(id);
    seenPairs.add(tag.pairId);
  }
  return { valid: true };
}

export function togglePolarTag(currentIds: string[], clickedId: string): string[] {
  const tag = TAG_BY_ID[clickedId];
  if (!tag) return currentIds;
  if (currentIds.includes(clickedId)) return currentIds.filter((id) => id !== clickedId);
  const withoutOpposite = currentIds.filter((id) => TAG_BY_ID[id]?.pairId !== tag.pairId);
  if (withoutOpposite.length >= 10) return currentIds;
  return [...withoutOpposite, clickedId];
}

export function invertPreferences(tagIds: string[]): string[] {
  return tagIds.map((id) => TAG_BY_ID[id]?.oppositeId ?? id);
}

const REALM_TITLES = [
  ["Sanctum of the First Seal", "Echoes of Chosen Dharma"],
  ["Vault of the Serpent Crown", "Subterranean Resonance"],
  ["Obsidian Steps of Patala", "Sovereign Trial Grounds"]
];

export function synthesizeRealmCards(tagIds: string[], runSeed: number): RealmCard[] {
  if (tagIds.length === 0) {
    const guestSets = [
      ["mood_abyssal", "elem_agni", "beast_rakshasa"],
      ["mood_haunting", "elem_frost", "beast_naga"],
      ["mood_forsaken", "elem_bhumi", "beast_asura"]
    ];
    return guestSets.map((ids, idx) => {
      const pTags = ids.map((id) => TAG_BY_ID[id]);
      const iTags = invertPreferences(ids).map((id) => TAG_BY_ID[id]);
      return {
        id: idx === 0 ? "ABYSSAL_ASURA_GAUNTLET" : "GUEST_REALM_" + (idx + 1),
        title: idx === 0 ? "Abyssal Asura Gauntlet" : REALM_TITLES[idx][0],
        subtitle: idx === 0 ? GUEST_PRESET_OMENS.map((o) => o.label).join(" | ") : REALM_TITLES[idx][1],
        primaryTags: pTags,
        invertedTags: iTags,
        ambientColor: pTags[0].color,
        invertedColor: iTags[0].color,
        difficultyMultiplier: 1.0,
        isGuestPreset: true
      };
    });
  }
  const check = validatePreferences(tagIds);
  const safeIds = check.valid ? [...tagIds] : POLAR_PAIRS_15.slice(0, 3).map((p) => p.poleA.id);
  const rng = seededRng(runSeed);
  const shuffled = [...safeIds];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }
  const buckets: string[][] = [[], [], []];
  shuffled.forEach((id, i) => buckets[i % 3].push(id));
  return buckets.map((cluster, idx) => {
    const pTags = cluster.map((id) => TAG_BY_ID[id]);
    const iTags = invertPreferences(cluster).map((id) => TAG_BY_ID[id]);
    return {
      id: "REALM_CLUSTER_" + (idx + 1) + "_" + runSeed,
      title: pTags[0].label + " Bastion",
      subtitle: pTags.map((t) => t.label).join(" | "),
      primaryTags: pTags,
      invertedTags: iTags,
      ambientColor: pTags[0].color,
      invertedColor: iTags[0].color,
      difficultyMultiplier: 1.0,
      isGuestPreset: false
    };
  });
}
