---
name: RE:BUILD Industrial Intelligence
colors:
  surface: '#111418'
  surface-dim: '#111418'
  surface-bright: '#36393e'
  surface-container-lowest: '#0b0e12'
  surface-container-low: '#191c20'
  surface-container: '#1d2024'
  surface-container-high: '#272a2e'
  surface-container-highest: '#323539'
  on-surface: '#e1e2e8'
  on-surface-variant: '#c1c7d1'
  inverse-surface: '#e1e2e8'
  inverse-on-surface: '#2e3135'
  outline: '#8b919b'
  outline-variant: '#414750'
  surface-tint: '#9acbff'
  primary: '#9acbff'
  on-primary: '#003355'
  primary-container: '#5495d3'
  on-primary-container: '#002c4b'
  inverse-primary: '#0f629c'
  secondary: '#72d5e2'
  on-secondary: '#00363c'
  secondary-container: '#329eab'
  on-secondary-container: '#002f34'
  tertiary: '#45dfa4'
  on-tertiary: '#003825'
  tertiary-container: '#00a574'
  on-tertiary-container: '#003120'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#d0e4ff'
  primary-fixed-dim: '#9acbff'
  on-primary-fixed: '#001d34'
  on-primary-fixed-variant: '#004a79'
  secondary-fixed: '#90f1ff'
  secondary-fixed-dim: '#72d5e2'
  on-secondary-fixed: '#001f23'
  on-secondary-fixed-variant: '#004f56'
  tertiary-fixed: '#68fcbf'
  tertiary-fixed-dim: '#45dfa4'
  on-tertiary-fixed: '#002114'
  on-tertiary-fixed-variant: '#005137'
  background: '#111418'
  on-background: '#e1e2e8'
  surface-variant: '#323539'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 34px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 18px
    letterSpacing: 0em
  body-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0em
  body-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0.01em
  code-lg:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: -0.02em
  code-md:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: -0.01em
  code-sm:
    fontFamily: JetBrains Mono
    fontSize: 10px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.02em
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 10px
    fontWeight: '600'
    lineHeight: 12px
    letterSpacing: 0.08em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 0.5rem
  margin: 0.75rem
  space-xs: 0.125rem
  space-sm: 0.25rem
  space-md: 0.5rem
  space-lg: 0.75rem
  space-xl: 1rem
---

## Brand & Style

This design system delivers an austere, mission-critical operational workspace engineered for industrial telemetry, automated manufacturing workflows, and precision engineering R&D. Drawing inspiration from precision CNC machinery interfaces, aerospace digital controls, and laboratory test instruments, the system rejects ornamental trends, playful rounding, and consumer software tropes. 

The aesthetic is grounded in **Technical Brutalism meets High-Density Precision**:
- High information density with zero decorative filler. Every pixel serves situational awareness, rapid parsing, and operational diagnostics.
- Rigid mechanical structure using disciplined grid boundaries, micro-borders, and disciplined typography.
- An authoritative, dark instrumentation feel that evokes deep engineering competence, calm focus under stress, and relentless accuracy.

## Colors

The color architecture is built for extended observation under low-light control-room and engineering bay environments, minimizing eye fatigue while maintaining critical signal-to-noise ratios.

### Base Surfaces & Boundaries
- **Base Canvas (`#101317`):** The structural viewport foundation for non-interactive gutters and workspace backdrops.
- **Panel Surface (`#161B21`):** Structural panels, sidebars, dockable tool windows, and toolbars.
- **Elevated Canvas (`#1C232B`):** Modals, flyouts, contextual menus, tooltips, and actively focused inspection panes.
- **Structural Border (`#2A333D`):** Crisp, uniform 1px structural framing defining the edge of every data partition.

### Data & Status Signaling
- **Primary Text (`#E6EBF0`):** High legibility for readings, active parameters, and headers.
- **Secondary Text (`#9BA8B5`):** Standard documentation, metadata keys, and secondary descriptors.
- **Muted Text (`#687786`):** Inactive states, column units, and baseline grid anchors.
- **Focus / Primary Action (`#4B8DCA`):** Precision electric blue designated for key interaction states, active tabs, and primary controls.
- **Telemetry Secondary (`#52B8C5`):** Restrained cyan reserved for cross-referencing indicators, active axes, and diagnostic highlights.
- **Status Verification (`#34D399` / `#10B981`):** Operational tolerances met, completed calibration, verified integrity.
- **Status Alert / Caution (`#FBBF24` / `#F59E0B`):** Parameter drift, unverified simulation models, pending review.
- **Status Critical Failure (`#F87171` / `#EF4444`):** Fault codes, structural tolerance breaches, thermal overruns.

## Typography

The typographic hierarchy separates human-readable interface navigation from raw numerical data and machine output.

- **Primary UI (`Inter`):** Selected for structural neutrality, tight tracking, and exceptional readability at compact 11px–13px sizes. Used for panel headers, operational narratives, action menus, and workflow controls.
- **Instrument Monospace (`JetBrains Mono`):** Dedicated to serial codes, part numbers, coordinate axes (X/Y/Z/θ), sensor streams, tolerances, timestamp streams, and terminal logs. Tabular figures ensure rigid vertical alignment down high-volume data tables.
- **Label Caps:** Formatted in uppercase monospace with expanded letter-spacing (`0.08em`) to label metadata keys, telemetry units, and table headers without visual weight dominance.

## Layout & Spacing

The workstation operates on a compact 4px base increment to support extreme visual density. 

### Grid Philosophy
- **Tiled Docking Layout:** Uses a continuous fluid grid segmented by fixed-width inspection toolbars (280px–360px), multi-axis split views, and telemetry docks.
- **Micro-Gutters:** Tight 8px (`0.5rem`) gutters between docked frames keep maximum viewport surface available for CAD viewports, finite element analysis (FEA) plots, and tabular datasets.
- **Layout Adaptability:**
  - **Desktop / Multi-Monitor (1440px+):** Full multi-column view with simultaneously pinned tree navigation, interactive 3D/viewport stage, parameter stack, and live telemetry log.
  - **Single Display / Field Laptop (1024px–1439px):** Inspector panels collapse into tabbed side-drawers; primary split remains 70% viewport / 30% metric inspector.
  - **Tablet Field Diagnostic (Under 1024px):** Grid converts to stacked accordion modules with persistent top-level breadcrumb and emergency status ribbon.

## Elevation & Depth

This system intentionally excludes drop shadows, ambient blur halos, and skeuomorphic gradients. Elevation is communicated purely through **tonal stepped surfaces and precise geometric borders**:

1. **Level 0 (Base Canvas - `#101317`):** Non-interactive canvas beneath modular tool containers.
2. **Level 1 (Docked Containers - `#161B21`):** Bordered with a uniform `1px solid #2A333D`. Houses grids, visualizers, and parameter tables.
3. **Level 2 (Active/Hovered Modules - `#1C232B`):** Transient dialogs, popovers, dropdown lists, and hovered rows use this elevated value, bordered by `#2A333D` or `#4B8DCA` when focused.
4. **Context Layer (Overlays & Inspectors):** Layered via a 1px border shift to `#4B8DCA` or `#52B8C5` rather than blurred or softened shadows, providing unambiguous technical boundaries.

## Shapes

The design system employs a restrained corner treatment of **4px (`0.25rem`)** across inputs, panels, tags, and buttons. 

- **Containers & Panels:** Maximum 4px radius, preserving an industrial chassis feel. 
- **Data Cells & Table Rows:** 0px radius to guarantee razor-sharp alignment along vertical grid edges.
- **Interactive Buttons & Form Fields:** 4px radius to distinguish actionable control surfaces from passive panel frames.
- **Pills and Full Rounding:** Strictly prohibited; rounded pill badges conflict with the engineering ethos of the workstation.

## Components

### Buttons & Action Triggers
- **Primary:** Background `#4B8DCA`, text `#101317` (bold `Inter`), 4px border radius. Hover transitions to `#5CA0DE`. No shadows.
- **Secondary / Panel Actions:** Background transparent, border `1px solid #2A333D`, text `#E6EBF0`. Hover shifts background to `#1C232B` and border to `#4B8DCA`.
- **Destructive / Abort:** Background transparent, border `1px solid #EF4444`, text `#F87171`. On active click, `#EF4444` background with `#101317` text.
- **Height & Padding:** Standard height is 28px (`space-sm` vertical, `space-md` horizontal) for ultra-compact toolbars.

### Input Fields & Parameter Steppers
- Height: 26px to 28px.
- Background: `#101317`, border: `1px solid #2A333D`, text: `JetBrains Mono` `#E6EBF0`.
- Focus State: Border snaps to `1px solid #4B8DCA` with zero focus glow ring.
- Unit Adornments: Fixed right-aligned text in `JetBrains Mono` at `#687786` (e.g., `mm`, `kN`, `rpm`, `°C`).

### Status Chips & Technical Badges
- Construction: `JetBrains Mono` 10px uppercase, padding `2px 6px`, 2px radius, `1px solid` border.
- **Nominal / Verified:** Background `rgba(16, 185, 129, 0.08)`, border `rgba(16, 185, 129, 0.3)`, text `#34D399`.
- **Advisory / Warning:** Background `rgba(245, 158, 11, 0.08)`, border `rgba(245, 158, 11, 0.3)`, text `#FBBF24`.
- **Fault / Risk:** Background `rgba(239, 68, 68, 0.08)`, border `rgba(239, 68, 68, 0.3)`, text `#F87171`.

### Data Tables & Parameter Lists
- Row Height: 26px compact, 32px standard.
- Zebra striping: Alternate `#161B21` and `#13171D`. Hover state: `#1C232B`.
- Header: `#101317` background, `1px solid #2A333D` bottom border, `JetBrains Mono` 10px uppercase labels (`#9BA8B5`).
- Numeric Values: Tabular alignment (`JetBrains Mono`), right-aligned with fixed decimal places.

### Breadcrumbs & Workspace Pathfinders
- Formatted as `ROOT / SUB-ASSEMBLY / PART-ID` using `JetBrains Mono` 11px.
- Delimiter: Right-facing chevron or slash in `#687786`.
- Active terminal node highlighted in `#E6EBF0` with a leading 6px colored indicator showing sub-assembly status.

### Instrumentation Cards & Telemetry Blocks
- Frame: `#161B21` fill with `1px solid #2A333D`.
- Card Header: Integrated toolbar strip (`24px` height) with panel title (`label-caps`), sensor address, and lock/pin actions.
- Content: Micro-sparklines (1.5px stroke, no area gradient) paired directly with large-format tabular readouts (`code-lg`).