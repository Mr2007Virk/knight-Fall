# Requirements: Dual-Camera 2D Warrior Arena & Tactical Codex

## Requirement 1: Live Camera Toggle & 60fps Combat
**User Story:** As an action-RPG player, I want real-time WASD movement, directional sword cleaves, dodge-rolls, and a live camera toggle so I can play in either 3/4 Westland Action or 1st-Person Warrior POV.
1. WHEN the player presses `V` or clicks the Camera HUD button THE SYSTEM SHALL switch `GameCanvas` projection between `angled_34` and `warrior_pov` without resetting combat state.
2. WHEN the player flank-strikes a Stalker or pillar-stuns an Iron Juggernaut THE SYSTEM SHALL apply tactical bonus damage and floating combat feedback.

## Requirement 2: Wizard Field Missions & Docked Reward Shrine
**User Story:** As a player clearing Rooms 1-4 and 6-8, I want randomized field tasks and an in-arena Sage Shrine so I earn Indian Royal Armor and monster-weakness intel without scrolling.
1. WHEN all room monsters are defeated and the field mission reaches 100 percent THE SYSTEM SHALL display the docked Sage Reward Shrine overlay inside the arena viewport.