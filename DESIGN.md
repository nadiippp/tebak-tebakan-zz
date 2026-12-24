# ULARZZ Design Direction

## Design Read
Reading this as: an interactive family Snakes & Ladders trivia board game for all ages (kids, parents, grandparents), in a Warm Tabletop Board Game visual language, dial **ENERGY 2 / RHYTHM 2 / MOTION 2**.

## Identity & Mood
- **Product Character**: Classic wooden tabletop board game brought to the living room screen: tactile cream paper board tiles, sturdy walnut wood frame, warm ink typography, and crisp solid-color wooden pawn tokens with player initials.
- **Identity Motif**: Tactile walnut frame around the board, double-rule game header dividers, and circular initial-stamped wooden tokens that match between lobby, board, wheel, and leaderboard.
- **Focal Point Per Screen**:
  - Setup screen: The player roster & board-prize selector leading to the single primary start action.
  - Arena screen: The physical Snakes & Ladders board (`Rp1.000` to `Rp100.000`). Everything in the side column defers to it.
  - Modals: The spinning wheel or active question card.

## Dials
- `Dial: ENERGY 2 / RHYTHM 2 / MOTION 2`
- **ENERGY 2 (Balanced)**: Confident, warm, family-friendly tabletop presence without neon glow or AI gradients.
- **RHYTHM 2 (Consistent with breaks)**: Distinct asymmetrical split between board canvas and compact control column; distinct setup composition (open player roster on the left, grouped settings on the right without nested box stacking).
- **MOTION 2 (Purposeful transitions)**: Pawn hop-by-hop movement, ladder climb, snake slide, and spin wheel deceleration (with explicit Pause/Resume control for spins longer than 5s); all non-essential motion stops under `prefers-reduced-motion: reduce`.

## Palette (2 Core + 1 Deliberate Accent + Neutrals)
All pairings verified with `contrast-check.py` (WCAG AA >= 4.5:1 normal text, >= 3:1 boundaries/large text).

### Light Theme (Default)
- Neutral Ground (linen paper): `#F5EFE4`
- Neutral Surface (card stock): `#FFFDF9`
- Neutral Control Border: `#85705A` (4.63:1 on `#FFFDF9`)
- Neutral Hairline Divider: `#D9CBB6`
- Ink Primary: `#231A12` (14.94:1 on ground, 16.83:1 on surface)
- Ink Muted: `#5A493A` (7.49:1 on ground, 8.44:1 on surface)
- Core 1 (Walnut Wood Frame): `#6B3E26`
- Core 2 (Forest Green, earnings & math): `#1E5C3A` (`#FFFFFF` text 7.93:1)
- Deliberate Accent (Terracotta, primary CTA & active focus): `#B83B1F` (`#FFFFFF` text 5.70:1)

### Dark Theme (Toggleable)
- Neutral Ground (warm espresso): `#1A1410`
- Neutral Surface (dark walnut): `#261E18`
- Neutral Control Border: `#9E8974` (4.90:1 on `#261E18`)
- Neutral Hairline Divider: `#42352A`
- Ink Primary: `#F7F1E8` (16.24:1 on ground, 14.60:1 on surface)
- Ink Muted: `#CBBBA7` (9.73:1 on ground, 8.75:1 on surface)
- Core 1 (Walnut Wood Frame): `#7D4B2E`
- Core 2 (Forest Green / Mint text): `#1E5C3A` button, `#7CE0A3` earnings text (10.18:1)
- Deliberate Accent (Terracotta / Warm Gold focus): `#C24124` (`#FFFFFF` text 5.15:1), `#F3C669` focus ring (10.22:1)

## Typography
- **Display (`Fredoka`)**: Warm rounded letterforms fitting a physical family board game without looking childish or generic SaaS.
- **Body (`Nunito`)**: High x-height, clear numeral shapes for Rupiah figures (`Rp1.000` to `Rp100.000`) and fast reading from across a living room.
- No wide-tracked uppercase template labels; no monospace-as-aesthetic.

## Radii, Elevation & Texture
- **Radius Scale**: `6px` (chips, inputs), `10px` (buttons, option controls), `14px` (panels, board frame, dialogs). Circles (`50%`) strictly for physical wooden tokens and the round wheel.
- **Elevation**: Flat tabletop panels with `1px solid` borders. Shadow strictly limited to 2 layers: the wooden board frame and modal dialogs.
- **Glassmorphism & Glow**: Zero glass blur stacking, zero decorative background orbs, zero glow halos.
