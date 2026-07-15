# Design System Analysis: Minimalist Safety Interface

A calm, trust-first interface designed for extreme reliability. The system uses soft rounded geometry, a highly readable Pretendard typography scale, and a strictly controlled color palette to reduce anxiety and provide immediate clarity on safety statuses.

## Colors

### Brand & Status
- **Primary Blue (`{colors.primary}` — `#005088`):** The core color for trust and stability. Used for primary CTAs and active states.
- **Safe Teal (`{colors.safe}` — `#11CAA0`):** Used for "Safe" statuses, reassuring icons, and positive confirmations.
- **Emergency Red (`{colors.alert}` — `#D30005`):** Strictly reserved for fall detection, critical alerts, and emergency calls. 

### Surface
- **Background (`{colors.canvas}` — `#F4F4F4`):** The neutral, soft app background that reduces eye strain.
- **Surface White (`{colors.surface}` — `#ffffff`):** Pure white for content cards to make status information pop.

### Text
- **Ink (`{colors.ink}` — `#1A1A1A`):** Primary text for headlines and main status logs.
- **Mute (`{colors.mute}` — `#707072`):** Secondary text for timestamps and minor metadata.

## Typography

### Font Family
- **Pretendard:** The single, universal font family for the entire app. Highly legible and clean.

### Hierarchy
- `{typography.display}` — 24px-32px, SemiBold (For primary safety status, e.g., "SAFE", "FALL DETECTED")
- `{typography.body}` — 16px, Regular (For general logs and activity)
- `{typography.caption}` — 12px, Regular (For timestamps and minor metadata)

## Layout & Shapes

### Spacing System
- **Base unit:** 8px scale (`4px`, `8px`, `16px`, `24px`, `48px`).

### Border Radius Scale (Soft & Calming Geometry)
- `{rounded.md}` — 16px (Used for all Content Cards and Modals to provide a soft, safe feel).
- `{rounded.full}` — 9999px (Used for all Button CTAs to make them perfectly pill-shaped and easy to tap).

## Components

### Buttons
- **`button-primary`:** Background `{colors.primary}`, Text White, `{rounded.full}`. The single main action per screen.
- **`button-emergency`:** Background `{colors.alert}`, Text White, `{rounded.full}`. Only appears during an active emergency.
- **`button-secondary`:** Outline only (1px solid `{colors.mute}`), Text `{colors.ink}`, `{rounded.full}`. For secondary actions like 'Dismiss'.

### Cards
- **`status-card`:** Background `{colors.surface}`, rounded `{rounded.md}`, sits on `{colors.canvas}`. Used to group information clearly (e.g., Camera Log, Current Status).