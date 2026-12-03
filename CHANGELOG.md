# Changelog

All notable changes to **Prism Metrics** (`prism-metrics`) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-02

### Added
- Expanded `prism-metrics` into a **7-Card Visual Telemetry Suite** (`8` registered custom elements + editors in a single zero-helper ES module):
  - **`prism-gauge` (`Prism Gauge`):** Multi-entity `180°` semicircle, `240°` horseshoe, and `270°` speedometer dial gauges with scale indicator hands, luminous tip beads, or pure progress arcs.
  - **`prism-sparkline` (`Prism Sparkline`):** Live Home Assistant `history/history_during_period` trend & area sparklines (`1h–168h`) with 60s caching (`PrismHistoryManager`), monotone-safe cubic splines / linear / step geometry, and `Min · Avg · Max` summary badges.
  - **`prism-radial` (`Prism Radial`):** Nested concentric multi-entity activity rings with interactive legend and individual circular donut meter grids.
  - **`prism-stat` (`Prism Stat`):** Responsive KPI telemetry stat tiles with severity edge accents, signed target variance (`Δ`), and slim micro-progress strips.
  - **`prism-stack` (`Prism Stack`):** Proportional multi-entity stacked breakdown bar or tower (`100%` active sum share or capacity ceiling with available headroom) and `%` share legend.
  - **`prism-bullet` (`Prism Bullet`):** Quantitative-vs-qualitative bullet chart rendering Optimal / Warning / Critical (+ 4-tier Climate Cool) background bands, inner measure beams, and setpoint cross-markers.
  - **`prism-metrics` (`Prism Metrics Suite`):** Upgraded into an all-in-one 7-visualizer showcase mosaic & live `chart_type` mode switcher (`suite`, `bar`, `gauge`, `sparkline`, `radial`, `stat`, `stack`, `bullet`), preserving backward compatibility for legacy `v1.0.0` YAML configs omitting `chart_type`.

## [1.0.0] - 2026-12-02

### Added
- Initial public HACS & Home Assistant Marketplace release of `prism-metrics` (`Prism Bar`, `type: custom:prism-bar` / `custom:prism-metrics`).
- 100% self-contained single-file ES module with zero external Home Assistant `input_*` helper dependencies.
- Shared visual configuration editor available in both native Home Assistant Edit Mode (`config-changed`) and the Admin-only in-card **Live Settings Gear** drawer (`localStorage` + per-user `frontend/set_user_data`, leaving the Lovelace dashboard untouched).
- Zero-lag static preview inside Home Assistant's **Add Card** picker (`<hui-card-picker>`), Home Assistant Sections grid sizing (`getGridOptions()`), and full-viewport Panel & Google Cast support.
