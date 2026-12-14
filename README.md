# Prism Metrics

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg?style=flat-square)](https://www.hacs.xyz/)
[![Live Sandbox](https://img.shields.io/badge/Live%20Sandbox-GitHub%20Pages-0ea5e9.svg?style=flat-square)](https://neural-tinker.github.io/prism-metrics/)
[![Zero Helpers](https://img.shields.io/badge/Home%20Assistant-Zero%20Helpers-18BCF2.svg?style=flat-square)](https://www.home-assistant.io/)
[![Version](https://img.shields.io/badge/version-v1.1.3-10b981.svg?style=flat-square)](./CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)

7-card zero-helper Home Assistant visual telemetry suite (Bar, Gauge, Sparkline, Radial, Stat, Stack & Bullet) with 2D/3D styling and 3-tier severity coloring.

![Prism Metrics Preview](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/prism-metrics-story.gif)

> **Try It Live in Your Browser (No Install Required):** Open the [**Interactive GitHub Pages Sandbox**](https://neural-tinker.github.io/prism-metrics/) to test **Prism Metrics**, its Visual Editor, Sections 12-column grid sizing, and Light/Dark themes right in your browser.
>
> **Full Live-Action Walkthrough Video:** Watch interactive workflows and live state transitions in [`prism-metrics-story.mp4`](https://raw.githubusercontent.com/neural-tinker/prism-metrics/main/dist/prism-metrics-story.mp4).

---

## Installation

### Option 1: HACS / Home Assistant Marketplace (Recommended)

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=neural-tinker&repository=prism-metrics&category=plugin)

1. Open **HACS** (or **Settings → Marketplace** on Home Assistant `2026.11+`).
2. Search for **Prism Metrics**, click **Download**, and reload your browser. HACS registers `/local/community/prism-metrics/prism-metrics.js` automatically.

### Option 2: Manual Installation

1. Download `prism-metrics.js` from the [latest release](https://github.com/neural-tinker/prism-metrics/releases/latest) and copy it to `<config>/www/community/prism-metrics/prism-metrics.js`.
2. In Home Assistant, go to **Settings → Dashboards → ⋮ (top right) → Resources** and add:
   - **URL:** `/local/community/prism-metrics/prism-metrics.js?v=1.1.3`
   - **Resource type:** `JavaScript Module`

---

## Configuration

Add **Prism Metrics** (or any of the 7 individual suite cards: `custom:prism-bar`, `custom:prism-gauge`, `custom:prism-sparkline`, `custom:prism-radial`, `custom:prism-stat`, `custom:prism-stack`, `custom:prism-bullet`) from the Home Assistant **Add Card** picker, tune settings visually in **Edit Mode** or the Admin-only in-card **Settings Gear** drawer, or configure it in YAML.

### Minimal YAML

```yaml
type: custom:prism-metrics
```

### Full YAML Configuration

```yaml
type: custom:prism-metrics
card_id: prism_metrics_home
chart_type: suite # suite | bar | gauge | sparkline | radial | stat | stack | bullet
title: Prism Metrics Suite
bar_style: 3d # 3d | flat (surface_style accepted as alias)
orientation: horizontal # horizontal | vertical (bar, stack, bullet)
label_layout: inline # inline | split (bar)
bar_height: 38 # 20..56 px (horizontal bar)
column_height: 168 # 100..280 px (vertical bar / bullet)
decimals: -1 # -1 (Auto) | 0..3
scaling_mode: independent # independent | shared
shared_auto_range: true
shared_min: 0
shared_max: 100
show_header: true
show_icon: true
show_name: true
show_value: true
haptics: true
height_mode: auto # auto | fullscreen | fixed
card_height: 320 # 180..800 px (when height_mode: fixed)
entities:
  - entity: sensor.lounge_temperature
    name: Lounge Temp
    icon: mdi:thermometer
    unit: "°C"
    min: 10
    max: 32
    target: 21
    bipolar: false
    show_ticks: true
    show_target: true
    color_mode: climate # severity | climate | primary
    threshold_unit: value # value | percent
    warning_threshold: 24
    critical_threshold: 27
    invert_severity: false
  - entity: sensor.home_battery_soc
    name: Home Battery
    icon: mdi:battery-80
    unit: "%"
    min: 0
    max: 100
    target: 80
    warning_threshold: 40
    critical_threshold: 15
    invert_severity: true
```

### YAML Options

| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `card_id` | `string` | Auto-generated | Unique card instance ID used for card-owned Live Settings Gear (`localStorage` + `frontend/set_user_data`) persistence. |
| `chart_type` | `string` | `"suite"` | Active visualizer mode on `custom:prism-metrics`: `"suite"`, `"bar"`, `"gauge"`, `"sparkline"`, `"radial"`, `"stat"`, `"stack"`, or `"bullet"` (legacy configs omitting `chart_type` default to `"bar"`). |
| `title` | `string` | `"Prism Metrics Suite"` | Card header title. |
| `bar_style` | `string` | `"3d"` | `"3d"` dimensional bevel/specular surface or `"flat"` crisp 2D Lovelace surface (`surface_style` accepted as YAML alias). |
| `orientation` | `string` | `"horizontal"` | `"horizontal"` or `"vertical"` layout for `prism-bar`, `prism-stack`, and `prism-bullet`. |
| `label_layout` | `string` | `"inline"` | `"inline"` contrast-clipped capsule or `"split"` header above bar (`prism-bar`). |
| `bar_height` | `number` | `38` | Horizontal bar thickness in pixels (`20..56`, `prism-bar`). |
| `column_height` | `number` | `168` | Vertical column height in pixels (`100..280`, `prism-bar` and `prism-bullet`). |
| `decimals` | `number` | `-1` | `-1` for automatic smart precision, or `0..3` fixed decimal places. |
| `scaling_mode` | `string` | `"independent"` | `"independent"` per-entity ranges or `"shared"` proportional range across all items. |
| `shared_auto_range` | `boolean` | `true` | Auto-fit shared min/max envelope across all entities when `scaling_mode: "shared"`. |
| `shared_min` | `number` | `0` | Explicit shared minimum bound when `shared_auto_range: false`. |
| `shared_max` | `number` | `100` | Explicit shared maximum bound when `shared_auto_range: false`. |
| `show_header` | `boolean` | `true` | Show or hide the card header row. |
| `show_icon` | `boolean` | `true` | Show or hide entity MDI icons. |
| `show_name` | `boolean` | `true` | Show or hide entity display names. |
| `show_value` | `boolean` | `true` | Show or hide formatted entity values. |
| `haptics` | `boolean` | `true` | Enable or disable Home Assistant Companion App haptic feedback (`CustomEvent("haptic")`). |
| `height_mode` | `string` | `"auto"` | `"auto"` (fit content on dashboards, full-screen in Panel/Cast), `"fullscreen"`, or `"fixed"`. |
| `card_height` | `number` | `320` | Fixed card height in pixels (`180..800`) when `height_mode: "fixed"`. |
| `entities` | `Array` | Starter demo items | List of entity strings or per-entity configuration objects (`1..24`). |

### Suite Card-Specific Options (`custom:prism-*`)

| Card | Key | Default | Options / Range | Description |
| :--- | :--- | :--- | :--- | :--- |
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
| **`prism-stack`** | `stack_basis` | `"sum"` | `"sum" \| "capacity"` | `100%` share of active sum or stacked against `capacity_max`. |
| | `capacity_max` | `5000` | `> 0` | Ceiling value when `stack_basis: "capacity"`. |
| | `segment_palette` | `"distinct"` | `"distinct" \| "severity"` | Distinct multi-hue segments (+ severity pip) or direct severity colors. |
| | `track_size` | `42` | `26..72` (`px`) | Segmented bar thickness. |
| | `show_legend` | `true` | `boolean` | Show interactive proportional breakdown legend. |
| | `show_share_pct` | `true` | `boolean` | Show `%` share per entity in the legend. |
| **`prism-bullet`** | `track_height` | `32` | `22..56` (`px`) | Horizontal bullet thickness. |

### Per-Entity Item Options (`entities[i]` — Shared Across All Suite Cards)

| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `entity` | `string` | `""` | Home Assistant entity ID selected via the built-in Home Assistant entity picker (`<ha-selector>`, with an automatic `hass.states`-backed searchable combobox fallback in static sandboxes). |
| `attribute` | `string` | `""` | Optional state attribute to read instead of `.state`. |
| `name` | `string` | `""` | Custom label override (defaults to `friendly_name`). |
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
