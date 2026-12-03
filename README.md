# Prism Metrics

[![HACS Custom](https://img.shields.io/badge/HACS-Pending%20Approval%20(Custom%20Repo)-f59e0b.svg?style=flat-square)](https://www.hacs.xyz/)
[![Zero Helpers](https://img.shields.io/badge/Home%20Assistant-Zero%20Helpers-18BCF2.svg?style=flat-square)](https://www.home-assistant.io/)
[![Version](https://img.shields.io/badge/version-v1.1.0-10b981.svg?style=flat-square)](./CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)

7-card zero-helper Home Assistant visual telemetry suite (Bar, Gauge, Sparkline, Radial, Stat, Stack & Bullet) with 2D/3D styling and 3-tier severity coloring.

![Prism Metrics Feature Story](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/prism-metrics-story.gif)

> **Full Live-Action Walkthrough Video:** Watch simulated clicks, live control adjustments, and interactive transitions in [`prism-metrics-story.mp4`](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/prism-metrics-story.mp4).

---

## Highlights

- **7-Card Telemetry Suite in One Zero-Helper Bundle:** Single ES module (`prism-metrics.js`) registering `prism-bar`, `prism-gauge`, `prism-sparkline`, `prism-radial`, `prism-stat`, `prism-stack`, `prism-bullet`, and the all-in-one `prism-metrics` showcase switcher—requiring zero `input_*` helper entities or YAML packages.
- **Swappable 3D Dimensional & 2D Flat Surfaces:** Every visualizer shares tactile 3D bevel/specular lighting (`bar_style: "3d"`), crisp minimal 2D styling (`bar_style: "flat"`), Shared vs. Independent scaling, Center-Zero Bipolar ranges, and 3-Tier Severity (`G/Y/R`) + 4-Tier Climate coloring with Invert Severity.
- **Native Edit Mode + Admin Live Settings Gear (`0` Dashboard Rewrites):** Configure any suite card with native Home Assistant `<ha-selector>` Entity and MDI Icon pickers in **Edit Mode** (`config-changed`) or tune live at 60fps via the Admin-only **Settings Gear** drawer (`localStorage` + per-user `frontend/set_user_data`).
- **Zero-Lag Card Picker, Sections Grid & Cast Ready:** Instant static SVG/CSS previews across all 8 Card Picker tiles (`0` asset requests, `0` `requestAnimationFrame` loops), native 12-column Sections grid sizing (`getGridOptions()`), and automatic edge-to-edge scaling in Panel views and Google Cast (`<hc-main>`).

---

## Cards Included in the Suite

| Card Type (`YAML`) | Card Picker Name | Purpose & Visual Archetype |
| :--- | :--- | :--- |
| `custom:prism-bar` | **Prism Bar** | Horizontal contrast-clipped capsules, split-header rows, and vertical thermometer/meter columns. |
| `custom:prism-gauge` | **Prism Gauge** | Multi-entity `180°` semicircle, `240°` horseshoe, and `270°` speedometer dial gauges with scale indicator hands, bead caps, or pure arcs. |
| `custom:prism-sparkline` | **Prism Sparkline** | Live Home Assistant `history/history_during_period` trend & area sparklines (`1h–168h`), monotone-safe splines/steps, and `Min · Avg · Max` badges. |
| `custom:prism-radial` | **Prism Radial** | Nested multi-entity concentric activity rings with interactive legend **or** individual circular donut meters. |
| `custom:prism-stat` | **Prism Stat** | Responsive KPI telemetry stat tiles with severity edge accents, signed target delta variance (`Δ +0.4 °C`), and micro progress strips. |
| `custom:prism-stack` | **Prism Stack** | Proportional multi-entity stacked breakdown bar or tower (`100%` sum share or capacity ceiling with headroom) + `%` share legend. |
| `custom:prism-bullet` | **Prism Bullet** | Quantitative-vs-qualitative bullet chart displaying Optimal / Warning / Critical background bands, inner measure beams, and setpoint cross-markers. |
| `custom:prism-metrics` | **Prism Metrics Suite** | All-in-one suite showcase mosaic & live visualizer mode switcher (`suite`, `bar`, `gauge`, `sparkline`, `radial`, `stat`, `stack`, `bullet`). |

---

## 5-Part Feature Story

### 1. 7-Card Visual Telemetry Suite Mosaic

All 7 Prism Metrics visualizers (Bar, Gauge, Sparkline, Radial, Stat, Stack, and Bullet) rendered from a single zero-helper ES module with 3D Dimensional styling.

![7-Card Visual Telemetry Suite Mosaic](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/01-suite-7-card-showcase.png)

### 2. 3D Horseshoe Dial Gauges & Concentric Activity Rings

Multi-entity 180°, 240°, and 270° dial gauges (`custom:prism-gauge`) and concentric/donut activity rings (`custom:prism-radial`) with scale needles, luminous tip beads, and 3-tier severity.

![3D Horseshoe Dial Gauges & Concentric Activity Rings](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/02-3d-horseshoe-dial-gauges.png)

### 3. 24h Monotone Spline Sparklines & Target-Delta KPI Tiles

Smooth 24-hour monotone cubic spline & step history sparklines (`custom:prism-sparkline`) with Min · Avg · Max badges alongside KPI target-variance stat tiles (`custom:prism-stat`).

![24h Monotone Spline Sparklines & Target-Delta KPI Tiles](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/03-24h-spline-history-sparklines.png)

### 4. Proportional Power Stack & Admin Live Settings Drawer

Multi-circuit proportional power stack (`custom:prism-stack`) with capacity headroom alongside the Admin-only 60fps Live Settings Drawer and native Home Assistant `<ha-selector>` pickers.

![Proportional Power Stack & Admin Live Settings Drawer](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/04-stack-breakdown-live-drawer.png)

### 5. Full-Screen Wall Panel & Google Cast Bullet Matrix

Automatic edge-to-edge viewport scaling in Home Assistant Panel views and Google Cast displays showcasing qualitative severity-band bullet charts (`custom:prism-bullet`) and live full-screen suite switching.

![Full-Screen Wall Panel & Google Cast Bullet Matrix](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/05-fullscreen-panel-cast.png)

---

## Installation

### Option 1: Manual Installation

1. Download `prism-metrics.js` from the [latest release](https://github.com/neural-tinker/prism-metrics/releases/latest) and copy it to `<config>/www/community/prism-metrics/prism-metrics.js`.
2. In Home Assistant, go to **Settings → Dashboards → ⋮ (top right) → Resources** and add:
   - **URL:** `/local/community/prism-metrics/prism-metrics.js?v=1.1.0`
   - **Resource type:** `JavaScript Module`

### Option 2: HACS / Home Assistant Marketplace — Custom Repository *(Pending Default Catalog Approval)*

> **Note:** Built-in catalog search in HACS / Home Assistant Marketplace is currently **pending [`hacs/default`](https://github.com/hacs/default) review**. Until merged into the default catalog, add this repository as a Custom Repository:

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=neural-tinker&repository=prism-metrics&category=plugin)

1. Open **HACS** (or **Settings → Marketplace** on Home Assistant `2026.11+`).
2. Open **⋮ (top right) → Custom repositories**, paste `https://github.com/neural-tinker/prism-metrics`, select type **Dashboard** (*Plugin*), and click **Add**.
3. Select **Prism Metrics**, click **Download**, and reload your browser. HACS registers `/local/community/prism-metrics/prism-metrics.js` automatically.

---

## Quick Start

Search for **Prism Bar**, **Prism Gauge**, **Prism Sparkline**, **Prism Radial**, **Prism Stat**, **Prism Stack**, **Prism Bullet**, or **Prism Metrics Suite** directly in the Home Assistant **Add Card** picker, or add YAML:

```yaml
type: custom:prism-metrics
chart_type: suite
```

### Horseshoe & Speedometer Gauges (`custom:prism-gauge`)

```yaml
type: custom:prism-gauge
title: Climate & Power Dials
arc_sweep: "240"
bar_style: 3d
pointer_style: needle
columns: 2
entities:
  - entity: sensor.lounge_temperature
    name: Lounge Temp
    min: 10
    max: 32
    target: 21
    warning_threshold: 24
    critical_threshold: 27
  - entity: sensor.home_battery_soc
    name: Home Battery
    min: 0
    max: 100
    target: 80
    warning_threshold: 40
    critical_threshold: 15
    invert_severity: true
```

### Live 24h Spline & Bipolar Sparklines (`custom:prism-sparkline`)

```yaml
type: custom:prism-sparkline
title: 24-Hour Telemetry Trends
layout: rows
bar_style: 3d
hours_to_show: 24
curve_style: smooth
fill_area: true
show_extrema: true
entities:
  - entity: sensor.lounge_temperature
    name: Lounge Climate
    target: 21
    warning_threshold: 24
    critical_threshold: 27
  - entity: sensor.net_grid_power
    name: Net Grid Power (-Export / +Import)
    min: -4000
    max: 4000
    bipolar: true
    warning_threshold: 2400
    critical_threshold: 3400
```

### Proportional Circuit Load Stack (`custom:prism-stack`)

```yaml
type: custom:prism-stack
title: Whole-Home Load Stack
orientation: horizontal
bar_style: 3d
stack_basis: capacity
capacity_max: 5000
segment_palette: distinct
show_legend: true
show_share_pct: true
entities:
  - entity: sensor.hvac_power
    name: HVAC Heat Pump
  - entity: sensor.ev_charger_power
    name: EV Garage Charger
  - entity: sensor.kitchen_power
    name: Kitchen & Induction
  - entity: sensor.base_load_power
    name: Always-On Base Load
```

---

## Configuration Options

Every setting can be adjusted visually in **Edit Mode**, live for Home Assistant Admins (`is_admin: true`) via the corner **Settings Gear** drawer, or in YAML:

### Shared Card-Level Options (All Suite Cards)

| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `card_id` | `string` | Auto-generated | Unique card instance ID used for card-owned Live Settings Gear (`localStorage` + `frontend/set_user_data`) persistence. |
| `bar_style` | `string` | `"3d"` | `"3d"` dimensional bevel/specular surface or `"flat"` crisp 2D Lovelace surface (`surface_style` accepted as YAML alias). |
| `decimals` | `number` | `-1` | `-1` for automatic smart precision, or `0..3` fixed decimal places. |
| `scaling_mode` | `string` | `"independent"` | `"independent"` per-entity ranges or `"shared"` proportional range across all items. |
| `shared_auto_range` | `boolean` | `true` | Auto-fit shared min/max envelope across all entities when `scaling_mode: "shared"`. |
| `shared_min` / `shared_max` | `number` | `0` / `100` | Explicit shared bounds when `shared_auto_range: false`. |
| `title` | `string` | Card Name | Card header title. |
| `show_header` | `boolean` | `true` | Show or hide the card header row. |
| `show_icon` / `show_name` / `show_value` | `boolean` | `true` | Show or hide entity icons, names, and formatted values. |
| `height_mode` | `string` | `"auto"` | `"auto"` (fit content on dashboards, full-screen in Panel/Cast), `"fullscreen"`, or `"fixed"`. |
| `card_height` | `number` | `300..340` | Fixed card height in pixels (`180..800`) when `height_mode: "fixed"`. |
| `entities` | `Array` | Starter demo items | List of entity strings or per-entity configuration objects (`1..24`). |

### Card-Specific Options

| Card | Key | Default | Options / Range | Description |
| :--- | :--- | :--- | :--- | :--- |
| **`prism-bar`** | `orientation` | `"horizontal"` | `"horizontal" \| "vertical"` | Stacked horizontal capsules or vertical meter columns. |
| | `label_layout` | `"inline"` | `"inline" \| "split"` | Dual-layer contrast-clipped inline capsule or split header above bar. |
| | `bar_height` / `column_height` | `38` / `168` | `20..56` / `100..280` (`px`) | Horizontal bar height or vertical column height. |
| **`prism-gauge`** | `arc_sweep` | `"240"` | `"180" \| "240" \| "270"` | Semicircular (`180°`), horseshoe (`240°`), or speedometer (`270°`) sweep. |
| | `pointer_style` | `"needle"` | `"needle" \| "cap" \| "none"` | Scale indicator hand, luminous arc tip bead, or pure arc. |
| | `columns` | `0` | `0` (`Auto`) or `1..4` | Grid column count. |
| | `gauge_size` | `164` | `120..240` (`px`) | Maximum dial diameter per tile. |
| | `show_min_max` | `true` | `boolean` | Render min/max scale endpoint labels. |
| **`prism-sparkline`** | `layout` | `"rows"` | `"rows" \| "grid"` | Full-width stacked rows or multi-column compact grid. |
| | `hours_to_show` | `24` | `1..168` (`h`) | Home Assistant history lookback window in hours. |
| | `curve_style` | `"smooth"` | `"smooth" \| "linear" \| "step"` | Monotone cubic spline, linear polyline, or discrete step hold. |
| | `fill_area` | `true` | `boolean` | Shade area beneath the sparkline curve. |
| | `spark_height` | `62` | `40..140` (`px`) | Sparkline chart height per item. |
| | `show_extrema` | `true` | `boolean` | Display `Min · Avg · Max` summary line. |
| **`prism-radial`** | `radial_mode` | `"concentric"` | `"concentric" \| "rings"` | Nested concentric activity rings or individual donut grid. |
| | `ring_sweep` | `"360"` | `"360" \| "270"` | Full circle (`360°`) or open arc (`270°`). |
| | `ring_thickness` | `13` | `8..22` (`px`) | Ring stroke thickness. |
| | `legend_position` | `"right"` | `"right" \| "bottom"` | Legend placement in concentric mode. |
| | `columns` | `0` | `0` (`Auto`) or `1..4` | Grid columns in `"rings"` mode. |
| **`prism-stat`** | `columns` | `0` | `0` (`Auto`) or `1..4` | KPI tile grid columns. |
| | `accent_style` | `"top"` | `"top" \| "left" \| "badge" \| "none"` | Severity edge bar or badge-only accent. |
| | `show_delta` | `true` | `boolean` | Show signed delta vs. `target` (`Δ`) or `%` of span pill. |
| | `show_micro_bar` | `true` | `boolean` | Show slim bottom progress strip with ticks/target/bipolar markers. |
| **`prism-stack`** | `orientation` | `"horizontal"` | `"horizontal" \| "vertical"` | Horizontal segmented bar or vertical stacked tower. |
| | `stack_basis` | `"sum"` | `"sum" \| "capacity"` | `100%` share of active sum or stacked against `capacity_max`. |
| | `capacity_max` | `5000` | `> 0` | Ceiling value when `stack_basis: "capacity"`. |
| | `segment_palette` | `"distinct"` | `"distinct" \| "severity"` | Distinct multi-hue segments (+ severity pip) or direct severity colors. |
| | `track_size` | `42` | `26..72` (`px`) | Segmented bar thickness. |
| | `show_legend` / `show_share_pct` | `true` | `boolean` | Show breakdown legend and `%` share per entity. |
| **`prism-bullet`** | `orientation` | `"horizontal"` | `"horizontal" \| "vertical"` | Horizontal bullet rows or vertical bullet columns. |
| | `track_height` / `column_height` | `32` / `168` | `22..56` / `110..280` (`px`) | Horizontal bullet thickness or vertical bullet height. |
| **`prism-metrics`** | `chart_type` | `"suite"` | `"suite" \| "bar" \| "gauge" \| "sparkline" \| "radial" \| "stat" \| "stack" \| "bullet"` | Showcase mosaic or active visualizer mode (omitting `chart_type` in legacy YAML defaults to `"bar"`). |

### Per-Entity Item Options (`entities[i]` — Shared Across All Suite Cards)

| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `entity` | `string` | `""` | Home Assistant entity ID selected via the built-in `<ha-selector>` entity picker. |
| `attribute` | `string` | `""` | Optional state attribute to read instead of `.state`. |
| `name` | `string` | `""` | Custom label override (defaults to `friendly_name`). |
| `unit` | `string` | `""` | `""` (`Auto (From Entity)`), `"none"` (hide unit), or categorized unit (`°C`, `°F`, `%`, `W`, `kW`, `kWh`, `$`, `€`, `£`, etc.). |
| `icon` | `string` | `""` | Custom `mdi:*` icon selected via Home Assistant's built-in MDI icon picker (`<ha-selector>`). |
| `min` / `max` | `number \| null` | `null` | Custom per-entity minimum/maximum (defaults to `attributes.min`/`max` or `device_class` range). |
| `bipolar` | `boolean` | `false` | Anchors `0` inside negative-to-positive ranges (`min < 0 < max`). |
| `show_ticks` | `boolean` | `true` | Render warning/critical threshold ticks or guide lines. |
| `show_target` | `boolean` | `true` | Render target/setpoint marker when `target` is configured or present on a `climate.*` entity. |
| `target` | `number \| null` | `null` | Optional per-entity target/setpoint value. |
| `color_mode` | `string` | `"severity"` | `"severity"` (3-Tier G/Y/R), `"climate"` (4-Tier Blue/G/Y/R), or `"primary"` (`--primary-color`). |
| `threshold_unit` | `string` | `"value"` | Evaluate thresholds as `"value"` (raw sensor units) or `"percent"` (`0..100%` of span). |
| `warning_threshold` | `number` | `60` | Warning (Yellow) threshold (raw sensor value or `%`). |
| `critical_threshold` | `number` | `85` | Critical (Red) threshold (raw sensor value or `%`). |
| `invert_severity` | `boolean` | `false` | Flip severity so low values are Red/Yellow (e.g., battery %, tank level). |
| `decimals` | `number \| null` | `null` | Optional per-entity decimal precision override (`0..3`). |

---

## License

Released under the [MIT License](./LICENSE).
