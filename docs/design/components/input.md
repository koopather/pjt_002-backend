# Input Components

## Overview
Inputs must minimize cognitive load for the user. Avoid complex typing and utilize selection-based inputs (Radio/Dropdown) wherever possible to speed up interactions.

## Variants

### 1. Text Input (`input-text`)
- **Use:** For short text entry (e.g., Mother's name, Emergency contact).
- **Style:** Background `{colors.surface}`, 1px solid border `{colors.mute}`.
- **Shape:** `{rounded.md}` (16px) for a soft, approachable feel.
- **Height:** 48px minimum to ensure a large touch target.
- **Typography:** `{typography.body}` for input text, `{typography.caption}` for the label above.
- **Focus State:** Border thickness increases to 2px using `{colors.primary}`.

### 2. Selection (Radio & Checkbox)
- **Radio Button:** Use for single choices (1-4 options).
- **Checkbox:** Use for multiple choices.
- **Active State:** The selected element fills with `{colors.primary}` to clearly indicate activation.