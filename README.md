# Prism Metrics

[![HACS Custom](https://img.shields.io/badge/HACS-Pending%20Approval%20(Custom%20Repo)-f59e0b.svg?style=flat-square)](https://www.hacs.xyz/)
[![Live Sandbox](https://img.shields.io/badge/Live%20Sandbox-GitHub%20Pages-0ea5e9.svg?style=flat-square)](https://neural-tinker.github.io/prism-metrics/)
[![Zero Helpers](https://img.shields.io/badge/Home%20Assistant-Zero%20Helpers-18BCF2.svg?style=flat-square)](https://www.home-assistant.io/)
[![Version](https://img.shields.io/badge/version-v1.1.0-10b981.svg?style=flat-square)](./CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)

7-card zero-helper Home Assistant visual telemetry suite (Bar, Gauge, Sparkline, Radial, Stat, Stack & Bullet) with 2D/3D styling and 3-tier severity coloring.

![Prism Metrics Feature Story](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/prism-metrics-story.gif)

> **Try It Live in Your Browser (No Install Required):** Open the [**Interactive GitHub Pages Sandbox**](https://neural-tinker.github.io/prism-metrics/) to test **Prism Metrics**, its Visual Editor, Sections 12-column grid sizing, Light/Dark themes, and 5 simulated Home Assistant entity domains right in your browser.
>
> **Full Live-Action Walkthrough Video:** Watch simulated clicks, live control adjustments, and interactive transitions in [`prism-metrics-story.mp4`](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/prism-metrics-story.mp4).

---

## Highlights

- **100% Self-Contained (Zero Helpers):** Single-file ES module (`prism-metrics.js`) requiring zero `input_number`, `input_boolean`, `input_select`, or YAML helper packages.
- **Native Edit Mode + Live Settings Gear:** Configure from Home Assistant's standard visual card editor **or** tune live at 60fps directly from wall tablets and kiosk displays via the subtle top-right **Settings Gear** drawer.
- **Safe Persistence (`0` Dashboard Rewrites):** Saves shared card defaults via Home Assistant's native card editor (`config-changed`) and keeps Live Settings Gear overrides in card-owned state (`localStorage` + per-user `frontend/set_user_data`), leaving your Lovelace dashboard untouched.
- **Zero-Lag Card Picker, Sections Grid & Cast Ready:** Instant static preview inside `<hui-card-picker>`, native 12-column Sections grid sizing (`getGridOptions()`), and automatic edge-to-edge scaling in Panel views and Google Cast (`<hc-main>`).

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

Add **Prism Metrics** directly from the Home Assistant **Add Card** picker, or use minimal YAML:

```yaml
type: custom:prism-metrics
```

---

## Configuration Options

Every setting can be adjusted visually in **Edit Mode**, live via the corner **Settings Gear** drawer, or in YAML:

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

---

## License

Released under the [MIT License](./LICENSE).
