---
name: PDF Tools
description: A calm, verifiably private browser utility for merging PDFs.
colors:
  canvas: "oklch(97.7% 0.008 265)"
  surface: "oklch(99.5% 0.003 265)"
  surface-muted: "oklch(95.5% 0.012 265)"
  ink: "oklch(21% 0.027 265)"
  muted: "oklch(48% 0.025 265)"
  line: "oklch(87% 0.014 265)"
  line-strong: "oklch(73% 0.028 265)"
  primary: "oklch(48% 0.17 276)"
  primary-hover: "oklch(41% 0.17 276)"
  primary-soft: "oklch(94.5% 0.038 276)"
  on-primary: "oklch(98% 0.008 276)"
  success: "oklch(46% 0.12 160)"
  success-soft: "oklch(95% 0.034 160)"
  danger: "oklch(50% 0.17 25)"
  danger-soft: "oklch(95.5% 0.035 25)"
  focus: "oklch(61% 0.15 276)"
typography:
  display:
    fontFamily: "Manrope Variable, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.045em"
  headline:
    fontFamily: "Manrope Variable, system-ui, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Manrope Variable, system-ui, sans-serif"
    fontSize: "1.14rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Manrope Variable, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Manrope Variable, system-ui, sans-serif"
    fontSize: "0.72rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.065em"
rounded:
  sm: "7px"
  md: "13px"
  lg: "20px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "30px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "44px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "44px"
  workspace:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "30px"
---

# Design System: PDF Tools

## Overview

The local-only guarantees below apply to PDF Join. See [PDF Sign](README.md#pdf-sign) for the separate signing workflow, optional server, and retention limits.


**Creative North Star: "The Honest Workbench"**

PDF Tools is a quiet, sharply organized suite of focused browser utilities. The first tool is PDF Join, with future tools exposed through a restrained tab bar. It borrows the restrained precision of `tax-calcs`, the local-first confidence of `zp-forms`, and the cool neutral palette of `kg-3dpm`.

The product rejects ad-heavy PDF upload sites, glossy SaaS landing-page clichés, gradients, glassmorphism, dark neon tool aesthetics, vague promises that uploaded documents will be deleted later, and card-heavy layouts that turn one task into a dashboard.

**Key Characteristics:**

- Restrained light palette with one blue-violet action color.
- Strong task hierarchy and compact explanatory copy.
- Familiar controls with visible keyboard equivalents.
- Privacy proof placed directly below the workflow.
- State motion only, never decorative choreography.

## Colors

The palette uses cool, paper-like neutrals and a single ink-blue action voice. Green communicates verified local behavior; red is reserved for document errors and destructive actions.

### Primary

- **Workbench Indigo:** The sole action and focus color for primary buttons, selected language, step markers, and links.
- **Quiet Indigo Wash:** A low-chroma tint for drop states, file icons, and selected controls.

### Secondary

- **Verified Green:** Used only for local-processing claims, successful completion, and check marks.
- **Document Red:** Used only when a PDF is invalid, damaged, password protected, or being removed.

### Neutral

- **Cool Paper:** The page canvas, deliberately tinted rather than pure white.
- **Clean Sheet:** The primary work surface and field background.
- **Utility Mist:** The result column and inactive control layer.
- **Technical Ink:** All primary text and the strongest state contrast.
- **Measured Gray:** Supporting copy, metadata, and secondary controls.
- **Hairline Blue Gray:** Dividers and resting control borders.

### Named Rules

**The One Voice Rule.** Workbench Indigo is limited to actions and current state. It never becomes decoration.

**The Proof Green Rule.** Green means a privacy or completion claim that the software actually enforces.

## Typography

**Display Font:** Self-hosted Manrope Variable with Latin Extended support
**Body Font:** Self-hosted Manrope Variable with Latin Extended support

**Character:** One practical sans family carries the entire tool. Weight and spacing create hierarchy without introducing a display personality that competes with the task.

### Hierarchy

- **Display** (700, 3rem, 1.04): The single page promise. On small screens it steps down to 2.05rem.
- **Headline** (700, 1.3rem, 1.25): Privacy proof and major support sections.
- **Title** (700, 1.14rem, 1.25): Workflow column titles.
- **Body** (400, 1rem, 1.5): Instructions and explanations, capped near 66 characters where possible.
- **Label** (700, 0.72rem, 0.065em, uppercase): Eyebrows, steps, and compact structural markers.

### Named Rules

**The Utility Scale Rule.** Only the page promise is large. Controls, metadata, and support text remain compact and predictable.

## Elevation

The system is flat by default and establishes structure through tonal layers and one-pixel borders. A single diffuse ambient shadow lifts the complete workspace from the canvas; individual file rows and fields do not receive decorative shadows.

### Shadow Vocabulary

- **Workspace Ambient** (`0 18px 44px oklch(24% 0.035 265 / 0.08)`): Used only on the primary merge workspace.
- **Action Lift** (`0 7px 18px oklch(42% 0.13 276 / 0.14)`): A restrained halo under enabled primary buttons.

### Named Rules

**The One Lift Rule.** If several independent panels appear to float, the layout is wrong. Only the complete workbench earns ambient elevation.

## Components

### Buttons

- **Shape:** Gently squared utility corners (7px) and a minimum 44px touch target.
- **Primary:** Workbench Indigo with near-white text, used only for choosing files and merging.
- **Hover / Focus:** Darker indigo on hover; a three-pixel translucent focus outline. Active state returns the one-pixel lift.
- **Secondary:** Clean Sheet with a hairline border. It never competes with the merge action.

### Chips

- **Style:** The language switch sits on Utility Mist with two 34px choices and a compact 10px outer radius.
- **State:** The selected language becomes Clean Sheet with Technical Ink and a tiny structural shadow.

### Cards / Containers

- **Corner Style:** The complete workspace uses a 20px radius; drop and file-row containers use 13px.
- **Background:** Clean Sheet for the file workflow, Utility Mist for the output column.
- **Shadow Strategy:** Only the complete workspace uses Workspace Ambient.
- **Border:** One-pixel Hairline Blue Gray throughout.
- **Internal Padding:** 30px on desktop, 18px on small screens.

### Inputs / Fields

- **Style:** Clean Sheet, a one-pixel border, 7px corners, and 44px minimum height.
- **Focus:** Border shifts to Focus Indigo with a soft three-pixel outline.
- **Error / Disabled:** Error files use Document Red on a red-tinted surface. Disabled actions retain their shape and use reduced opacity.

### Navigation

The top bar contains only the product mark, a verified-local status, and the bilingual switch. A horizontal tool tab bar sits directly below it; PDF Join is the first active tab, while planned tools are visibly unavailable. On narrow screens the local status collapses to its lock icon and the tabs scroll horizontally.

### Persistent Drop Zone

The drop target never disappears. It starts as the primary empty state, then remains a clearly droppable 138px work surface above the file list and changes its copy to "Add more PDFs". Users may drop additional documents onto either the target or the existing file list.

### PDF File Row

Each row exposes order, file identity, page count, size, drag affordance, keyboard move controls, and remove. Reordering never relies on drag alone. Invalid or password-protected files remain in place with an explicit red state so users can identify and remove the problem.

## Do's and Don'ts

### Do:

- **Do** keep the merge workflow visible without scrolling on a typical desktop viewport.
- **Do** use the 44px minimum target for every primary or mobile interaction.
- **Do** pair drag-and-drop with visible move-up and move-down buttons.
- **Do** keep the compact add-more drop target visible after every file selection.
- **Do** state the exact browser boundary when describing deletion and memory cleanup.
- **Do** preserve the same information hierarchy in Slovak and English.

### Don't:

- **Don't** imitate ad-heavy PDF upload sites or introduce advertising surfaces.
- **Don't** use glossy SaaS landing-page clichés or generic feature-card grids.
- **Don't** use gradients, gradient text, glassmorphism, or dark neon tool aesthetics.
- **Don't** make vague promises that uploaded documents will be deleted later. Files must not upload at all.
- **Don't** use card-heavy layouts that turn one task into a dashboard.
- **Don't** add analytics, remote fonts, third-party media, or background network calls.
