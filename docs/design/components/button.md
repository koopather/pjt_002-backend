# Button Components

## Overview
All buttons in the Mother's Safety Monitor app must follow a highly rounded pill shape (`{rounded.full}`) to ensure a soft, approachable, and easy-to-tap interface.

## Hierarchy & Variants

### 1. Primary Button (`button-primary`)
- **Use:** The single most important action on a screen.
- **Style:** Solid background `{colors.primary}`, Text White.
- **Shape:** `{rounded.full}` (9999px radius).
- **Size:** 48px height minimum for accessibility.

### 2. Emergency Button (`button-emergency`)
- **Use:** Only for critical alerts (e.g., Calling 119).
- **Style:** Solid background `{colors.alert}` (Vivid Red), Text White.
- **Shape:** `{rounded.full}`.

### 3. Secondary Button (`button-secondary`)
- **Use:** Alternative actions (e.g., Dismiss, Cancel).
- **Style:** Transparent background, 1px solid border `{colors.mute}`. Text `{colors.ink}` or `{colors.mute}`.
- **Shape:** `{rounded.full}`.

### 4. Tertiary Button (`button-text`)
- **Use:** Low-priority actions that shouldn't disrupt the flow (e.g., Notify neighbors, Help).
- **Style:** Text only, underline on active. No background, no border. Text `{colors.mute}`.