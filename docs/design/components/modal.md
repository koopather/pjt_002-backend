# Modal & Dialog Components

## Overview
Used for critical confirmations (e.g., "Are you sure you want to dismiss this alert?") or detailed settings without leaving the current screen context.

## Variants

### 1. Standard Dialog (`modal-center`)
- **Use:** Centered alert or confirmation messages.
- **Background:** `{colors.surface}` (Pure White).
- **Shape:** `{rounded.md}` (16px).
- **Scrim (Backdrop):** Black with 40% opacity to dim the background screen.
- **Layout:** 
  - Title (`{typography.display}`)
  - Body message (`{typography.body}`)
  - Action Row: Horizontal layout. Secondary Button on the left (Cancel), Primary/Emergency Button on the right (Confirm).

### 2. Bottom Sheet (`modal-bottom`)
- **Use:** For complex settings or filtering (e.g., filtering Activity History).
- **Shape:** `{rounded.md}` on the top-left and top-right corners only.
- **Animation:** Slides up from the bottom of the screen.