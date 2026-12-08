# Changelog

All notable changes to **Prism Metrics** (`prism-metrics`) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
