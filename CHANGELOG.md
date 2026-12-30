# Changelog

All notable changes to **Prism Metrics** (`prism-metrics`) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.4] - 2026-12-30

### Added
- Top-of-drawer **Admin Lock** (`admin_lock: true` by default) visible only to Home Assistant Admins, hiding the Settings Gear and locking card settings for non-admin accounts while keeping all controls available to Admins.
- **MDI-First `<ha-icon icon="mdi:...">` iconography** across card chrome, telemetry entity badges, suite headers, and editor controls (with offline/Cast inline SVG fallback only when `<ha-icon>` is unregistered).
- Support for `hass.formatEntityName` for automatic Home Assistant entity display naming.

### Changed
- Upgraded `<prism-*-editor>` to lazy-warm Home Assistant's native `<ha-selector>` entity & MDI icon pickers in View Mode with memoized schemas, domain-scoped `hass` signature diffing, and `:focus-within` / pointer interaction deferral.
- Switched `.settings-drawer` to non-`transform` `inset-inline-end` positioning with soft-keyboard `resize` focus guarding for iOS/Android Companion Apps.

## [1.1.3] - 2026-12-13

### Added
- Native **Home Assistant Companion App Haptics** (`haptics: true` by default, zero audio) across all 8 suite elements and editors with a `"Haptic Feedback"` toggle in `<prism-*-editor>`.
- Searchable `hass.states`-backed Shadow DOM Entity & MDI Icon combobox fallback alongside native Home Assistant `<ha-selector>` pickers so editors work seamlessly in both Home Assistant Core and static GitHub Pages sandboxes.
- Upgraded the static GitHub Pages interactive demo (`docs/`) with all 8 suite cards, domain telemetry sensors, quick-switch presets, and an offline live telemetry simulator.

### Changed
- Switched HACS installation documentation to **Default Catalog** mode following `hacs/default` approval.
- Hardened DOM XSS safety and verified 100% `WB-*` Well-Behaved Card compliance across all 8 registered custom elements.

## [1.1.1] - 2026-12-08

### Added
- Initial public HACS & Home Assistant Marketplace release of `prism-metrics` (`type: custom:prism-metrics`).
- 100% self-contained single-file ES module with zero external Home Assistant `input_*` helper dependencies.
- Shared visual configuration editor (`<prism-metrics-editor>`) available in both native Home Assistant Edit Mode and the in-card **Live Settings Gear** drawer.
- Safe persistence via `config-changed` in Home Assistant's card editor plus card-owned Live Settings Gear overrides (`localStorage` + per-user `frontend/set_user_data`, leaving the Lovelace dashboard untouched).
- Zero-lag static preview inside Home Assistant's **Add Card** picker (`<hui-card-picker>`), Home Assistant Sections grid sizing (`getGridOptions()`), and full-viewport Panel & Google Cast support.

## [1.1.0] - 2026-12-07

### Added
- Initial public HACS & Home Assistant Marketplace release of `prism-metrics` (`type: custom:prism-metrics`).
- 100% self-contained single-file ES module with zero external Home Assistant `input_*` helper dependencies.
- Shared visual configuration editor (`<prism-metrics-editor>`) available in both native Home Assistant Edit Mode and the in-card **Live Settings Gear** drawer.
- Safe persistence via `config-changed` in Home Assistant's card editor plus card-owned Live Settings Gear overrides (`localStorage` + per-user `frontend/set_user_data`, leaving the Lovelace dashboard untouched).
- Zero-lag static preview inside Home Assistant's **Add Card** picker (`<hui-card-picker>`), Home Assistant Sections grid sizing (`getGridOptions()`), and full-viewport Panel & Google Cast support.

## [1.0.0] - 2026-12-02

### Added
- Initial public HACS & Home Assistant Marketplace release of `prism-metrics` (`Prism Bar`, `type: custom:prism-bar` / `custom:prism-metrics`).
- 100% self-contained single-file ES module with zero external Home Assistant `input_*` helper dependencies.
- Shared visual configuration editor available in both native Home Assistant Edit Mode (`config-changed`) and the Admin-only in-card **Live Settings Gear** drawer (`localStorage` + per-user `frontend/set_user_data`, leaving the Lovelace dashboard untouched).
- Zero-lag static preview inside Home Assistant's **Add Card** picker (`<hui-card-picker>`), Home Assistant Sections grid sizing (`getGridOptions()`), and full-viewport Panel & Google Cast support.
