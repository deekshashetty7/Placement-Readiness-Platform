# KodNest Premium Build System

A premium SaaS design system for serious B2C product companies.  
Calm, intentional, coherent, confident. One mind designed it.

---

## Design Philosophy

- **Calm** — No visual noise, no hype
- **Intentional** — Every choice has a reason
- **Coherent** — Same patterns everywhere
- **Confident** — Clear hierarchy, generous space

**Avoid:** Gradients, glassmorphism, neon colors, animation noise, decorative fonts, hackathon-style visuals.

---

## Color System (Maximum 4 Colors)

| Token | Value | Use |
|-------|-------|-----|
| Background | `#F7F6F3` | Page, cards, inputs |
| Primary text | `#111111` | Headlines, body copy |
| Accent | `#8B0000` | Primary actions, links, emphasis |
| Success | `#4A5D4A` | Shipped, done, positive |
| Warning | `#8B7355` | Alerts, caution |

Semantic aliases stay within the 4-color rule:
- Muted text: `#3D3D3D`
- Borders: `#D4D2CE` / `#E8E6E2`

---

## Typography

| Element | Font | Size | Notes |
|---------|------|------|-------|
| Headings | Lora (serif) | XL 2.5rem, LG 2rem, MD 1.5rem, SM 1.25rem | Generous spacing, confident |
| Body | Inter (sans-serif) | 16–18px | Line-height 1.6–1.8 |
| Caption | Inter | 14px | Muted, supporting text |

- Max width for text blocks: **720px**
- No decorative fonts, no random sizes

---

## Spacing Scale

**Use only these values:** 8px, 16px, 24px, 40px, 64px

| Token | Value |
|-------|-------|
| `--kn-space-1` | 8px |
| `--kn-space-2` | 16px |
| `--kn-space-3` | 24px |
| `--kn-space-4` | 40px |
| `--kn-space-5` | 64px |

Never use random spacing (e.g. 13px, 27px). Whitespace is part of design.

---

## Global Layout Structure

Every page follows this structure:

```
[Top Bar]
    → [Context Header]
        → [Primary Workspace (70%) + Secondary Panel (30%)]
            → [Proof Footer]
```

### Top Bar
- **Left:** Project name
- **Center:** Progress (Step X / Y)
- **Right:** Status badge — Not Started | In Progress | Shipped

### Context Header
- Large serif headline
- 1-line subtext
- Clear purpose, no hype language

### Primary Workspace (70% width)
- Main product interaction
- Clean cards, predictable components
- No crowding

### Secondary Panel (30% width)
- Step explanation (short)
- Copyable prompt box
- Buttons: Copy, Build in Lovable, It Worked, Error, Add Screenshot
- Calm styling

### Proof Footer (persistent bottom)
- Checklist: □ UI Built □ Logic Working □ Test Passed □ Deployed
- Each checkbox requires user proof input

---

## Component Rules

### Buttons
- **Primary:** Solid deep red (`#8B0000`)
- **Secondary:** Outlined, transparent fill
- Same hover effect and border radius everywhere
- Radius: 6px

### Inputs
- Clean borders, no heavy shadows
- Clear focus state (accent border)
- Placeholder: muted color

### Cards
- Subtle border (`#E8E6E2`)
- No drop shadows
- Balanced padding (24px)

---

## Interaction Rules

- **Transitions:** 150–200ms, ease-in-out
- No bounce, no parallax

---

## Error States

- Explain what went wrong + how to fix
- Never blame the user

---

## Empty States

- Provide the next action
- Never feel dead

---

## File Structure

```
design-system/
├── tokens.css      # Colors, typography, spacing, radius, transitions
├── base.css        # Reset, fonts, typography defaults
├── layout.css      # Top bar, context header, workspace, footer
├── components.css  # Buttons, inputs, cards, prompt box, error/empty
├── index.css       # Single import for all styles
└── DESIGN_SYSTEM.md
```

---

## Usage

Add to your HTML:

```html
<link rel="stylesheet" href="design-system/index.css">
```

Or in your build:

```css
@import './design-system/index.css';
```

---

*KodNest Premium Build System — No visual drift. One mind designed it.*
