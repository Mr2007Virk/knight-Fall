# Requirements: 30-Polarity World-Shift & Bijective Inversion

## Requirement 1: Mutually Exclusive Polar Selection
**User Story:** As a player, I want to pick 3 to 10 preferences across 15 opposite pairs so that my realm cards and opposite-world flip never cancel out.
1. WHEN a player selects one pole of a PolarPair THE SYSTEM SHALL automatically deselect its opposite pole.
2. WHEN between 3 and 10 tags are selected THE SYSTEM SHALL deterministically synthesize 3 distinct RealmCards from `runSeed`.

## Requirement 2: Ritual Bijection & Terminal Room 9 Guard
**User Story:** As a challenger in Rooms 5 and 9, I want deterministic floor-rune seals (`Sun/Moon`, `Fire/Water`, `Wind/Void`) so that Room 5 missteps trigger 1.5x Polar Inversion while Room 9 missteps end the run cleanly.
1. WHEN a player steps an incorrect rune in Room 5 THE SYSTEM SHALL invert all active tags, apply `1.5x` difficulty, and advance to Room 6.
2. WHEN a player steps an incorrect rune in Room 9 THE SYSTEM SHALL set `runStatus` to `fallen` with zero infinite loops.