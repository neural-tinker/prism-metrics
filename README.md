# Prism Bar

[![HACS Custom](https://img.shields.io/badge/HACS-Pending%20Approval%20(Custom%20Repo)-f59e0b.svg?style=flat-square)](https://www.hacs.xyz/)
[![Zero Helpers](https://img.shields.io/badge/Home%20Assistant-Zero%20Helpers-18BCF2.svg?style=flat-square)](https://www.home-assistant.io/)
[![Version](https://img.shields.io/badge/version-v1.0.0-10b981.svg?style=flat-square)](./CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)

Modern multi-entity horizontal & vertical telemetry bar card with 2D/3D styling, shared/independent scaling, and 3-tier severity coloring.

![Prism Bar Feature Story](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/prism-metrics-story.gif)

> **Full Live-Action Walkthrough Video:** Watch simulated clicks, live control adjustments, and interactive transitions in [`prism-metrics-story.mp4`](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/prism-metrics-story.mp4).

---

## Highlights

- **100% Self-Contained (Zero Helpers):** Single-file ES module (`prism-metrics.js`) requiring zero `input_number`, `input_boolean`, `input_select`, or YAML helper packages.
- **Native Edit Mode + Live Settings Gear:** Configure from Home Assistant's standard visual card editor **or** tune live at 60fps directly from wall tablets and kiosk displays via the subtle top-right **Settings Gear** drawer.
- **Safe Persistence (`0` Dashboard Rewrites):** Saves shared card defaults via Home Assistant's native card editor (`config-changed`) and keeps Live Settings Gear overrides in card-owned state (`localStorage` + per-user `frontend/set_user_data`), leaving your Lovelace dashboard untouched.
- **Zero-Lag Card Picker, Sections Grid & Cast Ready:** Instant static preview inside `<hui-card-picker>`, native 12-column Sections grid sizing (`getGridOptions()`), and automatic edge-to-edge scaling in Panel views and Google Cast (`<hc-main>`).

---

## 5-Part Feature Story

### 1. 3D Multi-Entity Telemetry & Dual-Layer Contrast

Horizontal 3D dimensional capsules with synchronized dual-layer text clipping across Optimal Green, Warning Amber, Critical Red, and Inverted Battery Reserve bars.

![3D Multi-Entity Telemetry & Dual-Layer Contrast](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/01-hero-3d-telemetry.png)

### 2. Center-Zero Bipolar Grid & 2D Flat Split Layout

2D Flat bars with Split Header labels and per-entity Center-Zero Bipolar scaling anchoring 0 W for solar grid export (-2,480 W left) vs. battery charge (+1,850 W right).

![Center-Zero Bipolar Grid & 2D Flat Split Layout](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/02-bipolar-solar-split-flat.png)

### 3. Vertical Columns, Shared Scale & 4-Tier Climate Palette

Side-by-side 3D vertical meter columns locked to a proportional Shared 12–30 °C scale across Cool Blue, Optimal Green, Warning Amber, and Critical Red zones.

![Vertical Columns, Shared Scale & 4-Tier Climate Palette](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/03-vertical-climate-shared-scale.png)

### 4. Admin Live Settings Gear & Native HA Pickers

In-card 60fps visual editor drawer for Home Assistant Admins featuring Layout & Bar Style controls, native `<ha-selector>` Entity & MDI Icon pickers, and zero dashboard rewrites.

![Admin Live Settings Gear & Native HA Pickers](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/04-live-settings-drawer.png)

### 5. Full-Screen Wall Panel & Google Cast Matrix

Automatic edge-to-edge viewport expansion in Home Assistant Panel views and Google Cast receivers showcasing an 8-sensor whole-home operations matrix.

![Full-Screen Wall Panel & Google Cast Matrix](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/05-fullscreen-panel-cast.png)

---

## Installation

### Option 1: Manual Installation

1. Download `prism-metrics.js` from the [latest release](https://github.com/neural-tinker/prism-metrics/releases/latest) and copy it to `<config>/www/community/prism-metrics/prism-metrics.js`.
2. In Home Assistant, go to **Settings → Dashboards → ⋮ (top right) → Resources** and add:
   - **URL:** `/local/community/prism-metrics/prism-metrics.js?v=1.0.0`
   - **Resource type:** `JavaScript Module`

### Option 2: HACS / Home Assistant Marketplace — Custom Repository *(Pending Default Catalog Approval)*

> **Note:** Built-in catalog search in HACS / Home Assistant Marketplace is currently **pending [`hacs/default`](https://github.com/hacs/default) review**. Until merged into the default catalog, add this repository as a Custom Repository:

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=neural-tinker&repository=prism-metrics&category=plugin)

1. Open **HACS** (or **Settings → Marketplace** on Home Assistant `2026.11+`).
2. Open **⋮ (top right) → Custom repositories**, paste `https://github.com/neural-tinker/prism-metrics`, select type **Dashboard** (*Plugin*), and click **Add**.
3. Select **Prism Bar**, click **Download**, and reload your browser. HACS registers `/local/community/prism-metrics/prism-metrics.js` automatically.

---

## Quick Start

Search for **Prism Bar** directly in the Home Assistant **Add Card** picker, or add minimal YAML (`custom:prism-metrics` is also registered as a suite alias):

```yaml
type: custom:prism-bar
```

### Solar / Grid Bipolar Power + Inverted Battery Reserve

```yaml
type: custom:prism-bar
title: Solar & Storage Telemetry
orientation: horizontal
bar_style: flat
label_layout: split
entities:
  - entity: sensor.net_grid_power
    name: Net Grid (-Export / +Import)
    icon: mdi:transmission-tower
    min: -4000
    max: 4000
    warning_threshold: 2400
    critical_threshold: 3400
    bipolar: true
  - entity: sensor.home_battery_soc
    name: Home Battery
    icon: mdi:battery-high
    min: 0
    max: 100
    target: 80
    warning_threshold: 40
    critical_threshold: 15
    invert_severity: true
```

---

## Configuration Options

Every setting can be adjusted visually in **Edit Mode**, live for Home Assistant Admins (`is_admin: true`) via the corner **Settings Gear** drawer, or in YAML:

### Card-Level Options (`Layout & Bar Style`)

| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `card_id` | `string` | Auto-generated | Unique card instance ID used for card-owned Live Settings Gear (`localStorage` + `frontend/set_user_data`) persistence. |
| `orientation` | `string` | `"horizontal"` | `"horizontal"` stacked rows or `"vertical"` side-by-side meter columns. |
| `bar_style` | `string` | `"3d"` | `"3d"` dimensional bevel/specular fill or `"flat"` crisp 2D Lovelace fill. |
| `label_layout` | `string` | `"inline"` | `"inline"` capsule overlay with dual-layer contrast clipping or `"split"` header above bar (Horizontal mode). |
| `decimals` | `number` | `-1` | `-1` for automatic smart precision, or `0..3` fixed decimal places. |
| `scaling_mode` | `string` | `"independent"` | `"independent"` per-entity ranges or `"shared"` proportional range across all bars. |
| `shared_auto_range` | `boolean` | `true` | Automatically fit shared min/max envelope across all entities when `scaling_mode: "shared"`. |
| `shared_min` | `number` | `0` | Explicit shared minimum when `shared_auto_range: false`. |
| `shared_max` | `number` | `100` | Explicit shared maximum when `shared_auto_range: false`. |
| `title` | `string` | `"Prism Bar"` | Card header title. |
| `show_header` | `boolean` | `true` | Show or hide the card header row. |
| `show_icon` | `boolean` | `true` | Show or hide entity icons. |
| `show_name` | `boolean` | `true` | Show or hide entity names. |
| `show_value` | `boolean` | `true` | Show or hide formatted numeric values. |
| `bar_height` | `number` | `38` | Horizontal bar thickness in pixels (`20..56`). |
| `column_height` | `number` | `168` | Vertical column track height in pixels (`100..280`). |
| `height_mode` | `string` | `"auto"` | `"auto"` (fit rows on dashboards, full-screen in Panel/Cast), `"fullscreen"`, or `"fixed"`. |
| `card_height` | `number` | `320` | Fixed card height in pixels (`180..800`) when `height_mode: "fixed"`. |
| `entities` | `Array` | 5 demo bars | List of entity strings or per-entity configuration objects (`1..24`). |

### Per-Entity Item Options (`entities[i]`)

| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `entity` | `string` | `""` | Home Assistant entity ID selected via the built-in `<ha-selector>` entity picker. |
| `attribute` | `string` | `""` | Optional state attribute to read instead of `.state`. |
| `name` | `string` | `""` | Custom label override (defaults to `friendly_name`). |
| `unit` | `string` | `""` | `""` (`Auto (From Entity)`), `"none"` (hide unit), or categorized unit (`°C`, `°F`, `%`, `W`, `kW`, `kWh`, `$`, `€`, `£`, etc.). |
| `icon` | `string` | `""` | Custom `mdi:*` icon selected via Home Assistant's built-in MDI icon picker. |
| `min` | `number \| null` | `null` | Custom per-entity minimum (defaults to `attributes.min` or `device_class` range). |
| `max` | `number \| null` | `null` | Custom per-entity maximum (defaults to `attributes.max` or `device_class` range). |
| `bipolar` | `boolean` | `false` | Anchors `0` inside negative-to-positive ranges so negative values fill left/down and positive values fill right/up. |
| `show_ticks` | `boolean` | `true` | Render subtle warning/critical threshold tick marks along this entity's track. |
| `show_target` | `boolean` | `true` | Render target/setpoint marker line when `target` is configured or present on a `climate.*` entity. |
| `target` | `number \| null` | `null` | Optional per-entity target/setpoint marker value. |
| `color_mode` | `string` | `"severity"` | `"severity"` (3-Tier G/Y/R), `"climate"` (4-Tier Blue/G/Y/R), or `"primary"` (`--primary-color`). |
| `threshold_unit` | `string` | `"value"` | Evaluate thresholds as `"value"` (raw sensor units) or `"percent"` (`0..100%` of span). |
| `warning_threshold` | `number` | `60` | Warning (Yellow) threshold (raw sensor value or `%`). |
| `critical_threshold` | `number` | `85` | Critical (Red) threshold (raw sensor value or `%`). |
| `invert_severity` | `boolean` | `false` | Flip severity so low values are Red/Yellow (e.g., battery %, tank level). |
| `decimals` | `number \| null` | `null` | Optional per-entity decimal precision override (`0..3`). |

---

## License

Released under the [MIT License](./LICENSE).
