---
name: "AeroPredict Aviation Intelligence"
description: "Dark-navy glassmorphic design system for commercial flight delay and cancellation prediction."
---

## Overview

AeroPredict is a commercial aviation intelligence platform built for flight operations analysts, dispatchers, and travelers. The interface pairs deep midnight-navy surfaces with restrained frosted-glass layers, high-contrast tabular telemetry, and crisp geometric typography inspired by Linear, Stripe, and FlightRadar24.

The design prioritizes instant scannability under high information density. Glassmorphism is applied selectively to primary analytical panels, navigation rails, and modal overlays—never as decorative clutter—so status signals, flight codes, and ML prediction outputs remain sharp and legible.

## Colors

The primary visual direction is a deep midnight-navy dark theme (`#071426`) that eliminates harsh pure-black halation while giving aviation status hues clear semantic separation.

- **Deep Midnight Navy (`surface`, `background`):** Anchors the canvas and establishes cockpit-grade depth.
- **Aviation Blue (`primary`):** Drives primary actions, active navigation states, and key interactive controls.
- **Electric Sky Blue (`secondary`):** Highlights live telemetry accents, active flight paths, and boarding states.
- **Status Tokens (`on-time`, `delayed`, `cancelled`, `boarding`, `unknown`):** Reserved strictly for flight operational states and prediction outcomes; never used decoratively.

```yaml
colors:
  primary: "#2563EB"
  on-primary: "#F8FAFC"
  primary-container: "#1D4ED8"
  on-primary-container: "#EFF6FF"
  secondary: "#38BDF8"
  on-secondary: "#071426"
  secondary-container: "#0C4A6E"
  on-secondary-container: "#E0F2FE"
  background: "#071426"
  on-background: "#F8FAFC"
  surface: "#071426"
  surface-container-lowest: "#040D1A"
  surface-container-low: "#0B1B32"
  surface-container: "#0F223D"
  surface-container-high: "#162C4D"
  surface-container-highest: "#1E375C"
  on-surface: "#F8FAFC"
  on-surface-variant: "#94A3B8"
  outline: "#334155"
  outline-variant: "#1E293B"
  on-time: "#22C55E"
  on-on-time: "#052E16"
  delayed: "#F59E0B"
  on-delayed: "#071426"
  cancelled: "#EF4444"
  on-cancelled: "#071426"
  boarding: "#38BDF8"
  on-boarding: "#071426"
  unknown: "#94A3B8"
  on-unknown: "#071426"
  error: "#EF4444"
  on-error: "#071426"
  error-container: "#450A0A"
  on-error-container: "#FEE2E2"
  shadow: "#020813"
  scrim: "#020813"
```

## Typography

**Wix Madefor Display** anchors headlines and hero telemetry with geometric precision. **Instrument Sans** handles all UI labels, form controls, and analytical copy. **Source Code Pro** renders IATA/ICAO airport codes, flight numbers, timestamps, and tabular metrics with `tabular-nums` alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -0.96px
  display-lg-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.64px
  headline-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.45px
  headline-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.22px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
```

## Layout & Spacing

Desktop applications use a persistent 256px left navigation rail paired with a fluid main workspace (max-width 1440px, 24px page padding, 20px grid gutters). On tablet and mobile viewports, the sidebar collapses into a slide-over drawer and multi-column grids stack into a single column with horizontally scrollable data tables.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 20px
  gutter-xl: 24px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on tonal navy surface stepping (`surface` → `surface-container-low` → `surface-container`) combined with controlled glassmorphism on key analytical containers (`bg-surface-container/75 backdrop-blur-md border border-outline-variant/60`) and subtle ambient shadows (`0 12px 32px -8px rgba(2, 8, 19, 0.55)`). Avoid glowing neon borders, excessive blur stacking, or glass effects on nested table rows.

## Shapes

AeroPredict uses disciplined, technical corner radii—sharp enough to feel engineered, soft enough to remain approachable. Never use pill-shaped containers for data cards.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 10px
  lg: 12px
  xl: 16px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp, fast, and purposeful, respecting `prefers-reduced-motion`. Interactive controls respond within 120ms; panels and drawers enter with a 220ms decelerating curve. Nothing pulses or loops purely for decoration.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, operational, and trustworthy. State what is measured, what is predicted, and what is unavailable without marketing fluff.
- **Capitalisation:** Sentence case for headings, labels, and table headers; uppercase monospace for IATA/ICAO codes (`JFK`, `LAX`, `BBI`) and flight numbers (`UA 418`).
- **Actions:** Verb-first labels (`Predict Flight Status`, `Explore Dashboard`, `Filter Flights`).
- **Data Integrity:** Clearly label demonstration or sample telemetry when the backend API is disconnected; display `Not available` for missing model fields rather than fabricating estimates.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
