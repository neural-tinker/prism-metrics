# Prism Metrics

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg?style=flat-square)](https://www.hacs.xyz/)
[![Live Sandbox](https://img.shields.io/badge/Live%20Sandbox-GitHub%20Pages-0ea5e9.svg?style=flat-square)](https://neural-tinker.github.io/prism-metrics/)
[![Zero Helpers](https://img.shields.io/badge/Home%20Assistant-Zero%20Helpers-18BCF2.svg?style=flat-square)](https://www.home-assistant.io/)
[![Version](https://img.shields.io/badge/version-v1.1.4-10b981.svg?style=flat-square)](./CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)

**Prism Metrics** (`v1.1.4`) is a modern, accessible, zero-helper Home Assistant visual telemetry card suite delivered as a single ES module (`prism-metrics.js`) built around a shared `PrismCore` & `PrismHistoryManager` engine.

Every card in the suite shares a common 2D Flat / 3D Dimensional material language, native Home Assistant theme inheritance, **MDI-First `<ha-icon icon="mdi:...">` iconography**, native `<ha-selector>` entity & MDI icon pickers (with View-Mode lazy warming, domain-scoped `hass` signature diffing, `:focus-within` deferral, and an automatic `hass.states`-backed searchable combobox fallback in static sandboxes), identical per-entity range/bipolar/target/severity (`G / Y / R`) settings, native Home Assistant Companion App Haptics (`haptics: true`), and a non-`transform` `inset-inline-end` Live Settings Gear drawer with a top-of-drawer **Admin Lock** (`admin_lock: true` by default, `localStorage` + per-user `frontend/set_user_data`, `0` dashboard rewrites).

![Prism Metrics Preview](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/prism-metrics-story.gif)

> **Try It Live in Your Browser (No Install Required):** Open the [**Interactive GitHub Pages Sandbox**](https://neural-tinker.github.io/prism-metrics/) to test **Prism Metrics**, its Visual Editor, Sections 12-column grid sizing, and Light/Dark themes right in your browser.

---

## Installation

### Option 1: HACS / Home Assistant Marketplace (Recommended)

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=neural-tinker&repository=prism-metrics&category=plugin)

1. Open **HACS** (or **Settings → Marketplace** on Home Assistant `2026.11+`).
2. Search for **Prism Metrics**, click **Download**, and reload your browser. HACS registers `/local/community/prism-metrics/prism-metrics.js` automatically.

### Option 2: Manual Installation

1. Download `prism-metrics.js` from the [latest release](https://github.com/neural-tinker/prism-metrics/releases/latest) and copy it to `<config>/www/community/prism-metrics/prism-metrics.js`.
2. In Home Assistant, go to **Settings → Dashboards → ⋮ (top right) → Resources** and add:
   - **URL:** `/local/community/prism-metrics/prism-metrics.js?v=1.1.4`
   - **Resource type:** `JavaScript Module`

---

## Cards Included in the Suite

| Card Type (`YAML`) | Card Picker Name | Purpose & Visual Archetype |
| :--- | :--- | :--- |
| `custom:prism-bar` | **Prism Bar** | Horizontal contrast-clipped capsules, split-header rows, and vertical thermometer/meter columns. |
| `custom:prism-gauge` | **Prism Gauge** | Multi-entity `180°` semicircle, `240°` horseshoe, and `270°` speedometer dial gauges with scale indicator hands, bead caps, or pure arcs. |
| `custom:prism-sparkline` | **Prism Sparkline** | Live Home Assistant `history/history_during_period` trend & area sparklines (`1h–168h`), monotone-safe splines/steps, and `Min / Avg / Max` badges. |
| `custom:prism-radial` | **Prism Radial** | Nested multi-entity concentric activity rings with interactive legend **or** individual circular donut meters. |
| `custom:prism-stat` | **Prism Stat** | Responsive KPI telemetry stat tiles with severity edge accents, signed target delta variance (`Δ +0.4 °C`), and micro progress strips. |
| `custom:prism-stack` | **Prism Stack** | Proportional multi-entity stacked breakdown bar or tower (`100%` sum share or capacity ceiling with headroom) + `%` share legend. |
| `custom:prism-bullet` | **Prism Bullet** | Quantitative-vs-qualitative bullet chart displaying Optimal / Warning / Critical background bands, inner measure beams, and setpoint cross-markers. |
| `custom:prism-metrics` | **Prism Metrics Suite** | All-in-one suite showcase mosaic & live visualizer mode switcher (`suite`, `bar`, `gauge`, `sparkline`, `radial`, `stat`, `stack`, `bullet`). |

---

## Key Capabilities Across Every Suite Card

- **Unified Per-Entity Configuration (`1..24` Entities):** Every card uses the exact same `entities[i]` schema—Home Assistant Entity Picker, Display Name (`hass.formatEntityName`-aware), categorized Unit Override dropdown, MDI Icon Picker, Custom Min/Max, Center-Zero Bipolar toggle, Threshold Ticks, Target/Setpoint marker, 3-Tier Severity (`Green / Yellow / Red`), 4-Tier Climate (`Blue / Green / Yellow / Red`), Theme Primary Accent, Raw Value vs. `%` Threshold Basis, and Invert Severity (*Low = Red* for batteries & tanks).
- **MDI-First Iconography & Top-of-Drawer Admin Lock (`admin_lock: true`):** Renders native `<ha-icon icon="mdi:...">` icons across card chrome, telemetry badges, and editor actions (retaining descriptive text labels inside the Settings Drawer), with a default-enabled **Admin Lock** toggle at the top of the drawer visible only to Home Assistant Admins.
- **Swappable 3D Dimensional & 2D Flat Surfaces (`bar_style: "3d" | "flat"`):** Switch any card between tactile 3D bevel/specular surfaces and crisp minimal 2D Lovelace styling (`surface_style` is also accepted as a YAML alias).
- **Shared vs. Independent Scaling:** Compare rooms or zones proportionally on a single auto-fitted or manual `shared_min` / `shared_max` scale, or scale mixed sensors (`°C`, `%`, `W`, `$`) independently.
- **Native Companion App Haptics (`haptics: true`) & Well-Behaved (`WB-*`) Architecture:** Built-in Home Assistant `CustomEvent("haptic")` tactile feedback (zero audio), container-responsive flex/grid sizing (`WB-CONTAINER`), fixed/auto Sections grid sizing (`WB-SIZING`), reference-diffed `hass` updates & `:focus-within` picker guards (`WB-HASS-DIFF`), hidden-tab & detached cleanup (`WB-LIFECYCLE`), and full keyboard/screen-reader accessibility (`WB-A11Y`).
- **Zero-Lag Card Picker, Full-Screen Panel & Google Cast Ready:** Lightweight static CSS/SVG previews inside `<hui-card-picker>` (`0` `requestAnimationFrame` loops, `0` asset requests, `0` haptics), full-viewport expansion in Panel views and Google Cast, and `0` helper entity dependencies.

---

## Usage Examples

### 1. Prism Gauge (`custom:prism-gauge`) — Horseshoe & Speedometer Dials
```yaml
type: custom:prism-gauge
card_id: prism_climate_dials
title: Climate & Power Dials
admin_lock: true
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

### 2. Prism Sparkline (`custom:prism-sparkline`) — Live 24h Sensor Trends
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
    name: Net Grid Power
    min: -4000
    max: 4000
    bipolar: true
    warning_threshold: 2400
    critical_threshold: 3400
```

### 3. Prism Radial (`custom:prism-radial`) — Concentric Activity Rings
```yaml
type: custom:prism-radial
title: Household Efficiency Rings
radial_mode: concentric
bar_style: 3d
ring_sweep: "360"
ring_thickness: 13
legend_position: right
entities:
  - entity: sensor.solar_self_sufficiency
    name: Solar Share
    unit: "%"
    warning_threshold: 50
    critical_threshold: 25
    invert_severity: true
  - entity: sensor.lounge_humidity
    name: Indoor Humidity
    unit: "%"
    warning_threshold: 65
    critical_threshold: 80
  - entity: sensor.home_battery_soc
    name: Battery Reserve
    unit: "%"
    warning_threshold: 40
    critical_threshold: 20
    invert_severity: true
```

### 4. Prism Stat (`custom:prism-stat`) — KPI Stat & Target Delta Tiles
```yaml
type: custom:prism-stat
title: Key Home Metrics
columns: 2
bar_style: 3d
accent_style: top
show_delta: true
show_micro_bar: true
entities:
  - entity: sensor.lounge_temperature
    name: Lounge
    target: 21
    warning_threshold: 24
    critical_threshold: 27
  - entity: sensor.daily_energy_cost
    name: Daily Cost
    unit: "$"
    min: 0
    max: 5
    target: 3.0
    warning_threshold: 3.0
    critical_threshold: 4.25
```

### 5. Prism Stack (`custom:prism-stack`) — Proportional Power Load Breakdown
```yaml
type: custom:prism-stack
title: Live Circuit Breakdown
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
    icon: mdi:hvac
  - entity: sensor.ev_charger_power
    name: EV Charger
    icon: mdi:ev-station
  - entity: sensor.kitchen_power
    name: Kitchen & Induction
    icon: mdi:stove
  - entity: sensor.base_load_power
    name: Always-On Base Load
    icon: mdi:home-lightning-bolt
```

### 6. Prism Bullet (`custom:prism-bullet`) — Qualitative Band & Setpoint Chart
```yaml
type: custom:prism-bullet
title: Comfort & Budget Targets
orientation: horizontal
bar_style: 3d
track_height: 32
entities:
  - entity: sensor.lounge_temperature
    name: Lounge Comfort
    color_mode: climate
    min: 12
    max: 30
    target: 21
    warning_threshold: 24
    critical_threshold: 27
  - entity: sensor.daily_energy_cost
    name: Daily Energy Budget
    unit: "$"
    min: 0
    max: 5
    target: 3.0
    warning_threshold: 3.0
    critical_threshold: 4.25
```

### 7. Prism Bar (`custom:prism-bar`) — Horizontal & Vertical Bars
```yaml
type: custom:prism-bar
title: Room Temperatures
orientation: horizontal
bar_style: 3d
scaling_mode: shared
shared_auto_range: false
shared_min: 10
shared_max: 28
entities:
  - entity: sensor.outside_temperature
    name: Outside
    color_mode: climate
    warning_threshold: 24
    critical_threshold: 26.5
    target: 21
  - entity: sensor.lounge_temperature
    name: Lounge
    color_mode: climate
    warning_threshold: 24
    critical_threshold: 26.5
    target: 21
```

---

## Configuration

Add **Prism Metrics** from the Home Assistant **Add Card** picker, tune settings visually in **Edit Mode** or the in-card **Settings Gear** drawer, or configure it in YAML.

### Minimal YAML

```yaml
type: custom:prism-metrics
```

### Full YAML Configuration

```yaml
type: custom:prism-metrics
# card_id: prism_metrics_abc1234  # Optional; auto-generated per card instance when omitted
admin_lock: true
chart_type: suite
orientation: horizontal
bar_style: "3d"
label_layout: inline
title: Prism Metrics Suite
show_header: true
show_icon: true
show_name: true
show_value: true
haptics: true
bar_height: 38
column_height: 168
decimals: -1
scaling_mode: independent
shared_auto_range: true
shared_min: 0
shared_max: 100
height_mode: auto
card_height: 320
entities:
  - entity: ""
    attribute: ""
    name: Lounge Climate
    icon: "mdi:thermometer"
    unit: "°C"
    min: 10
    max: 32
    bipolar: false
    show_ticks: true
    show_target: true
    target: 21
    color_mode: severity
    threshold_unit: value
    warning_threshold: 24
    critical_threshold: 27
    invert_severity: false
    decimals: null
    preview_value: 21.4
  - entity: ""
    attribute: ""
    name: "Solar & Grid Load"
    icon: "mdi:transmission-tower"
    unit: W
    min: 0
    max: 4000
    bipolar: false
    show_ticks: true
    show_target: true
    target: 2400
    color_mode: severity
    threshold_unit: value
    warning_threshold: 2400
    critical_threshold: 3400
    invert_severity: false
    decimals: 0
    preview_value: 1180
  - entity: ""
    attribute: ""
    name: Daily Energy Cost
    icon: "mdi:currency-usd"
    unit: "$"
    min: 0
    max: 5
    bipolar: false
    show_ticks: true
    show_target: true
    target: 3
    color_mode: severity
    threshold_unit: value
    warning_threshold: 3
    critical_threshold: 4.25
    invert_severity: false
    decimals: 2
    preview_value: 3.45
  - entity: ""
    attribute: ""
    name: Peak HVAC Draw
    icon: "mdi:lightning-bolt"
    unit: W
    min: 0
    max: 4000
    bipolar: false
    show_ticks: true
    show_target: true
    target: null
    color_mode: severity
    threshold_unit: value
    warning_threshold: 2400
    critical_threshold: 3400
    invert_severity: false
    decimals: 0
    preview_value: 3640
  - entity: ""
    attribute: ""
    name: Home Battery Reserve
    icon: "mdi:battery-charging-30"
    unit: "%"
    min: 0
    max: 100
    bipolar: false
    show_ticks: true
    show_target: true
    target: 80
    color_mode: severity
    threshold_unit: value
    warning_threshold: 40
    critical_threshold: 15
    invert_severity: true
    decimals: 0
    preview_value: 24
```

### YAML Options

| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `card_id` | `string` | Auto-generated | Unique card instance ID used for card-owned Live Settings Gear (`localStorage` + `frontend/set_user_data`) persistence. |
| `admin_lock` | `boolean` | `true` | Top-of-drawer Admin Lock (visible only to HA Admins). When `true`, hides the Settings Gear and locks card settings for non-admin accounts while keeping all settings visible to Admins. |
| `chart_type` | `string` | `"suite"` | Polymorphic mode on `custom:prism-metrics` (`"suite" \| "bar" \| "gauge" \| "sparkline" \| "radial" \| "stat" \| "stack" \| "bullet"`). |
| `orientation` | `string` | `"horizontal"` | `"horizontal"` or `"vertical"` layout on bar, stack, bullet, and polymorphic `prism-metrics` modes. |
| `bar_style` | `string` | `"3d"` | `"3d"` dimensional bevel/specular surface or `"flat"` crisp 2D Lovelace surface (`surface_style` accepted as YAML alias). |
| `label_layout` | `string` | `"inline"` | `"inline"` contrast-clipped capsule or `"split"` header above horizontal bars. |
| `title` | `string` | `"Prism Metrics Suite"` | Card header title. |
| `show_header` | `boolean` | `true` | Show or hide the card header row. |
| `show_icon` | `boolean` | `true` | Show or hide entity icons. |
| `show_name` | `boolean` | `true` | Show or hide entity display names. |
| `show_value` | `boolean` | `true` | Show or hide formatted entity values. |
| `haptics` | `boolean` | `true` | Enable or disable Home Assistant Companion App haptic feedback (`CustomEvent("haptic")`). |
| `bar_height` | `number` | `38` | Horizontal bar height in pixels (`20..56`). |
| `column_height` | `number` | `168` | Vertical column height in pixels (`100..280`). |
| `decimals` | `number` | `-1` | `-1` for automatic smart precision, or `0..3` fixed decimal places. |
| `scaling_mode` | `string` | `"independent"` | `"independent"` per-entity ranges or `"shared"` proportional range across all items. |
| `shared_auto_range` | `boolean` | `true` | Auto-fit shared min/max envelope across all entities when `scaling_mode: "shared"`. |
| `shared_min` | `number` | `0` | Explicit shared lower bound when `shared_auto_range: false`. |
| `shared_max` | `number` | `100` | Explicit shared upper bound when `shared_auto_range: false`. |
| `height_mode` | `string` | `"auto"` | `"auto"` (fit content on dashboards, full-screen in Panel/Cast), `"fullscreen"`, or `"fixed"`. |
| `card_height` | `number` | `320` | Fixed card height in pixels (`180..800`, default `320` on `prism-metrics`, `300..340` across specialized suite cards) when `height_mode: "fixed"`. |
| `entities` | `Array` | `[...]` (5 default items; see Full YAML) | List of entity strings or per-entity configuration objects (`1..24`). |

### Suite Card-Specific Options (`custom:prism-*`)

| Card | Key | Default | Options / Range | Description |
| :--- | :--- | :--- | :--- | :--- |
| **`prism-bar`** | `orientation` | `"horizontal"` | `"horizontal" \| "vertical"` | Stacked horizontal capsules or vertical meter columns. |
| | `label_layout` | `"inline"` | `"inline" \| "split"` | Dual-layer contrast-clipped inline capsule or split header above bar. |
| | `bar_height` | `38` | `20..56` (`px`) | Horizontal bar height. |
| | `column_height` | `168` | `100..280` (`px`) | Vertical column height. |
| **`prism-gauge`** | `arc_sweep` | `"240"` | `"180" \| "240" \| "270"` | Semicircular (`180°`), horseshoe (`240°`), or speedometer (`270°`) sweep. |
| | `pointer_style` | `"needle"` | `"needle" \| "cap" \| "none"` | Scale indicator hand, luminous arc tip bead, or pure arc. |
| | `columns` | `0` | `0` (`Auto`) or `1..4` | Grid column count. |
| | `gauge_size` | `164` | `120..240` (`px`) | Maximum dial diameter per tile. |
| | `show_min_max` | `true` | `boolean` | Render min/max scale endpoint labels. |
| **`prism-sparkline`** | `layout` | `"rows"` | `"rows" \| "grid"` | Full-width stacked rows or multi-column compact grid. |
| | `hours_to_show` | `24` | `1..168` (`h`) | Home Assistant `history/history_during_period` lookback window in hours. |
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
| | `show_legend` | `true` | `boolean` | Show interactive proportional breakdown legend. |
| | `show_share_pct` | `true` | `boolean` | Show `%` share per entity in the legend. |
| **`prism-bullet`** | `orientation` | `"horizontal"` | `"horizontal" \| "vertical"` | Horizontal bullet rows or vertical bullet columns. |
| | `track_height` | `32` | `22..56` (`px`) | Horizontal bullet thickness. |
| | `column_height` | `168` | `110..280` (`px`) | Vertical bullet height. |
| **`prism-metrics`** | `chart_type` | `"suite"` | `"suite" \| "bar" \| "gauge" \| "sparkline" \| "radial" \| "stat" \| "stack" \| "bullet"` | Showcase mosaic or active visualizer mode (omitting `chart_type` in legacy YAML defaults to `"bar"`). |

### Per-Entity Item Options (`entities[i]` — Shared Across All Suite Cards)

| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `entity` | `string` | `""` | Home Assistant entity ID selected via the built-in Home Assistant entity picker (`<ha-selector>`, with an automatic `hass.states`-backed searchable combobox fallback in static sandboxes). |
| `attribute` | `string` | `""` | Optional state attribute to read instead of `.state`. |
| `name` | `string` | `""` | Custom label override (defaults to `hass.formatEntityName` / `friendly_name`). |
| `unit` | `string` | `""` | `""` (`Auto (From Entity)`), `"none"` (hide unit), or categorized unit (`°C`, `°F`, `%`, `W`, `kW`, `kWh`, `$`, `€`, `£`, etc.). |
| `icon` | `string` | `""` | Custom `mdi:*` icon selected via Home Assistant's built-in MDI icon picker (`<ha-selector>`, with an automatic searchable MDI icon combobox fallback). |
| `min` | `number \| null` | `null` | Custom per-entity minimum (defaults to `attributes.min` or `device_class` range). |
| `max` | `number \| null` | `null` | Custom per-entity maximum (defaults to `attributes.max` or `device_class` range). |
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
