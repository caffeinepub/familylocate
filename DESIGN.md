# Design Brief

**Tone & Purpose**: Trustworthy minimalism with warmth — family safety through clarity. Healthcare UX aesthetic, not surveillance. Reassuring, protective, human-centered.

## Palette

| Name | OKLCH | Purpose |
|------|-------|---------|
| Primary (Teal) | 0.52 0.12 200 | Trust, calm, protective actions |
| Accent (Amber) | 0.68 0.15 70 | Location markers, active states, warmth |
| Secondary (Blue) | 0.72 0.08 180 | Information, secondary actions |
| Destructive (Coral) | 0.58 0.16 30 | Revoke, stop — muted, not aggressive |
| Neutral Light | 0.96 0.02 100 | Background, spacious composition |
| Neutral Dark | 0.14 0.01 250 | Dark mode background |

## Typography

| Name | Font | Usage |
|------|------|-------|
| Display | Figtree | Headings, branding, human warmth |
| Body | Inter | Content, instructions, high legibility on mobile |
| Mono | JetBrains Mono | Session IDs, technical details |

## Structural Zones

| Zone | Background | Border | Notes |
|------|-----------|--------|-------|
| Header | Primary teal | Subtle bottom border | White text, clear branding |
| Content | Neutral light | None | Cream background, card-based rhythm |
| Map | Full-bleed card | Subtle shadow | Edge-to-edge for maximum map visibility |
| Footer | Muted neutral | Top border | Subtle, secondary info only |

## Elevation & Depth

- Cards: subtle shadow (0 2px 8px rgba) + 12px border-radius
- Buttons: soft focus ring on primary, elevated on hover
- Map: full-bleed without border, but distinguished via shadow and context

## Component Patterns

- **Share button**: Large touch target (48px+), primary teal, full-width on mobile
- **Permission prompt**: Clear, non-aggressive language, high contrast
- **Location marker**: Warm amber icon with pulse-marker animation (2s cycle)
- **Map controls**: High contrast, touch-friendly sizing (44px minimum)

## Motion

- Pulse marker: Gentle opacity shift (1.0 → 0.7 → 1.0) over 2s, repeating
- Transition smooth: All interactive elements use 0.3s ease cubic-bezier
- No aggressive animations; all movement is subtle and reassuring

## Spacing & Rhythm

- Base unit: 1rem (16px)
- Generous whitespace on mobile (1.5rem gutters)
- Card stack: 1rem vertical gap
- Touch target minimum: 48px × 48px

## Mobile-First

- Header fixed or sticky for quick return
- Map takes ~60–70% of viewport below share/tracking cards
- Permission prompt: Modal/overlay, clear deny/allow options
- All interactive elements sized for thumb reach

## Signature Detail

Location marker as warm amber icon with subtle pulse animation — reassuring presence that says "we see you, we're here" without surveillance feeling.

## Dark Mode

Teal and amber shift to brighter values (`L: 0.65, 0.72`) with darker backgrounds (`L: 0.14, 0.18`) for safe eye strain on mobile viewing.

## Constraints

- No generic blue; all blues are intentional secondary choices
- No glassy morphism or trendy blur effects
- Shadows are soft and serve depth, not drama
- Color contrast meets WCAG AA+ across all backgrounds
