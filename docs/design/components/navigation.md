# Navigation Components

## Overview
Consistent global navigation structures to keep the user oriented and provide a sense of stability.

## Variants

### 1. Top Navigation Bar (`nav-top`)
- **Height:** 56px.
- **Background:** `{colors.surface}` (or `{colors.alert}` during emergencies).
- **Layout:** 
  - Left: Back Icon (`<`) if applicable.
  - Center: Screen Title (`{typography.body}`, `{colors.ink}`, SemiBold).
  - Right: Contextual Action (e.g., Settings Gear Icon or Calendar Icon).
- **Border:** 1px `{colors.canvas}` bottom hairline separator.

### 2. Bottom Navigation (`nav-bottom`)
- **Height:** 64px.
- **Background:** `{colors.surface}`.
- **Border:** 1px `{colors.canvas}` top hairline separator.
- **Items:** 3 primary tabs (Home, History, Profile).
- **Active State:** Icon and text use `{colors.safe}` or `{colors.primary}`.
- **Inactive State:** Icon and text use `{colors.mute}`.