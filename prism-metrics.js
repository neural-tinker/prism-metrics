/*!
 * Prism Metrics (prism-metrics)
 * @version 1.1.3
 * @author neural-tinker
 * @license MIT
 * Copyright (c) 2026 neural-tinker
 * Zero-helper standalone Home Assistant custom card packaged for HACS & HA Marketplace.
 */

const SUITE_TAG = "prism-metrics";
const PRIMARY_CARD_TAG = "prism-bar";
const SUITE_TITLE = "Prism Metrics";
const CARD_TITLE = "Prism Metrics";
const CARD_VERSION = "1.1.3";
const CARD_DESCRIPTION = "7-card zero-helper Home Assistant visual telemetry suite (Bar, Gauge, Sparkline, Radial, Stat, Stack & Bullet) with 2D/3D styling and 3-tier severity coloring.";
const ASSET_BASE_URL = `/local/cards/${SUITE_TAG}/assets`;
const SAVE_DEBOUNCE_MS = 400;
const HISTORY_CACHE_TTL_MS = 60000;

/**
 * Home Assistant Companion App Haptics (`window` `CustomEvent("haptic")`, zero audio).
 * Official HA `HapticType` values: "light", "medium", "heavy", "selection",
 * "success", "warning", "failure".
 */
const VALID_HAPTIC_TYPES = Object.freeze(
  new Set(["light", "medium", "heavy", "selection", "success", "warning", "failure"])
);
const HAPTIC_SELECTION_THROTTLE_MS = 50;
const HAPTIC_PENDING_DEFAULT_TTL_MS = 8000;

function isHapticTargetDisabled(el) {
  if (!el || typeof el !== "object") return true;
  if (el.disabled === true) return true;
  if (typeof el.matches === "function" && el.matches(":disabled")) return true;
  if (typeof el.getAttribute === "function" && el.getAttribute("aria-disabled") === "true") {
    return true;
  }
  if (typeof el.closest === "function" && el.closest("[disabled], [aria-disabled='true']")) {
    return true;
  }
  return false;
}

function dispatchCompanionHaptic(type = "light") {
  if (typeof window === "undefined" || !VALID_HAPTIC_TYPES.has(type)) return;
  window.dispatchEvent(new CustomEvent("haptic", { detail: type }));
}

// Populated automatically by `/ha publish` when bundling `cards/<slug>/assets/*`
// into a single-file HACS release (`community/<slug>/<slug>.js`).
const INLINE_ASSETS = Object.freeze({});

/* -------------------------------------------------------------------------- */
/* PrismCore: Extensible Style, Palette, Unit & Icon Registries               */
/* -------------------------------------------------------------------------- */

const PRISM_BAR_STYLES = Object.freeze({
  "3d": {
    id: "3d",
    label: "3D Dimensional (Tactile Bevel & Specular)",
  },
  flat: {
    id: "flat",
    label: "2D Flat (Crisp Minimal Lovelace)",
  },
});

const PRISM_COLOR_MODES = Object.freeze({
  severity: {
    id: "severity",
    label: "3-Tier Severity (Green / Yellow / Red)",
    tiers: Object.freeze([
      { role: "optimal", color: "var(--success-color, #43a047)" },
      { role: "warning", color: "var(--warning-color, #ffa600)" },
      { role: "critical", color: "var(--error-color, #db4437)" },
    ]),
  },
  climate: {
    id: "climate",
    label: "4-Tier Climate Band (Blue / Green / Yellow / Red)",
    coolColor: "var(--info-color, #039be5)",
    tiers: Object.freeze([
      { role: "optimal", color: "var(--success-color, #43a047)" },
      { role: "warning", color: "var(--warning-color, #ffa600)" },
      { role: "critical", color: "var(--error-color, #db4437)" },
    ]),
  },
  primary: {
    id: "primary",
    label: "Theme Primary Accent",
    tiers: Object.freeze([
      { role: "primary", color: "var(--primary-color, #03a9f4)" },
    ]),
  },
});

/**
 * Theme-harmonized multi-segment categorical palette used by `prism-stack`
 * when `segment_palette: "distinct"` so adjacent Optimal segments remain
 * immediately distinguishable in both Light and Dark HA themes.
 */
const PRISM_DISTINCT_PALETTE = Object.freeze([
  "var(--primary-color, #03a9f4)",
  "var(--success-color, #43a047)",
  "var(--warning-color, #ffa600)",
  "color-mix(in srgb, var(--primary-color, #03a9f4) 45%, #ab47bc)",
  "var(--info-color, #00acc1)",
  "var(--error-color, #db4437)",
  "color-mix(in srgb, var(--success-color, #43a047) 52%, #00897b)",
  "color-mix(in srgb, var(--warning-color, #ffa600) 55%, #fb8c00)",
]);

const UNIT_OVERRIDE_GROUPS = Object.freeze([
  Object.freeze({
    group: null,
    options: Object.freeze([
      Object.freeze({ value: "", label: "Auto (From Entity)" }),
      Object.freeze({ value: "none", label: "No Unit" }),
    ]),
  }),
  Object.freeze({
    group: "Climate & Environment",
    options: Object.freeze([
      Object.freeze({ value: "°C", label: "°C (Celsius)" }),
      Object.freeze({ value: "°F", label: "°F (Fahrenheit)" }),
      Object.freeze({ value: "K", label: "K (Kelvin)" }),
      Object.freeze({ value: "%", label: "% (Percent / Humidity / Level)" }),
      Object.freeze({ value: "hPa", label: "hPa (Pressure)" }),
      Object.freeze({ value: "inHg", label: "inHg (Pressure)" }),
      Object.freeze({ value: "psi", label: "psi (Pressure)" }),
      Object.freeze({ value: "bar", label: "bar (Pressure)" }),
      Object.freeze({ value: "ppm", label: "ppm (CO2 / Concentration)" }),
      Object.freeze({ value: "µg/m³", label: "µg/m³ (Particulate)" }),
      Object.freeze({ value: "lx", label: "lx (Illuminance)" }),
      Object.freeze({ value: "dB", label: "dB (Sound Level)" }),
      Object.freeze({ value: "UV", label: "UV Index" }),
    ]),
  }),
  Object.freeze({
    group: "Power & Energy",
    options: Object.freeze([
      Object.freeze({ value: "W", label: "W (Watts)" }),
      Object.freeze({ value: "kW", label: "kW (Kilowatts)" }),
      Object.freeze({ value: "MW", label: "MW (Megawatts)" }),
      Object.freeze({ value: "Wh", label: "Wh (Watt-hours)" }),
      Object.freeze({ value: "kWh", label: "kWh (Kilowatt-hours)" }),
      Object.freeze({ value: "V", label: "V (Volts)" }),
      Object.freeze({ value: "A", label: "A (Amps)" }),
      Object.freeze({ value: "VA", label: "VA (Volt-Amps)" }),
      Object.freeze({ value: "Hz", label: "Hz (Frequency)" }),
    ]),
  }),
  Object.freeze({
    group: "Currency & Cost",
    options: Object.freeze([
      Object.freeze({ value: "$", label: "$ (Dollar)" }),
      Object.freeze({ value: "€", label: "€ (Euro)" }),
      Object.freeze({ value: "£", label: "£ (Pound)" }),
      Object.freeze({ value: "¢", label: "¢ (Cents)" }),
      Object.freeze({ value: "$/kWh", label: "$/kWh (Tariff Rate)" }),
    ]),
  }),
  Object.freeze({
    group: "Volume, Flow, Speed & System",
    options: Object.freeze([
      Object.freeze({ value: "L", label: "L (Liters)" }),
      Object.freeze({ value: "gal", label: "gal (Gallons)" }),
      Object.freeze({ value: "m³", label: "m³ (Cubic Meters)" }),
      Object.freeze({ value: "L/min", label: "L/min (Flow Rate)" }),
      Object.freeze({ value: "GPM", label: "GPM (Gallons/min)" }),
      Object.freeze({ value: "mm", label: "mm (Precipitation)" }),
      Object.freeze({ value: "in", label: "in (Inches)" }),
      Object.freeze({ value: "km/h", label: "km/h (Speed)" }),
      Object.freeze({ value: "mph", label: "mph (Speed)" }),
      Object.freeze({ value: "m/s", label: "m/s (Wind Speed)" }),
      Object.freeze({ value: "MB/s", label: "MB/s (Throughput)" }),
      Object.freeze({ value: "Mbps", label: "Mbps (Network Rate)" }),
      Object.freeze({ value: "GB", label: "GB (Storage / Memory)" }),
      Object.freeze({ value: "ms", label: "ms (Latency)" }),
    ]),
  }),
]);

const KNOWN_UNIT_VALUES = new Set(
  UNIT_OVERRIDE_GROUPS.flatMap((g) => g.options.map((o) => o.value))
);

/**
 * Built-in crisp 24x24 MDI vector path catalog so standalone sandboxes,
 * `<hui-card-picker>`, and Google Cast receivers always display icons cleanly
 * even before Home Assistant icon sets finish lazy-loading.
 */
const MDI_ICON_PATHS = Object.freeze({
  "mdi:thermometer":
    "M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z",
  "mdi:water-percent":
    "M12 3.25C12 3.25 6 10 6 14C6 17.32 8.69 20 12 20A6 6 0 0 0 18 14C18 10 12 3.25 12 3.25M14.47 9.97L15.53 11.03L9.53 17.03L8.47 15.97M9.75 10A1.25 1.25 0 0 1 11 11.25A1.25 1.25 0 0 1 9.75 12.5A1.25 1.25 0 0 1 8.5 11.25A1.25 1.25 0 0 1 9.75 10M14.25 14.5A1.25 1.25 0 0 1 15.5 15.75A1.25 1.25 0 0 1 14.25 17A1.25 1.25 0 0 1 13 15.75A1.25 1.25 0 0 1 14.25 14.5Z",
  "mdi:lightning-bolt": "M11 15H6L13 1V9H18L11 23V15Z",
  "mdi:flash": "M7 2V13H10V22L17 10H13L17 2H7Z",
  "mdi:transmission-tower":
    "M8.28 5.45L6.5 4.55L7.76 2H16.23L17.5 4.55L15.72 5.44L15 4H9L8.28 5.45M18.62 8H14.09L13.3 5H10.7L9.91 8H5.38L4.1 10.55L5.89 11.44L6.62 10H17.38L18.1 11.45L19.89 10.56L18.62 8M17.77 22H15.7L15.46 21.1L12 18.5L8.54 21.1L8.3 22H6.23L9.12 11H11.19L10.65 13.05L12 14.1L13.35 13.05L12.81 11H14.88L17.77 22M11.4 15.85L9.87 14.65L9.13 17.46L11.4 15.85M14.87 17.46L14.13 14.65L12.6 15.85L14.87 17.46Z",
  "mdi:solar-power":
    "M4 2H20L22 14H2L4 2M4.24 10H9.67L9.89 6H4.91L4.24 10M14.11 6L14.33 10H19.76L19.09 6H14.11M11.67 10H12.33L12.11 6H11.89L11.67 10M11 16H13V20H17V22H7V20H11V16Z",
  "mdi:currency-usd":
    "M7 15H9C9 16.08 10.37 17 12 17C13.63 17 15 16.08 15 15C15 13.9 13.96 13.5 11.76 12.97C9.64 12.44 7 11.78 7 9C7 7.21 8.47 5.69 10.5 5.18V3H13.5V5.18C15.53 5.69 17 7.21 17 9H15C15 7.92 13.63 7 12 7C10.37 7 9 7.92 9 9C9 10.1 10.04 10.5 12.24 11.03C14.36 11.56 17 12.22 17 15C17 16.79 15.53 18.31 13.5 18.82V21H10.5V18.82C8.47 18.31 7 16.79 7 15Z",
  "mdi:battery-charging-30":
    "M12 20H8V6H16V12.5H14.5L12 17.5V20M16.67 4H15V2H9V4H7.33A1.33 1.33 0 0 0 6 5.33V20.67C6 21.4 6.6 22 7.33 22H16.67A1.33 1.33 0 0 0 18 20.67V5.33C18 4.6 17.4 4 16.67 4M14 16H16.5L13.5 22V18H11.5L14 13V16Z",
  "mdi:battery-high":
    "M16 18H8V6H16M16.67 4H15V2H9V4H7.33A1.33 1.33 0 0 0 6 5.33V20.67C6 21.4 6.6 22 7.33 22H16.67A1.33 1.33 0 0 0 18 20.67V5.33C18 4.6 17.4 4 16.67 4M15 14H9V17H15V14M15 10H9V13H15V10Z",
  "mdi:gauge":
    "M12 16A3 3 0 0 1 9 13C9 11.88 9.61 10.9 10.5 10.39L20.21 4.77L14.68 14.35C14.18 15.33 13.17 16 12 16M12 3C13.81 3 15.5 3.5 16.97 4.32L14.87 5.53C14 5.19 13 5 12 5A8 8 0 0 0 4 13C4 15.21 4.89 17.21 6.34 18.65H6.35C6.74 19.04 6.74 19.67 6.35 20.06C5.96 20.45 5.32 20.45 4.93 20.07V20.07C3.12 18.26 2 15.76 2 13A10 10 0 0 1 12 3M22 13C22 15.76 20.88 18.26 19.07 20.07V20.07C18.68 20.45 18.05 20.45 17.66 20.06C17.27 19.67 17.27 19.04 17.66 18.65V18.65C19.11 17.2 20 15.21 20 13C20 12 19.81 11 19.46 10.1L20.67 8C21.5 9.5 22 11.18 22 13Z",
  "mdi:chart-bar": "M22 21H2V3H4V19H6V10H10V19H12V6H16V19H18V14H22V21Z",
  "mdi:chart-line": "M16 11.78L20.24 4.45L21.97 5.45L16.74 14.5L10.23 10.75L5.46 19H22V21H2V3H4V17.54L9.5 8L16 11.78Z",
  "mdi:chart-donut":
    "M13 2.05V5.08C16.39 5.57 19 8.47 19 12C19 12.9 18.82 13.75 18.5 14.54L21.12 16.07C21.68 14.83 22 13.45 22 12C22 6.82 18.05 2.55 13 2.05M12 19A7 7 0 0 1 5 12C5 8.47 7.61 5.57 11 5.08V2.05C5.94 2.55 2 6.81 2 12A10 10 0 0 0 17.66 20.24L16.05 17.57C14.9 18.47 13.5 19 12 19Z",
  "mdi:water": "M12 20A6 6 0 0 1 6 14C6 10 12 3.25 12 3.25S18 10 18 14A6 6 0 0 1 12 20Z",
  "mdi:memory":
    "M17 17H7V7H17M21 11V9H19V7C19 5.89 18.1 5 17 5H15V3H13V5H11V3H9V5H7C5.89 5 5 5.89 5 7V9H3V11H5V13H3V15H5V17A2 2 0 0 0 7 19H9V21H11V19H13V21H15V19H17A2 2 0 0 0 19 17V15H21V13H19V11M15 15H9V9H15V15Z",
  "mdi:ev-station":
    "M19.77 7.23L19.78 7.22L16.06 3.5L15 4.56L17.11 6.67C16.17 7.03 15.5 7.93 15.5 9A2.5 2.5 0 0 0 18 11.5C18.36 11.5 18.69 11.42 19 11.29V18.5A1 1 0 0 1 18 19.5A1 1 0 0 1 17 18.5V14A2 2 0 0 0 15 12H14V5A2 2 0 0 0 12 3H6A2 2 0 0 0 4 5V21H14V13.5H15.5V18.5A2.5 2.5 0 0 0 18 21A2.5 2.5 0 0 0 20.5 18.5V9C20.5 8.31 20.22 7.68 19.77 7.23M18 10A1 1 0 0 1 17 9A1 1 0 0 1 18 8A1 1 0 0 1 19 9A1 1 0 0 1 18 10M8 18V13.5H6L10 6V11H12L8 18M6 5H12V7H6V5Z",
  "mdi:home-lightning-bolt":
    "M12 3L2 12H5V20H19V12H22L12 3M11.5 18V14H9L12.5 7V11H15L11.5 18Z",
  "mdi:hvac":
    "M12 2A10 10 0 1 0 22 12A10 10 0 0 0 12 2M12 4A8 8 0 0 1 19.93 11H15.82A4 4 0 0 0 13 8.18V4.07A8 8 0 0 1 12 4M11 4.07V8.18A4 4 0 0 0 8.18 11H4.07A8 8 0 0 1 11 4.07M12 10A2 2 0 1 1 10 12A2 2 0 0 1 12 10M4.07 13H8.18A4 4 0 0 0 11 15.82V19.93A8 8 0 0 1 4.07 13M13 19.93V15.82A4 4 0 0 0 15.82 13H19.93A8 8 0 0 1 13 19.93Z",
  "mdi:stove":
    "M8 6A1 1 0 1 1 7 7A1 1 0 0 1 8 6M12 6A1 1 0 1 1 11 7A1 1 0 0 1 12 6M16 6A1 1 0 1 1 15 7A1 1 0 0 1 16 6M4 4H20A2 2 0 0 1 22 6V20A2 2 0 0 1 20 22H4A2 2 0 0 1 2 20V6A2 2 0 0 1 4 4M4 10V20H20V10H4M6 12H18V18H6V12Z",
  "mdi:bullseye-arrow":
    "M12 2A10 10 0 0 0 2 12A10 10 0 0 0 12 22A10 10 0 0 0 22 12H20A8 8 0 0 1 12 20A8 8 0 0 1 4 12A8 8 0 0 1 12 4V2M12 6A6 6 0 0 0 6 12A6 6 0 0 0 12 18A6 6 0 0 0 18 12H16A4 4 0 0 1 12 16A4 4 0 0 1 8 12A4 4 0 0 1 12 8V6M19 2L15 6L16.4 7.4L13.18 10.62C12.82 10.24 12.43 10 12 10A2 2 0 0 0 10 12A2 2 0 0 0 12 14A2 2 0 0 0 14 12C14 11.57 13.76 11.18 13.38 10.82L16.6 7.6L18 9L22 5L19 2Z",
  "mdi:ceiling-light":
    "M8 9H16L21 16H3L8 9M11 2H13V7H11V2M12 19A3 3 0 0 0 15 16H9A3 3 0 0 0 12 19Z",
  "mdi:motion-sensor":
    "M10 2A2 2 0 0 1 12 4A2 2 0 0 1 10 6A2 2 0 0 1 8 4A2 2 0 0 1 10 2M15.89 8.11C15.5 7.72 14.83 7 13.53 7H11C9.6 7 8.5 5.9 8.5 4.5H7C7 6.45 8.27 8.1 10 8.7V13.5L7.2 16.3L8.6 17.7L12 14.3V10H13.1L15.1 12H18V10.5H15.8L14.5 9.2M18.5 3.5L17.4 4.6C18.4 5.6 19 7 19 8.5H20.5C20.5 6.6 19.7 4.8 18.5 3.5M16.3 5.7L15.2 6.8C15.7 7.3 16 8 16 8.5H17.5C17.5 7.4 17 6.4 16.3 5.7Z",
  "mdi:speaker-wireless":
    "M12 12A3 3 0 0 0 9 15A3 3 0 0 0 12 18A3 3 0 0 0 15 15A3 3 0 0 0 12 12M12 20A5 5 0 0 1 7 15A5 5 0 0 1 12 10A5 5 0 0 1 17 15A5 5 0 0 1 12 20M12 4A2 2 0 0 1 14 6A2 2 0 0 1 12 8C10.89 8 10 7.1 10 6C10 4.89 10.89 4 12 4M17 2H7C5.89 2 5 2.89 5 4V20A2 2 0 0 0 7 22H17A2 2 0 0 0 19 20V4C19 2.89 18.1 2 17 2Z",
  "mdi:weather-partly-cloudy":
    "M12.74 5.47C15.1 6.5 16.35 9.03 15.92 11.46C17.19 12.56 18 14.19 18 16V16.17C19.65 16.58 21 18.14 21 20A4 4 0 0 1 17 24H6A5 5 0 0 1 1 19C1 16.36 3.06 14.22 5.65 14.03C6.63 11.67 8.95 10 11.67 10C12.35 10 13 10.11 13.62 10.31C13.86 8.7 13 7.05 11.45 6.37C9.9 5.69 8.1 6.24 7.21 7.64L5.53 6.57C7 4.24 10.03 4.29 12.74 5.47M12 2L13.09 4.26L15.5 4.63L13.75 6.34L14.18 8.75L12 7.61L9.82 8.75L10.25 6.34L8.5 4.63L10.91 4.26L12 2Z",
  "mdi:white-balance-sunny":
    "M3.55 19.09L4.96 20.5L6.76 18.71L5.34 17.29M12 6C8.69 6 6 8.69 6 12S8.69 18 12 18 18 15.31 18 12C18 8.68 15.31 6 12 6M20 13H23V11H20M17.24 18.71L19.04 20.5L20.45 19.09L18.66 17.29M20.45 5L19.04 3.6L17.24 5.39L18.66 6.81M13 1H11V4H13M6.76 5.39L4.96 3.6L3.55 5L5.34 6.81L6.76 5.39M1 13H4V11H1M13 20H11V23H13",
});

/**
 * Default per-entity settings shared across EVERY card in the `prism-metrics`
 * suite (`prism-bar`, `prism-gauge`, `prism-sparkline`, `prism-radial`,
 * `prism-stat`, `prism-stack`, `prism-bullet`, and `prism-metrics`).
 */
const DEFAULT_ENTITY_SETTINGS = Object.freeze({
  entity: "",
  attribute: "",
  name: "",
  icon: "",
  unit: "",
  min: null,
  max: null,
  bipolar: false,
  show_ticks: true,
  show_target: true,
  target: null,
  color_mode: "severity", // "severity" | "climate" | "primary"
  threshold_unit: "value", // "value" | "percent"
  warning_threshold: 60,
  critical_threshold: 85,
  invert_severity: false,
  decimals: null,
  preview_value: null,
});

const DEFAULT_ENTITIES = Object.freeze([
  Object.freeze({
    ...DEFAULT_ENTITY_SETTINGS,
    name: "Lounge Climate",
    icon: "mdi:thermometer",
    unit: "°C",
    min: 10,
    max: 32,
    target: 21,
    warning_threshold: 24,
    critical_threshold: 27,
    preview_value: 21.4,
  }),
  Object.freeze({
    ...DEFAULT_ENTITY_SETTINGS,
    name: "Solar & Grid Load",
    icon: "mdi:transmission-tower",
    unit: "W",
    min: 0,
    max: 4000,
    target: 2400,
    warning_threshold: 2400,
    critical_threshold: 3400,
    decimals: 0,
    preview_value: 1180,
  }),
  Object.freeze({
    ...DEFAULT_ENTITY_SETTINGS,
    name: "Daily Energy Cost",
    icon: "mdi:currency-usd",
    unit: "$",
    min: 0,
    max: 5,
    target: 3.0,
    warning_threshold: 3.0,
    critical_threshold: 4.25,
    decimals: 2,
    preview_value: 3.45,
  }),
  Object.freeze({
    ...DEFAULT_ENTITY_SETTINGS,
    name: "Peak HVAC Draw",
    icon: "mdi:lightning-bolt",
    unit: "W",
    min: 0,
    max: 4000,
    target: null,
    warning_threshold: 2400,
    critical_threshold: 3400,
    decimals: 0,
    preview_value: 3640,
  }),
  Object.freeze({
    ...DEFAULT_ENTITY_SETTINGS,
    name: "Home Battery Reserve",
    icon: "mdi:battery-charging-30",
    unit: "%",
    min: 0,
    max: 100,
    target: 80,
    warning_threshold: 40,
    critical_threshold: 15,
    invert_severity: true,
    decimals: 0,
    preview_value: 24,
  }),
]);

const FOUR_TILE_ENTITIES = Object.freeze([
  DEFAULT_ENTITIES[0],
  DEFAULT_ENTITIES[2],
  DEFAULT_ENTITIES[3],
  DEFAULT_ENTITIES[4],
]);

const RADIAL_DEFAULT_ENTITIES = Object.freeze([
  Object.freeze({
    ...DEFAULT_ENTITY_SETTINGS,
    name: "Solar Self-Sufficiency",
    icon: "mdi:solar-power",
    unit: "%",
    min: 0,
    max: 100,
    target: 80,
    warning_threshold: 50,
    critical_threshold: 25,
    invert_severity: true,
    decimals: 0,
    preview_value: 84,
  }),
  Object.freeze({
    ...DEFAULT_ENTITY_SETTINGS,
    name: "Indoor Humidity",
    icon: "mdi:water-percent",
    unit: "%",
    min: 0,
    max: 100,
    target: 50,
    warning_threshold: 65,
    critical_threshold: 80,
    decimals: 0,
    preview_value: 58,
  }),
  Object.freeze({
    ...DEFAULT_ENTITY_SETTINGS,
    name: "Daily Budget Used",
    icon: "mdi:currency-usd",
    unit: "$",
    min: 0,
    max: 5,
    target: 3.5,
    warning_threshold: 3.25,
    critical_threshold: 4.3,
    decimals: 2,
    preview_value: 3.65,
  }),
  Object.freeze({
    ...DEFAULT_ENTITY_SETTINGS,
    name: "Home Battery",
    icon: "mdi:battery-charging-30",
    unit: "%",
    min: 0,
    max: 100,
    target: 80,
    warning_threshold: 40,
    critical_threshold: 20,
    invert_severity: true,
    decimals: 0,
    preview_value: 24,
  }),
]);

const STACK_DEFAULT_ENTITIES = Object.freeze([
  Object.freeze({
    ...DEFAULT_ENTITY_SETTINGS,
    name: "HVAC Heat Pump",
    icon: "mdi:hvac",
    unit: "W",
    min: 0,
    max: 3500,
    warning_threshold: 2200,
    critical_threshold: 3000,
    decimals: 0,
    preview_value: 1420,
  }),
  Object.freeze({
    ...DEFAULT_ENTITY_SETTINGS,
    name: "EV Garage Charger",
    icon: "mdi:ev-station",
    unit: "W",
    min: 0,
    max: 3500,
    warning_threshold: 2400,
    critical_threshold: 3200,
    decimals: 0,
    preview_value: 1180,
  }),
  Object.freeze({
    ...DEFAULT_ENTITY_SETTINGS,
    name: "Kitchen & Induction",
    icon: "mdi:stove",
    unit: "W",
    min: 0,
    max: 2500,
    warning_threshold: 1600,
    critical_threshold: 2200,
    decimals: 0,
    preview_value: 640,
  }),
  Object.freeze({
    ...DEFAULT_ENTITY_SETTINGS,
    name: "Always-On Base Load",
    icon: "mdi:home-lightning-bolt",
    unit: "W",
    min: 0,
    max: 1200,
    warning_threshold: 700,
    critical_threshold: 950,
    decimals: 0,
    preview_value: 310,
  }),
]);

/* -------------------------------------------------------------------------- */
/* Per-Card `DEFAULT_CONFIG` & Editor Schema Specifications                   */
/* -------------------------------------------------------------------------- */

const SHARED_TAIL_CONTROLS = Object.freeze([
  { key: "title", type: "text", label: "Card Title", placeholder: "Card Title" },
  {
    group: "toggle-strip",
    items: Object.freeze([
      { key: "show_header", label: "Header" },
      { key: "show_icon", label: "Icons" },
      { key: "show_name", label: "Names" },
      { key: "show_value", label: "Values" },
    ]),
  },
  { key: "haptics", type: "boolean", label: "Haptic Feedback" },
  {
    group: "grid-2",
    items: Object.freeze([
      {
        key: "height_mode",
        type: "select",
        label: "Card Height",
        options: Object.freeze([
          { value: "auto", label: "Auto (Fit Content / Panel)" },
          { value: "fullscreen", label: "Full-Screen Height" },
          { value: "fixed", label: "Fixed Pixel Height" },
        ]),
      },
      {
        key: "card_height",
        type: "range",
        label: "Fixed Height",
        min: 180,
        max: 800,
        step: 20,
        unit: "px",
        rowId: "card_height",
      },
    ]),
  },
]);

const SCALING_CONTROLS = Object.freeze([
  {
    key: "scaling_mode",
    type: "select",
    label: "Scaling Mode",
    rowId: "scaling_mode",
    options: Object.freeze([
      { value: "independent", label: "Independent (Per-Entity Min/Max)" },
      { value: "shared", label: "Shared Scale (Proportional Comparison)" },
    ]),
  },
  {
    key: "shared_auto_range",
    type: "boolean",
    label: "Auto-Fit Shared Min/Max Envelope",
    rowId: "shared_auto_range",
  },
  {
    group: "grid-2",
    rowId: "shared_bounds",
    items: Object.freeze([
      { key: "shared_min", type: "number", label: "Shared Min" },
      { key: "shared_max", type: "number", label: "Shared Max" },
    ]),
  },
]);

const DECIMALS_SELECT_SPEC = Object.freeze({
  key: "decimals",
  type: "select_number",
  label: "Value Precision",
  options: Object.freeze([
    { value: -1, label: "Auto Precision" },
    { value: 0, label: "0 Decimals" },
    { value: 1, label: "1 Decimal" },
    { value: 2, label: "2 Decimals" },
    { value: 3, label: "3 Decimals" },
  ]),
});

const SURFACE_SELECT_SPEC = Object.freeze({
  key: "bar_style",
  type: "select",
  label: "Surface Style",
  options: Object.freeze([
    { value: "3d", label: "3D Dimensional" },
    { value: "flat", label: "2D Flat" },
  ]),
});

const COLUMNS_SELECT_SPEC = Object.freeze({
  key: "columns",
  type: "select_number",
  label: "Grid Columns",
  rowId: "columns",
  options: Object.freeze([
    { value: 0, label: "Auto Responsive" },
    { value: 1, label: "1 Column" },
    { value: 2, label: "2 Columns" },
    { value: 3, label: "3 Columns" },
    { value: 4, label: "4 Columns" },
  ]),
});

const DEFAULT_BAR_CONFIG = Object.freeze({
  type: "custom:prism-bar",
  card_id: null,
  orientation: "horizontal", // "horizontal" | "vertical"
  bar_style: "3d", // "3d" | "flat"
  label_layout: "inline", // "inline" | "split"
  title: "Prism Bar",
  show_header: true,
  show_icon: true,
  show_name: true,
  show_value: true,
  haptics: true,
  bar_height: 38,
  column_height: 168,
  decimals: -1,
  scaling_mode: "independent",
  shared_auto_range: true,
  shared_min: 0,
  shared_max: 100,
  height_mode: "auto",
  card_height: 320,
  entities: DEFAULT_ENTITIES,
});

const DEFAULT_GAUGE_CONFIG = Object.freeze({
  type: "custom:prism-gauge",
  card_id: null,
  arc_sweep: "240", // "180" | "240" | "270"
  bar_style: "3d", // "3d" | "flat"
  pointer_style: "needle", // "needle" | "cap" | "none"
  columns: 0, // 0 = auto, 1..4 = fixed columns
  gauge_size: 164, // 120..240 px
  show_min_max: true,
  title: "Prism Gauge",
  show_header: true,
  show_icon: true,
  show_name: true,
  show_value: true,
  haptics: true,
  decimals: -1,
  scaling_mode: "independent",
  shared_auto_range: true,
  shared_min: 0,
  shared_max: 100,
  height_mode: "auto",
  card_height: 340,
  entities: FOUR_TILE_ENTITIES,
});

const DEFAULT_SPARKLINE_CONFIG = Object.freeze({
  type: "custom:prism-sparkline",
  card_id: null,
  layout: "rows", // "rows" | "grid"
  bar_style: "3d", // "3d" | "flat"
  hours_to_show: 24, // 1 | 6 | 12 | 24 | 48 | 72 | 168
  curve_style: "smooth", // "smooth" | "linear" | "step"
  fill_area: true,
  spark_height: 62, // 40..140 px
  show_extrema: true,
  title: "Prism Sparkline",
  show_header: true,
  show_icon: true,
  show_name: true,
  show_value: true,
  haptics: true,
  decimals: -1,
  scaling_mode: "independent",
  shared_auto_range: true,
  shared_min: 0,
  shared_max: 100,
  height_mode: "auto",
  card_height: 340,
  entities: FOUR_TILE_ENTITIES,
});

const DEFAULT_RADIAL_CONFIG = Object.freeze({
  type: "custom:prism-radial",
  card_id: null,
  radial_mode: "concentric", // "concentric" | "rings"
  bar_style: "3d", // "3d" | "flat"
  ring_sweep: "360", // "360" | "270"
  ring_thickness: 13, // 8..22 px
  legend_position: "right", // "right" | "bottom"
  columns: 0, // 0 = auto, 1..4 in "rings" mode
  title: "Prism Radial",
  show_header: true,
  show_icon: true,
  show_name: true,
  show_value: true,
  haptics: true,
  decimals: -1,
  scaling_mode: "independent",
  shared_auto_range: true,
  shared_min: 0,
  shared_max: 100,
  height_mode: "auto",
  card_height: 320,
  entities: RADIAL_DEFAULT_ENTITIES,
});

const DEFAULT_STAT_CONFIG = Object.freeze({
  type: "custom:prism-stat",
  card_id: null,
  columns: 0, // 0 = auto, 1..4
  bar_style: "3d", // "3d" | "flat"
  accent_style: "top", // "top" | "left" | "badge" | "none"
  show_delta: true,
  show_micro_bar: true,
  title: "Prism Stat",
  show_header: true,
  show_icon: true,
  show_name: true,
  show_value: true,
  haptics: true,
  decimals: -1,
  scaling_mode: "independent",
  shared_auto_range: true,
  shared_min: 0,
  shared_max: 100,
  height_mode: "auto",
  card_height: 300,
  entities: FOUR_TILE_ENTITIES,
});

const DEFAULT_STACK_CONFIG = Object.freeze({
  type: "custom:prism-stack",
  card_id: null,
  orientation: "horizontal", // "horizontal" | "vertical"
  bar_style: "3d", // "3d" | "flat"
  stack_basis: "sum", // "sum" | "capacity"
  capacity_max: 5000,
  segment_palette: "distinct", // "distinct" | "severity"
  track_size: 42, // 26..72 px
  show_legend: true,
  show_share_pct: true,
  title: "Prism Stack",
  show_header: true,
  show_icon: true,
  show_name: true,
  show_value: true,
  haptics: true,
  decimals: -1,
  scaling_mode: "independent",
  shared_auto_range: true,
  shared_min: 0,
  shared_max: 100,
  height_mode: "auto",
  card_height: 300,
  entities: STACK_DEFAULT_ENTITIES,
});

const DEFAULT_BULLET_CONFIG = Object.freeze({
  type: "custom:prism-bullet",
  card_id: null,
  orientation: "horizontal", // "horizontal" | "vertical"
  bar_style: "3d", // "3d" | "flat"
  track_height: 32, // 22..56 px
  column_height: 168, // 110..280 px
  title: "Prism Bullet",
  show_header: true,
  show_icon: true,
  show_name: true,
  show_value: true,
  haptics: true,
  decimals: -1,
  scaling_mode: "independent",
  shared_auto_range: true,
  shared_min: 0,
  shared_max: 100,
  height_mode: "auto",
  card_height: 340,
  entities: FOUR_TILE_ENTITIES,
});

const DEFAULT_METRICS_CONFIG = Object.freeze({
  ...DEFAULT_BAR_CONFIG,
  type: "custom:prism-metrics",
  chart_type: "suite", // "suite" | "bar" | "gauge" | "sparkline" | "radial" | "stat" | "stack" | "bullet"
  title: "Prism Metrics Suite",
});

const CARD_SPECS = Object.freeze({
  "prism-bar": Object.freeze({
    cardTag: "prism-bar",
    title: "Prism Bar",
    sectionTitle: "Layout & Bar Style",
    addEntityLabel: "+ Add Entity Bar",
    pickerPill: "2D / 3D Bars",
    description:
      "Modern multi-entity horizontal & vertical telemetry bar card with 2D/3D styling, shared/independent scaling, and 3-tier severity coloring.",
    defaultConfig: DEFAULT_BAR_CONFIG,
    controls: Object.freeze([
      {
        group: "grid-2",
        items: Object.freeze([
          {
            key: "orientation",
            type: "select",
            label: "Orientation",
            options: Object.freeze([
              { value: "horizontal", label: "Horizontal Rows" },
              { value: "vertical", label: "Vertical Columns" },
            ]),
          },
          { ...SURFACE_SELECT_SPEC, label: "Bar Surface" },
        ]),
      },
      {
        group: "grid-2",
        items: Object.freeze([
          {
            key: "label_layout",
            type: "select",
            label: "Row Label Style",
            rowId: "label_layout",
            options: Object.freeze([
              { value: "inline", label: "Inline Capsule" },
              { value: "split", label: "Split Header Above Bar" },
            ]),
          },
          DECIMALS_SELECT_SPEC,
        ]),
      },
      ...SCALING_CONTROLS,
      {
        key: "bar_height",
        type: "range",
        label: "Horizontal Bar Height",
        min: 20,
        max: 56,
        step: 2,
        unit: "px",
        rowId: "bar_height",
      },
      {
        key: "column_height",
        type: "range",
        label: "Vertical Track Height",
        min: 100,
        max: 280,
        step: 8,
        unit: "px",
        rowId: "column_height",
      },
      ...SHARED_TAIL_CONTROLS,
    ]),
  }),

  "prism-gauge": Object.freeze({
    cardTag: "prism-gauge",
    title: "Prism Gauge",
    sectionTitle: "Dial & Gauge Style",
    addEntityLabel: "+ Add Entity Gauge",
    pickerPill: "2D / 3D Gauges",
    description:
      "Multi-entity semicircular, horseshoe, and speedometer dial gauges with 2D/3D arcs, needle or bead pointers, target markers, and 3-tier severity coloring.",
    defaultConfig: DEFAULT_GAUGE_CONFIG,
    controls: Object.freeze([
      {
        group: "grid-2",
        items: Object.freeze([
          {
            key: "arc_sweep",
            type: "select",
            label: "Dial Sweep",
            options: Object.freeze([
              { value: "240", label: "240° Horseshoe" },
              { value: "180", label: "180° Semicircle" },
              { value: "270", label: "270° Speedometer" },
            ]),
          },
          SURFACE_SELECT_SPEC,
        ]),
      },
      {
        group: "grid-2",
        items: Object.freeze([
          {
            key: "pointer_style",
            type: "select",
            label: "Pointer Style",
            options: Object.freeze([
              { value: "needle", label: "Scale Indicator Hand" },
              { value: "cap", label: "Luminous Arc Tip Bead" },
              { value: "none", label: "Pure Progress Arc" },
            ]),
          },
          COLUMNS_SELECT_SPEC,
        ]),
      },
      {
        group: "grid-2",
        items: Object.freeze([
          DECIMALS_SELECT_SPEC,
          {
            key: "show_min_max",
            type: "boolean_box",
            label: "Show Min/Max Scale",
          },
        ]),
      },
      {
        key: "gauge_size",
        type: "range",
        label: "Dial Diameter",
        min: 120,
        max: 240,
        step: 8,
        unit: "px",
        rowId: "gauge_size",
      },
      ...SCALING_CONTROLS,
      ...SHARED_TAIL_CONTROLS,
    ]),
  }),

  "prism-sparkline": Object.freeze({
    cardTag: "prism-sparkline",
    title: "Prism Sparkline",
    sectionTitle: "History & Sparkline Style",
    addEntityLabel: "+ Add Entity Sparkline",
    pickerPill: "Live History Trends",
    description:
      "Multi-entity live Home Assistant history trend & area sparklines with 2D/3D fills, monotone spline/step curves, min/avg/max badges, and 3-tier severity coloring.",
    defaultConfig: DEFAULT_SPARKLINE_CONFIG,
    controls: Object.freeze([
      {
        group: "grid-2",
        items: Object.freeze([
          {
            key: "layout",
            type: "select",
            label: "Card Layout",
            options: Object.freeze([
              { value: "rows", label: "Stacked Trend Rows" },
              { value: "grid", label: "Compact Sparkline Grid" },
            ]),
          },
          SURFACE_SELECT_SPEC,
        ]),
      },
      {
        group: "grid-2",
        items: Object.freeze([
          {
            key: "hours_to_show",
            type: "select_number",
            label: "History Window",
            options: Object.freeze([
              { value: 1, label: "Last 1 Hour" },
              { value: 6, label: "Last 6 Hours" },
              { value: 12, label: "Last 12 Hours" },
              { value: 24, label: "Last 24 Hours" },
              { value: 48, label: "Last 48 Hours" },
              { value: 72, label: "Last 3 Days" },
              { value: 168, label: "Last 7 Days" },
            ]),
          },
          {
            key: "curve_style",
            type: "select",
            label: "Line Geometry",
            options: Object.freeze([
              { value: "smooth", label: "Smooth Monotone Spline" },
              { value: "linear", label: "Crisp Linear Polyline" },
              { value: "step", label: "Discrete Step Hold" },
            ]),
          },
        ]),
      },
      {
        group: "grid-2",
        items: Object.freeze([
          DECIMALS_SELECT_SPEC,
          {
            key: "fill_area",
            type: "boolean_box",
            label: "Shaded Area Fill",
          },
        ]),
      },
      {
        key: "show_extrema",
        type: "boolean",
        label: "Show Min / Avg / Max Summary Badges",
      },
      {
        key: "spark_height",
        type: "range",
        label: "Sparkline Chart Height",
        min: 40,
        max: 140,
        step: 4,
        unit: "px",
      },
      ...SCALING_CONTROLS,
      ...SHARED_TAIL_CONTROLS,
    ]),
  }),

  "prism-radial": Object.freeze({
    cardTag: "prism-radial",
    title: "Prism Radial",
    sectionTitle: "Radial & Ring Style",
    addEntityLabel: "+ Add Entity Ring",
    pickerPill: "Concentric & Donut",
    description:
      "Concentric multi-entity activity rings and circular donut meters with 2D/3D specular rings, interactive legend, target beads, and 3-tier severity coloring.",
    defaultConfig: DEFAULT_RADIAL_CONFIG,
    controls: Object.freeze([
      {
        group: "grid-2",
        items: Object.freeze([
          {
            key: "radial_mode",
            type: "select",
            label: "Ring Mode",
            options: Object.freeze([
              { value: "concentric", label: "Concentric Activity Rings" },
              { value: "rings", label: "Individual Donut Grid" },
            ]),
          },
          SURFACE_SELECT_SPEC,
        ]),
      },
      {
        group: "grid-2",
        items: Object.freeze([
          {
            key: "ring_sweep",
            type: "select",
            label: "Ring Sweep",
            options: Object.freeze([
              { value: "360", label: "360° Full Ring" },
              { value: "270", label: "270° Open Arc" },
            ]),
          },
          {
            key: "legend_position",
            type: "select",
            label: "Legend Position",
            rowId: "legend_position",
            options: Object.freeze([
              { value: "right", label: "Side Legend" },
              { value: "bottom", label: "Stacked Below Rings" },
            ]),
          },
        ]),
      },
      {
        group: "grid-2",
        items: Object.freeze([
          COLUMNS_SELECT_SPEC,
          DECIMALS_SELECT_SPEC,
        ]),
      },
      {
        key: "ring_thickness",
        type: "range",
        label: "Ring Stroke Thickness",
        min: 8,
        max: 22,
        step: 1,
        unit: "px",
      },
      ...SCALING_CONTROLS,
      ...SHARED_TAIL_CONTROLS,
    ]),
  }),

  "prism-stat": Object.freeze({
    cardTag: "prism-stat",
    title: "Prism Stat",
    sectionTitle: "KPI Tile Style",
    addEntityLabel: "+ Add KPI Entity Tile",
    pickerPill: "KPI & Delta Tiles",
    description:
      "Responsive multi-entity KPI stat tiles with 2D/3D severity accents, target delta variance badges, micro progress strips, and 3-tier severity coloring.",
    defaultConfig: DEFAULT_STAT_CONFIG,
    controls: Object.freeze([
      {
        group: "grid-2",
        items: Object.freeze([
          COLUMNS_SELECT_SPEC,
          SURFACE_SELECT_SPEC,
        ]),
      },
      {
        group: "grid-2",
        items: Object.freeze([
          {
            key: "accent_style",
            type: "select",
            label: "Severity Accent",
            options: Object.freeze([
              { value: "top", label: "Top Edge Bar" },
              { value: "left", label: "Left Edge Bar" },
              { value: "badge", label: "Icon & Pill Tint Only" },
              { value: "none", label: "Subtle Minimal" },
            ]),
          },
          DECIMALS_SELECT_SPEC,
        ]),
      },
      {
        group: "toggle-strip",
        items: Object.freeze([
          { key: "show_delta", label: "Target / % Pill" },
          { key: "show_micro_bar", label: "Micro Progress Bar" },
        ]),
      },
      ...SCALING_CONTROLS,
      ...SHARED_TAIL_CONTROLS,
    ]),
  }),

  "prism-stack": Object.freeze({
    cardTag: "prism-stack",
    title: "Prism Stack",
    sectionTitle: "Stacked Breakdown Style",
    addEntityLabel: "+ Add Breakdown Segment",
    pickerPill: "Proportional Stack",
    description:
      "Proportional multi-entity stacked breakdown bar with 2D/3D segments, sum vs. capacity headroom modes, and interactive % share legend.",
    defaultConfig: DEFAULT_STACK_CONFIG,
    controls: Object.freeze([
      {
        group: "grid-2",
        items: Object.freeze([
          {
            key: "orientation",
            type: "select",
            label: "Stack Orientation",
            options: Object.freeze([
              { value: "horizontal", label: "Horizontal Segmented Bar" },
              { value: "vertical", label: "Vertical Stacked Tower" },
            ]),
          },
          SURFACE_SELECT_SPEC,
        ]),
      },
      {
        group: "grid-2",
        items: Object.freeze([
          {
            key: "stack_basis",
            type: "select",
            label: "Proportion Basis",
            options: Object.freeze([
              { value: "sum", label: "100% Share of Active Sum" },
              { value: "capacity", label: "Against Capacity Ceiling" },
            ]),
          },
          {
            key: "segment_palette",
            type: "select",
            label: "Segment Colors",
            options: Object.freeze([
              { value: "distinct", label: "Distinct Multi-Hue + Severity Dot" },
              { value: "severity", label: "Direct Entity Severity Colors" },
            ]),
          },
        ]),
      },
      {
        group: "grid-2",
        items: Object.freeze([
          {
            key: "capacity_max",
            type: "number",
            label: "Capacity / Budget Ceiling",
            rowId: "capacity_max",
          },
          DECIMALS_SELECT_SPEC,
        ]),
      },
      {
        key: "track_size",
        type: "range",
        label: "Stacked Track Thickness",
        min: 26,
        max: 72,
        step: 2,
        unit: "px",
      },
      {
        group: "toggle-strip",
        items: Object.freeze([
          { key: "show_legend", label: "Breakdown Legend" },
          { key: "show_share_pct", label: "Show % Share" },
        ]),
      },
      ...SHARED_TAIL_CONTROLS,
    ]),
  }),

  "prism-bullet": Object.freeze({
    cardTag: "prism-bullet",
    title: "Prism Bullet",
    sectionTitle: "Bullet & Band Style",
    addEntityLabel: "+ Add Bullet Metric",
    pickerPill: "Severity Band Bullet",
    description:
      "Quantitative-vs-qualitative bullet chart rendering Optimal/Warning/Critical background bands, 2D/3D inner measure beams, and comparative setpoint markers.",
    defaultConfig: DEFAULT_BULLET_CONFIG,
    controls: Object.freeze([
      {
        group: "grid-2",
        items: Object.freeze([
          {
            key: "orientation",
            type: "select",
            label: "Bullet Orientation",
            options: Object.freeze([
              { value: "horizontal", label: "Horizontal Bullet Rows" },
              { value: "vertical", label: "Vertical Bullet Columns" },
            ]),
          },
          SURFACE_SELECT_SPEC,
        ]),
      },
      DECIMALS_SELECT_SPEC,
      ...SCALING_CONTROLS,
      {
        key: "track_height",
        type: "range",
        label: "Horizontal Bullet Thickness",
        min: 22,
        max: 56,
        step: 2,
        unit: "px",
        rowId: "track_height",
      },
      {
        key: "column_height",
        type: "range",
        label: "Vertical Bullet Height",
        min: 110,
        max: 280,
        step: 8,
        unit: "px",
        rowId: "column_height",
      },
      ...SHARED_TAIL_CONTROLS,
    ]),
  }),

  "prism-metrics": Object.freeze({
    cardTag: "prism-metrics",
    title: "Prism Metrics Suite",
    sectionTitle: "Suite Mode & Surface",
    addEntityLabel: "+ Add Suite Entity",
    pickerPill: "7-Card Suite",
    description:
      "All-in-one Prism Metrics visual telemetry switcher & showcase supporting Suite Overview, Bar, Gauge, Sparkline, Radial, Stat, Stack, and Bullet views.",
    defaultConfig: DEFAULT_METRICS_CONFIG,
    controls: Object.freeze([
      {
        group: "grid-2",
        items: Object.freeze([
          SURFACE_SELECT_SPEC,
          {
            key: "chart_type",
            type: "select",
            label: "Visualizer Mode",
            options: Object.freeze([
              { value: "suite", label: "Suite Showcase (All Visuals)" },
              { value: "bar", label: "Prism Bar" },
              { value: "gauge", label: "Prism Gauge" },
              { value: "sparkline", label: "Prism Sparkline" },
              { value: "radial", label: "Prism Radial" },
              { value: "stat", label: "Prism Stat" },
              { value: "stack", label: "Prism Stack" },
              { value: "bullet", label: "Prism Bullet" },
            ]),
          },
        ]),
      },
      DECIMALS_SELECT_SPEC,
      ...SCALING_CONTROLS,
      ...SHARED_TAIL_CONTROLS,
    ]),
  }),
});

/* -------------------------------------------------------------------------- */
/* Home Assistant Lazy-Loaded Form Selector Loader                            */
/* -------------------------------------------------------------------------- */

let haSelectorsLoadPromise = null;

function ensureHaSelectorsLoaded() {
  if (typeof customElements === "undefined") return Promise.resolve();
  if (
    customElements.get("ha-selector") ||
    (customElements.get("ha-entity-picker") && customElements.get("ha-icon-picker"))
  ) {
    return Promise.resolve();
  }
  if (haSelectorsLoadPromise) return haSelectorsLoadPromise;

  haSelectorsLoadPromise = (async () => {
    try {
      if (typeof window !== "undefined" && typeof window.loadCardHelpers === "function") {
        const helpers = await window.loadCardHelpers();
        if (helpers && typeof helpers.createCardElement === "function") {
          const card = await helpers.createCardElement({ type: "entities", entities: [] });
          if (card?.constructor && typeof card.constructor.getConfigElement === "function") {
            await card.constructor.getConfigElement();
          }
        }
      } else if (customElements.get("hui-entities-card")) {
        const EntitiesCard = customElements.get("hui-entities-card");
        if (typeof EntitiesCard.getConfigElement === "function") {
          await EntitiesCard.getConfigElement();
        }
      }
    } catch (_) {
      // Ignore in standalone/unit environments without HA frontend chunks
    }
  })();

  return haSelectorsLoadPromise;
}

/* -------------------------------------------------------------------------- */
/* Utility & Card-Owned Persistence Helpers                                   */
/* -------------------------------------------------------------------------- */

function deepClone(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }
  if (typeof structuredClone === "function") {
    try {
      return structuredClone(value);
    } catch (_) {
      // Fall through to JSON clone
    }
  }
  return JSON.parse(JSON.stringify(value));
}

function clampNumber(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function toOptionalNumber(val) {
  if (val === null || val === undefined || val === "") return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

function canonicalizeForSignature(value) {
  if (Array.isArray(value)) {
    return value.map((item) => canonicalizeForSignature(item));
  }
  if (value && typeof value === "object") {
    const sorted = {};
    for (const key of Object.keys(value).sort()) {
      sorted[key] = canonicalizeForSignature(value[key]);
    }
    return sorted;
  }
  return value;
}

function generateUniqueCardId(prefix = "prism_bar") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

function getStorageKey(storagePrefix, cardId) {
  return `${storagePrefix}_${cardId || "default"}`;
}

function normalizeEntityItem(raw, index = 0, legacyFallbacks = {}) {
  if (typeof raw === "string") {
    return {
      ...deepClone(DEFAULT_ENTITY_SETTINGS),
      entity: raw.trim(),
    };
  }
  const obj = raw && typeof raw === "object" ? raw : {};

  let invertBool = Boolean(legacyFallbacks.invert_severity ?? DEFAULT_ENTITY_SETTINGS.invert_severity);
  if (obj.invert_severity === true || obj.invert_severity === "inverted") {
    invertBool = true;
  } else if (obj.invert_severity === false || obj.invert_severity === "normal") {
    invertBool = false;
  }

  let bipolarBool = Boolean(legacyFallbacks.bipolar ?? DEFAULT_ENTITY_SETTINGS.bipolar);
  if (obj.bipolar === true || obj.bipolar === "on") {
    bipolarBool = true;
  } else if (obj.bipolar === false || obj.bipolar === "off") {
    bipolarBool = false;
  }

  const rawColorMode = obj.color_mode ?? legacyFallbacks.color_mode ?? DEFAULT_ENTITY_SETTINGS.color_mode;
  const colorMode = Object.prototype.hasOwnProperty.call(PRISM_COLOR_MODES, rawColorMode)
    ? rawColorMode
    : DEFAULT_ENTITY_SETTINGS.color_mode;

  const rawThresholdUnit =
    obj.threshold_unit ?? legacyFallbacks.threshold_unit ?? DEFAULT_ENTITY_SETTINGS.threshold_unit;
  const thresholdUnit = rawThresholdUnit === "percent" ? "percent" : "value";

  const warnCandidate = Number(
    obj.warning_threshold ?? legacyFallbacks.warning_threshold ?? DEFAULT_ENTITY_SETTINGS.warning_threshold
  );
  const warningThreshold = Number.isFinite(warnCandidate)
    ? warnCandidate
    : DEFAULT_ENTITY_SETTINGS.warning_threshold;

  const critCandidate = Number(
    obj.critical_threshold ?? legacyFallbacks.critical_threshold ?? DEFAULT_ENTITY_SETTINGS.critical_threshold
  );
  const criticalThreshold = Number.isFinite(critCandidate)
    ? critCandidate
    : DEFAULT_ENTITY_SETTINGS.critical_threshold;

  const showTicks =
    obj.show_ticks !== undefined
      ? obj.show_ticks !== false
      : legacyFallbacks.show_ticks !== undefined
        ? legacyFallbacks.show_ticks !== false
        : DEFAULT_ENTITY_SETTINGS.show_ticks;

  const showTarget =
    obj.show_target !== undefined
      ? obj.show_target !== false
      : legacyFallbacks.show_target !== undefined
        ? legacyFallbacks.show_target !== false
        : DEFAULT_ENTITY_SETTINGS.show_target;

  const targetVal =
    toOptionalNumber(obj.target) !== null
      ? toOptionalNumber(obj.target)
      : toOptionalNumber(legacyFallbacks.target_value);

  return {
    entity: typeof obj.entity === "string" ? obj.entity.trim() : "",
    attribute: typeof obj.attribute === "string" ? obj.attribute.trim() : "",
    name: typeof obj.name === "string" ? obj.name : "",
    icon: typeof obj.icon === "string" ? obj.icon.trim() : "",
    unit: typeof obj.unit === "string" ? obj.unit : "",
    min: toOptionalNumber(obj.min),
    max: toOptionalNumber(obj.max),
    bipolar: bipolarBool,
    show_ticks: showTicks,
    show_target: showTarget,
    target: targetVal,
    color_mode: colorMode,
    threshold_unit: thresholdUnit,
    warning_threshold: warningThreshold,
    critical_threshold: criticalThreshold,
    invert_severity: invertBool,
    decimals: toOptionalNumber(obj.decimals),
    preview_value: toOptionalNumber(obj.preview_value),
  };
}

const VALID_CHART_TYPES = new Set([
  "suite",
  "bar",
  "gauge",
  "sparkline",
  "radial",
  "stat",
  "stack",
  "bullet",
]);

function normalizeConfig(rawConfig, cardTag = PRIMARY_CARD_TAG) {
  const spec = CARD_SPECS[cardTag] || CARD_SPECS[PRIMARY_CARD_TAG];
  const baseDefaults = spec.defaultConfig;
  const incoming = deepClone(rawConfig || {});
  const hadExplicitChartType = typeof incoming.chart_type === "string" && incoming.chart_type.length > 0;

  // Accept `surface_style` as a clean YAML synonym for `bar_style` across the suite
  if (incoming.bar_style === undefined && typeof incoming.surface_style === "string") {
    incoming.bar_style = incoming.surface_style;
  }
  delete incoming.surface_style;

  const legacyEntityFallbacks = {
    bipolar: incoming.bipolar_mode,
    show_ticks: incoming.show_ticks,
    show_target: incoming.show_target,
    target_value: incoming.target_value,
    color_mode: incoming.color_mode,
    threshold_unit: incoming.threshold_unit,
    warning_threshold: incoming.warning_threshold,
    critical_threshold: incoming.critical_threshold,
    invert_severity: incoming.invert_severity,
  };

  delete incoming.bipolar_mode;
  delete incoming.show_ticks;
  delete incoming.show_target;
  delete incoming.target_value;
  delete incoming.color_mode;
  delete incoming.threshold_unit;
  delete incoming.warning_threshold;
  delete incoming.critical_threshold;
  delete incoming.invert_severity;

  const fallbackEntities = baseDefaults.entities || DEFAULT_ENTITIES;
  const rawEntities = Array.isArray(incoming.entities)
    ? incoming.entities
    : deepClone(fallbackEntities);
  const entities = (rawEntities.length > 0 ? rawEntities : deepClone(fallbackEntities))
    .slice(0, 24)
    .map((entry, idx) => normalizeEntityItem(entry, idx, legacyEntityFallbacks));

  const barStyle = Object.prototype.hasOwnProperty.call(PRISM_BAR_STYLES, incoming.bar_style)
    ? incoming.bar_style
    : baseDefaults.bar_style || "3d";

  const scalingMode = incoming.scaling_mode === "shared" ? "shared" : "independent";
  const heightMode =
    incoming.height_mode === "fullscreen" || incoming.height_mode === "fixed"
      ? incoming.height_mode
      : "auto";

  const cardHeight = clampNumber(
    Number.isFinite(Number(incoming.card_height))
      ? Number(incoming.card_height)
      : baseDefaults.card_height || 320,
    180,
    800
  );

  const decimalsRaw = Number(incoming.decimals);
  const decimals =
    Number.isFinite(decimalsRaw) && decimalsRaw >= -1 && decimalsRaw <= 3
      ? Math.trunc(decimalsRaw)
      : -1;

  const sharedMin = Number.isFinite(Number(incoming.shared_min))
    ? Number(incoming.shared_min)
    : 0;
  const sharedMax = Number.isFinite(Number(incoming.shared_max))
    ? Number(incoming.shared_max)
    : 100;

  const resolvedType =
    typeof incoming.type === "string" && incoming.type.startsWith("custom:prism-")
      ? incoming.type
      : `custom:${cardTag}`;

  const normalized = {
    ...deepClone(baseDefaults),
    ...incoming,
    type: resolvedType,
    card_id: incoming.card_id || null,
    bar_style: barStyle,
    title: typeof incoming.title === "string" ? incoming.title : baseDefaults.title,
    show_header: incoming.show_header !== false,
    show_icon: incoming.show_icon !== false,
    show_name: incoming.show_name !== false,
    show_value: incoming.show_value !== false,
    haptics: incoming.haptics !== false,
    decimals,
    scaling_mode: scalingMode,
    shared_auto_range: incoming.shared_auto_range !== false,
    shared_min: sharedMin,
    shared_max: sharedMax,
    height_mode: heightMode,
    card_height: cardHeight,
    entities,
  };

  // Card-specific parameter normalization
  if ("orientation" in normalized) {
    normalized.orientation = incoming.orientation === "vertical" ? "vertical" : "horizontal";
  }
  if ("label_layout" in normalized) {
    normalized.label_layout = incoming.label_layout === "split" ? "split" : "inline";
  }
  if ("bar_height" in normalized) {
    normalized.bar_height = clampNumber(
      Number.isFinite(Number(incoming.bar_height)) ? Number(incoming.bar_height) : 38,
      20,
      56
    );
  }
  if ("column_height" in normalized) {
    normalized.column_height = clampNumber(
      Number.isFinite(Number(incoming.column_height))
        ? Number(incoming.column_height)
        : baseDefaults.column_height || 168,
      100,
      280
    );
  }
  if ("arc_sweep" in normalized) {
    const sw = String(incoming.arc_sweep || baseDefaults.arc_sweep || "240");
    normalized.arc_sweep = sw === "180" || sw === "270" ? sw : "240";
  }
  if ("pointer_style" in normalized) {
    const ps = incoming.pointer_style;
    normalized.pointer_style = ps === "cap" || ps === "none" ? ps : "needle";
  }
  if ("columns" in normalized) {
    const colRaw = Number(incoming.columns);
    normalized.columns =
      Number.isFinite(colRaw) && colRaw >= 0 && colRaw <= 4 ? Math.trunc(colRaw) : 0;
  }
  if ("gauge_size" in normalized) {
    normalized.gauge_size = clampNumber(
      Number.isFinite(Number(incoming.gauge_size)) ? Number(incoming.gauge_size) : 164,
      120,
      240
    );
  }
  if ("show_min_max" in normalized) {
    normalized.show_min_max = incoming.show_min_max !== false;
  }
  if ("layout" in normalized) {
    normalized.layout = incoming.layout === "grid" ? "grid" : "rows";
  }
  if ("hours_to_show" in normalized) {
    const hrs = Number(incoming.hours_to_show);
    normalized.hours_to_show = Number.isFinite(hrs) ? clampNumber(Math.round(hrs), 1, 168) : 24;
  }
  if ("curve_style" in normalized) {
    const cs = incoming.curve_style;
    normalized.curve_style = cs === "linear" || cs === "step" ? cs : "smooth";
  }
  if ("fill_area" in normalized) {
    normalized.fill_area = incoming.fill_area !== false;
  }
  if ("spark_height" in normalized) {
    normalized.spark_height = clampNumber(
      Number.isFinite(Number(incoming.spark_height)) ? Number(incoming.spark_height) : 62,
      40,
      140
    );
  }
  if ("show_extrema" in normalized) {
    normalized.show_extrema = incoming.show_extrema !== false;
  }
  if ("radial_mode" in normalized) {
    normalized.radial_mode = incoming.radial_mode === "rings" ? "rings" : "concentric";
  }
  if ("ring_sweep" in normalized) {
    normalized.ring_sweep = String(incoming.ring_sweep) === "270" ? "270" : "360";
  }
  if ("ring_thickness" in normalized) {
    normalized.ring_thickness = clampNumber(
      Number.isFinite(Number(incoming.ring_thickness)) ? Number(incoming.ring_thickness) : 13,
      8,
      22
    );
  }
  if ("legend_position" in normalized) {
    normalized.legend_position = incoming.legend_position === "bottom" ? "bottom" : "right";
  }
  if ("accent_style" in normalized) {
    const ac = incoming.accent_style;
    normalized.accent_style =
      ac === "left" || ac === "badge" || ac === "none" ? ac : "top";
  }
  if ("show_delta" in normalized) {
    normalized.show_delta = incoming.show_delta !== false;
  }
  if ("show_micro_bar" in normalized) {
    normalized.show_micro_bar = incoming.show_micro_bar !== false;
  }
  if ("stack_basis" in normalized) {
    normalized.stack_basis = incoming.stack_basis === "capacity" ? "capacity" : "sum";
  }
  if ("capacity_max" in normalized) {
    const cap = Number(incoming.capacity_max);
    normalized.capacity_max = Number.isFinite(cap) && cap > 0 ? cap : 5000;
  }
  if ("segment_palette" in normalized) {
    normalized.segment_palette = incoming.segment_palette === "severity" ? "severity" : "distinct";
  }
  if ("track_size" in normalized) {
    normalized.track_size = clampNumber(
      Number.isFinite(Number(incoming.track_size)) ? Number(incoming.track_size) : 42,
      26,
      72
    );
  }
  if ("show_legend" in normalized) {
    normalized.show_legend = incoming.show_legend !== false;
  }
  if ("show_share_pct" in normalized) {
    normalized.show_share_pct = incoming.show_share_pct !== false;
  }
  if ("track_height" in normalized) {
    normalized.track_height = clampNumber(
      Number.isFinite(Number(incoming.track_height)) ? Number(incoming.track_height) : 32,
      22,
      56
    );
  }
  if (cardTag === SUITE_TAG) {
    if (hadExplicitChartType && VALID_CHART_TYPES.has(incoming.chart_type)) {
      normalized.chart_type = incoming.chart_type;
    } else if (
      rawConfig &&
      Object.keys(rawConfig).length > 0 &&
      !hadExplicitChartType &&
      ("orientation" in rawConfig || "label_layout" in rawConfig || "bar_height" in rawConfig)
    ) {
      // Legacy `v1.0.0` `custom:prism-metrics` YAML configs default cleanly to `bar`
      normalized.chart_type = "bar";
    } else {
      normalized.chart_type = "suite";
    }
  }

  return normalized;
}

function computeConfigSignature(config, cardTag = PRIMARY_CARD_TAG) {
  if (!config || typeof config !== "object") return "";
  const normalized = normalizeConfig(config, cardTag);
  normalized.type = `custom:${cardTag}`;
  normalized.card_id = config.card_id || "default";
  return JSON.stringify(canonicalizeForSignature(normalized));
}

function parseOverrideEnvelope(rawEntry, expectedBaseSig = null) {
  if (!rawEntry || typeof rawEntry !== "object") return null;
  if (rawEntry.config && typeof rawEntry.config === "object") {
    if (
      expectedBaseSig &&
      typeof rawEntry.base_sig === "string" &&
      rawEntry.base_sig.length > 0 &&
      rawEntry.base_sig !== expectedBaseSig
    ) {
      return null;
    }
    return {
      base_sig: typeof rawEntry.base_sig === "string" ? rawEntry.base_sig : "",
      updated_at: Number(rawEntry.updated_at) || 0,
      config: deepClone(rawEntry.config),
    };
  }
  return {
    base_sig: "",
    updated_at: 0,
    config: deepClone(rawEntry),
  };
}

function readLocalConfigOverride(storagePrefix, cardId, expectedBaseSig = null) {
  try {
    const key = getStorageKey(storagePrefix, cardId);
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const envelope = parseOverrideEnvelope(parsed, expectedBaseSig);
    if (!envelope && parsed && typeof parsed === "object" && parsed.base_sig) {
      window.localStorage.removeItem(key);
    }
    return envelope;
  } catch (_) {
    return null;
  }
}

function writeLocalConfigOverride(storagePrefix, cardId, config, baseSig = "", updatedAt = Date.now()) {
  const envelope = {
    base_sig: baseSig || "",
    updated_at: Number(updatedAt) || Date.now(),
    config: deepClone(config),
  };
  try {
    window.localStorage.setItem(getStorageKey(storagePrefix, cardId), JSON.stringify(envelope));
  } catch (_) {
    // Ignore storage quota or private-browsing restrictions
  }
  return envelope;
}

function clearLocalConfigOverride(storagePrefix, cardId) {
  try {
    window.localStorage.removeItem(getStorageKey(storagePrefix, cardId));
  } catch (_) {
    // Ignore storage errors
  }
}

function clearUserConfigOverride(hass, storagePrefix, cardId) {
  clearLocalConfigOverride(storagePrefix, cardId);
  if (hass && typeof hass.callWS === "function") {
    Promise.resolve(
      hass.callWS({
        type: "frontend/set_user_data",
        key: getStorageKey(storagePrefix, cardId),
        value: null,
      })
    ).catch(() => {});
  }
}

/**
 * Resolves static card assets cleanly across single-file HACS bundles
 * (`INLINE_ASSETS`), HACS / HA Marketplace installs (`/hacsfiles/...`,
 * `/local/community/...`), manual installs (`/local/cards/prism-metrics/assets/...`),
 * and cross-origin Google Cast receivers (`https://cast.home-assistant.io`).
 */
function resolveAssetUrl(relativePath, hass = null) {
  const clean = String(relativePath || "").replace(/^\/+/, "");
  if (clean && Object.prototype.hasOwnProperty.call(INLINE_ASSETS, clean)) {
    return INLINE_ASSETS[clean];
  }

  try {
    if (
      typeof import.meta !== "undefined" &&
      import.meta.url &&
      /^https?:/i.test(import.meta.url) &&
      /\/(?:hacsfiles|local\/community|[a-z0-9_]+_static)\//i.test(import.meta.url)
    ) {
      const moduleDir = new URL("./", import.meta.url);
      return clean ? new URL(`assets/${clean}`, moduleDir).href : new URL("assets", moduleDir).href;
    }
  } catch (_) {
    // Fall through to canonical resolution
  }

  const canonicalPath = clean ? `${ASSET_BASE_URL}/${clean}` : ASSET_BASE_URL;

  if (hass && typeof hass.hassUrl === "function") {
    try {
      const resolved = hass.hassUrl(canonicalPath);
      if (typeof resolved === "string" && resolved.length > 0) {
        return resolved;
      }
    } catch (_) {
      // Fall through
    }
  }

  if (typeof hass?.auth?.data?.hassUrl === "string" && hass.auth.data.hassUrl.length > 0) {
    try {
      return new URL(canonicalPath, hass.auth.data.hassUrl).href;
    } catch (_) {
      // Fall through
    }
  }

  try {
    if (
      typeof import.meta !== "undefined" &&
      import.meta.url &&
      /^https?:/i.test(import.meta.url)
    ) {
      return new URL(canonicalPath, import.meta.url).href;
    }
  } catch (_) {
    // Ignore non-standard module base URLs
  }

  return canonicalPath;
}

/* -------------------------------------------------------------------------- */
/* PrismCore & PrismHistoryManager: Shared Telemetry & Geometry Engine        */
/* -------------------------------------------------------------------------- */

const PrismCore = Object.freeze({
  inferDefaultIcon(deviceClass, domain, unit) {
    const dc = String(deviceClass || "").toLowerCase();
    const u = String(unit || "").trim();
    if (domain === "weather") {
      return "mdi:weather-partly-cloudy";
    }
    if (domain === "sun") {
      return "mdi:white-balance-sunny";
    }
    if (domain === "light") {
      return "mdi:ceiling-light";
    }
    if (domain === "media_player") {
      return "mdi:speaker-wireless";
    }
    if (domain === "binary_sensor") {
      return "mdi:motion-sensor";
    }
    if (dc === "temperature" || u === "°C" || u === "°F" || domain === "climate") {
      return "mdi:thermometer";
    }
    if (dc === "humidity" || dc === "moisture") {
      return "mdi:water-percent";
    }
    if (dc === "battery") {
      return "mdi:battery-high";
    }
    if (dc === "power" || u === "W" || u === "kW") {
      return "mdi:lightning-bolt";
    }
    if (dc === "energy" || u === "Wh" || u === "kWh") {
      return "mdi:solar-power";
    }
    if (dc === "monetary" || u === "$" || u === "€" || u === "£") {
      return "mdi:currency-usd";
    }
    if (dc === "water") {
      return "mdi:water";
    }
    return "mdi:gauge";
  },

  inferIntrinsicRange(stateObj, unit, numericValue) {
    const attrs = stateObj?.attributes || {};
    const attrMin = toOptionalNumber(attrs.min ?? attrs.min_temp);
    const attrMax = toOptionalNumber(attrs.max ?? attrs.max_temp);
    if (attrMin !== null && attrMax !== null && attrMax > attrMin) {
      return { min: attrMin, max: attrMax, explicit: true };
    }

    const dc = String(attrs.device_class || "").toLowerCase();
    const u = String(unit || "").trim();
    let min = attrMin;
    let max = attrMax;

    if (dc === "battery" || dc === "humidity" || dc === "moisture" || dc === "power_factor" || u === "%") {
      min = min ?? 0;
      max = max ?? 100;
    } else if (u === "°") {
      min = min ?? -90;
      max = max ?? 90;
    } else if (dc === "temperature" || u === "°C") {
      min = min ?? -10;
      max = max ?? 40;
    } else if (u === "°F") {
      min = min ?? 14;
      max = max ?? 104;
    } else if (dc === "power" || u === "W") {
      min = min ?? 0;
      max = max ?? 4000;
    } else if (u === "kW") {
      min = min ?? 0;
      max = max ?? 10;
    } else if (dc === "monetary" || u === "$" || u === "€" || u === "£") {
      min = min ?? 0;
      max = max ?? 10;
    } else {
      min = min ?? 0;
      max = max ?? 100;
    }

    if (Number.isFinite(numericValue)) {
      if (attrMin === null && numericValue < min) {
        min = Math.floor(numericValue * 1.1);
      }
      if (attrMax === null && numericValue > max) {
        max = Math.ceil(numericValue * 1.15);
      }
    }

    if (max <= min) {
      max = min + 100;
    }
    return { min, max, explicit: false };
  },

  humanizeEntityId(entityId) {
    const raw = String(entityId || "").split(".").pop() || "Sensor";
    return raw
      .split("_")
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  },

  formatMetricNumber(value, decimalsPref = -1, unit = "") {
    if (!Number.isFinite(value)) return "Unavailable";
    let digits = decimalsPref;
    if (digits < 0) {
      const abs = Math.abs(value);
      if (Number.isInteger(value) || abs >= 100) {
        digits = 0;
      } else if (abs >= 10) {
        digits = 1;
      } else {
        digits = Number(value.toFixed(2)) === Number(value.toFixed(1)) ? 1 : 2;
      }
    }
    const formatted = value.toLocaleString(undefined, {
      minimumFractionDigits: decimalsPref >= 0 ? digits : 0,
      maximumFractionDigits: digits,
    });
    const cleanUnit = String(unit || "").trim();
    if (!cleanUnit) return formatted;
    return `${formatted} ${cleanUnit}`;
  },

  resolveEntityRecord(itemCfg, config, hass, index) {
    const entityId = String(itemCfg.entity || "").trim();
    const stateObj = entityId && hass?.states ? hass.states[entityId] : null;
    const domain = entityId.includes(".") ? entityId.split(".")[0] : "";
    const attrs = stateObj?.attributes || {};

    let numericValue = null;
    let unavailable = false;

    if (entityId) {
      if (stateObj) {
        const stLower = String(stateObj.state ?? "").trim().toLowerCase();
        const isUnavailState = stLower === "" || stLower === "unavailable" || stLower === "unknown";
        if (!isUnavailState) {
          if (itemCfg.attribute && attrs[itemCfg.attribute] !== undefined) {
            numericValue = toOptionalNumber(attrs[itemCfg.attribute]);
          } else {
            numericValue = toOptionalNumber(stateObj.state);
            if (numericValue === null && domain === "climate") {
              numericValue = toOptionalNumber(attrs.current_temperature ?? attrs.temperature);
            } else if (numericValue === null && domain === "weather") {
              numericValue = toOptionalNumber(attrs.temperature);
            } else if (numericValue === null && domain === "light") {
              if (stLower === "off") {
                numericValue = 0;
              } else if (attrs.brightness !== undefined) {
                const br = toOptionalNumber(attrs.brightness);
                numericValue = br !== null ? Math.round((br / 255) * 100) : stLower === "on" ? 100 : null;
              } else if (stLower === "on") {
                numericValue = 100;
              }
            } else if (numericValue === null && domain === "sun") {
              numericValue = toOptionalNumber(attrs.elevation);
            } else if (numericValue === null && domain === "media_player") {
              const vol = toOptionalNumber(attrs.volume_level);
              numericValue = vol !== null ? Math.round(vol * 100) : null;
            } else if (numericValue === null && (domain === "binary_sensor" || domain === "switch")) {
              numericValue = stLower === "on" ? 100 : stLower === "off" ? 0 : null;
            }
          }
        }
        if (numericValue === null) {
          unavailable = true;
        }
      } else if (itemCfg.preview_value !== null) {
        numericValue = itemCfg.preview_value;
      } else {
        unavailable = true;
      }
    } else {
      numericValue = itemCfg.preview_value !== null ? itemCfg.preview_value : 0;
    }

    const autoUnit =
      attrs.unit_of_measurement ||
      attrs.temperature_unit ||
      (domain === "climate" || domain === "weather" ? hass?.config?.unit_system?.temperature || "°C" : "") ||
      (domain === "sun" ? "°" : "") ||
      (domain === "light" || domain === "media_player" || domain === "binary_sensor" || domain === "switch" ? "%" : "");

    const unit =
      itemCfg.unit === "none"
        ? ""
        : itemCfg.unit
          ? itemCfg.unit
          : autoUnit;

    const displayName =
      (itemCfg.name && itemCfg.name.trim()) ||
      attrs.friendly_name ||
      (entityId ? this.humanizeEntityId(entityId) : `Sensor ${index + 1}`);

    const icon =
      itemCfg.icon ||
      attrs.icon ||
      this.inferDefaultIcon(attrs.device_class, domain, unit || autoUnit);

    const intrinsic = this.inferIntrinsicRange(stateObj, unit || autoUnit, numericValue);
    const localMin = itemCfg.min !== null ? itemCfg.min : intrinsic.min;
    const localMax =
      itemCfg.max !== null && itemCfg.max > localMin
        ? itemCfg.max
        : Math.max(localMin + 1, intrinsic.max);

    const autoClimateSetpoint =
      domain === "climate" ? toOptionalNumber(attrs.temperature) : null;
    const target = itemCfg.target !== null ? itemCfg.target : autoClimateSetpoint;
    const decimals = itemCfg.decimals !== null ? itemCfg.decimals : config.decimals;

    return {
      index,
      entityId,
      attribute: itemCfg.attribute || "",
      stateObj,
      displayName,
      icon,
      unit,
      decimals,
      numericValue,
      unavailable,
      formattedValue: unavailable
        ? "Unavailable"
        : this.formatMetricNumber(numericValue, decimals, unit),
      localMin,
      localMax,
      bipolar: Boolean(itemCfg.bipolar),
      showTicks: itemCfg.show_ticks !== false,
      showTarget: itemCfg.show_target !== false,
      target,
      colorMode: itemCfg.color_mode || "severity",
      thresholdUnit: itemCfg.threshold_unit === "percent" ? "percent" : "value",
      warningThreshold: Number(itemCfg.warning_threshold ?? 60),
      criticalThreshold: Number(itemCfg.critical_threshold ?? 85),
      invertSeverity: Boolean(itemCfg.invert_severity),
    };
  },

  computeCardTelemetry(config, hass) {
    const rawRecords = (config.entities || []).map((item, idx) =>
      this.resolveEntityRecord(item, config, hass, idx)
    );

    let sharedMin = config.shared_min;
    let sharedMax = config.shared_max;

    if (config.scaling_mode === "shared") {
      if (config.shared_auto_range && rawRecords.length > 0) {
        let minAcc = Infinity;
        let maxAcc = -Infinity;
        for (const rec of rawRecords) {
          minAcc = Math.min(minAcc, rec.localMin);
          maxAcc = Math.max(maxAcc, rec.localMax);
          if (Number.isFinite(rec.numericValue)) {
            minAcc = Math.min(minAcc, rec.numericValue);
            maxAcc = Math.max(maxAcc, rec.numericValue);
          }
        }
        if (Number.isFinite(minAcc) && Number.isFinite(maxAcc)) {
          sharedMin = minAcc;
          sharedMax = maxAcc > minAcc ? maxAcc : minAcc + 100;
        }
      }
      if (sharedMax <= sharedMin) {
        sharedMax = sharedMin + 100;
      }
    }

    return rawRecords.map((rec) => {
      const min = config.scaling_mode === "shared" ? sharedMin : rec.localMin;
      const max = config.scaling_mode === "shared" ? sharedMax : rec.localMax;
      const span = Math.max(1e-6, max - min);

      const useBipolar = min < 0 && max > 0 && rec.bipolar;
      const zeroPct = useBipolar ? clampNumber(((0 - min) / span) * 100, 0, 100) : 0;

      let fillStartPct = 0;
      let fillSizePct = 0;
      let normalizedPct = 0;
      let valuePosPct = 0;

      if (!rec.unavailable && Number.isFinite(rec.numericValue)) {
        valuePosPct = clampNumber(((rec.numericValue - min) / span) * 100, 0, 100);
        if (useBipolar) {
          fillStartPct = Math.min(zeroPct, valuePosPct);
          fillSizePct = Math.abs(valuePosPct - zeroPct);
          const maxArm = Math.max(Math.abs(max), Math.abs(min), 1e-6);
          normalizedPct = clampNumber((Math.abs(rec.numericValue) / maxArm) * 100, 0, 100);
        } else {
          fillStartPct = 0;
          fillSizePct = valuePosPct;
          normalizedPct = valuePosPct;
        }
      }

      const severity = this.evaluateSeverity(rec, normalizedPct, min, max);

      let targetPct = null;
      if (rec.showTarget && rec.target !== null && rec.target >= min && rec.target <= max) {
        targetPct = clampNumber(((rec.target - min) / span) * 100, 0, 100);
      }

      const tickPcts = this.computeThresholdTicks(min, max, rec, useBipolar);
      const qualitativeBands = this.computeQualitativeBands(rec, min, max);
      const deltaBadge = this.computeTargetDelta(rec, valuePosPct);

      return {
        ...rec,
        min,
        max,
        span,
        useBipolar,
        zeroPct,
        valuePosPct,
        fillStartPct,
        fillSizePct,
        fillEndPct: fillStartPct + fillSizePct,
        normalizedPct,
        severityRole: severity.role,
        fillColor: severity.color,
        targetPct,
        tickPcts,
        qualitativeBands,
        deltaBadge,
      };
    });
  },

  evaluateSeverity(rec, pct, min, max) {
    const value = rec.numericValue;
    if (rec.unavailable || !Number.isFinite(value)) {
      return { role: "unavailable", color: "var(--disabled-text-color, #9e9e9e)" };
    }

    const mode = rec.colorMode || "severity";
    if (mode === "primary") {
      return { role: "primary", color: "var(--primary-color, #03a9f4)" };
    }

    const wRaw = rec.warningThreshold;
    const cRaw = rec.criticalThreshold;
    const invertActive = rec.invertSeverity;

    if (rec.thresholdUnit === "value") {
      const lowBound = Math.min(wRaw, cRaw);
      const highBound = Math.max(wRaw, cRaw);
      if (!invertActive) {
        if (value >= highBound) {
          return { role: "critical", color: "var(--error-color, #db4437)" };
        }
        if (value >= lowBound) {
          return { role: "warning", color: "var(--warning-color, #ffa600)" };
        }
        if (mode === "climate") {
          const coolCutoff = min + (lowBound - min) * 0.45;
          if (value < coolCutoff) {
            return { role: "cool", color: "var(--info-color, #039be5)" };
          }
        }
        return { role: "optimal", color: "var(--success-color, #43a047)" };
      }
      if (value <= lowBound) {
        return { role: "critical", color: "var(--error-color, #db4437)" };
      }
      if (value <= highBound) {
        return { role: "warning", color: "var(--warning-color, #ffa600)" };
      }
      return { role: "optimal", color: "var(--success-color, #43a047)" };
    }

    const warnPct = clampNumber(Math.min(wRaw, cRaw), 0, 100);
    const critPct = clampNumber(Math.max(wRaw, cRaw), 0, 100);
    const effectivePct = invertActive ? 100 - pct : pct;

    if (effectivePct >= critPct) {
      return { role: "critical", color: "var(--error-color, #db4437)" };
    }
    if (effectivePct >= warnPct) {
      return { role: "warning", color: "var(--warning-color, #ffa600)" };
    }
    if (mode === "climate" && !invertActive && pct < Math.max(18, warnPct * 0.48)) {
      return { role: "cool", color: "var(--info-color, #039be5)" };
    }
    return { role: "optimal", color: "var(--success-color, #43a047)" };
  },

  computeThresholdTicks(min, max, rec, useBipolar) {
    if (!rec.showTicks || rec.colorMode === "primary" || useBipolar) {
      return [];
    }
    const span = Math.max(1e-6, max - min);
    const wRaw = rec.warningThreshold;
    const cRaw = rec.criticalThreshold;
    const ticks = [];

    if (rec.thresholdUnit === "value") {
      for (const v of [wRaw, cRaw]) {
        if (v > min && v < max) {
          ticks.push(clampNumber(((v - min) / span) * 100, 1, 99));
        }
      }
      return ticks.sort((a, b) => a - b);
    }

    const warnPct = clampNumber(Math.min(wRaw, cRaw), 0, 100);
    const critPct = clampNumber(Math.max(wRaw, cRaw), 0, 100);
    const p1 = rec.invertSeverity ? 100 - warnPct : warnPct;
    const p2 = rec.invertSeverity ? 100 - critPct : critPct;
    for (const p of [p1, p2]) {
      if (p > 1 && p < 99) {
        ticks.push(p);
      }
    }
    return ticks.sort((a, b) => a - b);
  },

  computeQualitativeBands(rec, min, max) {
    const span = Math.max(1e-6, max - min);
    const OPT = "var(--success-color, #43a047)";
    const WARN = "var(--warning-color, #ffa600)";
    const CRIT = "var(--error-color, #db4437)";
    const COOL = "var(--info-color, #039be5)";
    const PRIM = "var(--primary-color, #03a9f4)";

    if (rec.colorMode === "primary") {
      return [{ startPct: 0, sizePct: 100, role: "primary", color: PRIM }];
    }

    let lowPct = 60;
    let highPct = 85;
    if (rec.thresholdUnit === "value") {
      const lowBound = Math.min(rec.warningThreshold, rec.criticalThreshold);
      const highBound = Math.max(rec.warningThreshold, rec.criticalThreshold);
      lowPct = clampNumber(((lowBound - min) / span) * 100, 0, 100);
      highPct = clampNumber(((highBound - min) / span) * 100, 0, 100);
    } else {
      const wP = clampNumber(Math.min(rec.warningThreshold, rec.criticalThreshold), 0, 100);
      const cP = clampNumber(Math.max(rec.warningThreshold, rec.criticalThreshold), 0, 100);
      if (rec.invertSeverity) {
        lowPct = 100 - cP;
        highPct = 100 - wP;
      } else {
        lowPct = wP;
        highPct = cP;
      }
    }

    const bands = [];
    const pushBand = (s, e, role, color) => {
      if (e - s > 0.25) {
        bands.push({ startPct: s, sizePct: e - s, role, color });
      }
    };

    if (rec.invertSeverity) {
      pushBand(0, lowPct, "critical", CRIT);
      pushBand(lowPct, highPct, "warning", WARN);
      pushBand(highPct, 100, "optimal", OPT);
    } else {
      if (rec.colorMode === "climate") {
        const coolEnd = clampNumber(lowPct * 0.45, 0, lowPct);
        pushBand(0, coolEnd, "cool", COOL);
        pushBand(coolEnd, lowPct, "optimal", OPT);
      } else {
        pushBand(0, lowPct, "optimal", OPT);
      }
      pushBand(lowPct, highPct, "warning", WARN);
      pushBand(highPct, 100, "critical", CRIT);
    }

    return bands.length > 0 ? bands : [{ startPct: 0, sizePct: 100, role: "optimal", color: OPT }];
  },

  computeTargetDelta(rec, valuePosPct) {
    if (rec.unavailable || !Number.isFinite(rec.numericValue)) {
      return "Offline";
    }
    if (rec.showTarget && rec.target !== null && Number.isFinite(rec.target)) {
      const diff = rec.numericValue - rec.target;
      const sign = diff > 0 ? "+" : "";
      return `Δ ${sign}${this.formatMetricNumber(diff, rec.decimals, rec.unit)}`;
    }
    return `${Math.round(valuePosPct)}%`;
  },

  computeStackBreakdown(records, config) {
    const activeItems = records.map((rec, idx) => {
      const mag = !rec.unavailable && Number.isFinite(rec.numericValue) ? Math.max(0, rec.numericValue) : 0;
      const segColor =
        config.segment_palette === "severity"
          ? rec.fillColor
          : PRISM_DISTINCT_PALETTE[idx % PRISM_DISTINCT_PALETTE.length];
      return {
        ...rec,
        magnitude: mag,
        segmentColor: segColor,
      };
    });

    const totalSum = activeItems.reduce((acc, item) => acc + item.magnitude, 0);
    const useCapacity = config.stack_basis === "capacity";
    const denominator = useCapacity
      ? Math.max(config.capacity_max || 5000, totalSum, 1e-6)
      : Math.max(totalSum, 1e-6);

    let cursorPct = 0;
    const segments = activeItems.map((item) => {
      const shareOfDenom = totalSum > 0 ? clampNumber((item.magnitude / denominator) * 100, 0, 100) : 0;
      const shareOfSum = totalSum > 0 ? clampNumber((item.magnitude / totalSum) * 100, 0, 100) : 0;
      const startPct = cursorPct;
      cursorPct = clampNumber(cursorPct + shareOfDenom, 0, 100);
      return {
        ...item,
        startPct,
        sizePct: shareOfDenom,
        sharePct: useCapacity ? shareOfDenom : shareOfSum,
      };
    });

    const primaryUnit = records.find((r) => r.unit)?.unit || "";
    const headroomVal = useCapacity ? Math.max(0, (config.capacity_max || 5000) - totalSum) : 0;
    const headroomPct = useCapacity ? clampNumber(100 - cursorPct, 0, 100) : 0;

    return {
      segments,
      totalSum,
      formattedTotal: this.formatMetricNumber(totalSum, config.decimals, primaryUnit),
      useCapacity,
      capacityMax: config.capacity_max || 5000,
      formattedCapacity: this.formatMetricNumber(config.capacity_max || 5000, config.decimals, primaryUnit),
      headroomVal,
      headroomPct,
      formattedHeadroom: this.formatMetricNumber(headroomVal, config.decimals, primaryUnit),
    };
  },

  polarToCartesian(cx, cy, r, angleDeg) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  },

  describeArc(cx, cy, r, startDeg, endDeg) {
    const delta = endDeg - startDeg;
    if (Math.abs(delta) < 0.08) return "";
    if (Math.abs(delta) >= 359.85) {
      const midDeg = startDeg + 180;
      const p0 = this.polarToCartesian(cx, cy, r, startDeg);
      const pMid = this.polarToCartesian(cx, cy, r, midDeg);
      return [
        `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)}`,
        `A ${r.toFixed(2)} ${r.toFixed(2)} 0 1 1 ${pMid.x.toFixed(2)} ${pMid.y.toFixed(2)}`,
        `A ${r.toFixed(2)} ${r.toFixed(2)} 0 1 1 ${p0.x.toFixed(2)} ${p0.y.toFixed(2)}`,
      ].join(" ");
    }
    const s = Math.min(startDeg, endDeg);
    const e = Math.max(startDeg, endDeg);
    const pStart = this.polarToCartesian(cx, cy, r, s);
    const pEnd = this.polarToCartesian(cx, cy, r, e);
    const largeArc = e - s > 180 ? 1 : 0;
    return `M ${pStart.x.toFixed(2)} ${pStart.y.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${largeArc} 1 ${pEnd.x.toFixed(2)} ${pEnd.y.toFixed(2)}`;
  },

  buildSparklinePaths(points, min, max, width, height, padY = 5, curveStyle = "smooth", baselineY = null) {
    if (!points || points.length === 0) {
      return { lineD: "", areaD: "", lastX: width, lastY: height / 2 };
    }
    const span = Math.max(1e-6, max - min);
    const usableH = Math.max(8, height - padY * 2);
    const t0 = points[0].t;
    const tSpan = Math.max(1, points[points.length - 1].t - t0);

    const coords = points.map((pt, i) => {
      const x =
        points.length === 1
          ? width
          : ((pt.t - t0) / tSpan) * width || (i / Math.max(1, points.length - 1)) * width;
      const norm = clampNumber((pt.v - min) / span, 0, 1);
      const y = padY + (1 - norm) * usableH;
      return { x, y };
    });

    if (coords.length === 1) {
      coords.unshift({ x: 0, y: coords[0].y });
    }

    let lineD = "";
    if (curveStyle === "step") {
      const segs = [`M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`];
      for (let i = 1; i < coords.length; i += 1) {
        segs.push(`H ${coords[i].x.toFixed(2)} V ${coords[i].y.toFixed(2)}`);
      }
      lineD = segs.join(" ");
    } else if (curveStyle === "linear" || coords.length < 3) {
      lineD = coords
        .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x.toFixed(2)} ${c.y.toFixed(2)}`)
        .join(" ");
    } else {
      // Fritsch-Carlson Monotone Cubic Hermite Spline (zero overshoot)
      const n = coords.length;
      const dx = new Array(n - 1);
      const dy = new Array(n - 1);
      const m = new Array(n - 1);
      for (let i = 0; i < n - 1; i += 1) {
        dx[i] = Math.max(1e-4, coords[i + 1].x - coords[i].x);
        dy[i] = coords[i + 1].y - coords[i].y;
        m[i] = dy[i] / dx[i];
      }
      const tangents = new Array(n);
      tangents[0] = m[0];
      tangents[n - 1] = m[n - 2];
      for (let i = 1; i < n - 1; i += 1) {
        if (m[i - 1] * m[i] <= 0) {
          tangents[i] = 0;
        } else {
          tangents[i] = (m[i - 1] + m[i]) / 2;
        }
      }
      for (let i = 0; i < n - 1; i += 1) {
        if (Math.abs(m[i]) < 1e-6) {
          tangents[i] = 0;
          tangents[i + 1] = 0;
        } else {
          const a = tangents[i] / m[i];
          const b = tangents[i + 1] / m[i];
          const h = Math.hypot(a, b);
          if (h > 3) {
            const scale = 3 / h;
            tangents[i] = scale * a * m[i];
            tangents[i + 1] = scale * b * m[i];
          }
        }
      }
      const segs = [`M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`];
      for (let i = 0; i < n - 1; i += 1) {
        const stepX = dx[i] / 3;
        const cp1x = coords[i].x + stepX;
        const cp1y = clampNumber(coords[i].y + tangents[i] * stepX, padY - 1, height - padY + 1);
        const cp2x = coords[i + 1].x - stepX;
        const cp2y = clampNumber(coords[i + 1].y - tangents[i + 1] * stepX, padY - 1, height - padY + 1);
        segs.push(
          `C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${coords[i + 1].x.toFixed(2)} ${coords[i + 1].y.toFixed(2)}`
        );
      }
      lineD = segs.join(" ");
    }

    const baseLine = baselineY !== null ? baselineY : height;
    const first = coords[0];
    const last = coords[coords.length - 1];
    const areaD = `${lineD} L ${last.x.toFixed(2)} ${baseLine.toFixed(2)} L ${first.x.toFixed(2)} ${baseLine.toFixed(2)} Z`;

    return {
      lineD,
      areaD,
      lastX: last.x,
      lastY: last.y,
    };
  },

  resolveMdiPath(iconName) {
    const key = String(iconName || "").trim().toLowerCase();
    return MDI_ICON_PATHS[key] || MDI_ICON_PATHS["mdi:gauge"];
  },
});

const PrismHistoryManager = (() => {
  const seriesCache = new Map();
  const inFlight = new Map();

  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h >>> 0);
  }

  function decimateSeries(rawPoints, maxBuckets = 64) {
    if (rawPoints.length <= maxBuckets) return rawPoints;
    const out = [rawPoints[0]];
    const inner = rawPoints.slice(1, -1);
    const bucketCount = Math.max(2, Math.floor((maxBuckets - 2) / 2));
    const bucketSize = inner.length / bucketCount;

    for (let b = 0; b < bucketCount; b += 1) {
      const start = Math.floor(b * bucketSize);
      const end = Math.min(inner.length, Math.floor((b + 1) * bucketSize));
      if (start >= end) continue;
      let minPt = inner[start];
      let maxPt = inner[start];
      for (let j = start + 1; j < end; j += 1) {
        if (inner[j].v < minPt.v) minPt = inner[j];
        if (inner[j].v > maxPt.v) maxPt = inner[j];
      }
      if (minPt.t <= maxPt.t) {
        out.push(minPt);
        if (maxPt !== minPt) out.push(maxPt);
      } else {
        out.push(maxPt);
        out.push(minPt);
      }
    }
    out.push(rawPoints[rawPoints.length - 1]);
    return out;
  }

  function summarizePoints(points) {
    if (!points || points.length === 0) {
      return { points: [], minVal: null, maxVal: null, avgVal: null };
    }
    let minVal = Infinity;
    let maxVal = -Infinity;
    let sum = 0;
    for (const pt of points) {
      minVal = Math.min(minVal, pt.v);
      maxVal = Math.max(maxVal, pt.v);
      sum += pt.v;
    }
    return {
      points,
      minVal,
      maxVal,
      avgVal: sum / points.length,
    };
  }

  function buildDemoSeries(rec, hours = 24) {
    const endVal = Number.isFinite(rec.numericValue) ? rec.numericValue : (rec.min + rec.max) / 2;
    const span = Math.max(1e-6, rec.max - rec.min);
    const seed = hashSeed(`${rec.index}|${rec.displayName}|${rec.unit}|${hours}`);
    const phase1 = ((seed % 360) * Math.PI) / 180;
    const phase2 = (((seed >> 5) % 360) * Math.PI) / 180;
    const count = 36;
    const now = 1700000000000;
    const windowMs = hours * 3600 * 1000;
    const amp = span * 0.16;

    const rawWave = [];
    for (let i = 0; i < count; i += 1) {
      const u = i / (count - 1);
      const w =
        Math.sin(u * Math.PI * 2.2 + phase1) * 0.62 +
        Math.cos(u * Math.PI * 4.7 + phase2) * 0.28 +
        Math.sin(u * Math.PI * 8.3 + phase1 * 0.5) * 0.1;
      rawWave.push(w);
    }
    const endWave = rawWave[rawWave.length - 1];
    const pts = rawWave.map((w, i) => {
      const u = i / (count - 1);
      const shifted = endVal + (w - endWave) * amp;
      const v = i === count - 1 ? endVal : clampNumber(shifted, rec.min + span * 0.03, rec.max - span * 0.03);
      return {
        t: now - windowMs + u * windowMs,
        v,
      };
    });
    return summarizePoints(pts);
  }

  function getSeriesForRecord(rec, hours = 24) {
    if (!rec.entityId) {
      return buildDemoSeries(rec, hours);
    }
    if (rec.unavailable || !Number.isFinite(rec.numericValue)) {
      return { points: [], minVal: null, maxVal: null, avgVal: null };
    }

    const cacheKey = `${rec.entityId}|${rec.attribute || ""}|${hours}`;
    const entry = seriesCache.get(cacheKey);
    const now = Date.now();

    if (entry && Array.isArray(entry.points) && entry.points.length > 0) {
      const merged = entry.points.slice();
      const last = merged[merged.length - 1];
      if (!last || Math.abs(last.v - rec.numericValue) > 1e-6) {
        merged.push({ t: now, v: rec.numericValue });
      }
      return summarizePoints(merged);
    }

    // Immediate flat baseline until WS history resolves
    const fallbackPts = [
      { t: now - hours * 3600 * 1000, v: rec.numericValue },
      { t: now, v: rec.numericValue },
    ];
    return summarizePoints(fallbackPts);
  }

  async function ensureHistoryFetched(hass, records, hours = 24, onResolved = null) {
    if (!hass || typeof hass.callWS !== "function") return;
    const now = Date.now();
    const pendingRecs = records.filter((rec) => {
      if (!rec.entityId || rec.unavailable) return false;
      const key = `${rec.entityId}|${rec.attribute || ""}|${hours}`;
      const hit = seriesCache.get(key);
      return !hit || now - hit.fetchedAt > HISTORY_CACHE_TTL_MS;
    });

    if (pendingRecs.length === 0) return;

    const entityIds = Array.from(new Set(pendingRecs.map((r) => r.entityId)));
    const batchKey = `${hours}|${entityIds.sort().join(",")}`;
    if (inFlight.has(batchKey)) {
      return inFlight.get(batchKey);
    }

    const needsAttrs = pendingRecs.some(
      (r) =>
        Boolean(r.attribute) ||
        r.entityId.startsWith("climate.") ||
        r.entityId.startsWith("weather.") ||
        r.entityId.startsWith("light.")
    );

    const startTimeIso = new Date(now - hours * 3600 * 1000).toISOString();
    const endTimeIso = new Date(now).toISOString();

    const p = (async () => {
      let updatedAny = false;
      try {
        const res = await hass.callWS({
          type: "history/history_during_period",
          start_time: startTimeIso,
          end_time: endTimeIso,
          entity_ids: entityIds,
          minimal_response: !needsAttrs,
          no_attributes: !needsAttrs,
          significant_changes_only: false,
        });

        if (res && typeof res === "object" && !Array.isArray(res)) {
          for (const rec of pendingRecs) {
            const rawList = res[rec.entityId];
            const key = `${rec.entityId}|${rec.attribute || ""}|${hours}`;
            const extracted = [];

            if (Array.isArray(rawList)) {
              for (const row of rawList) {
                const tsRaw = row.lu ?? row.lc ?? row.last_updated ?? row.last_changed;
                let tsMs = now;
                if (typeof tsRaw === "number") {
                  tsMs = tsRaw < 1e12 ? tsRaw * 1000 : tsRaw;
                } else if (typeof tsRaw === "string") {
                  const parsedT = Date.parse(tsRaw);
                  if (Number.isFinite(parsedT)) tsMs = parsedT;
                }

                const attrs = row.a || row.attributes || {};
                const rawState = row.s !== undefined ? row.s : row.state;
                let val = null;
                if (rec.attribute && attrs[rec.attribute] !== undefined) {
                  val = toOptionalNumber(attrs[rec.attribute]);
                } else {
                  val = toOptionalNumber(rawState);
                  if (val === null && rec.entityId.startsWith("climate.")) {
                    val = toOptionalNumber(attrs.current_temperature);
                  } else if (val === null && rec.entityId.startsWith("weather.")) {
                    val = toOptionalNumber(attrs.temperature);
                  }
                }
                if (val !== null) {
                  extracted.push({ t: tsMs, v: val });
                }
              }
            }

            if (extracted.length === 0 && Number.isFinite(rec.numericValue)) {
              extracted.push(
                { t: now - hours * 3600 * 1000, v: rec.numericValue },
                { t: now, v: rec.numericValue }
              );
            } else if (extracted.length === 1) {
              extracted.unshift({ t: now - hours * 3600 * 1000, v: extracted[0].v });
            }

            seriesCache.set(key, {
              fetchedAt: Date.now(),
              points: decimateSeries(extracted, 64),
            });
            updatedAny = true;
          }
        }
      } catch (_) {
        // Ignore history unavailability on minimal mock/Cast environments
      } finally {
        inFlight.delete(batchKey);
      }

      if (updatedAny && typeof onResolved === "function") {
        onResolved();
      }
    })();

    inFlight.set(batchKey, p);
    return p;
  }

  return Object.freeze({
    getSeriesForRecord,
    ensureHistoryFetched,
  });
})();

/* -------------------------------------------------------------------------- */
/* Shared Visual Configuration Editor (`PrismBaseEditor` + Suite Editors)     */
/* -------------------------------------------------------------------------- */

function buildUnitSelectOptionsHTML() {
  const parts = [];
  for (const grp of UNIT_OVERRIDE_GROUPS) {
    if (grp.group) {
      parts.push(`<optgroup label="${grp.group}">`);
    }
    for (const opt of grp.options) {
      parts.push(`<option value="${opt.value}">${opt.label}</option>`);
    }
    if (grp.group) {
      parts.push("</optgroup>");
    }
  }
  return parts.join("");
}

const UNIT_OPTIONS_HTML = buildUnitSelectOptionsHTML();

function flattenSpecControls(entries) {
  const flat = [];
  for (const entry of entries || []) {
    if (entry.group === "grid-2" && Array.isArray(entry.items)) {
      for (const sub of entry.items) {
        flat.push(sub);
      }
    } else if (entry.group === "toggle-strip" && Array.isArray(entry.items)) {
      for (const sub of entry.items) {
        flat.push({ ...sub, type: "boolean" });
      }
    } else if (entry.key) {
      flat.push(entry);
    }
  }
  return flat;
}

function renderControlFieldHTML(def) {
  const rowAttr = def.rowId ? ` data-row="${def.rowId}"` : "";
  const id = `ctrl-${def.key}`;

  if (def.type === "boolean") {
    const hapticAttr = def.key === "haptics" ? "" : ' data-haptic="light"';
    return `
      <div class="control-row inline"${rowAttr}>
        <label class="control-header" for="${id}">${def.label}</label>
        <input id="${id}" type="checkbox" data-key="${def.key}"${hapticAttr} />
      </div>
    `;
  }

  if (def.type === "boolean_box") {
    const hapticAttr = def.key === "haptics" ? "" : ' data-haptic="light"';
    return `
      <div class="control-row"${rowAttr}>
        <label class="control-header" for="${id}">${def.label}</label>
        <div class="checkbox-field-box">
          <span>Enabled</span>
          <input id="${id}" type="checkbox" data-key="${def.key}"${hapticAttr} />
        </div>
      </div>
    `;
  }

  if (def.type === "select" || def.type === "select_number") {
    const opts = (def.options || [])
      .map((o) => `<option value="${o.value}">${o.label}</option>`)
      .join("");
    return `
      <div class="control-row"${rowAttr}>
        <label class="control-header" for="${id}">${def.label}</label>
        <select id="${id}" data-key="${def.key}">${opts}</select>
      </div>
    `;
  }

  if (def.type === "range") {
    return `
      <div class="control-row"${rowAttr}>
        <div class="control-header">
          <label for="${id}">${def.label}</label>
          <span class="value-badge" data-badge-for="${def.key}"></span>
        </div>
        <input
          id="${id}"
          type="range"
          min="${def.min}"
          max="${def.max}"
          step="${def.step || 1}"
          data-key="${def.key}"
        />
      </div>
    `;
  }

  if (def.type === "number") {
    return `
      <div class="control-row"${rowAttr}>
        <label class="control-header" for="${id}">${def.label}</label>
        <input id="${id}" type="number" step="any" data-key="${def.key}" />
      </div>
    `;
  }

  return `
    <div class="control-row"${rowAttr}>
      <label class="control-header" for="${id}">${def.label}</label>
      <input
        id="${id}"
        type="text"
        data-key="${def.key}"
        placeholder="${def.placeholder || ""}"
      />
    </div>
  `;
}

function renderControlSectionBodyHTML(entries) {
  return (entries || [])
    .map((entry) => {
      if (entry.group === "grid-2") {
        const rowAttr = entry.rowId ? ` data-row="${entry.rowId}"` : "";
        return `<div class="grid-2"${rowAttr}>${entry.items.map(renderControlFieldHTML).join("")}</div>`;
      }
      if (entry.group === "toggle-strip") {
        const rowAttr = entry.rowId ? ` data-row="${entry.rowId}"` : "";
        const toggles = entry.items
          .map(
            (t) => `
            <div class="control-row inline">
              <label class="control-header" for="ctrl-${t.key}">${t.label}</label>
              <input id="ctrl-${t.key}" type="checkbox" data-key="${t.key}"${t.key === "haptics" ? "" : ' data-haptic="light"'} />
            </div>
          `
          )
          .join("");
        return `<div class="toggle-strip"${rowAttr}>${toggles}</div>`;
      }
      return renderControlFieldHTML(entry);
    })
    .join("");
}

class PrismBaseEditor extends HTMLElement {
  static get cardTag() {
    return PRIMARY_CARD_TAG;
  }

  get _spec() {
    return CARD_SPECS[this.constructor.cardTag] || CARD_SPECS[PRIMARY_CARD_TAG];
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = normalizeConfig(this._spec.defaultConfig, this.constructor.cardTag);
    this._hass = null;
    this._rendered = false;
    this._hapticsBound = false;
    this._lastSelectionHaptic = 0;
    this._expandedEntityIdx = 0;
    this._entitySignature = "";
    this._flatControls = flattenSpecControls(this._spec.controls);
  }

  _initHaptics() {
    if (this._hapticsBound || !this.shadowRoot) return;
    this._hapticsBound = true;
    this.shadowRoot.addEventListener(
      "click",
      (e) => {
        if (e.__forgeHapticHandled) return;
        const el = e.composedPath().find((n) => n?.dataset?.haptic);
        if (!el || isHapticTargetDisabled(el)) return;
        e.__forgeHapticHandled = true;
        this._haptic(el.dataset.haptic);
      },
      { capture: true }
    );
  }

  _haptic(type = "light") {
    if (this._config?.haptics === false) return;
    if (typeof document !== "undefined" && document.hidden) return;
    if (!VALID_HAPTIC_TYPES.has(type)) return;
    if (type === "selection") {
      const now = typeof performance !== "undefined" ? performance.now() : Date.now();
      if (now - (this._lastSelectionHaptic || 0) < HAPTIC_SELECTION_THROTTLE_MS) return;
      this._lastSelectionHaptic = now;
    }
    dispatchCompanionHaptic(type);
  }

  connectedCallback() {
    if (this._hass) {
      ensureHaSelectorsLoaded().then(() => {
        if (this.isConnected && this._rendered) {
          this._upgradeHaPickerSlots();
        }
      });
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._rendered) return;

    if (hass) {
      ensureHaSelectorsLoaded().then(() => {
        if (this._rendered) {
          this._upgradeHaPickerSlots();
          this._syncHaSelectorInstances();
        }
      });
      this._upgradeHaPickerSlots();
      this._syncHaSelectorInstances();
    }
  }

  get hass() {
    return this._hass;
  }

  setConfig(config) {
    this._config = normalizeConfig(config || {}, this.constructor.cardTag);
    if (!this._rendered) {
      this._buildDOM();
    }
    this._syncControlsFromConfig();
  }

  _buildDOM() {
    const spec = this._spec;
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          box-sizing: border-box;
          font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, Roboto, Noto, system-ui, -apple-system, sans-serif));
          color: var(--primary-text-color, #212121);
        }
        .editor-root {
          display: flex;
          flex-direction: column;
          gap: 14px;
          padding: 2px 0 6px;
        }
        .section-card {
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(0, 0, 0, 0.12)));
          border-radius: 10px;
          padding: 12px;
          background: var(--secondary-background-color, rgba(0, 0, 0, 0.025));
          display: flex;
          flex-direction: column;
          gap: 11px;
        }
        .section-title {
          font-size: 11.5px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--secondary-text-color, #727272);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .sub-divider {
          margin-top: 4px;
          padding-top: 9px;
          border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.1));
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--secondary-text-color, #727272);
        }
        .grid-2 {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }
        .grid-2 > .control-row[data-hidden="true"] + .control-row,
        .grid-2 > .control-row:has(+ .control-row[data-hidden="true"]) {
          grid-column: 1 / -1;
        }
        .control-row {
          display: flex;
          flex-direction: column;
          gap: 5px;
          min-width: 0;
        }
        .control-row.inline {
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .control-row.inline-desc {
          flex-direction: row;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
        }
        .checkbox-field-box {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 6px 9px;
          border-radius: 8px;
          border: 1px solid var(--input-idle-line-color, var(--divider-color, rgba(0, 0, 0, 0.22)));
          background: var(--ha-card-background, var(--card-background-color, #ffffff));
          font-size: 12.5px;
          color: var(--primary-text-color, #212121);
        }
        .label-stack {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }
        .control-row[data-hidden="true"],
        .grid-2[data-hidden="true"] {
          display: none;
        }
        .control-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          font-size: 12.5px;
          font-weight: 500;
          color: var(--primary-text-color, #212121);
        }
        .hint {
          font-size: 11px;
          color: var(--secondary-text-color, #727272);
          line-height: 1.35;
        }
        .value-badge {
          font-variant-numeric: tabular-nums;
          font-size: 11px;
          font-weight: 600;
          padding: 2px 7px;
          border-radius: 999px;
          background: var(--ha-card-background, var(--card-background-color, #ffffff));
          background: color-mix(in srgb, var(--primary-color, #03a9f4) 14%, transparent);
          color: var(--primary-text-color, #212121);
        }
        input[type="text"],
        input[type="number"],
        select {
          width: 100%;
          box-sizing: border-box;
          padding: 7px 9px;
          border-radius: 8px;
          border: 1px solid var(--input-idle-line-color, var(--divider-color, rgba(0, 0, 0, 0.22)));
          background: var(--ha-card-background, var(--card-background-color, #ffffff));
          color: var(--primary-text-color, #212121);
          font-size: 12.5px;
          outline: none;
        }
        input[type="text"]:focus,
        input[type="number"]:focus,
        select:focus {
          border-color: var(--primary-color, #03a9f4);
        }
        input[type="text"]:focus-visible,
        input[type="number"]:focus-visible,
        input[type="range"]:focus-visible,
        input[type="checkbox"]:focus-visible,
        select:focus-visible,
        button:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        input[type="range"] {
          width: 100%;
          accent-color: var(--primary-color, #03a9f4);
          cursor: pointer;
          margin: 0;
        }
        input[type="checkbox"] {
          width: 17px;
          height: 17px;
          accent-color: var(--primary-color, #03a9f4);
          cursor: pointer;
          flex-shrink: 0;
        }
        .control-row.inline-desc input[type="checkbox"] {
          margin-top: 2px;
        }
        .ha-picker-slot {
          display: block;
          width: 100%;
          min-width: 0;
          position: relative;
        }
        .ha-picker-slot ha-selector,
        .ha-picker-slot ha-entity-picker,
        .ha-picker-slot ha-icon-picker {
          display: block;
          width: 100%;
        }
        .prism-combo {
          position: relative;
          width: 100%;
        }
        .prism-combo-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
          width: 100%;
        }
        .prism-combo-input-wrap input[type="text"] {
          padding-inline-end: 50px;
        }
        .prism-combo-actions {
          position: absolute;
          inset-inline-end: 4px;
          top: 50%;
          transform: translateY(-50%);
          display: inline-flex;
          align-items: center;
          gap: 2px;
        }
        .prism-combo-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color, #727272);
          width: 22px;
          height: 22px;
          border-radius: 5px;
          padding: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          line-height: 1;
          cursor: pointer;
        }
        .prism-combo-btn:hover {
          background: var(--secondary-background-color, rgba(0, 0, 0, 0.06));
          color: var(--primary-text-color, #212121);
        }
        .prism-combo-btn[hidden] {
          display: none;
        }
        .prism-combo-menu {
          display: none;
          position: absolute;
          top: calc(100% + 4px);
          inset-inline: 0;
          max-height: 220px;
          overflow-y: auto;
          z-index: 80;
          padding: 4px;
          border-radius: 9px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(0, 0, 0, 0.18)));
          background: var(--ha-card-background, var(--card-background-color, #ffffff));
          box-shadow: 0 8px 22px rgba(0, 0, 0, 0.22);
        }
        .prism-combo-menu[data-open="true"] {
          display: block;
        }
        .prism-combo-option {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 6px 8px;
          border-radius: 6px;
          cursor: pointer;
          color: var(--primary-text-color, #212121);
        }
        .prism-combo-option:hover,
        .prism-combo-option[data-active="true"] {
          background: color-mix(in srgb, var(--primary-color, #03a9f4) 14%, transparent);
        }
        .prism-combo-option[data-selected="true"] {
          background: color-mix(in srgb, var(--primary-color, #03a9f4) 20%, transparent);
        }
        .prism-combo-opt-left {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
          flex: 1;
        }
        .prism-combo-opt-icon {
          width: 18px;
          height: 18px;
          flex-shrink: 0;
          color: var(--state-icon-color, var(--primary-color, #03a9f4));
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .prism-combo-opt-icon svg {
          width: 18px;
          height: 18px;
          fill: currentColor;
        }
        .prism-combo-opt-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }
        .prism-combo-opt-title {
          font-size: 12px;
          font-weight: 600;
          color: var(--primary-text-color, #212121);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .prism-combo-opt-sub {
          font-size: 10.5px;
          color: var(--secondary-text-color, #727272);
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .prism-combo-opt-badge {
          font-size: 10.5px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          padding: 2px 6px;
          border-radius: 999px;
          background: var(--secondary-background-color, rgba(0, 0, 0, 0.06));
          color: var(--secondary-text-color, #727272);
          white-space: nowrap;
          flex-shrink: 0;
        }
        .prism-combo-empty {
          padding: 8px 10px;
          font-size: 11.5px;
          color: var(--secondary-text-color, #727272);
        }
        .toggle-strip {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px 12px;
        }
        .entities-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .entity-card {
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(0, 0, 0, 0.14)));
          border-radius: 8px;
          background: var(--ha-card-background, var(--card-background-color, #ffffff));
          overflow: visible;
        }
        .entity-summary {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          padding: 8px 10px;
          cursor: pointer;
          user-select: none;
          border-radius: 8px;
        }
        .entity-summary:hover {
          background: var(--secondary-background-color, rgba(0, 0, 0, 0.03));
        }
        .entity-summary-title {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--primary-text-color, #212121);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          flex: 1;
        }
        .entity-actions {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .mini-btn {
          appearance: none;
          border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.18));
          background: transparent;
          color: var(--secondary-text-color, #727272);
          border-radius: 6px;
          padding: 2px 6px;
          font-size: 11px;
          line-height: 1.3;
          cursor: pointer;
        }
        .mini-btn:hover:not(:disabled) {
          color: var(--primary-text-color, #212121);
          border-color: var(--primary-color, #03a9f4);
        }
        .mini-btn:disabled {
          opacity: 0.35;
          cursor: default;
        }
        .mini-btn.danger:hover:not(:disabled) {
          color: var(--error-color, #db4437);
          border-color: var(--error-color, #db4437);
        }
        .entity-details {
          display: none;
          flex-direction: column;
          gap: 10px;
          padding: 10px 10px 12px;
          border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.1));
          background: var(--secondary-background-color, rgba(0, 0, 0, 0.02));
          border-radius: 0 0 8px 8px;
        }
        .entity-card[data-expanded="true"] .entity-details {
          display: flex;
        }
        .add-btn {
          appearance: none;
          border: 1px dashed var(--primary-color, #03a9f4);
          background: color-mix(in srgb, var(--primary-color, #03a9f4) 8%, transparent);
          color: var(--primary-color, #03a9f4);
          border-radius: 8px;
          padding: 8px 10px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          text-align: center;
        }
        .add-btn:hover {
          background: color-mix(in srgb, var(--primary-color, #03a9f4) 15%, transparent);
        }
        .editor-footer {
          display: flex;
          justify-content: flex-end;
          padding-top: 6px;
          border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        }
        .reset-btn {
          appearance: none;
          border: 1px solid var(--error-color, #db4437);
          border-color: color-mix(in srgb, var(--error-color, #db4437) 45%, transparent);
          background: rgba(219, 68, 55, 0.1);
          background: color-mix(in srgb, var(--error-color, #db4437) 10%, transparent);
          color: var(--error-color, #db4437);
          border-radius: 8px;
          padding: 7px 12px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        .reset-btn:hover {
          background: color-mix(in srgb, var(--error-color, #db4437) 18%, transparent);
        }
      </style>

      <div class="editor-root">
        <section class="section-card">
          <div class="section-title">${spec.sectionTitle}</div>
          ${renderControlSectionBodyHTML(spec.controls)}
        </section>

        <section class="section-card">
          <div class="section-title">
            <span>Entities</span>
            <span class="value-badge" data-role="entity-count"></span>
          </div>
          <div class="entities-list" data-role="entities-list"></div>
          <button type="button" class="add-btn" data-role="add-entity" data-haptic="light">${spec.addEntityLabel}</button>
        </section>

        <div class="editor-footer">
          <button type="button" class="reset-btn" data-role="reset-defaults" data-haptic="heavy">
            Reset to Defaults
          </button>
        </div>
      </div>
    `;

    this._initHaptics();
    this._wireTopLevelControls();
    this.shadowRoot.querySelector('[data-role="add-entity"]').addEventListener("click", () => {
      this._addEntityItem();
    });
    this.shadowRoot.querySelector('[data-role="reset-defaults"]').addEventListener("click", () => {
      this._resetToDefaults();
    });

    this._rendered = true;
    if (this._hass) {
      ensureHaSelectorsLoaded().then(() => {
        if (this._rendered) {
          this._upgradeHaPickerSlots();
        }
      });
    }
  }

  _wireTopLevelControls() {
    for (const def of this._flatControls) {
      const el = this.shadowRoot.querySelector(`[data-key="${def.key}"]`);
      if (!el) continue;

      if (def.type === "boolean" || def.type === "boolean_box") {
        el.addEventListener("change", () => {
          this._updateField(def.key, el.checked);
          if (def.key === "haptics" && el.checked) {
            this._haptic("light");
          }
        });
      } else if (def.type === "select") {
        el.addEventListener("change", () => {
          this._haptic("selection");
          this._updateField(def.key, el.value);
        });
      } else if (def.type === "select_number") {
        el.addEventListener("change", () => {
          this._haptic("selection");
          this._updateField(def.key, Number(el.value));
        });
      } else if (def.type === "range") {
        el.addEventListener("input", () => {
          const val = Number(el.value);
          const badge = this.shadowRoot.querySelector(`[data-badge-for="${def.key}"]`);
          if (badge) {
            badge.textContent = `${val}${def.unit || ""}`;
          }
          if (String(val) !== el.dataset.lastStepVal) {
            el.dataset.lastStepVal = String(val);
            this._haptic("selection");
          }
          this._updateField(def.key, val);
        });
      } else if (def.type === "number") {
        el.addEventListener("input", () => {
          const parsed = Number(el.value);
          if (Number.isFinite(parsed)) {
            this._updateField(def.key, parsed);
          }
        });
      } else {
        el.addEventListener("input", () => {
          this._updateField(def.key, el.value);
        });
      }
    }
  }

  _hasHaContextProvider() {
    if (!this.isConnected) return false;
    let node = this;
    while (node) {
      if (node.tagName === "HOME-ASSISTANT") return true;
      node = node.parentElement || node.getRootNode?.()?.host || null;
    }
    return false;
  }

  _canUseNativeHaSelectors() {
    if (!this._hass || typeof customElements === "undefined" || !this.isConnected) {
      return false;
    }
    const HaSelectorCtor = customElements.get("ha-selector");
    const HaEntityPickerCtor = customElements.get("ha-entity-picker");
    const HaIconPickerCtor = customElements.get("ha-icon-picker");
    if (!HaSelectorCtor && !(HaEntityPickerCtor && HaIconPickerCtor)) {
      return false;
    }
    // Static sandbox shims forward `.hass` directly without requiring `<home-assistant>` Lit Context;
    // real HA 2026.12+ `<ha-generic-picker>` requires an ancestor `<home-assistant>` context provider.
    if (HaSelectorCtor?.isForgeSandboxShim || HaEntityPickerCtor?.isForgeSandboxShim) {
      return true;
    }
    return this._hasHaContextProvider();
  }

  _getFallbackPickerCandidates(kind, rawQuery, isFiltering) {
    const needle = isFiltering ? String(rawQuery || "").trim().toLowerCase() : "";

    if (kind === "icon") {
      return Object.keys(MDI_ICON_PATHS)
        .filter((iconId) => !needle || iconId.toLowerCase().includes(needle))
        .map((iconId) => ({
          value: iconId,
          title: iconId,
          subtitle: iconId.replace(/^mdi:/, "").replace(/-/g, " "),
          icon: iconId,
          badge: "",
        }));
    }

    const states = this._hass?.states || {};
    const domainPriority = {
      sensor: 0,
      climate: 1,
      weather: 2,
      number: 3,
      counter: 4,
      light: 5,
      sun: 6,
      media_player: 7,
      binary_sensor: 8,
      switch: 9,
    };

    const items = [];
    for (const [entId, st] of Object.entries(states)) {
      if (!entId || !st) continue;
      const domain = entId.includes(".") ? entId.split(".")[0] : "";
      const attrs = st.attributes || {};
      const friendly = attrs.friendly_name || PrismCore.humanizeEntityId(entId);
      const unit = attrs.unit_of_measurement || attrs.temperature_unit || "";
      const icon = attrs.icon || PrismCore.inferDefaultIcon(attrs.device_class, domain, unit);

      let badge = String(st.state ?? "");
      if (domain === "climate" && attrs.current_temperature !== undefined) {
        badge = `${attrs.current_temperature} ${unit || this._hass?.config?.unit_system?.temperature || "°C"}`;
      } else if (domain === "weather" && attrs.temperature !== undefined) {
        badge = `${attrs.temperature} ${unit || "°C"}`;
      } else if (domain === "light" && st.state === "on" && attrs.brightness !== undefined) {
        badge = `${Math.round((Number(attrs.brightness) / 255) * 100)}%`;
      } else if (domain === "sun" && attrs.elevation !== undefined) {
        badge = `${attrs.elevation}°`;
      } else if (domain === "media_player" && attrs.volume_level !== undefined) {
        badge = `${Math.round(Number(attrs.volume_level) * 100)}%`;
      } else if (unit && !Number.isNaN(Number(st.state))) {
        badge = `${st.state} ${unit}`;
      } else if (typeof this._hass?.formatEntityState === "function") {
        try {
          badge = this._hass.formatEntityState(st);
        } catch (_) {}
      }

      if (needle) {
        const haystack = `${entId} ${friendly} ${domain} ${attrs.device_class || ""} ${unit} ${badge}`.toLowerCase();
        if (!haystack.includes(needle)) continue;
      }

      items.push({
        value: entId,
        title: friendly,
        subtitle: entId,
        icon,
        badge,
        rank: domainPriority[domain] ?? 10,
      });
    }

    items.sort((a, b) => a.rank - b.rank || a.title.localeCompare(b.title));
    return items.slice(0, 60);
  }

  _mountFallbackCombobox(slotEl, kind, idx, initialValue) {
    const esc = (s) =>
      String(s ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const iconSvgFor = (iconName) => {
      const path = MDI_ICON_PATHS[iconName] || MDI_ICON_PATHS["mdi:gauge"];
      return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
    };

    const listId = `prism-combo-list-${kind}-${idx}`;
    const wrap = document.createElement("div");
    wrap.className = "prism-combo";
    wrap.dataset.fallbackPicker = kind;
    wrap.innerHTML = `
      <div class="prism-combo-input-wrap">
        <input
          type="text"
          role="combobox"
          autocomplete="off"
          spellcheck="false"
          aria-autocomplete="list"
          aria-expanded="false"
          aria-controls="${listId}"
          aria-label="${kind === "entity" ? `Entity ${idx + 1}` : `Icon ${idx + 1}`}"
          data-entity-field="${kind}"
          placeholder="${kind === "entity" ? "Search or select entity..." : "Search icon (e.g. mdi:gauge)..."}"
        />
        <div class="prism-combo-actions">
          <button type="button" class="prism-combo-btn" data-role="combo-clear" data-haptic="light" aria-label="Clear ${kind}" tabindex="-1">&times;</button>
          <button type="button" class="prism-combo-btn" data-role="combo-toggle" data-haptic="light" aria-label="Toggle ${kind} suggestions" tabindex="-1">&#9662;</button>
        </div>
      </div>
      <div class="prism-combo-menu" id="${listId}" role="listbox" data-open="false"></div>
    `;

    const input = wrap.querySelector("input");
    const clearBtn = wrap.querySelector('[data-role="combo-clear"]');
    const toggleBtn = wrap.querySelector('[data-role="combo-toggle"]');
    const menu = wrap.querySelector(".prism-combo-menu");

    let committedValue = String(initialValue || "");
    let isOpen = false;
    let isFiltering = false;
    let activeIdx = -1;
    let currentOptions = [];

    input.value = committedValue;
    clearBtn.hidden = !committedValue;

    const commitSelection = (nextVal) => {
      const clean = String(nextVal || "").trim();
      committedValue = clean;
      input.value = clean;
      clearBtn.hidden = !clean;
      isFiltering = false;
      closeMenu();
      const curCfgVal = String(this._config?.entities?.[idx]?.[kind] || "");
      if (clean !== curCfgVal) {
        this._haptic("selection");
        this._updateEntityField(idx, kind, clean);
      }
    };

    const renderMenu = () => {
      currentOptions = this._getFallbackPickerCandidates(kind, input.value, isFiltering);
      if (activeIdx >= currentOptions.length) {
        activeIdx = currentOptions.length - 1;
      }
      if (currentOptions.length === 0) {
        const emptyHint =
          kind === "entity" && Object.keys(this._hass?.states || {}).length === 0
            ? "No Home Assistant entities available — enter an entity ID manually."
            : `No matching ${kind === "entity" ? "entities" : "icons"} — press Enter to use custom ID.`;
        menu.innerHTML = `<div class="prism-combo-empty">${esc(emptyHint)}</div>`;
        return;
      }

      menu.innerHTML = currentOptions
        .map(
          (opt, oIdx) => `
            <div
              class="prism-combo-option"
              role="option"
              data-opt-idx="${oIdx}"
              data-option-value="${esc(opt.value)}"
              data-active="${oIdx === activeIdx}"
              data-selected="${opt.value === committedValue}"
              aria-selected="${opt.value === committedValue}"
            >
              <div class="prism-combo-opt-left">
                <span class="prism-combo-opt-icon">${iconSvgFor(opt.icon)}</span>
                <div class="prism-combo-opt-text">
                  <span class="prism-combo-opt-title">${esc(opt.title)}</span>
                  <span class="prism-combo-opt-sub">${esc(opt.subtitle)}</span>
                </div>
              </div>
              ${opt.badge ? `<span class="prism-combo-opt-badge">${esc(opt.badge)}</span>` : ""}
            </div>
          `
        )
        .join("");

      for (const optEl of menu.querySelectorAll(".prism-combo-option")) {
        optEl.addEventListener("mousedown", (ev) => {
          ev.preventDefault();
          const chosen = currentOptions[Number(optEl.dataset.optIdx)];
          if (chosen) {
            commitSelection(chosen.value);
          }
        });
      }
    };

    const openMenu = (filtering = false) => {
      isOpen = true;
      isFiltering = filtering;
      menu.dataset.open = "true";
      input.setAttribute("aria-expanded", "true");
      renderMenu();
    };

    function closeMenu() {
      isOpen = false;
      activeIdx = -1;
      menu.dataset.open = "false";
      input.setAttribute("aria-expanded", "false");
    }

    input.addEventListener("focus", () => {
      openMenu(false);
    });

    input.addEventListener("click", () => {
      if (!isOpen) {
        openMenu(false);
      }
    });

    input.addEventListener("input", () => {
      const trimmed = input.value.trim();
      clearBtn.hidden = !trimmed;
      activeIdx = 0;
      openMenu(true);

      if (trimmed === "") {
        committedValue = "";
        const curCfgVal = String(this._config?.entities?.[idx]?.[kind] || "");
        if (curCfgVal !== "") {
          this._updateEntityField(idx, kind, "");
        }
      } else if (
        (kind === "entity" && this._hass?.states?.[trimmed]) ||
        (kind === "icon" && Object.prototype.hasOwnProperty.call(MDI_ICON_PATHS, trimmed))
      ) {
        committedValue = trimmed;
        const curCfgVal = String(this._config?.entities?.[idx]?.[kind] || "");
        if (curCfgVal !== trimmed) {
          this._updateEntityField(idx, kind, trimmed);
        }
      }
    });

    input.addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowDown") {
        ev.preventDefault();
        if (!isOpen) {
          openMenu(isFiltering);
        }
        if (currentOptions.length > 0) {
          activeIdx = (activeIdx + 1) % currentOptions.length;
          renderMenu();
          menu.querySelector(`[data-opt-idx="${activeIdx}"]`)?.scrollIntoView({ block: "nearest" });
        }
      } else if (ev.key === "ArrowUp") {
        ev.preventDefault();
        if (!isOpen) {
          openMenu(isFiltering);
        }
        if (currentOptions.length > 0) {
          activeIdx = activeIdx <= 0 ? currentOptions.length - 1 : activeIdx - 1;
          renderMenu();
          menu.querySelector(`[data-opt-idx="${activeIdx}"]`)?.scrollIntoView({ block: "nearest" });
        }
      } else if (ev.key === "Enter") {
        ev.preventDefault();
        if (isOpen && activeIdx >= 0 && currentOptions[activeIdx]) {
          commitSelection(currentOptions[activeIdx].value);
        } else {
          commitSelection(input.value);
        }
      } else if (ev.key === "Escape" && isOpen) {
        ev.preventDefault();
        ev.stopPropagation();
        input.value = committedValue;
        clearBtn.hidden = !committedValue;
        isFiltering = false;
        closeMenu();
      }
    });

    input.addEventListener("blur", () => {
      const trimmed = input.value.trim();
      const looksValidCustom =
        trimmed === "" ||
        (kind === "entity"
          ? /^[a-z0-9_]+\.[a-z0-9_]+$/i.test(trimmed)
          : /^mdi:[a-z0-9-]+$/i.test(trimmed));
      closeMenu();
      isFiltering = false;
      if (trimmed !== committedValue && looksValidCustom) {
        commitSelection(trimmed);
      } else {
        input.value = committedValue;
        clearBtn.hidden = !committedValue;
      }
    });

    clearBtn.addEventListener("mousedown", (ev) => {
      ev.preventDefault();
    });
    clearBtn.addEventListener("click", () => {
      committedValue = "";
      input.value = "";
      clearBtn.hidden = true;
      this._updateEntityField(idx, kind, "");
      input.focus();
      openMenu(false);
    });

    toggleBtn.addEventListener("mousedown", (ev) => {
      ev.preventDefault();
    });
    toggleBtn.addEventListener("click", () => {
      if (isOpen) {
        closeMenu();
      } else {
        input.focus();
        openMenu(false);
      }
    });

    slotEl._syncFallbackPicker = (desiredVal) => {
      const nextStr = String(desiredVal || "");
      committedValue = nextStr;
      if (this.shadowRoot?.activeElement !== input) {
        input.value = nextStr;
        clearBtn.hidden = !nextStr;
      }
      if (isOpen) {
        renderMenu();
      }
    };

    slotEl.appendChild(wrap);
  }

  _mountPickerIntoSlot(slotEl, kind, idx, initialValue) {
    if (!slotEl) return;
    const useNative = this._canUseNativeHaSelectors();
    const desiredMode = useNative ? "native" : "fallback";
    if (slotEl.dataset.mountedMode === desiredMode) {
      return;
    }

    slotEl.innerHTML = "";
    delete slotEl._syncFallbackPicker;
    slotEl.dataset.mountedMode = desiredMode;

    if (useNative && customElements.get("ha-selector")) {
      const sel = document.createElement("ha-selector");
      sel.dataset.haPicker = kind;
      sel.hass = this._hass;
      sel.label = "";
      sel.selector =
        kind === "entity"
          ? { entity: {} }
          : { icon: { placeholder: "mdi:gauge" } };
      sel.value = initialValue || "";
      sel.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        const nextVal = typeof ev.detail?.value === "string" ? ev.detail.value : "";
        const curCfgVal = String(this._config?.entities?.[idx]?.[kind] || "");
        if (nextVal !== curCfgVal) {
          this._haptic("selection");
        }
        this._updateEntityField(idx, kind, nextVal);
      });
      slotEl.appendChild(sel);
      return;
    }

    if (useNative) {
      const tagName = kind === "entity" ? "ha-entity-picker" : "ha-icon-picker";
      const picker = document.createElement(tagName);
      picker.dataset.haPicker = kind;
      picker.hass = this._hass;
      picker.label = "";
      picker.value = initialValue || "";
      if (kind === "entity") {
        picker.allowCustomEntity = true;
      }
      picker.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        const nextVal = typeof ev.detail?.value === "string" ? ev.detail.value : "";
        const curCfgVal = String(this._config?.entities?.[idx]?.[kind] || "");
        if (nextVal !== curCfgVal) {
          this._haptic("selection");
        }
        this._updateEntityField(idx, kind, nextVal);
      });
      slotEl.appendChild(picker);
      return;
    }

    this._mountFallbackCombobox(slotEl, kind, idx, initialValue);
  }

  _upgradeHaPickerSlots() {
    if (!this._rendered || !this._canUseNativeHaSelectors()) return;
    const entities = this._config.entities || [];
    const listEl = this.shadowRoot.querySelector('[data-role="entities-list"]');
    if (!listEl) return;

    entities.forEach((item, idx) => {
      const cardEl = listEl.querySelector(`[data-entity-idx="${idx}"]`);
      if (!cardEl) return;
      const entitySlot = cardEl.querySelector('[data-picker-slot="entity"]');
      const iconSlot = cardEl.querySelector('[data-picker-slot="icon"]');
      this._mountPickerIntoSlot(entitySlot, "entity", idx, item.entity);
      this._mountPickerIntoSlot(iconSlot, "icon", idx, item.icon);
    });
  }

  _syncHaSelectorInstances() {
    if (!this._rendered) return;
    const entities = this._config.entities || [];
    const listEl = this.shadowRoot.querySelector('[data-role="entities-list"]');
    if (!listEl) return;

    entities.forEach((item, idx) => {
      const cardEl = listEl.querySelector(`[data-entity-idx="${idx}"]`);
      if (!cardEl) return;
      for (const kind of ["entity", "icon"]) {
        const desiredVal = item[kind] || "";
        const pickerEl = cardEl.querySelector(`[data-ha-picker="${kind}"]`);
        if (pickerEl) {
          if (this._hass && pickerEl.hass !== this._hass) {
            pickerEl.hass = this._hass;
          }
          if ((pickerEl.value || "") !== desiredVal) {
            pickerEl.value = desiredVal;
          }
        }
        const slotEl = cardEl.querySelector(`[data-picker-slot="${kind}"]`);
        if (slotEl && typeof slotEl._syncFallbackPicker === "function") {
          slotEl._syncFallbackPicker(desiredVal);
        }
      }
    });
  }

  _syncControlsFromConfig() {
    if (!this._rendered) return;
    const cfg = this._config;

    for (const def of this._flatControls) {
      const ctrl = this.shadowRoot.querySelector(`[data-key="${def.key}"]`);
      if (!ctrl) continue;
      const val = cfg[def.key];

      if (def.type === "boolean" || def.type === "boolean_box") {
        ctrl.checked = Boolean(val);
      } else if (this.shadowRoot.activeElement !== ctrl) {
        ctrl.value = val === null || val === undefined ? "" : String(val);
        if (def.type === "range") {
          ctrl.dataset.lastStepVal = String(val ?? "");
        }
      }

      const badge = this.shadowRoot.querySelector(`[data-badge-for="${def.key}"]`);
      if (badge) {
        badge.textContent = `${val ?? ""}${def.unit || ""}`;
      }
    }

    const isHoriz = cfg.orientation !== "vertical";
    this._setRowHidden("label_layout", !isHoriz);
    this._setRowHidden("bar_height", !isHoriz);
    this._setRowHidden("track_height", !isHoriz);
    this._setRowHidden("column_height", isHoriz);
    this._setRowHidden("card_height", cfg.height_mode !== "fixed");
    this._setRowHidden("shared_auto_range", cfg.scaling_mode !== "shared");
    this._setRowHidden(
      "shared_bounds",
      cfg.scaling_mode !== "shared" || Boolean(cfg.shared_auto_range)
    );
    if (this.constructor.cardTag === "prism-radial") {
      this._setRowHidden("legend_position", cfg.radial_mode !== "concentric");
      this._setRowHidden("columns", cfg.radial_mode !== "rings");
    }
    if (this.constructor.cardTag === "prism-stack") {
      this._setRowHidden("capacity_max", cfg.stack_basis !== "capacity");
    }

    this._syncEntitiesEditorList();
  }

  _setRowHidden(rowName, hidden) {
    const el = this.shadowRoot.querySelector(`[data-row="${rowName}"]`);
    if (el) {
      el.dataset.hidden = String(Boolean(hidden));
    }
  }

  _syncEntitiesEditorList() {
    const listEl = this.shadowRoot.querySelector('[data-role="entities-list"]');
    const countBadge = this.shadowRoot.querySelector('[data-role="entity-count"]');
    const entities = this._config.entities || [];
    if (countBadge) {
      countBadge.textContent = `${entities.length}`;
    }

    const structuralSig = `${entities.length}|${this._expandedEntityIdx}`;
    if (this._entitySignature !== structuralSig) {
      this._entitySignature = structuralSig;
      this._rebuildEntitiesListDOM(listEl, entities);
    }

    entities.forEach((item, idx) => {
      const cardEl = listEl.querySelector(`[data-entity-idx="${idx}"]`);
      if (!cardEl) return;
      cardEl.dataset.expanded = String(this._expandedEntityIdx === idx);

      const titleEl = cardEl.querySelector('[data-role="entity-summary-label"]');
      if (titleEl) {
        const label =
          item.name ||
          (item.entity && this._hass?.states?.[item.entity]?.attributes?.friendly_name) ||
          item.entity ||
          `Sensor ${idx + 1}`;
        const sub = item.entity ? ` · ${item.entity}` : "";
        titleEl.textContent = `${idx + 1}. ${label}${sub}`;
      }

      const entitySlot = cardEl.querySelector('[data-picker-slot="entity"]');
      const iconSlot = cardEl.querySelector('[data-picker-slot="icon"]');
      this._mountPickerIntoSlot(entitySlot, "entity", idx, item.entity);
      this._mountPickerIntoSlot(iconSlot, "icon", idx, item.icon);

      const unitSel = cardEl.querySelector('[data-entity-field="unit"]');
      if (unitSel) {
        const unitVal = item.unit || "";
        if (unitVal && !KNOWN_UNIT_VALUES.has(unitVal)) {
          let customOpt = unitSel.querySelector('option[data-custom-unit="true"]');
          if (!customOpt) {
            customOpt = document.createElement("option");
            customOpt.dataset.customUnit = "true";
            unitSel.appendChild(customOpt);
          }
          customOpt.value = unitVal;
          customOpt.textContent = `${unitVal} (Custom)`;
        }
        if (this.shadowRoot.activeElement !== unitSel) {
          unitSel.value = unitVal;
        }
      }

      const isValueBasis = item.threshold_unit === "value";
      for (const tField of ["warning_threshold", "critical_threshold"]) {
        const tCtrl = cardEl.querySelector(`[data-entity-field="${tField}"]`);
        if (tCtrl) {
          if (isValueBasis) {
            tCtrl.type = "number";
            tCtrl.removeAttribute("min");
            tCtrl.removeAttribute("max");
            tCtrl.step = "any";
          } else {
            tCtrl.type = "range";
            tCtrl.min = "0";
            tCtrl.max = "100";
            tCtrl.step = "1";
          }
        }
      }

      const textOrNumFields = [
        "entity",
        "icon",
        "name",
        "min",
        "max",
        "target",
        "color_mode",
        "threshold_unit",
        "warning_threshold",
        "critical_threshold",
      ];
      for (const f of textOrNumFields) {
        const input = cardEl.querySelector(`[data-entity-field="${f}"]`);
        if (input && this.shadowRoot.activeElement !== input) {
          const v = item[f];
          input.value = v === null || v === undefined ? "" : String(v);
        }
      }

      const boolFields = ["bipolar", "show_ticks", "show_target", "invert_severity"];
      for (const bf of boolFields) {
        const cb = cardEl.querySelector(`[data-entity-field="${bf}"]`);
        if (cb) {
          cb.checked = Boolean(item[bf]);
        }
      }

      const suffix = isValueBasis ? "" : "%";
      const warnBadge = cardEl.querySelector('[data-entity-badge="warning_threshold"]');
      if (warnBadge) {
        warnBadge.textContent = `${item.warning_threshold}${suffix}`;
      }
      const critBadge = cardEl.querySelector('[data-entity-badge="critical_threshold"]');
      if (critBadge) {
        critBadge.textContent = `${item.critical_threshold}${suffix}`;
      }

      const targetRow = cardEl.querySelector('[data-entity-row="target"]');
      if (targetRow) {
        targetRow.dataset.hidden = String(!item.show_target);
      }

      const isPrimaryMode = item.color_mode === "primary";
      for (const rName of [
        "threshold_unit",
        "warning_threshold",
        "critical_threshold",
        "invert_severity",
      ]) {
        const rowEl = cardEl.querySelector(`[data-entity-row="${rName}"]`);
        if (rowEl) {
          rowEl.dataset.hidden = String(isPrimaryMode);
        }
      }
    });

    this._syncHaSelectorInstances();
  }

  _rebuildEntitiesListDOM(listEl, entities) {
    listEl.innerHTML = "";
    entities.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "entity-card";
      card.dataset.entityIdx = String(idx);
      card.dataset.expanded = String(this._expandedEntityIdx === idx);

      card.innerHTML = `
        <div class="entity-summary" data-role="toggle-entity" data-haptic="light">
          <span class="entity-summary-title" data-role="entity-summary-label"></span>
          <div class="entity-actions">
            <button type="button" class="mini-btn" data-role="move-up" data-haptic="light" title="Move Up" ${idx === 0 ? "disabled" : ""}>&uarr;</button>
            <button type="button" class="mini-btn" data-role="move-down" data-haptic="light" title="Move Down" ${idx === entities.length - 1 ? "disabled" : ""}>&darr;</button>
            <button type="button" class="mini-btn danger" data-role="remove-entity" data-haptic="heavy" title="Remove" ${entities.length <= 1 ? "disabled" : ""}>&times;</button>
          </div>
        </div>
        <div class="entity-details">
          <div class="control-row">
            <label class="control-header">Entity</label>
            <div class="ha-picker-slot" data-picker-slot="entity"></div>
          </div>

          <div class="grid-2">
            <div class="control-row">
              <label class="control-header" for="ent-name-${idx}">Display Name</label>
              <input id="ent-name-${idx}" type="text" data-entity-field="name" placeholder="Auto from entity" />
            </div>
            <div class="control-row">
              <label class="control-header" for="ent-unit-${idx}">Unit Override</label>
              <select id="ent-unit-${idx}" data-entity-field="unit">
                ${UNIT_OPTIONS_HTML}
              </select>
            </div>
          </div>

          <div class="control-row">
            <label class="control-header">Icon</label>
            <div class="ha-picker-slot" data-picker-slot="icon"></div>
          </div>

          <div class="sub-divider">Range &amp; Markers</div>

          <div class="grid-2">
            <div class="control-row">
              <label class="control-header" for="ent-min-${idx}">Custom Min</label>
              <input id="ent-min-${idx}" type="number" step="any" data-entity-field="min" placeholder="Auto" />
            </div>
            <div class="control-row">
              <label class="control-header" for="ent-max-${idx}">Custom Max</label>
              <input id="ent-max-${idx}" type="number" step="any" data-entity-field="max" placeholder="Auto" />
            </div>
          </div>

          <div class="control-row inline-desc">
            <div class="label-stack">
              <label class="control-header" for="ent-bipolar-${idx}">Center-Zero Bipolar</label>
              <span class="hint">Anchors 0 inside negative-to-positive ranges (e.g., solar grid export/import).</span>
            </div>
            <input id="ent-bipolar-${idx}" type="checkbox" data-entity-field="bipolar" data-haptic="light" />
          </div>

          <div class="toggle-strip">
            <div class="control-row inline">
              <label class="control-header" for="ent-ticks-${idx}">Threshold Ticks</label>
              <input id="ent-ticks-${idx}" type="checkbox" data-entity-field="show_ticks" data-haptic="light" />
            </div>
            <div class="control-row inline">
              <label class="control-header" for="ent-show-target-${idx}">Target Marker</label>
              <input id="ent-show-target-${idx}" type="checkbox" data-entity-field="show_target" data-haptic="light" />
            </div>
          </div>

          <div class="control-row" data-entity-row="target">
            <label class="control-header" for="ent-target-${idx}">Target / Setpoint</label>
            <input id="ent-target-${idx}" type="number" step="any" data-entity-field="target" placeholder="Auto climate setpoint or value" />
          </div>

          <div class="sub-divider">Severity Coloring (G / Y / R)</div>

          <div class="control-row">
            <label class="control-header" for="ent-color-mode-${idx}">Color Palette</label>
            <select id="ent-color-mode-${idx}" data-entity-field="color_mode">
              <option value="severity">3-Tier Severity (Green / Yellow / Red)</option>
              <option value="climate">4-Tier Climate (Blue / Green / Yellow / Red)</option>
              <option value="primary">Theme Primary Accent</option>
            </select>
          </div>

          <div class="control-row" data-entity-row="threshold_unit">
            <label class="control-header" for="ent-thresh-unit-${idx}">Threshold Basis</label>
            <select id="ent-thresh-unit-${idx}" data-entity-field="threshold_unit">
              <option value="value">Raw Sensor Value</option>
              <option value="percent">Percentage of Span (%)</option>
            </select>
          </div>

          <div class="control-row" data-entity-row="warning_threshold">
            <div class="control-header">
              <label for="ent-warn-${idx}">Warning (Yellow) Threshold</label>
              <span class="value-badge" data-entity-badge="warning_threshold"></span>
            </div>
            <input id="ent-warn-${idx}" type="number" step="any" data-entity-field="warning_threshold" />
          </div>

          <div class="control-row" data-entity-row="critical_threshold">
            <div class="control-header">
              <label for="ent-crit-${idx}">Critical (Red) Threshold</label>
              <span class="value-badge" data-entity-badge="critical_threshold"></span>
            </div>
            <input id="ent-crit-${idx}" type="number" step="any" data-entity-field="critical_threshold" />
          </div>

          <div class="control-row inline" data-entity-row="invert_severity">
            <label class="control-header" for="ent-invert-${idx}">Invert Severity (Low = Red, e.g. Battery)</label>
            <input id="ent-invert-${idx}" type="checkbox" data-entity-field="invert_severity" data-haptic="light" />
          </div>
        </div>
      `;

      this._mountPickerIntoSlot(
        card.querySelector('[data-picker-slot="entity"]'),
        "entity",
        idx,
        item.entity
      );
      this._mountPickerIntoSlot(
        card.querySelector('[data-picker-slot="icon"]'),
        "icon",
        idx,
        item.icon
      );

      card.querySelector('[data-role="toggle-entity"]').addEventListener("click", (ev) => {
        if (ev.target.closest("button")) return;
        this._expandedEntityIdx = this._expandedEntityIdx === idx ? -1 : idx;
        this._syncEntitiesEditorList();
      });

      card.querySelector('[data-role="move-up"]').addEventListener("click", (ev) => {
        ev.stopPropagation();
        this._moveEntityItem(idx, -1);
      });

      card.querySelector('[data-role="move-down"]').addEventListener("click", (ev) => {
        ev.stopPropagation();
        this._moveEntityItem(idx, 1);
      });

      card.querySelector('[data-role="remove-entity"]').addEventListener("click", (ev) => {
        ev.stopPropagation();
        this._removeEntityItem(idx);
      });

      const optionalNumFields = new Set(["min", "max", "target"]);
      const requiredNumFields = new Set(["warning_threshold", "critical_threshold"]);

      for (const fieldEl of card.querySelectorAll("[data-entity-field]")) {
        const fieldName = fieldEl.dataset.entityField;
        if (fieldName === "entity" || fieldName === "icon") continue;

        if (fieldEl.type === "checkbox") {
          fieldEl.addEventListener("change", () => {
            this._updateEntityField(idx, fieldName, fieldEl.checked);
          });
        } else if (fieldEl.tagName === "SELECT") {
          fieldEl.addEventListener("change", () => {
            this._haptic("selection");
            this._updateEntityField(idx, fieldName, fieldEl.value);
          });
        } else if (requiredNumFields.has(fieldName)) {
          fieldEl.addEventListener("input", () => {
            const parsed = Number(fieldEl.value);
            if (!Number.isFinite(parsed)) return;
            const curItem = this._config.entities?.[idx];
            const suffix = curItem?.threshold_unit === "value" ? "" : "%";
            const badge = card.querySelector(`[data-entity-badge="${fieldName}"]`);
            if (badge) {
              badge.textContent = `${parsed}${suffix}`;
            }
            this._updateEntityField(idx, fieldName, parsed);
          });
        } else if (optionalNumFields.has(fieldName)) {
          fieldEl.addEventListener("input", () => {
            this._updateEntityField(idx, fieldName, toOptionalNumber(fieldEl.value));
          });
        } else {
          fieldEl.addEventListener("input", () => {
            this._updateEntityField(idx, fieldName, fieldEl.value);
          });
        }
      }

      listEl.appendChild(card);
    });
  }

  _updateField(key, value) {
    const nextConfig = normalizeConfig(
      {
        ...deepClone(this._config),
        [key]: value,
      },
      this.constructor.cardTag
    );
    this._config = nextConfig;
    this._syncControlsFromConfig();
    this._emitConfigChanged(nextConfig);
  }

  _updateEntityField(index, field, value) {
    const nextEntities = deepClone(this._config.entities || []);
    if (!nextEntities[index]) return;
    const wasStarterDemoStub =
      !nextEntities[index].entity &&
      nextEntities[index].preview_value !== null &&
      nextEntities[index].preview_value !== undefined;
    nextEntities[index][field] = value;

    if (field === "entity" && value) {
      nextEntities[index].preview_value = null;
      if (wasStarterDemoStub) {
        nextEntities[index].name = "";
        nextEntities[index].unit = "";
        nextEntities[index].icon = "";
        nextEntities[index].min = null;
        nextEntities[index].max = null;
        nextEntities[index].target = null;
        nextEntities[index].decimals = null;
        nextEntities[index].threshold_unit = "percent";
        nextEntities[index].warning_threshold = 60;
        nextEntities[index].critical_threshold = 85;
        nextEntities[index].invert_severity = false;
      }
    }

    const nextConfig = normalizeConfig(
      {
        ...deepClone(this._config),
        entities: nextEntities,
      },
      this.constructor.cardTag
    );
    this._config = nextConfig;
    this._syncEntitiesEditorList();
    this._emitConfigChanged(nextConfig);
  }

  _addEntityItem() {
    const nextEntities = deepClone(this._config.entities || []);
    if (nextEntities.length >= 24) return;
    const newIndex = nextEntities.length;
    nextEntities.push({
      ...deepClone(DEFAULT_ENTITY_SETTINGS),
    });
    this._expandedEntityIdx = newIndex;
    this._updateField("entities", nextEntities);
  }

  _moveEntityItem(index, delta) {
    const nextEntities = deepClone(this._config.entities || []);
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= nextEntities.length) return;
    const [moved] = nextEntities.splice(index, 1);
    nextEntities.splice(targetIdx, 0, moved);
    this._expandedEntityIdx = targetIdx;
    this._updateField("entities", nextEntities);
  }

  _removeEntityItem(index) {
    const nextEntities = deepClone(this._config.entities || []);
    if (nextEntities.length <= 1) return;
    nextEntities.splice(index, 1);
    if (this._expandedEntityIdx >= nextEntities.length) {
      this._expandedEntityIdx = nextEntities.length - 1;
    }
    this._updateField("entities", nextEntities);
  }

  _resetToDefaults() {
    const prefix = this.constructor.cardTag.replace(/-/g, "_");
    const preservedCardId = this._config?.card_id || generateUniqueCardId(prefix);
    const resetConfig = normalizeConfig(
      {
        ...deepClone(this._spec.defaultConfig),
        type: `custom:${this.constructor.cardTag}`,
        card_id: preservedCardId,
      },
      this.constructor.cardTag
    );
    this._config = resetConfig;
    this._expandedEntityIdx = 0;
    this._entitySignature = "";
    this._syncControlsFromConfig();
    this._emitConfigChanged(resetConfig);
  }

  _emitConfigChanged(updatedConfig) {
    if (this.dataset.role !== "live-editor" && this.dataset.liveDrawer !== "true") {
      clearUserConfigOverride(
        this._hass,
        this.constructor.cardTag.replace(/-/g, "_"),
        updatedConfig.card_id || "default"
      );
    }

    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: deepClone(updatedConfig) },
        bubbles: true,
        composed: true,
      })
    );
  }
}

class PrismBarEditor extends PrismBaseEditor {
  static get cardTag() {
    return "prism-bar";
  }
}

class PrismGaugeEditor extends PrismBaseEditor {
  static get cardTag() {
    return "prism-gauge";
  }
}

class PrismSparklineEditor extends PrismBaseEditor {
  static get cardTag() {
    return "prism-sparkline";
  }
}

class PrismRadialEditor extends PrismBaseEditor {
  static get cardTag() {
    return "prism-radial";
  }
}

class PrismStatEditor extends PrismBaseEditor {
  static get cardTag() {
    return "prism-stat";
  }
}

class PrismStackEditor extends PrismBaseEditor {
  static get cardTag() {
    return "prism-stack";
  }
}

class PrismBulletEditor extends PrismBaseEditor {
  static get cardTag() {
    return "prism-bullet";
  }
}

class PrismMetricsEditor extends PrismBaseEditor {
  static get cardTag() {
    return SUITE_TAG;
  }
}

/* -------------------------------------------------------------------------- */
/* Static `<hui-card-picker>` Previews & Shared Suite Stylesheet              */
/* -------------------------------------------------------------------------- */

function buildCardPickerArtHTML(cardTag) {
  switch (cardTag) {
    case "prism-gauge":
      return `
        <div class="picker-gauges">
          <svg viewBox="0 0 120 82" class="picker-svg">
            <path d="M 18 68 A 44 44 0 1 1 102 68" fill="none" stroke="var(--prism-surface)" stroke-width="10" stroke-linecap="round"/>
            <path d="M 18 68 A 44 44 0 0 1 78 28" fill="none" stroke="var(--success-color, #43a047)" stroke-width="10" stroke-linecap="round"/>
            <text x="60" y="62" text-anchor="middle" fill="var(--prism-text)" font-size="13" font-weight="700">21.4°</text>
          </svg>
          <svg viewBox="0 0 120 82" class="picker-svg">
            <path d="M 18 68 A 44 44 0 1 1 102 68" fill="none" stroke="var(--prism-surface)" stroke-width="10" stroke-linecap="round"/>
            <path d="M 18 68 A 44 44 0 1 1 95 42" fill="none" stroke="var(--warning-color, #ffa600)" stroke-width="10" stroke-linecap="round"/>
            <text x="60" y="62" text-anchor="middle" fill="var(--prism-text)" font-size="13" font-weight="700">3.45$</text>
          </svg>
        </div>
      `;
    case "prism-sparkline":
      return `
        <div class="picker-sparks">
          <svg viewBox="0 0 240 44" preserveAspectRatio="none" class="picker-spark-svg">
            <path d="M0 32 C40 28, 70 12, 110 18 C150 24, 190 8, 240 14 L240 44 L0 44 Z" fill="color-mix(in srgb, var(--success-color, #43a047) 24%, transparent)"/>
            <path d="M0 32 C40 28, 70 12, 110 18 C150 24, 190 8, 240 14" fill="none" stroke="var(--success-color, #43a047)" stroke-width="2.5"/>
          </svg>
          <svg viewBox="0 0 240 44" preserveAspectRatio="none" class="picker-spark-svg">
            <path d="M0 26 C50 36, 95 16, 140 22 C185 28, 210 10, 240 8 L240 44 L0 44 Z" fill="color-mix(in srgb, var(--warning-color, #ffa600) 24%, transparent)"/>
            <path d="M0 26 C50 36, 95 16, 140 22 C185 28, 210 10, 240 8" fill="none" stroke="var(--warning-color, #ffa600)" stroke-width="2.5"/>
          </svg>
        </div>
      `;
    case "prism-radial":
      return `
        <div class="picker-radial-row">
          <svg viewBox="0 0 104 104" class="picker-radial-svg">
            <circle cx="52" cy="52" r="42" fill="none" stroke="var(--prism-surface)" stroke-width="8"/>
            <circle cx="52" cy="52" r="30" fill="none" stroke="var(--prism-surface)" stroke-width="8"/>
            <circle cx="52" cy="52" r="18" fill="none" stroke="var(--prism-surface)" stroke-width="8"/>
            <path d="M52 10 A42 42 0 1 1 14 70" fill="none" stroke="var(--success-color, #43a047)" stroke-width="8" stroke-linecap="round"/>
            <path d="M52 22 A30 30 0 1 1 26 67" fill="none" stroke="var(--warning-color, #ffa600)" stroke-width="8" stroke-linecap="round"/>
            <path d="M52 34 A18 18 0 0 1 69 58" fill="none" stroke="var(--error-color, #db4437)" stroke-width="8" stroke-linecap="round"/>
          </svg>
          <div class="picker-radial-legend">
            <div class="picker-leg-item"><span style="background:var(--success-color,#43a047)"></span>Solar 84%</div>
            <div class="picker-leg-item"><span style="background:var(--warning-color,#ffa600)"></span>Budget 73%</div>
            <div class="picker-leg-item"><span style="background:var(--error-color,#db4437)"></span>Battery 24%</div>
          </div>
        </div>
      `;
    case "prism-stat":
      return `
        <div class="picker-stats">
          <div class="picker-stat-tile" style="--p-col:var(--success-color,#43a047)">
            <span class="picker-stat-val">21.4 °C</span>
            <span class="picker-stat-lbl">Lounge · Δ +0.4°</span>
          </div>
          <div class="picker-stat-tile" style="--p-col:var(--warning-color,#ffa600)">
            <span class="picker-stat-val">$3.45</span>
            <span class="picker-stat-lbl">Daily Cost · 69%</span>
          </div>
        </div>
      `;
    case "prism-stack":
      return `
        <div class="picker-stack-wrap">
          <div class="picker-stack-bar">
            <span style="width:40%;background:var(--primary-color,#03a9f4)"></span>
            <span style="width:32%;background:var(--success-color,#43a047)"></span>
            <span style="width:18%;background:var(--warning-color,#ffa600)"></span>
            <span style="width:10%;background:#ab47bc"></span>
          </div>
          <div class="picker-stack-meta">
            <span>HVAC 40%</span>
            <span>EV 32%</span>
            <span>Kitchen 18%</span>
            <span>Base 10%</span>
          </div>
        </div>
      `;
    case "prism-bullet":
      return `
        <div class="picker-bullets">
          <div class="picker-bullet-track">
            <span class="pb-z" style="left:0;width:60%;background:color-mix(in srgb, var(--success-color,#43a047) 24%, var(--prism-surface))"></span>
            <span class="pb-z" style="left:60%;width:25%;background:color-mix(in srgb, var(--warning-color,#ffa600) 26%, var(--prism-surface))"></span>
            <span class="pb-z" style="left:85%;width:15%;background:color-mix(in srgb, var(--error-color,#db4437) 26%, var(--prism-surface))"></span>
            <span class="pb-beam" style="width:52%;background:var(--success-color,#43a047)"></span>
            <span class="pb-target" style="left:58%"></span>
          </div>
          <div class="picker-bullet-track">
            <span class="pb-z" style="left:0;width:60%;background:color-mix(in srgb, var(--success-color,#43a047) 24%, var(--prism-surface))"></span>
            <span class="pb-z" style="left:60%;width:25%;background:color-mix(in srgb, var(--warning-color,#ffa600) 26%, var(--prism-surface))"></span>
            <span class="pb-z" style="left:85%;width:15%;background:color-mix(in srgb, var(--error-color,#db4437) 26%, var(--prism-surface))"></span>
            <span class="pb-beam" style="width:76%;background:var(--warning-color,#ffa600)"></span>
            <span class="pb-target" style="left:65%"></span>
          </div>
        </div>
      `;
    case "prism-metrics":
      return `
        <div class="picker-suite-mini">
          <div class="psm-cell">
            <div class="picker-track" style="height:16px"><div class="picker-fill" style="width:68%;--p-col:var(--success-color,#43a047)"></div></div>
            <div class="picker-track" style="height:16px"><div class="picker-fill" style="width:84%;--p-col:var(--warning-color,#ffa600)"></div></div>
          </div>
          <div class="psm-cell psm-center">
            <svg viewBox="0 0 80 54" style="width:68px;height:44px">
              <path d="M10 46 A30 30 0 1 1 70 46" fill="none" stroke="var(--prism-border)" stroke-width="7" stroke-linecap="round"/>
              <path d="M10 46 A30 30 0 0 1 56 20" fill="none" stroke="var(--primary-color,#03a9f4)" stroke-width="7" stroke-linecap="round"/>
            </svg>
          </div>
        </div>
      `;
    default:
      return `
        <div class="picker-bars">
          <div class="picker-track">
            <div class="picker-fill" style="width: 54%; --p-col: var(--success-color, #43a047);"></div>
          </div>
          <div class="picker-track">
            <div class="picker-fill" style="width: 72%; --p-col: var(--warning-color, #ffa600);"></div>
          </div>
          <div class="picker-track">
            <div class="picker-fill" style="width: 89%; --p-col: var(--error-color, #db4437);"></div>
          </div>
        </div>
      `;
  }
}

const PRISM_SUITE_STYLES = `
  :host {
    display: block;
    --prism-primary: var(--primary-color, #03a9f4);
    --prism-on-primary: var(--text-primary-color, #ffffff);
    --prism-bg: var(--ha-card-background, var(--card-background-color, #ffffff));
    --prism-surface: var(--secondary-background-color, #f4f6f8);
    --prism-text: var(--primary-text-color, #212121);
    --prism-muted: var(--secondary-text-color, #727272);
    --prism-disabled: var(--disabled-text-color, #9e9e9e);
    --prism-border: var(--ha-card-border-color, var(--divider-color, rgba(0, 0, 0, 0.12)));
    --prism-bar-h: 38px;
    --prism-col-h: 168px;
    --prism-gauge-size: 164px;
    --prism-spark-h: 62px;
    --prism-stack-size: 42px;
    --prism-bullet-h: 32px;
    font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, Roboto, Noto, system-ui, -apple-system, sans-serif));
  }
  :host([data-fullscreen="true"]) {
    display: block;
    width: 100%;
    height: 100%;
  }
  ha-card {
    position: relative;
    overflow: hidden;
    border-radius: var(--ha-card-border-radius, 12px);
    background: var(--prism-bg);
    color: var(--prism-text);
    box-sizing: border-box;
    transition: min-height 0.2s ease;
  }
  ha-card[data-drawer-open="true"] {
    min-height: 680px;
  }
  :host([data-fullscreen="true"]) ha-card {
    width: 100%;
    height: 100%;
    min-height: 100%;
    border-radius: 0;
    border: none;
    box-shadow: none;
  }
  .viewport {
    position: relative;
    width: 100%;
    box-sizing: border-box;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  :host([data-height-mode="fixed"]) .viewport {
    overflow-y: auto;
  }
  :host([data-fullscreen="true"]) .viewport {
    width: 100%;
    height: calc(100vh - var(--header-height, 0px));
    height: calc(100dvh - var(--header-height, 0px));
    min-height: 100%;
    padding: 24px 28px;
    justify-content: space-between;
    overflow-y: auto;
  }
  :host([data-picker-preview="true"]) .viewport {
    height: 180px !important;
    min-height: 180px;
    padding: 0;
    overflow: hidden;
  }
  :host([data-picker-preview="true"]) .card-header,
  :host([data-picker-preview="true"]) .prism-stage,
  :host([data-picker-preview="true"]) .settings-gear-btn {
    display: none !important;
  }

  /* ---------------- Zero-Lag Card Picker Previews ---------------- */
  .picker-preview {
    display: none;
    position: absolute;
    inset: 0;
    padding: 16px 18px;
    box-sizing: border-box;
    flex-direction: column;
    justify-content: space-between;
    background: var(--prism-bg);
    pointer-events: none;
  }
  :host([data-picker-preview="true"]) .picker-preview {
    display: flex;
  }
  .picker-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13px;
    font-weight: 600;
    color: var(--prism-text);
  }
  .picker-pill {
    font-size: 10.5px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--prism-primary) 14%, var(--prism-surface));
    color: var(--prism-primary);
  }
  .picker-bars, .picker-sparks, .picker-bullets {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .picker-track {
    height: 24px;
    border-radius: 999px;
    background: var(--prism-surface);
    border: 1px solid var(--prism-border);
    overflow: hidden;
    position: relative;
  }
  .picker-fill {
    height: 100%;
    background: linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 45%, rgba(0,0,0,0.16) 100%), var(--p-col);
  }
  .picker-gauges {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    align-items: center;
  }
  .picker-svg {
    width: 100%;
    max-height: 104px;
    display: block;
  }
  .picker-spark-svg {
    width: 100%;
    height: 46px;
    border-radius: 8px;
    background: var(--prism-surface);
    border: 1px solid var(--prism-border);
    display: block;
  }
  .picker-radial-row {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .picker-radial-svg {
    width: 102px;
    height: 102px;
    flex-shrink: 0;
  }
  .picker-radial-legend {
    display: flex;
    flex-direction: column;
    gap: 7px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--prism-text);
  }
  .picker-leg-item {
    display: flex;
    align-items: center;
    gap: 7px;
  }
  .picker-leg-item span {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    display: inline-block;
  }
  .picker-stats {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }
  .picker-stat-tile {
    padding: 12px;
    border-radius: 10px;
    background: var(--prism-surface);
    border: 1px solid var(--prism-border);
    border-top: 3px solid var(--p-col);
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .picker-stat-val {
    font-size: 16px;
    font-weight: 700;
    color: var(--prism-text);
  }
  .picker-stat-lbl {
    font-size: 11px;
    color: var(--prism-muted);
  }
  .picker-stack-wrap {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .picker-stack-bar {
    display: flex;
    height: 30px;
    border-radius: 999px;
    overflow: hidden;
    border: 1px solid var(--prism-border);
  }
  .picker-stack-bar span {
    height: 100%;
    box-shadow: inset 0 2px 3px rgba(255,255,255,0.28), inset 0 -2px 3px rgba(0,0,0,0.18);
  }
  .picker-stack-meta {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px 10px;
    font-size: 11px;
    font-weight: 600;
    color: var(--prism-muted);
  }
  .picker-bullet-track {
    position: relative;
    height: 24px;
    border-radius: 6px;
    overflow: hidden;
    border: 1px solid var(--prism-border);
  }
  .pb-z {
    position: absolute;
    top: 0;
    bottom: 0;
  }
  .pb-beam {
    position: absolute;
    left: 0;
    top: 28%;
    height: 44%;
    border-radius: 0 4px 4px 0;
  }
  .pb-target {
    position: absolute;
    top: 10%;
    bottom: 10%;
    width: 3px;
    background: var(--prism-text);
  }
  .picker-suite-mini {
    display: grid;
    grid-template-columns: 1.2fr 0.8fr;
    gap: 10px;
    align-items: center;
  }
  .psm-cell {
    padding: 10px;
    border-radius: 10px;
    background: var(--prism-surface);
    border: 1px solid var(--prism-border);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .psm-center {
    align-items: center;
    justify-content: center;
  }

  /* ---------------- Card Header ---------------- */
  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-right: 40px;
  }
  :host(:not([data-is-admin="true"])) .card-header {
    padding-right: 0;
  }
  .card-header[data-hidden="true"] {
    display: none;
  }
  .header-title-wrap {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 8px 10px;
    min-width: 0;
  }
  .card-title {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.25;
    color: var(--ha-card-header-color, var(--prism-text));
    letter-spacing: -0.01em;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  :host([data-fullscreen="true"]) .card-title {
    font-size: 22px;
  }
  .scale-pill {
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--prism-surface);
    border: 1px solid var(--prism-border);
    color: var(--prism-muted);
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .scale-pill[data-hidden="true"] {
    display: none;
  }

  /* ---------------- Stage Common ---------------- */
  .prism-stage {
    display: flex;
    flex-direction: column;
    gap: 10px;
    flex: 1;
    min-width: 0;
    container-type: inline-size;
  }
  .interactive-metric {
    position: relative;
    box-sizing: border-box;
    outline: none;
  }
  .interactive-metric[data-clickable="true"] {
    cursor: pointer;
  }
  .interactive-metric[data-clickable="true"]:focus-visible {
    box-shadow: 0 0 0 2px var(--prism-primary);
    border-radius: 10px;
  }

  /* ---------------- 1. PRISM BAR ---------------- */
  .bars-wrap {
    display: flex;
    flex-direction: column;
    gap: 9px;
    flex: 1;
  }
  :host([data-fullscreen="true"]) .bars-wrap[data-orientation="horizontal"] {
    justify-content: center;
    gap: 14px;
  }
  .bars-wrap[data-orientation="vertical"] {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(68px, 1fr));
    gap: 12px;
    align-items: end;
    padding-top: 4px;
  }
  :host([data-fullscreen="true"]) .bars-wrap[data-orientation="vertical"] {
    align-items: stretch;
    gap: 20px;
  }
  .bar-item {
    position: relative;
    box-sizing: border-box;
    outline: none;
  }
  .bar-item[data-clickable="true"] {
    cursor: pointer;
  }
  .bar-item[data-clickable="true"]:focus-visible .bar-track {
    box-shadow: 0 0 0 2px var(--prism-primary);
  }
  .bar-item.horizontal {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .split-header {
    display: none;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 0 2px;
  }
  .bar-item.horizontal[data-label-layout="split"] .split-header,
  .bullet-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 0 2px;
  }
  .split-left {
    display: flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
  }
  .split-icon {
    width: 18px;
    height: 18px;
    color: var(--bar-color);
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .split-name {
    font-size: 13px;
    font-weight: 600;
    color: var(--prism-text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .split-right {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    flex-shrink: 0;
  }
  .split-value {
    font-size: 13px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--prism-text);
    white-space: nowrap;
  }
  .bar-track.horizontal-track {
    position: relative;
    width: 100%;
    height: var(--prism-bar-h);
    border-radius: 999px;
    overflow: hidden;
    background: var(--prism-surface);
    background: color-mix(in srgb, var(--bar-color) 12%, var(--prism-surface));
    border: 1px solid color-mix(in srgb, var(--bar-color) 26%, var(--prism-border));
    box-sizing: border-box;
    transition: transform 0.14s ease, border-color 0.2s ease;
  }
  :host([data-fullscreen="true"]) .bar-track.horizontal-track {
    height: clamp(44px, 7.5vh, 64px);
  }
  .bar-item.horizontal[data-label-layout="split"] .bar-track.horizontal-track {
    height: max(14px, calc(var(--prism-bar-h) * 0.46));
  }
  .bar-item[data-clickable="true"]:hover .bar-track {
    border-color: color-mix(in srgb, var(--bar-color) 52%, var(--prism-border));
  }
  :host([data-bar-style="3d"]) .bar-track {
    box-shadow:
      inset 0 2px 5px rgba(0, 0, 0, 0.18),
      inset 0 -1px 1px rgba(255, 255, 255, 0.14);
  }
  .bar-fill.horizontal-fill {
    position: absolute;
    top: 0;
    bottom: 0;
    left: var(--fill-start, 0%);
    width: var(--fill-size, 0%);
    background: var(--bar-color);
    transition: left 0.36s cubic-bezier(0.22, 1, 0.36, 1), width 0.36s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.25s ease;
  }
  :host([data-bar-style="3d"]) .bar-fill.horizontal-fill {
    background:
      linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.34) 0%,
        rgba(255, 255, 255, 0.08) 34%,
        rgba(0, 0, 0, 0.04) 68%,
        rgba(0, 0, 0, 0.26) 100%
      ),
      var(--bar-color);
    box-shadow:
      inset -1px 0 0 rgba(255, 255, 255, 0.45),
      1px 0 8px color-mix(in srgb, var(--bar-color) 28%, transparent);
  }
  .inline-layer {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 0 14px 0 8px;
    pointer-events: none;
    box-sizing: border-box;
  }
  .bar-item.horizontal[data-label-layout="split"] .inline-layer {
    display: none;
  }
  .inline-layer.base-layer {
    color: var(--prism-text);
    z-index: 2;
    clip-path: polygon(
      0% 0%,
      var(--fill-start, 0%) 0%,
      var(--fill-start, 0%) 100%,
      0% 100%,
      0% 0%,
      var(--fill-end, 0%) 0%,
      100% 0%,
      100% 100%,
      var(--fill-end, 0%) 100%,
      var(--fill-end, 0%) 0%
    );
    transition: clip-path 0.36s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .inline-layer.on-fill-layer {
    color: #ffffff;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.36);
    z-index: 3;
    clip-path: inset(0 calc(100% - var(--fill-end, 0%)) 0 var(--fill-start, 0%));
    transition: clip-path 0.36s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .inline-left {
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 0;
    flex: 1;
  }
  .inline-icon-badge {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .base-layer .inline-icon-badge {
    background: color-mix(in srgb, var(--bar-color) 16%, var(--prism-bg));
    color: var(--bar-color);
  }
  .on-fill-layer .inline-icon-badge {
    background: rgba(0, 0, 0, 0.2);
    color: #ffffff;
  }
  .inline-name {
    font-size: 13.5px;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .inline-value {
    font-size: 13.5px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .bar-item.vertical {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 7px;
    min-width: 0;
    height: 100%;
    justify-content: flex-end;
  }
  .vert-value {
    font-size: 13px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--prism-text);
    text-align: center;
    white-space: nowrap;
  }
  .bar-track.vertical-track {
    position: relative;
    width: min(46px, 82%);
    height: var(--prism-col-h);
    border-radius: 999px;
    overflow: hidden;
    background: color-mix(in srgb, var(--bar-color) 12%, var(--prism-surface));
    border: 1px solid color-mix(in srgb, var(--bar-color) 26%, var(--prism-border));
    box-sizing: border-box;
  }
  :host([data-fullscreen="true"]) .bar-track.vertical-track {
    flex: 1;
    height: auto;
    min-height: 180px;
    width: min(58px, 78%);
  }
  .bar-fill.vertical-fill {
    position: absolute;
    left: 0;
    right: 0;
    bottom: var(--fill-start, 0%);
    height: var(--fill-size, 0%);
    background: var(--bar-color);
    transition: bottom 0.36s cubic-bezier(0.22, 1, 0.36, 1), height 0.36s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.25s ease;
  }
  :host([data-bar-style="3d"]) .bar-fill.vertical-fill {
    background:
      linear-gradient(
        90deg,
        rgba(255, 255, 255, 0.34) 0%,
        rgba(255, 255, 255, 0.08) 34%,
        rgba(0, 0, 0, 0.05) 68%,
        rgba(0, 0, 0, 0.26) 100%
      ),
      var(--bar-color);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.45),
      0 -1px 8px color-mix(in srgb, var(--bar-color) 30%, transparent);
  }
  .vert-icon-pill {
    position: absolute;
    top: 10px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 3;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: color-mix(in srgb, var(--prism-bg) 84%, transparent);
    border: 1px solid color-mix(in srgb, var(--bar-color) 28%, var(--prism-border));
    color: var(--bar-color);
    backdrop-filter: blur(4px);
    pointer-events: none;
  }
  .vert-name {
    font-size: 12px;
    font-weight: 500;
    color: var(--prism-muted);
    text-align: center;
    line-height: 1.25;
    min-height: 2.5em;
    max-width: 100%;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .marker-tick {
    position: absolute;
    z-index: 2;
    pointer-events: none;
    background: color-mix(in srgb, var(--prism-text) 28%, transparent);
  }
  .horizontal-track .marker-tick {
    top: 0;
    bottom: 0;
    width: 1.5px;
    opacity: 0.45;
  }
  .vertical-track .marker-tick {
    left: 0;
    right: 0;
    height: 1.5px;
    opacity: 0.45;
  }
  .marker-target {
    position: absolute;
    z-index: 4;
    pointer-events: none;
    background: var(--prism-text);
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--prism-bg) 70%, transparent);
    opacity: 0.84;
  }
  .horizontal-track .marker-target {
    top: 2px;
    bottom: 2px;
    width: 2px;
    border-radius: 1px;
  }
  .vertical-track .marker-target {
    left: 2px;
    right: 2px;
    height: 2px;
    border-radius: 1px;
  }
  .marker-zero {
    position: absolute;
    z-index: 4;
    pointer-events: none;
    background: var(--prism-text);
    opacity: 0.65;
  }
  .horizontal-track .marker-zero {
    top: 0;
    bottom: 0;
    width: 2px;
  }
  .vertical-track .marker-zero {
    left: 0;
    right: 0;
    height: 2px;
  }

  /* ---------------- 2. PRISM GAUGE ---------------- */
  .gauges-grid {
    display: grid;
    grid-template-columns: var(--prism-grid-cols, repeat(auto-fit, minmax(158px, 1fr)));
    gap: 12px;
    align-items: stretch;
    flex: 1;
  }
  .gauge-tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    padding: 12px 10px 10px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--prism-surface) 72%, var(--prism-bg));
    border: 1px solid var(--prism-border);
    transition: border-color 0.2s ease, transform 0.14s ease;
  }
  :host([data-bar-style="3d"]) .gauge-tile {
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.22),
      0 2px 6px rgba(0, 0, 0, 0.06);
  }
  .gauge-tile[data-clickable="true"]:hover {
    border-color: color-mix(in srgb, var(--bar-color) 50%, var(--prism-border));
  }
  .gauge-dial-wrap {
    position: relative;
    width: 100%;
    max-width: var(--prism-gauge-size, 164px);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  :host([data-fullscreen="true"]) .gauge-dial-wrap {
    max-width: min(240px, 100%);
  }
  .gauge-svg {
    width: 100%;
    height: auto;
    display: block;
    overflow: visible;
  }
  .gauge-center-overlay {
    position: absolute;
    left: 50%;
    top: 60%;
    transform: translate(-50%, -50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    pointer-events: none;
    text-align: center;
    max-width: 74%;
  }
  .gauge-tile[data-sweep="180"] .gauge-center-overlay {
    top: 68%;
  }
  .gauge-icon-badge {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: color-mix(in srgb, var(--bar-color) 16%, var(--prism-bg));
    color: var(--bar-color);
    border: 1px solid color-mix(in srgb, var(--bar-color) 28%, transparent);
  }
  .gauge-val-text {
    font-size: 14.5px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--prism-text);
    line-height: 1.15;
    white-space: nowrap;
  }
  .gauge-name-text {
    margin-top: 4px;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--prism-text);
    text-align: center;
    line-height: 1.25;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* ---------------- 3. PRISM SPARKLINE ---------------- */
  .sparklines-wrap {
    display: flex;
    flex-direction: column;
    gap: 10px;
    flex: 1;
  }
  .sparklines-wrap[data-layout="grid"] {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(215px, 1fr));
    gap: 12px;
  }
  .spark-card {
    display: flex;
    flex-direction: column;
    gap: 7px;
    padding: 10px 12px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--prism-surface) 68%, var(--prism-bg));
    border: 1px solid var(--prism-border);
    transition: border-color 0.2s ease;
  }
  :host([data-bar-style="3d"]) .spark-card {
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.2),
      0 2px 6px rgba(0, 0, 0, 0.05);
  }
  .spark-card[data-clickable="true"]:hover {
    border-color: color-mix(in srgb, var(--bar-color) 48%, var(--prism-border));
  }
  .spark-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-width: 0;
  }
  .spark-title-group {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    flex: 1;
  }
  .spark-icon-pill {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: color-mix(in srgb, var(--bar-color) 15%, var(--prism-bg));
    color: var(--bar-color);
    border: 1px solid color-mix(in srgb, var(--bar-color) 28%, transparent);
  }
  .spark-meta-stack {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }
  .spark-name {
    font-size: 13px;
    font-weight: 600;
    color: var(--prism-text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .spark-extrema {
    font-size: 10.5px;
    font-variant-numeric: tabular-nums;
    color: var(--prism-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .spark-val-wrap {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 1px;
    flex-shrink: 0;
  }
  .spark-val {
    font-size: 14.5px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--prism-text);
  }
  .spark-window-tag {
    font-size: 10px;
    font-weight: 600;
    color: var(--prism-muted);
  }
  .spark-chart-well {
    position: relative;
    width: 100%;
    height: var(--prism-spark-h, 62px);
    border-radius: 8px;
    overflow: hidden;
    background: color-mix(in srgb, var(--bar-color) 5%, var(--prism-bg));
    border: 1px solid color-mix(in srgb, var(--bar-color) 18%, var(--prism-border));
  }
  :host([data-bar-style="3d"]) .spark-chart-well {
    box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.12);
  }
  :host([data-fullscreen="true"]) .spark-chart-well {
    height: clamp(72px, 12vh, 140px);
  }
  .spark-svg {
    width: 100%;
    height: 100%;
    display: block;
  }
  .spark-dot {
    position: absolute;
    right: 2px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    transform: translateY(-50%);
    background: var(--bar-color);
    border: 2px solid var(--prism-bg);
    box-shadow: 0 0 6px color-mix(in srgb, var(--bar-color) 60%, transparent);
    pointer-events: none;
  }

  /* ---------------- 4. PRISM RADIAL ---------------- */
  .radial-concentric-layout {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 18px;
    flex: 1;
    flex-wrap: wrap;
  }
  .radial-concentric-layout[data-legend="bottom"] {
    flex-direction: column;
  }
  .radial-figure {
    position: relative;
    width: min(226px, 100%);
    aspect-ratio: 1 / 1;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  :host([data-fullscreen="true"]) .radial-figure {
    width: min(320px, 44vh);
  }
  .radial-svg {
    width: 100%;
    height: 100%;
    display: block;
    overflow: visible;
  }
  .radial-center-hub {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    text-align: center;
    gap: 2px;
  }
  .radial-hub-val {
    font-size: 14px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--prism-text);
  }
  .radial-hub-lbl {
    font-size: 10px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--prism-muted);
  }
  .radial-legend {
    display: flex;
    flex-direction: column;
    gap: 7px;
    flex: 1;
    min-width: 185px;
    width: 100%;
  }
  .radial-legend-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 7px 10px;
    border-radius: 9px;
    background: color-mix(in srgb, var(--prism-surface) 75%, var(--prism-bg));
    border: 1px solid var(--prism-border);
    transition: border-color 0.18s ease;
  }
  .radial-legend-row[data-clickable="true"]:hover {
    border-color: color-mix(in srgb, var(--bar-color) 52%, var(--prism-border));
  }
  .radial-leg-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .radial-swatch {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: color-mix(in srgb, var(--bar-color) 18%, var(--prism-bg));
    color: var(--bar-color);
    border: 2px solid var(--bar-color);
    flex-shrink: 0;
  }
  .radial-leg-name {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--prism-text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .radial-leg-right {
    display: inline-flex;
    align-items: baseline;
    gap: 6px;
    flex-shrink: 0;
    font-variant-numeric: tabular-nums;
  }
  .radial-leg-val {
    font-size: 13px;
    font-weight: 700;
    color: var(--prism-text);
  }
  .radial-leg-pct {
    font-size: 11px;
    font-weight: 600;
    color: var(--prism-muted);
  }
  .radial-rings-grid {
    display: grid;
    grid-template-columns: var(--prism-grid-cols, repeat(auto-fit, minmax(138px, 1fr)));
    gap: 12px;
    flex: 1;
  }
  .radial-donut-tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 12px 8px 10px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--prism-surface) 70%, var(--prism-bg));
    border: 1px solid var(--prism-border);
  }
  .radial-donut-box {
    position: relative;
    width: 116px;
    height: 116px;
  }

  /* ---------------- 5. PRISM STAT ---------------- */
  .stats-grid {
    display: grid;
    grid-template-columns: var(--prism-grid-cols, repeat(auto-fit, minmax(168px, 1fr)));
    gap: 11px;
    flex: 1;
  }
  .stat-tile {
    position: relative;
    overflow: hidden;
    border-radius: 12px;
    padding: 12px 13px;
    background: color-mix(in srgb, var(--prism-surface) 68%, var(--prism-bg));
    border: 1px solid var(--prism-border);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 9px;
    transition: border-color 0.2s ease, transform 0.14s ease;
  }
  .stat-tile[data-accent="top"] {
    border-top: 3.5px solid var(--bar-color);
  }
  .stat-tile[data-accent="left"] {
    border-left: 4px solid var(--bar-color);
  }
  :host([data-bar-style="3d"]) .stat-tile {
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.12) 0%, rgba(0, 0, 0, 0.03) 100%),
      color-mix(in srgb, var(--prism-surface) 72%, var(--prism-bg));
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.22),
      0 2px 7px rgba(0, 0, 0, 0.07);
  }
  .stat-tile[data-clickable="true"]:hover {
    border-color: color-mix(in srgb, var(--bar-color) 55%, var(--prism-border));
  }
  .stat-top-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .stat-icon-medallion {
    width: 32px;
    height: 32px;
    border-radius: 9px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: color-mix(in srgb, var(--bar-color) 16%, var(--prism-bg));
    color: var(--bar-color);
    border: 1px solid color-mix(in srgb, var(--bar-color) 28%, transparent);
    flex-shrink: 0;
  }
  :host([data-bar-style="3d"]) .stat-icon-medallion {
    box-shadow: inset 0 1px 2px rgba(255, 255, 255, 0.35), 0 1px 3px rgba(0, 0, 0, 0.1);
  }
  .stat-delta-pill {
    font-size: 10.5px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    padding: 2px 7px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--bar-color) 14%, var(--prism-bg));
    color: var(--bar-color);
    border: 1px solid color-mix(in srgb, var(--bar-color) 28%, transparent);
    white-space: nowrap;
  }
  .stat-body {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .stat-big-value {
    font-size: 20px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--prism-text);
    line-height: 1.15;
    letter-spacing: -0.015em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  :host([data-fullscreen="true"]) .stat-big-value {
    font-size: 26px;
  }
  .stat-label {
    font-size: 12px;
    font-weight: 500;
    color: var(--prism-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .stat-micro-track {
    position: relative;
    width: 100%;
    height: 6px;
    border-radius: 999px;
    overflow: hidden;
    background: color-mix(in srgb, var(--bar-color) 14%, var(--prism-surface));
  }
  .stat-micro-fill {
    position: absolute;
    top: 0;
    bottom: 0;
    left: var(--fill-start, 0%);
    width: var(--fill-size, 0%);
    background: var(--bar-color);
    border-radius: 999px;
  }

  /* ---------------- 6. PRISM STACK ---------------- */
  .stack-layout {
    display: flex;
    flex-direction: column;
    gap: 12px;
    flex: 1;
  }
  .stack-layout[data-orientation="vertical"] {
    flex-direction: row;
    align-items: stretch;
    gap: 16px;
  }
  .stack-track-horiz {
    position: relative;
    width: 100%;
    height: var(--prism-stack-size, 42px);
    border-radius: 14px;
    overflow: hidden;
    display: flex;
    background: var(--prism-surface);
    border: 1px solid var(--prism-border);
  }
  .stack-track-vert {
    position: relative;
    width: var(--prism-stack-size, 52px);
    min-width: 44px;
    min-height: 190px;
    border-radius: 14px;
    overflow: hidden;
    display: flex;
    flex-direction: column-reverse;
    background: var(--prism-surface);
    border: 1px solid var(--prism-border);
    flex-shrink: 0;
  }
  :host([data-bar-style="3d"]) .stack-track-horiz,
  :host([data-bar-style="3d"]) .stack-track-vert {
    box-shadow:
      inset 0 2px 5px rgba(0, 0, 0, 0.18),
      inset 0 -1px 1px rgba(255, 255, 255, 0.14);
  }
  .stack-seg {
    position: relative;
    background: var(--seg-color);
    transition: width 0.34s ease, height 0.34s ease, opacity 0.18s ease;
    box-sizing: border-box;
  }
  .stack-track-horiz .stack-seg + .stack-seg {
    border-left: 1.5px solid color-mix(in srgb, var(--prism-bg) 70%, transparent);
  }
  .stack-track-vert .stack-seg + .stack-seg {
    border-bottom: 1.5px solid color-mix(in srgb, var(--prism-bg) 70%, transparent);
  }
  :host([data-bar-style="3d"]) .stack-track-horiz .stack-seg {
    background:
      linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.34) 0%,
        rgba(255, 255, 255, 0.06) 38%,
        rgba(0, 0, 0, 0.24) 100%
      ),
      var(--seg-color);
  }
  :host([data-bar-style="3d"]) .stack-track-vert .stack-seg {
    background:
      linear-gradient(
        90deg,
        rgba(255, 255, 255, 0.34) 0%,
        rgba(255, 255, 255, 0.06) 38%,
        rgba(0, 0, 0, 0.24) 100%
      ),
      var(--seg-color);
  }
  .stack-seg[data-clickable="true"] {
    cursor: pointer;
  }
  .stack-seg[data-clickable="true"]:hover {
    filter: brightness(1.08);
  }
  .stack-legend {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
    gap: 8px;
    flex: 1;
    align-content: start;
  }
  .stack-leg-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 7px 10px;
    border-radius: 9px;
    background: color-mix(in srgb, var(--prism-surface) 72%, var(--prism-bg));
    border: 1px solid var(--prism-border);
  }
  .stack-leg-item[data-clickable="true"]:hover {
    border-color: var(--seg-color);
  }
  .stack-leg-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .stack-dot {
    width: 11px;
    height: 11px;
    border-radius: 3px;
    background: var(--seg-color);
    flex-shrink: 0;
  }
  .stack-sev-pip {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--bar-color);
    flex-shrink: 0;
  }

  /* ---------------- 7. PRISM BULLET ---------------- */
  .bullets-wrap {
    display: flex;
    flex-direction: column;
    gap: 11px;
    flex: 1;
  }
  .bullets-wrap[data-orientation="vertical"] {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(76px, 1fr));
    gap: 14px;
    align-items: end;
  }
  .bullet-item {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .bullet-target-tag {
    font-size: 10.5px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--prism-muted);
    padding: 1px 6px;
    border-radius: 999px;
    background: var(--prism-surface);
    border: 1px solid var(--prism-border);
  }
  .bullet-track-horiz {
    position: relative;
    width: 100%;
    height: var(--prism-bullet-h, 32px);
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid var(--prism-border);
    background: var(--prism-surface);
  }
  .bullet-track-vert {
    position: relative;
    width: min(48px, 84%);
    height: var(--prism-col-h, 168px);
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid var(--prism-border);
    background: var(--prism-surface);
  }
  :host([data-bar-style="3d"]) .bullet-track-horiz,
  :host([data-bar-style="3d"]) .bullet-track-vert {
    box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.16);
  }
  .bullet-zone-h {
    position: absolute;
    top: 0;
    bottom: 0;
    background: color-mix(in srgb, var(--zone-col) 24%, var(--prism-surface));
  }
  .bullet-zone-v {
    position: absolute;
    left: 0;
    right: 0;
    background: color-mix(in srgb, var(--zone-col) 24%, var(--prism-surface));
  }
  .bullet-beam-h {
    position: absolute;
    top: 26%;
    height: 48%;
    left: var(--fill-start, 0%);
    width: var(--fill-size, 0%);
    background: var(--bar-color);
    border-radius: 3px;
    z-index: 2;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.22);
  }
  :host([data-bar-style="3d"]) .bullet-beam-h {
    background:
      linear-gradient(180deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.05) 45%, rgba(0,0,0,0.28) 100%),
      var(--bar-color);
  }
  .bullet-beam-v {
    position: absolute;
    left: 26%;
    width: 48%;
    bottom: var(--fill-start, 0%);
    height: var(--fill-size, 0%);
    background: var(--bar-color);
    border-radius: 3px;
    z-index: 2;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.22);
  }
  :host([data-bar-style="3d"]) .bullet-beam-v {
    background:
      linear-gradient(90deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.05) 45%, rgba(0,0,0,0.28) 100%),
      var(--bar-color);
  }
  .bullet-setpoint-h {
    position: absolute;
    top: 9%;
    bottom: 9%;
    width: 3.5px;
    transform: translateX(-50%);
    border-radius: 2px;
    background: var(--prism-text);
    box-shadow: 0 0 0 1.5px var(--prism-bg);
    z-index: 4;
  }
  .bullet-setpoint-v {
    position: absolute;
    left: 9%;
    right: 9%;
    height: 3.5px;
    transform: translateY(50%);
    border-radius: 2px;
    background: var(--prism-text);
    box-shadow: 0 0 0 1.5px var(--prism-bg);
    z-index: 4;
  }

  /* ---------------- 8. SUITE SHOWCASE MOSAIC ---------------- */
  .suite-showcase-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    flex: 1;
  }
  @media (max-width: 620px) {
    .suite-showcase-grid {
      grid-template-columns: 1fr;
    }
  }
  :host([data-fullscreen="true"]) .suite-showcase-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .suite-panel {
    display: flex;
    flex-direction: column;
    gap: 7px;
    padding: 9px 10px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--prism-surface) 52%, var(--prism-bg));
    border: 1px solid var(--prism-border);
    min-width: 0;
  }
  .suite-panel.span-full {
    grid-column: 1 / -1;
  }
  :host([data-fullscreen="true"]) .suite-panel.span-full {
    grid-column: span 2;
  }
  @container (min-width: 700px) {
    .suite-showcase-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .suite-panel.span-full {
      grid-column: span 2;
    }
  }
  .suite-panel-hdr {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    min-width: 0;
  }
  .suite-panel-name {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    color: var(--prism-muted);
    white-space: nowrap;
  }
  .suite-panel-tag {
    font-size: 9.5px;
    font-weight: 600;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    padding: 1px 6px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--prism-primary) 12%, var(--prism-surface));
    color: var(--prism-primary);
    white-space: nowrap;
    flex-shrink: 0;
  }

  /* ---------------- Icons & Live Settings Drawer ---------------- */
  .prism-icon {
    width: 17px;
    height: 17px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }
  .prism-icon svg {
    width: 100%;
    height: 100%;
    fill: currentColor;
    display: block;
  }
  .prism-icon ha-icon {
    --mdc-icon-size: 17px;
    color: currentColor;
    display: inline-flex;
  }
  :host(:not([data-is-admin="true"])) .settings-gear-btn {
    display: none !important;
  }
  .settings-gear-btn {
    position: absolute;
    top: 12px;
    right: 12px;
    z-index: 6;
    width: 34px;
    height: 34px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--prism-border);
    border-radius: 50%;
    background: var(--prism-bg);
    background: color-mix(in srgb, var(--prism-bg) 85%, transparent);
    backdrop-filter: blur(8px);
    color: var(--prism-muted);
    cursor: pointer;
    opacity: 0.52;
    transition: opacity 0.2s ease, transform 0.2s ease, background-color 0.2s ease, color 0.2s ease;
  }
  ha-card:hover .settings-gear-btn,
  .settings-gear-btn:focus-visible,
  .settings-gear-btn[data-active="true"] {
    opacity: 1;
    color: var(--prism-text);
    background: var(--prism-surface);
  }
  .settings-gear-btn:hover {
    transform: rotate(24deg);
  }
  .settings-gear-btn svg {
    width: 17px;
    height: 17px;
    fill: currentColor;
  }
  .drawer-backdrop {
    position: absolute;
    inset: 0;
    z-index: 10;
    background: rgba(0, 0, 0, 0.42);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.2s ease;
  }
  .drawer-backdrop[data-open="true"] {
    opacity: 1;
    pointer-events: auto;
  }
  .settings-drawer {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    z-index: 11;
    width: min(360px, 92%);
    max-height: 100%;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    background: var(--prism-bg);
    color: var(--prism-text);
    border-left: 1px solid var(--prism-border);
    box-shadow: none;
    pointer-events: none;
    visibility: hidden;
    transform: translateX(102%);
    transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), visibility 0s linear 0.22s;
    user-select: auto;
  }
  .settings-drawer[data-open="true"] {
    transform: translateX(0);
    box-shadow: -8px 0 28px rgba(0, 0, 0, 0.22);
    pointer-events: auto;
    visibility: visible;
    transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), visibility 0s linear 0s;
  }
  .drawer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 14px;
    border-bottom: 1px solid var(--prism-border);
  }
  .drawer-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--prism-text);
  }
  .drawer-close-btn {
    appearance: none;
    border: 1px solid var(--prism-border);
    background: transparent;
    color: var(--prism-muted);
    font-size: 18px;
    line-height: 1;
    padding: 3px 8px;
    border-radius: 6px;
    cursor: pointer;
  }
  .drawer-close-btn:hover {
    color: var(--prism-text);
    background: var(--prism-surface);
  }
  .drawer-body {
    flex: 1;
    overflow-y: auto;
    padding: 12px 14px 18px;
  }
`;

/* -------------------------------------------------------------------------- */
/* Modular Stage Renderers for All 7 Suite Cards + Suite Showcase             */
/* -------------------------------------------------------------------------- */

function createPrismIconNode(iconName) {
  const wrap = document.createElement("span");
  wrap.className = "prism-icon";
  const clean = String(iconName || "mdi:gauge").trim();
  const canUseHaIcon =
    typeof customElements !== "undefined" &&
    Boolean(customElements.get("ha-icon")) &&
    !Object.prototype.hasOwnProperty.call(MDI_ICON_PATHS, clean.toLowerCase());

  if (canUseHaIcon) {
    const haIcon = document.createElement("ha-icon");
    haIcon.setAttribute("icon", clean);
    wrap.appendChild(haIcon);
    return wrap;
  }

  const pathD = PrismCore.resolveMdiPath(clean);
  wrap.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${pathD}"></path></svg>`;
  return wrap;
}

function wireInteractiveNode(node, rec, card) {
  node.setAttribute("role", "meter");
  node.setAttribute("aria-label", `${rec.displayName}: ${rec.formattedValue}`);
  node.setAttribute("aria-valuemin", String(rec.min));
  node.setAttribute("aria-valuemax", String(rec.max));
  if (Number.isFinite(rec.numericValue)) {
    node.setAttribute("aria-valuenow", String(rec.numericValue));
  }
  const clickable = Boolean(rec.entityId);
  node.dataset.clickable = String(clickable);
  if (clickable) {
    node.tabIndex = 0;
    node.dataset.haptic = "light";
    node.addEventListener("click", () => card._dispatchMoreInfo(rec.entityId));
    node.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        card._haptic("light");
        card._dispatchMoreInfo(rec.entityId);
      }
    });
  }
}

function appendLinearTrackMarkers(trackEl, rec, isVertical = false) {
  for (const pct of rec.tickPcts) {
    const tick = document.createElement("span");
    tick.className = "marker-tick";
    if (isVertical) {
      tick.style.bottom = `${pct.toFixed(2)}%`;
    } else {
      tick.style.left = `${pct.toFixed(2)}%`;
    }
    trackEl.appendChild(tick);
  }
  if (rec.useBipolar) {
    const zero = document.createElement("span");
    zero.className = "marker-zero";
    if (isVertical) {
      zero.style.bottom = `${rec.zeroPct.toFixed(2)}%`;
    } else {
      zero.style.left = `${rec.zeroPct.toFixed(2)}%`;
    }
    trackEl.appendChild(zero);
  }
  if (rec.targetPct !== null) {
    const target = document.createElement("span");
    target.className = "marker-target";
    if (isVertical) {
      target.style.bottom = `${rec.targetPct.toFixed(2)}%`;
    } else {
      target.style.left = `${rec.targetPct.toFixed(2)}%`;
    }
    target.title = `Target: ${PrismCore.formatMetricNumber(rec.target, rec.decimals, rec.unit)}`;
    trackEl.appendChild(target);
  }
}

const PrismStageRenderers = Object.freeze({
  /* 1. PRISM BAR */
  renderBars(container, records, cfg, card) {
    const wrap = document.createElement("div");
    wrap.className = "bars-wrap";
    const orientation = cfg.orientation === "vertical" ? "vertical" : "horizontal";
    wrap.dataset.orientation = orientation;

    for (const rec of records) {
      const item = document.createElement("div");
      item.className = `bar-item ${orientation}`;
      item.style.setProperty("--bar-color", rec.fillColor);
      item.style.setProperty("--fill-start", `${rec.fillStartPct.toFixed(2)}%`);
      item.style.setProperty("--fill-size", `${rec.fillSizePct.toFixed(2)}%`);
      item.style.setProperty("--fill-end", `${rec.fillEndPct.toFixed(2)}%`);
      wireInteractiveNode(item, rec, card);

      if (orientation === "vertical") {
        if (cfg.show_value) {
          const valTop = document.createElement("div");
          valTop.className = "vert-value";
          valTop.textContent = rec.formattedValue;
          item.appendChild(valTop);
        }
        const track = document.createElement("div");
        track.className = "bar-track vertical-track";
        const fill = document.createElement("div");
        fill.className = "bar-fill vertical-fill";
        track.appendChild(fill);
        appendLinearTrackMarkers(track, rec, true);
        if (cfg.show_icon) {
          const iconPill = document.createElement("span");
          iconPill.className = "vert-icon-pill";
          iconPill.appendChild(createPrismIconNode(rec.icon));
          track.appendChild(iconPill);
        }
        item.appendChild(track);
        if (cfg.show_name) {
          const nameBottom = document.createElement("div");
          nameBottom.className = "vert-name";
          nameBottom.textContent = rec.displayName;
          item.appendChild(nameBottom);
        }
      } else {
        item.dataset.labelLayout = cfg.label_layout || "inline";
        const splitHeader = document.createElement("div");
        splitHeader.className = "split-header";
        const splitLeft = document.createElement("div");
        splitLeft.className = "split-left";
        if (cfg.show_icon) {
          const sIcon = document.createElement("span");
          sIcon.className = "split-icon";
          sIcon.appendChild(createPrismIconNode(rec.icon));
          splitLeft.appendChild(sIcon);
        }
        if (cfg.show_name) {
          const sName = document.createElement("span");
          sName.className = "split-name";
          sName.textContent = rec.displayName;
          splitLeft.appendChild(sName);
        }
        const splitVal = document.createElement("span");
        splitVal.className = "split-value";
        splitVal.textContent = cfg.show_value ? rec.formattedValue : "";
        splitHeader.append(splitLeft, splitVal);

        const track = document.createElement("div");
        track.className = "bar-track horizontal-track";
        const fill = document.createElement("div");
        fill.className = "bar-fill horizontal-fill";
        track.appendChild(fill);
        appendLinearTrackMarkers(track, rec, false);

        for (const layerKind of ["base-layer", "on-fill-layer"]) {
          const layer = document.createElement("div");
          layer.className = `inline-layer ${layerKind}`;
          if (layerKind === "on-fill-layer") layer.setAttribute("aria-hidden", "true");

          const left = document.createElement("div");
          left.className = "inline-left";
          if (cfg.show_icon) {
            const badge = document.createElement("span");
            badge.className = "inline-icon-badge";
            badge.appendChild(createPrismIconNode(rec.icon));
            left.appendChild(badge);
          }
          if (cfg.show_name) {
            const nSpan = document.createElement("span");
            nSpan.className = "inline-name";
            nSpan.textContent = rec.displayName;
            left.appendChild(nSpan);
          }
          const vSpan = document.createElement("span");
          vSpan.className = "inline-value";
          vSpan.textContent = cfg.show_value ? rec.formattedValue : "";
          layer.append(left, vSpan);
          track.appendChild(layer);
        }
        item.append(splitHeader, track);
      }

      wrap.appendChild(item);
    }
    container.appendChild(wrap);
  },

  /* 2. PRISM GAUGE */
  renderGauges(container, records, cfg, card) {
    const grid = document.createElement("div");
    grid.className = "gauges-grid";
    if (cfg.columns && cfg.columns > 0) {
      grid.style.setProperty("--prism-grid-cols", `repeat(${cfg.columns}, minmax(0, 1fr))`);
    } else if (records.length === 4 && !card._isFullHeightActive()) {
      grid.style.setProperty("--prism-grid-cols", "repeat(auto-fit, minmax(215px, 1fr))");
    }

    const sweepNum = Number(cfg.arc_sweep) || 240;
    const startDeg = -sweepNum / 2;
    const endDeg = sweepNum / 2;
    const vbHeight = sweepNum === 180 ? 124 : sweepNum === 270 ? 174 : 162;
    const cx = 100;
    const cy = 94;
    const r = 72;
    const strokeW = 13;
    const is3d = (cfg.bar_style || "3d") === "3d";
    const pointerStyle = cfg.pointer_style || "needle";

    for (const rec of records) {
      const tile = document.createElement("div");
      tile.className = "gauge-tile interactive-metric";
      tile.dataset.sweep = String(sweepNum);
      tile.style.setProperty("--bar-color", rec.fillColor);
      wireInteractiveNode(tile, rec, card);

      const dialWrap = document.createElement("div");
      dialWrap.className = "gauge-dial-wrap";

      const trackPath = PrismCore.describeArc(cx, cy, r, startDeg, endDeg);
      const fillFromDeg = startDeg + (rec.fillStartPct / 100) * sweepNum;
      const fillToDeg = startDeg + (rec.fillEndPct / 100) * sweepNum;
      const fillPath =
        rec.fillSizePct > 0.25 ? PrismCore.describeArc(cx, cy, r, fillFromDeg, fillToDeg) : "";
      const specPath =
        is3d && rec.fillSizePct > 0.6
          ? PrismCore.describeArc(cx, cy, r + 2.4, fillFromDeg, fillToDeg)
          : "";

      const valDeg = startDeg + (rec.valuePosPct / 100) * sweepNum;
      const svgParts = [
        `<svg viewBox="0 0 200 ${vbHeight}" class="gauge-svg" aria-hidden="true">`,
        `<path d="${trackPath}" fill="none" stroke="color-mix(in srgb, var(--bar-color) 14%, var(--prism-surface))" stroke-width="${strokeW}" stroke-linecap="round"/>`,
      ];

      if (is3d) {
        const innerShadowPath = PrismCore.describeArc(cx, cy, r - 4.2, startDeg, endDeg);
        svgParts.push(
          `<path d="${innerShadowPath}" fill="none" stroke="rgba(0,0,0,0.14)" stroke-width="2.2" stroke-linecap="round"/>`
        );
      }

      if (fillPath) {
        svgParts.push(
          `<path d="${fillPath}" fill="none" stroke="var(--bar-color)" stroke-width="${strokeW}" stroke-linecap="round"/>`
        );
      }
      if (specPath) {
        svgParts.push(
          `<path d="${specPath}" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="2.6" stroke-linecap="round"/>`
        );
      }

      // Radial threshold ticks
      for (const tPct of rec.tickPcts) {
        const tDeg = startDeg + (tPct / 100) * sweepNum;
        const pIn = PrismCore.polarToCartesian(cx, cy, r - strokeW / 2 - 1, tDeg);
        const pOut = PrismCore.polarToCartesian(cx, cy, r + strokeW / 2 + 1, tDeg);
        svgParts.push(
          `<line x1="${pIn.x.toFixed(1)}" y1="${pIn.y.toFixed(1)}" x2="${pOut.x.toFixed(1)}" y2="${pOut.y.toFixed(1)}" stroke="var(--prism-text)" stroke-opacity="0.38" stroke-width="1.6"/>`
        );
      }

      // Bipolar zero anchor
      if (rec.useBipolar) {
        const zDeg = startDeg + (rec.zeroPct / 100) * sweepNum;
        const zIn = PrismCore.polarToCartesian(cx, cy, r - strokeW / 2 - 2, zDeg);
        const zOut = PrismCore.polarToCartesian(cx, cy, r + strokeW / 2 + 2, zDeg);
        svgParts.push(
          `<line x1="${zIn.x.toFixed(1)}" y1="${zIn.y.toFixed(1)}" x2="${zOut.x.toFixed(1)}" y2="${zOut.y.toFixed(1)}" stroke="var(--prism-text)" stroke-opacity="0.7" stroke-width="2.2"/>`
        );
      }

      // Rim target triangle marker
      if (rec.targetPct !== null) {
        const targDeg = startDeg + (rec.targetPct / 100) * sweepNum;
        const tip = PrismCore.polarToCartesian(cx, cy, r + strokeW / 2 - 1, targDeg);
        const left = PrismCore.polarToCartesian(cx, cy, r + strokeW / 2 + 6.5, targDeg - 3.2);
        const right = PrismCore.polarToCartesian(cx, cy, r + strokeW / 2 + 6.5, targDeg + 3.2);
        svgParts.push(
          `<polygon points="${tip.x.toFixed(1)},${tip.y.toFixed(1)} ${left.x.toFixed(1)},${left.y.toFixed(1)} ${right.x.toFixed(1)},${right.y.toFixed(1)}" fill="var(--prism-text)" stroke="var(--prism-bg)" stroke-width="1"/>`
        );
      }

      // Pointer hand or luminous bead
      if (!rec.unavailable && Number.isFinite(rec.numericValue)) {
        if (pointerStyle === "needle") {
          const nTip = PrismCore.polarToCartesian(cx, cy, r + 4, valDeg);
          const nBaseL = PrismCore.polarToCartesian(cx, cy, r - 17, valDeg - 2.6);
          const nBaseR = PrismCore.polarToCartesian(cx, cy, r - 17, valDeg + 2.6);
          const nHub = PrismCore.polarToCartesian(cx, cy, r - 15, valDeg);
          svgParts.push(
            `<polygon points="${nTip.x.toFixed(1)},${nTip.y.toFixed(1)} ${nBaseL.x.toFixed(1)},${nBaseL.y.toFixed(1)} ${nBaseR.x.toFixed(1)},${nBaseR.y.toFixed(1)}" fill="var(--prism-text)" stroke="var(--prism-bg)" stroke-width="1.2"/>`,
            `<circle cx="${nHub.x.toFixed(1)}" cy="${nHub.y.toFixed(1)}" r="2.8" fill="var(--bar-color)"/>`
          );
        } else if (pointerStyle === "cap") {
          const capPt = PrismCore.polarToCartesian(cx, cy, r, valDeg);
          svgParts.push(
            `<circle cx="${capPt.x.toFixed(1)}" cy="${capPt.y.toFixed(1)}" r="6.2" fill="var(--prism-bg)" stroke="var(--bar-color)" stroke-width="3.2"/>`
          );
        }
      }

      if (cfg.show_min_max !== false) {
        const pMin = PrismCore.polarToCartesian(cx, cy, r + 15, startDeg + 3);
        const pMax = PrismCore.polarToCartesian(cx, cy, r + 15, endDeg - 3);
        const minTxt = PrismCore.formatMetricNumber(rec.min, cfg.decimals, "");
        const maxTxt = PrismCore.formatMetricNumber(rec.max, cfg.decimals, "");
        svgParts.push(
          `<text x="${pMin.x.toFixed(1)}" y="${(pMin.y + 4).toFixed(1)}" text-anchor="middle" fill="var(--prism-muted)" font-size="9.5" font-weight="600">${minTxt}</text>`,
          `<text x="${pMax.x.toFixed(1)}" y="${(pMax.y + 4).toFixed(1)}" text-anchor="middle" fill="var(--prism-muted)" font-size="9.5" font-weight="600">${maxTxt}</text>`
        );
      }

      svgParts.push("</svg>");
      dialWrap.innerHTML = svgParts.join("");

      const centerOverlay = document.createElement("div");
      centerOverlay.className = "gauge-center-overlay";
      if (cfg.show_icon) {
        const iconBadge = document.createElement("span");
        iconBadge.className = "gauge-icon-badge";
        iconBadge.appendChild(createPrismIconNode(rec.icon));
        centerOverlay.appendChild(iconBadge);
      }
      if (cfg.show_value) {
        const valEl = document.createElement("span");
        valEl.className = "gauge-val-text";
        valEl.textContent = rec.formattedValue;
        centerOverlay.appendChild(valEl);
      }
      dialWrap.appendChild(centerOverlay);
      tile.appendChild(dialWrap);

      if (cfg.show_name) {
        const nameEl = document.createElement("div");
        nameEl.className = "gauge-name-text";
        nameEl.textContent = rec.displayName;
        tile.appendChild(nameEl);
      }

      grid.appendChild(tile);
    }

    container.appendChild(grid);
  },

  /* 3. PRISM SPARKLINE */
  renderSparklines(container, records, cfg, card) {
    const hours = Number(cfg.hours_to_show) || 24;
    if (card.isConnected && !card._pickerPreviewMode && card._hass) {
      PrismHistoryManager.ensureHistoryFetched(card._hass, records, hours, () => {
        card._handleAsyncHistoryReady();
      });
    }

    const wrap = document.createElement("div");
    wrap.className = "sparklines-wrap";
    wrap.dataset.layout = cfg.layout === "grid" ? "grid" : "rows";

    const is3d = (cfg.bar_style || "3d") === "3d";
    const fillArea = cfg.fill_area !== false;
    const curveStyle = cfg.curve_style || "smooth";
    const svgW = 320;
    const svgH = 84;
    const padY = 6;

    records.forEach((rec, idx) => {
      const cardItem = document.createElement("div");
      cardItem.className = "spark-card interactive-metric";
      cardItem.style.setProperty("--bar-color", rec.fillColor);
      wireInteractiveNode(cardItem, rec, card);

      const series = PrismHistoryManager.getSeriesForRecord(rec, hours);

      // Top metadata row
      const topRow = document.createElement("div");
      topRow.className = "spark-top";
      const leftGrp = document.createElement("div");
      leftGrp.className = "spark-title-group";
      if (cfg.show_icon) {
        const iconPill = document.createElement("span");
        iconPill.className = "spark-icon-pill";
        iconPill.appendChild(createPrismIconNode(rec.icon));
        leftGrp.appendChild(iconPill);
      }
      const metaStack = document.createElement("div");
      metaStack.className = "spark-meta-stack";
      if (cfg.show_name) {
        const nEl = document.createElement("span");
        nEl.className = "spark-name";
        nEl.textContent = rec.displayName;
        metaStack.appendChild(nEl);
      }
      if (cfg.show_extrema !== false && series.minVal !== null && series.maxVal !== null) {
        const extEl = document.createElement("span");
        extEl.className = "spark-extrema";
        const minStr = PrismCore.formatMetricNumber(series.minVal, rec.decimals, "");
        const avgStr = PrismCore.formatMetricNumber(series.avgVal, rec.decimals, "");
        const maxStr = PrismCore.formatMetricNumber(series.maxVal, rec.decimals, rec.unit);
        extEl.textContent = `Min ${minStr} · Avg ${avgStr} · Max ${maxStr}`;
        metaStack.appendChild(extEl);
      }
      leftGrp.appendChild(metaStack);

      const rightVal = document.createElement("div");
      rightVal.className = "spark-val-wrap";
      if (cfg.show_value) {
        const vEl = document.createElement("span");
        vEl.className = "spark-val";
        vEl.textContent = rec.formattedValue;
        rightVal.appendChild(vEl);
      }
      const winTag = document.createElement("span");
      winTag.className = "spark-window-tag";
      winTag.textContent = `${hours}h`;
      rightVal.appendChild(winTag);

      topRow.append(leftGrp, rightVal);
      cardItem.appendChild(topRow);

      // Determine Y-axis framing
      let plotMin = rec.min;
      let plotMax = rec.max;
      if (cfg.scaling_mode !== "shared" && series.minVal !== null && series.maxVal !== null) {
        let lo = series.minVal;
        let hi = series.maxVal;
        if (rec.showTarget && rec.target !== null) {
          lo = Math.min(lo, rec.target);
          hi = Math.max(hi, rec.target);
        }
        if (rec.useBipolar) {
          lo = Math.min(lo, 0);
          hi = Math.max(hi, 0);
        }
        const rawSpan = Math.max(hi - lo, (rec.max - rec.min) * 0.08, 1e-3);
        plotMin = lo - rawSpan * 0.14;
        plotMax = hi + rawSpan * 0.14;
      }
      if (plotMax <= plotMin) plotMax = plotMin + 1;
      const plotSpan = plotMax - plotMin;

      const usableH = svgH - padY * 2;
      const baselineY =
        rec.useBipolar && plotMin < 0 && plotMax > 0
          ? padY + (1 - clampNumber((0 - plotMin) / plotSpan, 0, 1)) * usableH
          : svgH;

      const geom = PrismCore.buildSparklinePaths(
        series.points,
        plotMin,
        plotMax,
        svgW,
        svgH,
        padY,
        curveStyle,
        baselineY
      );

      const gradId = `prism-spark-grad-${card._instanceUid}-${idx}`;
      const well = document.createElement("div");
      well.className = "spark-chart-well";

      const svgParts = [
        `<svg viewBox="0 0 ${svgW} ${svgH}" preserveAspectRatio="none" class="spark-svg" aria-hidden="true">`,
        `<defs>`,
        `<linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">`,
        `<stop offset="0%" style="stop-color: var(--bar-color); stop-opacity: ${is3d ? "0.42" : "0.18"}"/>`,
        `<stop offset="65%" style="stop-color: var(--bar-color); stop-opacity: ${is3d ? "0.12" : "0.05"}"/>`,
        `<stop offset="100%" style="stop-color: var(--bar-color); stop-opacity: 0.01"/>`,
        `</linearGradient>`,
        `</defs>`,
      ];

      // Optional threshold guides
      if (rec.showTicks && rec.colorMode !== "primary") {
        const rawThresholds =
          rec.thresholdUnit === "value"
            ? [rec.warningThreshold, rec.criticalThreshold]
            : [
                rec.min + ((rec.invertSeverity ? 100 - rec.warningThreshold : rec.warningThreshold) / 100) * rec.span,
                rec.min + ((rec.invertSeverity ? 100 - rec.criticalThreshold : rec.criticalThreshold) / 100) * rec.span,
              ];
        for (const tv of rawThresholds) {
          if (tv > plotMin && tv < plotMax) {
            const ty = padY + (1 - (tv - plotMin) / plotSpan) * usableH;
            svgParts.push(
              `<line x1="0" y1="${ty.toFixed(1)}" x2="${svgW}" y2="${ty.toFixed(1)}" stroke="var(--prism-text)" stroke-opacity="0.14" stroke-width="1" stroke-dasharray="2,4"/>`
            );
          }
        }
      }

      if (rec.useBipolar && plotMin < 0 && plotMax > 0) {
        svgParts.push(
          `<line x1="0" y1="${baselineY.toFixed(1)}" x2="${svgW}" y2="${baselineY.toFixed(1)}" stroke="var(--prism-text)" stroke-opacity="0.38" stroke-width="1.2"/>`
        );
      }

      if (rec.showTarget && rec.target !== null && rec.target >= plotMin && rec.target <= plotMax) {
        const targY = padY + (1 - (rec.target - plotMin) / plotSpan) * usableH;
        svgParts.push(
          `<line x1="0" y1="${targY.toFixed(1)}" x2="${svgW}" y2="${targY.toFixed(1)}" stroke="var(--prism-text)" stroke-opacity="0.62" stroke-width="1.4" stroke-dasharray="5,4"/>`
        );
      }

      if (geom.areaD && fillArea) {
        svgParts.push(`<path d="${geom.areaD}" fill="url(#${gradId})"/>`);
      }
      if (geom.lineD) {
        svgParts.push(
          `<path d="${geom.lineD}" fill="none" stroke="var(--bar-color)" stroke-width="${is3d ? "2.6" : "2.1"}" stroke-linejoin="round" stroke-linecap="round"/>`
        );
        if (is3d) {
          svgParts.push(
            `<path d="${geom.lineD}" transform="translate(0,-0.8)" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="0.9" stroke-linejoin="round"/>`
          );
        }
      }
      svgParts.push("</svg>");
      well.innerHTML = svgParts.join("");

      if (series.points.length > 0 && !rec.unavailable) {
        const dot = document.createElement("span");
        dot.className = "spark-dot";
        dot.style.top = `${((geom.lastY / svgH) * 100).toFixed(2)}%`;
        well.appendChild(dot);
      }

      cardItem.appendChild(well);
      wrap.appendChild(cardItem);
    });

    container.appendChild(wrap);
  },

  /* 4. PRISM RADIAL */
  renderRadials(container, records, cfg, card) {
    const is3d = (cfg.bar_style || "3d") === "3d";
    const sweepNum = Number(cfg.ring_sweep) === 270 ? 270 : 360;
    const startDeg = sweepNum === 270 ? -135 : 0;
    const endDeg = sweepNum === 270 ? 135 : 360;

    if (cfg.radial_mode === "rings") {
      const grid = document.createElement("div");
      grid.className = "radial-rings-grid";
      if (cfg.columns && cfg.columns > 0) {
        grid.style.setProperty("--prism-grid-cols", `repeat(${cfg.columns}, minmax(0, 1fr))`);
      }
      const cx = 64;
      const cy = 64;
      const r = 48;
      const sw = clampNumber(cfg.ring_thickness || 12, 8, 18);

      for (const rec of records) {
        const tile = document.createElement("div");
        tile.className = "radial-donut-tile interactive-metric";
        tile.style.setProperty("--bar-color", rec.fillColor);
        wireInteractiveNode(tile, rec, card);

        const box = document.createElement("div");
        box.className = "radial-donut-box";

        const trackD = PrismCore.describeArc(cx, cy, r, startDeg, endDeg);
        const fStart = startDeg + (rec.fillStartPct / 100) * sweepNum;
        const fEnd = startDeg + (rec.fillEndPct / 100) * sweepNum;
        const fillD = rec.fillSizePct > 0.25 ? PrismCore.describeArc(cx, cy, r, fStart, fEnd) : "";
        const specD = is3d && rec.fillSizePct > 0.6 ? PrismCore.describeArc(cx, cy, r + 1.8, fStart, fEnd) : "";

        const parts = [
          `<svg viewBox="0 0 128 128" class="radial-svg" aria-hidden="true">`,
          `<path d="${trackD}" fill="none" stroke="color-mix(in srgb, var(--bar-color) 14%, var(--prism-surface))" stroke-width="${sw}" stroke-linecap="round"/>`,
        ];
        if (fillD) {
          parts.push(
            `<path d="${fillD}" fill="none" stroke="var(--bar-color)" stroke-width="${sw}" stroke-linecap="round"/>`
          );
        }
        if (specD) {
          parts.push(
            `<path d="${specD}" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-linecap="round"/>`
          );
        }
        if (rec.targetPct !== null) {
          const tDeg = startDeg + (rec.targetPct / 100) * sweepNum;
          const pt = PrismCore.polarToCartesian(cx, cy, r, tDeg);
          parts.push(
            `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="3.4" fill="var(--prism-bg)" stroke="var(--prism-text)" stroke-width="2"/>`
          );
        }
        parts.push("</svg>");
        box.innerHTML = parts.join("");

        const hub = document.createElement("div");
        hub.className = "radial-center-hub";
        if (cfg.show_icon) {
          const ic = document.createElement("span");
          ic.style.color = rec.fillColor;
          ic.appendChild(createPrismIconNode(rec.icon));
          hub.appendChild(ic);
        }
        if (cfg.show_value) {
          const v = document.createElement("span");
          v.className = "radial-hub-val";
          v.textContent = rec.formattedValue;
          hub.appendChild(v);
        }
        box.appendChild(hub);
        tile.appendChild(box);

        if (cfg.show_name) {
          const n = document.createElement("div");
          n.className = "gauge-name-text";
          n.textContent = rec.displayName;
          tile.appendChild(n);
        }
        grid.appendChild(tile);
      }

      container.appendChild(grid);
      return;
    }

    // Concentric Activity Rings Mode
    const layout = document.createElement("div");
    layout.className = "radial-concentric-layout";
    layout.dataset.legend = cfg.legend_position === "bottom" ? "bottom" : "right";

    const fig = document.createElement("div");
    fig.className = "radial-figure";
    if (cfg._compactFigureWidth) {
      fig.style.width = cfg._compactFigureWidth;
    }

    const ringItems = records.slice(0, 6);
    const ringCount = Math.max(1, ringItems.length);
    const cx = 120;
    const cy = 120;
    const outerR = 104;
    const maxStep = Math.floor(74 / ringCount);
    const sw = clampNumber(Math.min(cfg.ring_thickness || 13, maxStep - 4), 6, 22);
    const stepR = sw + 5;

    const svgParts = [`<svg viewBox="0 0 240 240" class="radial-svg" aria-hidden="true">`];

    ringItems.forEach((rec, rIdx) => {
      const r = outerR - rIdx * stepR;
      if (r < 20) return;
      const trackD = PrismCore.describeArc(cx, cy, r, startDeg, endDeg);
      const fStart = startDeg + (rec.fillStartPct / 100) * sweepNum;
      const fEnd = startDeg + (rec.fillEndPct / 100) * sweepNum;
      const fillD = rec.fillSizePct > 0.25 ? PrismCore.describeArc(cx, cy, r, fStart, fEnd) : "";
      const specD = is3d && rec.fillSizePct > 0.7 ? PrismCore.describeArc(cx, cy, r + sw * 0.16, fStart, fEnd) : "";

      svgParts.push(
        `<path d="${trackD}" fill="none" stroke="color-mix(in srgb, ${rec.fillColor} 15%, var(--prism-surface))" stroke-width="${sw}" stroke-linecap="round"/>`
      );
      if (fillD) {
        svgParts.push(
          `<path d="${fillD}" fill="none" stroke="${rec.fillColor}" stroke-width="${sw}" stroke-linecap="round"/>`
        );
      }
      if (specD) {
        svgParts.push(
          `<path d="${specD}" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1.8" stroke-linecap="round"/>`
        );
      }
      if (rec.targetPct !== null) {
        const tDeg = startDeg + (rec.targetPct / 100) * sweepNum;
        const pt = PrismCore.polarToCartesian(cx, cy, r, tDeg);
        svgParts.push(
          `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${Math.max(2.6, sw * 0.24).toFixed(1)}" fill="var(--prism-bg)" stroke="var(--prism-text)" stroke-width="1.6"/>`
        );
      }
    });

    svgParts.push("</svg>");
    fig.innerHTML = svgParts.join("");

    if (records[0]) {
      const hub = document.createElement("div");
      hub.className = "radial-center-hub";
      const avgPct = Math.round(
        ringItems.reduce((acc, r) => acc + (r.unavailable ? 0 : r.valuePosPct), 0) / ringCount
      );
      const hubVal = document.createElement("span");
      hubVal.className = "radial-hub-val";
      hubVal.textContent = `${avgPct}%`;
      const hubLbl = document.createElement("span");
      hubLbl.className = "radial-hub-lbl";
      hubLbl.textContent = ringItems.length === 1 ? ringItems[0].displayName : "Avg Span";
      hub.append(hubVal, hubLbl);
      fig.appendChild(hub);
    }

    layout.appendChild(fig);

    if (!cfg._hideLegend) {
      const legend = document.createElement("div");
      legend.className = "radial-legend";
      for (const rec of records) {
        const row = document.createElement("div");
        row.className = "radial-legend-row interactive-metric";
        row.style.setProperty("--bar-color", rec.fillColor);
        wireInteractiveNode(row, rec, card);

        const left = document.createElement("div");
        left.className = "radial-leg-left";
        const swatch = document.createElement("span");
        swatch.className = "radial-swatch";
        if (cfg.show_icon) {
          swatch.appendChild(createPrismIconNode(rec.icon));
        }
        left.appendChild(swatch);

        if (cfg.show_name) {
          const n = document.createElement("span");
          n.className = "radial-leg-name";
          n.textContent = rec.displayName;
          left.appendChild(n);
        }

        const right = document.createElement("div");
        right.className = "radial-leg-right";
        if (cfg.show_value) {
          const v = document.createElement("span");
          v.className = "radial-leg-val";
          v.textContent = rec.formattedValue;
          right.appendChild(v);
        }
        const alreadyPercentZeroToHundred =
          !rec.unavailable && rec.unit === "%" && rec.min === 0 && rec.max === 100;
        if (!alreadyPercentZeroToHundred || !cfg.show_value) {
          const p = document.createElement("span");
          p.className = "radial-leg-pct";
          p.textContent = rec.unavailable ? "—" : `${Math.round(rec.valuePosPct)}%`;
          right.appendChild(p);
        }

        row.append(left, right);
        legend.appendChild(row);
      }
      layout.appendChild(legend);
    }

    container.appendChild(layout);
  },

  /* 5. PRISM STAT */
  renderStats(container, records, cfg, card) {
    const grid = document.createElement("div");
    grid.className = "stats-grid";
    if (cfg.columns && cfg.columns > 0) {
      grid.style.setProperty("--prism-grid-cols", `repeat(${cfg.columns}, minmax(0, 1fr))`);
    } else if (records.length === 4 && !card._isFullHeightActive()) {
      grid.style.setProperty("--prism-grid-cols", "repeat(auto-fit, minmax(215px, 1fr))");
    }

    const accent = cfg.accent_style || "top";

    for (const rec of records) {
      const tile = document.createElement("div");
      tile.className = "stat-tile interactive-metric";
      tile.dataset.accent = accent;
      tile.style.setProperty("--bar-color", rec.fillColor);
      tile.style.setProperty("--fill-start", `${rec.fillStartPct.toFixed(2)}%`);
      tile.style.setProperty("--fill-size", `${rec.fillSizePct.toFixed(2)}%`);
      wireInteractiveNode(tile, rec, card);

      const topRow = document.createElement("div");
      topRow.className = "stat-top-row";
      if (cfg.show_icon) {
        const med = document.createElement("span");
        med.className = "stat-icon-medallion";
        med.appendChild(createPrismIconNode(rec.icon));
        topRow.appendChild(med);
      } else {
        topRow.appendChild(document.createElement("span"));
      }

      if (cfg.show_delta !== false) {
        const pill = document.createElement("span");
        pill.className = "stat-delta-pill";
        pill.textContent = rec.deltaBadge;
        topRow.appendChild(pill);
      }
      tile.appendChild(topRow);

      const body = document.createElement("div");
      body.className = "stat-body";
      if (cfg.show_value) {
        const val = document.createElement("div");
        val.className = "stat-big-value";
        val.textContent = rec.formattedValue;
        body.appendChild(val);
      }
      if (cfg.show_name) {
        const lbl = document.createElement("div");
        lbl.className = "stat-label";
        lbl.textContent = rec.displayName;
        body.appendChild(lbl);
      }
      tile.appendChild(body);

      if (cfg.show_micro_bar !== false) {
        const mTrack = document.createElement("div");
        mTrack.className = "stat-micro-track horizontal-track";
        const mFill = document.createElement("div");
        mFill.className = "stat-micro-fill";
        mTrack.appendChild(mFill);
        appendLinearTrackMarkers(mTrack, rec, false);
        tile.appendChild(mTrack);
      }

      grid.appendChild(tile);
    }

    container.appendChild(grid);
  },

  /* 6. PRISM STACK */
  renderStack(container, records, cfg, card) {
    const breakdown = PrismCore.computeStackBreakdown(records, cfg);
    const isVert = cfg.orientation === "vertical";

    const layout = document.createElement("div");
    layout.className = "stack-layout";
    layout.dataset.orientation = isVert ? "vertical" : "horizontal";

    const track = document.createElement("div");
    track.className = isVert ? "stack-track-vert" : "stack-track-horiz";

    for (const seg of breakdown.segments) {
      if (seg.sizePct <= 0.05) continue;
      const segEl = document.createElement("div");
      segEl.className = "stack-seg";
      segEl.style.setProperty("--seg-color", seg.segmentColor);
      if (isVert) {
        segEl.style.height = `${seg.sizePct.toFixed(2)}%`;
      } else {
        segEl.style.width = `${seg.sizePct.toFixed(2)}%`;
      }
      segEl.title = `${seg.displayName}: ${seg.formattedValue} (${seg.sharePct.toFixed(1)}%)`;
      if (seg.entityId) {
        segEl.dataset.clickable = "true";
        segEl.dataset.haptic = "light";
        segEl.addEventListener("click", () => card._dispatchMoreInfo(seg.entityId));
      }
      track.appendChild(segEl);
    }

    layout.appendChild(track);

    if (cfg.show_legend !== false) {
      const legend = document.createElement("div");
      legend.className = "stack-legend";

      for (const seg of breakdown.segments) {
        const row = document.createElement("div");
        row.className = "stack-leg-item interactive-metric";
        row.style.setProperty("--seg-color", seg.segmentColor);
        row.style.setProperty("--bar-color", seg.fillColor);
        wireInteractiveNode(row, seg, card);

        const left = document.createElement("div");
        left.className = "stack-leg-left";
        const dot = document.createElement("span");
        dot.className = "stack-dot";
        left.appendChild(dot);

        if (cfg.show_icon) {
          const ic = document.createElement("span");
          ic.style.color = seg.segmentColor;
          ic.style.display = "inline-flex";
          ic.appendChild(createPrismIconNode(seg.icon));
          left.appendChild(ic);
        }
        if (cfg.show_name) {
          const n = document.createElement("span");
          n.className = "radial-leg-name";
          n.textContent = seg.displayName;
          left.appendChild(n);
        }
        if (cfg.segment_palette !== "severity") {
          const pip = document.createElement("span");
          pip.className = "stack-sev-pip";
          pip.title = `Severity: ${seg.severityRole}`;
          left.appendChild(pip);
        }

        const right = document.createElement("div");
        right.className = "radial-leg-right";
        if (cfg.show_value) {
          const v = document.createElement("span");
          v.className = "radial-leg-val";
          v.textContent = seg.formattedValue;
          right.appendChild(v);
        }
        if (cfg.show_share_pct !== false) {
          const p = document.createElement("span");
          p.className = "radial-leg-pct";
          p.textContent = `${seg.sharePct.toFixed(0)}%`;
          right.appendChild(p);
        }

        row.append(left, right);
        legend.appendChild(row);
      }

      if (breakdown.useCapacity && breakdown.headroomPct > 0.5) {
        const remRow = document.createElement("div");
        remRow.className = "stack-leg-item";
        remRow.style.opacity = "0.78";

        const remLeft = document.createElement("div");
        remLeft.className = "stack-leg-left";
        const remDot = document.createElement("span");
        remDot.className = "stack-dot";
        remDot.style.background = "var(--prism-border)";
        const remName = document.createElement("span");
        remName.className = "radial-leg-name";
        remName.textContent = "Available Headroom";
        remLeft.append(remDot, remName);

        const remRight = document.createElement("div");
        remRight.className = "radial-leg-right";
        if (cfg.show_value) {
          const remVal = document.createElement("span");
          remVal.className = "radial-leg-val";
          remVal.textContent = breakdown.formattedHeadroom;
          remRight.appendChild(remVal);
        }
        if (cfg.show_share_pct !== false) {
          const remPct = document.createElement("span");
          remPct.className = "radial-leg-pct";
          remPct.textContent = `${breakdown.headroomPct.toFixed(0)}%`;
          remRight.appendChild(remPct);
        }

        remRow.append(remLeft, remRight);
        legend.appendChild(remRow);
      }

      layout.appendChild(legend);
    }

    container.appendChild(layout);
    return breakdown;
  },

  /* 7. PRISM BULLET */
  renderBullets(container, records, cfg, card) {
    const isVert = cfg.orientation === "vertical";
    const wrap = document.createElement("div");
    wrap.className = "bullets-wrap";
    wrap.dataset.orientation = isVert ? "vertical" : "horizontal";

    for (const rec of records) {
      const item = document.createElement("div");
      item.className = `bullet-item interactive-metric ${isVert ? "bar-item vertical" : ""}`;
      item.style.setProperty("--bar-color", rec.fillColor);
      item.style.setProperty("--fill-start", `${rec.fillStartPct.toFixed(2)}%`);
      item.style.setProperty("--fill-size", `${rec.fillSizePct.toFixed(2)}%`);
      wireInteractiveNode(item, rec, card);

      if (isVert) {
        if (cfg.show_value) {
          const vTop = document.createElement("div");
          vTop.className = "vert-value";
          vTop.textContent = rec.formattedValue;
          item.appendChild(vTop);
        }

        const track = document.createElement("div");
        track.className = "bullet-track-vert vertical-track";
        for (const band of rec.qualitativeBands) {
          const z = document.createElement("span");
          z.className = "bullet-zone-v";
          z.style.bottom = `${band.startPct.toFixed(2)}%`;
          z.style.height = `${band.sizePct.toFixed(2)}%`;
          z.style.setProperty("--zone-col", band.color);
          track.appendChild(z);
        }
        for (const pct of rec.tickPcts) {
          const tick = document.createElement("span");
          tick.className = "marker-tick";
          tick.style.bottom = `${pct.toFixed(2)}%`;
          track.appendChild(tick);
        }
        if (rec.useBipolar) {
          const zero = document.createElement("span");
          zero.className = "marker-zero";
          zero.style.bottom = `${rec.zeroPct.toFixed(2)}%`;
          track.appendChild(zero);
        }
        const beam = document.createElement("div");
        beam.className = "bullet-beam-v";
        track.appendChild(beam);

        if (rec.targetPct !== null) {
          const sp = document.createElement("span");
          sp.className = "bullet-setpoint-v";
          sp.style.bottom = `${rec.targetPct.toFixed(2)}%`;
          sp.title = `Target: ${PrismCore.formatMetricNumber(rec.target, rec.decimals, rec.unit)}`;
          track.appendChild(sp);
        }
        item.appendChild(track);

        if (cfg.show_name) {
          const nBot = document.createElement("div");
          nBot.className = "vert-name";
          nBot.textContent = rec.displayName;
          item.appendChild(nBot);
        }
      } else {
        const hdr = document.createElement("div");
        hdr.className = "bullet-header";
        const left = document.createElement("div");
        left.className = "split-left";
        if (cfg.show_icon) {
          const sIcon = document.createElement("span");
          sIcon.className = "split-icon";
          sIcon.appendChild(createPrismIconNode(rec.icon));
          left.appendChild(sIcon);
        }
        if (cfg.show_name) {
          const sName = document.createElement("span");
          sName.className = "split-name";
          sName.textContent = rec.displayName;
          left.appendChild(sName);
        }

        const right = document.createElement("div");
        right.className = "split-right";
        if (rec.showTarget && rec.target !== null) {
          const tTag = document.createElement("span");
          tTag.className = "bullet-target-tag";
          tTag.textContent = `Target ${PrismCore.formatMetricNumber(rec.target, rec.decimals, rec.unit)}`;
          right.appendChild(tTag);
        }
        if (cfg.show_value) {
          const sVal = document.createElement("span");
          sVal.className = "split-value";
          sVal.textContent = rec.formattedValue;
          right.appendChild(sVal);
        }
        hdr.append(left, right);

        const track = document.createElement("div");
        track.className = "bullet-track-horiz horizontal-track";
        for (const band of rec.qualitativeBands) {
          const z = document.createElement("span");
          z.className = "bullet-zone-h";
          z.style.left = `${band.startPct.toFixed(2)}%`;
          z.style.width = `${band.sizePct.toFixed(2)}%`;
          z.style.setProperty("--zone-col", band.color);
          track.appendChild(z);
        }
        for (const pct of rec.tickPcts) {
          const tick = document.createElement("span");
          tick.className = "marker-tick";
          tick.style.left = `${pct.toFixed(2)}%`;
          track.appendChild(tick);
        }
        if (rec.useBipolar) {
          const zero = document.createElement("span");
          zero.className = "marker-zero";
          zero.style.left = `${rec.zeroPct.toFixed(2)}%`;
          track.appendChild(zero);
        }
        const beam = document.createElement("div");
        beam.className = "bullet-beam-h";
        track.appendChild(beam);

        if (rec.targetPct !== null) {
          const sp = document.createElement("span");
          sp.className = "bullet-setpoint-h";
          sp.style.left = `${rec.targetPct.toFixed(2)}%`;
          sp.title = `Target: ${PrismCore.formatMetricNumber(rec.target, rec.decimals, rec.unit)}`;
          track.appendChild(sp);
        }

        item.append(hdr, track);
      }

      wrap.appendChild(item);
    }

    container.appendChild(wrap);
  },

  /* 8. PRISM METRICS SUITE SHOWCASE MOSAIC */
  renderSuiteShowcase(container, records, cfg, card) {
    const isFull = card._isFullHeightActive();
    const grid = document.createElement("div");
    grid.className = "suite-showcase-grid";

    const addPanel = (label, tag, spanFull, fn) => {
      const panel = document.createElement("section");
      panel.className = `suite-panel${spanFull ? " span-full" : ""}`;
      const hdr = document.createElement("div");
      hdr.className = "suite-panel-hdr";
      hdr.innerHTML = `<span class="suite-panel-name">${label}</span><span class="suite-panel-tag">${tag}</span>`;
      const body = document.createElement("div");
      body.style.display = "flex";
      body.style.flexDirection = "column";
      body.style.justifyContent = "center";
      body.style.flex = "1";
      fn(body);
      panel.append(hdr, body);
      grid.appendChild(panel);
    };

    const pick = (i) => records[i % records.length];
    const barSlice = [pick(0), pick(2), pick(3)].filter(Boolean);
    const radialSlice = [pick(0), pick(2), pick(4)].filter(Boolean);
    const bulletSlice = [pick(0), pick(4)].filter(Boolean);

    addPanel("Prism Bar", "prism-bar", false, (body) => {
      body.style.setProperty("--prism-bar-h", "30px");
      this.renderBars(body, barSlice, { ...cfg, orientation: "horizontal", bar_height: 30 }, card);
    });

    addPanel("Prism Gauge", "prism-gauge", false, (body) => {
      body.style.setProperty("--prism-gauge-size", isFull ? "156px" : "136px");
      this.renderGauges(
        body,
        isFull ? [pick(0), pick(2)] : [pick(0)],
        {
          ...cfg,
          arc_sweep: "240",
          pointer_style: "needle",
          columns: isFull ? 2 : 1,
          gauge_size: isFull ? 156 : 136,
          show_min_max: true,
        },
        card
      );
    });

    addPanel("Prism Sparkline", "prism-sparkline", false, (body) => {
      body.style.setProperty("--prism-spark-h", "50px");
      this.renderSparklines(
        body,
        isFull ? [pick(0), pick(2)] : [pick(2)],
        {
          ...cfg,
          layout: "rows",
          hours_to_show: 24,
          curve_style: "smooth",
          fill_area: true,
          show_extrema: true,
        },
        card
      );
    });

    addPanel("Prism Radial", "prism-radial", false, (body) => {
      this.renderRadials(
        body,
        radialSlice,
        {
          ...cfg,
          radial_mode: "concentric",
          ring_sweep: "360",
          ring_thickness: 12,
          legend_position: "right",
          _compactFigureWidth: isFull ? "148px" : "124px",
          _hideLegend: !isFull,
        },
        card
      );
    });

    addPanel("Prism Stat", "prism-stat", false, (body) => {
      this.renderStats(
        body,
        isFull ? [pick(0), pick(3)] : [pick(3)],
        {
          ...cfg,
          columns: isFull ? 2 : 1,
          accent_style: "top",
          show_delta: true,
          show_micro_bar: true,
        },
        card
      );
    });

    addPanel("Prism Stack", "prism-stack", false, (body) => {
      body.style.setProperty("--prism-stack-size", "30px");
      const stackSample = PrismCore.computeCardTelemetry(
        normalizeConfig({ ...cfg, entities: STACK_DEFAULT_ENTITIES }, "prism-stack"),
        card._hass
      );
      this.renderStack(
        body,
        isFull ? stackSample.slice(0, 4) : stackSample.slice(0, 2),
        {
          ...cfg,
          orientation: "horizontal",
          stack_basis: "sum",
          segment_palette: "distinct",
          show_legend: true,
          show_share_pct: true,
        },
        card
      );
    });

    addPanel("Prism Bullet", "prism-bullet", true, (body) => {
      body.style.setProperty("--prism-bullet-h", "24px");
      this.renderBullets(body, bulletSlice, { ...cfg, orientation: "horizontal" }, card);
    });

    container.appendChild(grid);
  },
});

/* -------------------------------------------------------------------------- */
/* Shared Base Card (`PrismBaseCard`) & 8 Concrete Suite Card Elements        */
/* -------------------------------------------------------------------------- */

let prismInstanceCounter = 0;

class PrismBaseCard extends HTMLElement {
  static get cardTag() {
    return PRIMARY_CARD_TAG;
  }

  static get editorTag() {
    return `${this.cardTag}-editor`;
  }

  static get cardPrefix() {
    return this.cardTag.replace(/-/g, "_");
  }

  static generateCardId() {
    return generateUniqueCardId(this.cardPrefix);
  }

  static getConfigElement() {
    return document.createElement(this.editorTag);
  }

  static getStubConfig() {
    const spec = CARD_SPECS[this.cardTag] || CARD_SPECS[PRIMARY_CARD_TAG];
    return {
      ...deepClone(spec.defaultConfig),
      type: `custom:${this.cardTag}`,
      card_id: this.generateCardId(),
    };
  }

  constructor() {
    super();
    prismInstanceCounter += 1;
    this._instanceUid = prismInstanceCounter;
    this.attachShadow({ mode: "open" });
    const spec = this._spec;
    this._config = normalizeConfig(spec.defaultConfig, this._cardTag);
    this._baseConfig = normalizeConfig(spec.defaultConfig, this._cardTag);
    this._baseSig = "";
    this._localOverrideUpdatedAt = 0;
    this._hydratedUserDataKey = null;
    this._hydratingUserDataKey = null;
    this._hass = null;
    this._isPanel = false;
    this._pickerPreviewMode = false;
    this._drawerOpen = false;
    this._domBuilt = false;
    this._hapticsBound = false;
    this._lastSelectionHaptic = 0;
    this._pendingHaptics = new Map();
    this._resizeObserver = null;
    this._saveDebounceTimer = null;
    this._postLayoutTimer = null;
    this._historyRefreshTimer = null;
    this._lastEntityStatesKey = "";
    this._boundWindowResize = () => this._handleViewportEnvironmentChange();
    this._resolveAssetUrl = (relPath) => resolveAssetUrl(relPath, this._hass);
  }

  get _cardTag() {
    return this.constructor.cardTag || PRIMARY_CARD_TAG;
  }

  get _spec() {
    return CARD_SPECS[this._cardTag] || CARD_SPECS[PRIMARY_CARD_TAG];
  }

  get _editorTag() {
    return `${this._cardTag}-editor`;
  }

  get _storagePrefix() {
    return this._cardTag.replace(/-/g, "_");
  }

  set isPanel(value) {
    const next = Boolean(value);
    if (this._isPanel !== next) {
      this._isPanel = next;
      if (this.isConnected && !this._pickerPreviewMode) {
        this._applyConfigToView();
      }
    }
  }

  get isPanel() {
    return this._isPanel;
  }

  setConfig(config) {
    if (!config || typeof config !== "object") {
      throw new Error(`${this._spec.title}: Invalid configuration provided.`);
    }

    const clonedIncoming = deepClone(config);
    const resolvedCardId = clonedIncoming.card_id || this._config?.card_id || "default";

    this._baseConfig = normalizeConfig(
      {
        ...clonedIncoming,
        type: `custom:${this._cardTag}`,
        card_id: resolvedCardId,
      },
      this._cardTag
    );

    const nextBaseSig = computeConfigSignature(this._baseConfig, this._cardTag);
    if (this._baseSig && this._baseSig !== nextBaseSig) {
      this._hydratedUserDataKey = null;
    }
    this._baseSig = nextBaseSig;

    const inEditDialog = this.isConnected && this._isInsideEditDialog();
    const localEnv = inEditDialog
      ? null
      : readLocalConfigOverride(this._storagePrefix, resolvedCardId, this._baseSig);
    this._localOverrideUpdatedAt = localEnv ? localEnv.updated_at : 0;

    this._config = normalizeConfig(
      {
        ...deepClone(this._baseConfig),
        ...(localEnv?.config || {}),
        type: `custom:${this._cardTag}`,
        card_id: resolvedCardId,
      },
      this._cardTag
    );

    if (!this._domBuilt) {
      this._buildShadowDOM();
    }
    this._syncAdminAccess();

    if (this.isConnected) {
      this._pickerPreviewMode = this._isInsideCardPicker();
      this.dataset.pickerPreview = String(this._pickerPreviewMode);
      if (this._pickerPreviewMode) {
        this._applyPickerPreviewMode();
      } else {
        this._applyConfigToView();
        this._hydrateUserConfigFromHass();
      }
    }

    const liveEditor = this.shadowRoot?.querySelector('[data-role="live-editor"]');
    if (liveEditor && typeof liveEditor.setConfig === "function") {
      liveEditor.setConfig(this._config);
    }
  }

  set hass(hass) {
    this._hass = hass;
    this._syncAdminAccess();
    const liveEditor = this.shadowRoot?.querySelector('[data-role="live-editor"]');
    if (liveEditor) {
      liveEditor.hass = hass;
    }
    if (!this.isConnected || this._pickerPreviewMode) {
      return;
    }
    this._hydrateUserConfigFromHass();

    const nextStatesKey = this._computeWatchedEntityKey(hass);
    if (nextStatesKey !== this._lastEntityStatesKey) {
      this._lastEntityStatesKey = nextStatesKey;
      this._renderStage();
    }

    if (this._domBuilt && String(this._isFullHeightActive()) !== this.dataset.fullscreen) {
      this._handleViewportEnvironmentChange();
    }
  }

  get hass() {
    return this._hass;
  }

  _isAdminUser() {
    return Boolean(this._hass?.user?.is_admin === true);
  }

  _syncAdminAccess() {
    const isAdmin = this._isAdminUser();
    this.dataset.isAdmin = String(isAdmin);
    const gearBtn = this.shadowRoot?.querySelector('[data-role="settings-gear"]');
    if (gearBtn) {
      gearBtn.hidden = !isAdmin;
    }
    if (!isAdmin && this._drawerOpen) {
      this._toggleDrawer(false);
    }
  }

  _computeWatchedEntityKey(hass) {
    if (!hass?.states) return "no-hass";
    const parts = [];
    for (const item of this._config.entities || []) {
      if (!item.entity) continue;
      const st = hass.states[item.entity];
      if (!st) {
        parts.push(`${item.entity}:missing`);
      } else {
        const a = st.attributes || {};
        parts.push(
          `${item.entity}:${st.state}:${a.current_temperature ?? ""}:${a.temperature ?? ""}:${a.brightness ?? ""}:${a.min ?? ""}:${a.max ?? ""}:${a.unit_of_measurement ?? ""}`
        );
      }
    }
    return parts.join("|");
  }

  getCardSize() {
    const count = (this._config.entities || []).length || 4;
    return Math.max(2, Math.ceil((count * 52 + (this._config.show_header ? 48 : 16)) / 50));
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 6,
      rows: 4,
      min_rows: 2,
    };
  }

  connectedCallback() {
    if (!this._domBuilt) {
      this._buildShadowDOM();
    }
    this._syncAdminAccess();

    this._pickerPreviewMode = this._isInsideCardPicker();
    this.dataset.pickerPreview = String(this._pickerPreviewMode);

    if (this._pickerPreviewMode) {
      this._applyPickerPreviewMode();
      return;
    }

    if (this._isInsideEditDialog() && this._baseConfig) {
      this._localOverrideUpdatedAt = 0;
      this._config = normalizeConfig(this._baseConfig, this._cardTag);
    }

    this._setupResizeObserver();
    this._applyConfigToView();
    this._hydrateUserConfigFromHass();

    if (typeof window !== "undefined") {
      window.addEventListener("resize", this._boundWindowResize, { passive: true });
      window.requestAnimationFrame(() => {
        this._handleViewportEnvironmentChange();
      });
      this._postLayoutTimer = setTimeout(() => {
        this._postLayoutTimer = null;
        this._handleViewportEnvironmentChange();
      }, 150);
    }
  }

  disconnectedCallback() {
    this._pendingHaptics.clear();
    if (typeof window !== "undefined") {
      window.removeEventListener("resize", this._boundWindowResize);
    }
    if (this._postLayoutTimer) {
      clearTimeout(this._postLayoutTimer);
      this._postLayoutTimer = null;
    }
    if (this._historyRefreshTimer) {
      clearTimeout(this._historyRefreshTimer);
      this._historyRefreshTimer = null;
    }
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    if (this._saveDebounceTimer) {
      clearTimeout(this._saveDebounceTimer);
      this._saveDebounceTimer = null;
      this._persistUserConfigOverride();
    }
  }

  _handleAsyncHistoryReady() {
    if (!this.isConnected || this._pickerPreviewMode) return;
    if (this._historyRefreshTimer) return;
    this._historyRefreshTimer = setTimeout(() => {
      this._historyRefreshTimer = null;
      if (this.isConnected && !this._pickerPreviewMode) {
        this._renderStage();
      }
    }, 60);
  }

  _getCardHeight() {
    const raw = Number(this._config.card_height ?? this._spec.defaultConfig.card_height ?? 320);
    if (!Number.isFinite(raw)) return 320;
    return clampNumber(raw, 180, 800);
  }

  _isInsideCardPicker() {
    let node = this;
    while (node) {
      const tag = node.tagName ? node.tagName.toUpperCase() : "";
      if (tag === "HUI-CARD-PICKER" || tag.endsWith("-CARD-PICKER")) {
        return true;
      }
      const root = typeof node.getRootNode === "function" ? node.getRootNode() : null;
      if (node.parentElement) {
        node = node.parentElement;
      } else if (root && root !== document && root.host) {
        node = root.host;
      } else {
        node = null;
      }
    }
    return false;
  }

  _isInsideEditDialog() {
    let node = this;
    while (node) {
      const tag = node.tagName ? node.tagName.toUpperCase() : "";
      if (tag === "HUI-DIALOG-EDIT-CARD" || tag === "HA-DIALOG" || tag === "HUI-CARD-PREVIEW") {
        return true;
      }
      const root = typeof node.getRootNode === "function" ? node.getRootNode() : null;
      if (node.parentElement) {
        node = node.parentElement;
      } else if (root && root !== document && root.host) {
        node = root.host;
      } else {
        node = null;
      }
    }
    return false;
  }

  _isFullHeightActive() {
    if (this._pickerPreviewMode || this._isInsideEditDialog()) {
      return false;
    }

    const mode = this._config.height_mode || "auto";
    if (mode === "fullscreen") return true;
    if (mode === "fixed") return false;

    if (this._isPanel || this.hasAttribute("ispanel")) {
      return true;
    }

    let node = this;
    while (node) {
      if (node !== this && node.isPanel === true) {
        return true;
      }
      const tag = node.tagName ? node.tagName.toUpperCase() : "";
      if (tag === "HUI-PANEL-VIEW" || tag === "HC-LOVELACE" || tag === "HC-MAIN") {
        return true;
      }
      const root = typeof node.getRootNode === "function" ? node.getRootNode() : null;
      if (node.parentElement) {
        node = node.parentElement;
      } else if (root && root !== document && root.host) {
        node = root.host;
      } else {
        node = null;
      }
    }

    if (typeof document !== "undefined" && document.querySelector?.("hc-main, hc-lovelace")) {
      return true;
    }

    const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
    if (ua.includes("CrKey") || ua.includes("Fuchsia")) {
      return true;
    }

    return false;
  }

  _applyFullscreenHeight(viewport) {
    const fullHeight = this._isFullHeightActive();
    this.dataset.fullscreen = String(fullHeight);
    if (!viewport) return;

    if (!fullHeight) {
      if (this._config.height_mode === "fixed") {
        viewport.style.height = `${this._getCardHeight()}px`;
      } else {
        viewport.style.height = "";
      }
      return;
    }

    viewport.style.height = "";
    if (this.isConnected && typeof window !== "undefined" && window.innerHeight > 0) {
      const hostRect = this.getBoundingClientRect();
      const pageTop = hostRect.top + (window.scrollY || 0);
      if (hostRect.width > 0 && pageTop >= 0 && pageTop <= 160) {
        const exactH = Math.max(180, Math.floor(window.innerHeight - pageTop));
        viewport.style.height = `${exactH}px`;
      }
    }
  }

  _applyPickerPreviewMode() {
    if (!this._domBuilt) return;
    this.dataset.fullscreen = "false";
    const viewport = this.shadowRoot.querySelector('[data-role="viewport"]');
    if (viewport) {
      viewport.style.height = "180px";
    }
    const pickerTitle = this.shadowRoot.querySelector('[data-role="picker-title"]');
    if (pickerTitle) {
      pickerTitle.textContent = this._config.title || this._spec.title;
    }
  }

  _handleViewportEnvironmentChange() {
    if (!this._domBuilt || this._pickerPreviewMode) return;
    const viewport = this.shadowRoot?.querySelector('[data-role="viewport"]');
    this._applyFullscreenHeight(viewport);
  }

  _setupResizeObserver() {
    const viewport = this.shadowRoot?.querySelector('[data-role="viewport"]');
    if (!viewport || typeof ResizeObserver !== "function" || this._resizeObserver) return;
    this._resizeObserver = new ResizeObserver(() => {
      if (!this._pickerPreviewMode && this._isFullHeightActive()) {
        this._applyFullscreenHeight(viewport);
      }
    });
    this._resizeObserver.observe(viewport);
  }

  /* ------------------ Companion App Haptics (`window` event) --------------- */

  _initHaptics() {
    if (this._hapticsBound || !this.shadowRoot) return;
    this._hapticsBound = true;
    this.shadowRoot.addEventListener(
      "click",
      (e) => {
        if (e.__forgeHapticHandled) return;
        const el = e.composedPath().find((n) => n?.dataset?.haptic);
        if (!el || isHapticTargetDisabled(el)) return;
        e.__forgeHapticHandled = true;
        this._haptic(el.dataset.haptic);
      },
      { capture: true }
    );
  }

  _haptic(type = "light") {
    if (this._config?.haptics === false) return;
    if (this._pickerPreviewMode) return;
    if (typeof document !== "undefined" && document.hidden) return;
    if (!VALID_HAPTIC_TYPES.has(type)) return;
    if (type === "selection") {
      const now = typeof performance !== "undefined" ? performance.now() : Date.now();
      if (now - (this._lastSelectionHaptic || 0) < HAPTIC_SELECTION_THROTTLE_MS) return;
      this._lastSelectionHaptic = now;
    }
    dispatchCompanionHaptic(type);
  }

  _expectHapticConfirmation(actionKey = "default", ttlMs = HAPTIC_PENDING_DEFAULT_TTL_MS) {
    if (!actionKey || this._config?.haptics === false) return;
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    this._pendingHaptics.set(
      actionKey,
      now + Math.max(250, Number(ttlMs) || HAPTIC_PENDING_DEFAULT_TTL_MS)
    );
  }

  _confirmPendingHaptic(actionKey = "default", type = "success") {
    const expiresAt = this._pendingHaptics.get(actionKey);
    if (!expiresAt) return false;
    this._pendingHaptics.delete(actionKey);
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (now <= expiresAt) {
      this._haptic(type);
      return true;
    }
    return false;
  }

  _buildShadowDOM() {
    const spec = this._spec;
    this.shadowRoot.innerHTML = `
      <style>${PRISM_SUITE_STYLES}</style>

      <ha-card data-role="ha-card" data-drawer-open="false">
        <div class="viewport" data-role="viewport">
          <div class="picker-preview" data-role="picker-preview" aria-hidden="true">
            <div class="picker-header">
              <span data-role="picker-title">${spec.title}</span>
              <span class="picker-pill">${spec.pickerPill}</span>
            </div>
            ${buildCardPickerArtHTML(this._cardTag)}
          </div>

          <header class="card-header" data-role="card-header">
            <div class="header-title-wrap">
              <h2 class="card-title" data-role="title-text"></h2>
              <span class="scale-pill" data-role="scale-pill" data-hidden="true"></span>
            </div>
          </header>

          <div class="prism-stage" data-role="prism-stage"></div>
        </div>

        <button
          type="button"
          class="settings-gear-btn"
          data-role="settings-gear"
          data-haptic="light"
          aria-label="Card Settings"
          title="Card Settings"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87a.48.48 0 0 0 .12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.49.49 0 0 0-.12-.61l-2.03-1.58ZM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2Z"/>
          </svg>
        </button>

        <div class="drawer-backdrop" data-role="drawer-backdrop"></div>
        <aside
          class="settings-drawer"
          data-role="settings-drawer"
          data-open="false"
          aria-label="Card Settings Drawer"
        >
          <div class="drawer-header">
            <span class="drawer-title">${spec.title} Settings</span>
            <button
              type="button"
              class="drawer-close-btn"
              data-role="settings-close"
              data-haptic="light"
              aria-label="Close Settings"
            >
              &times;
            </button>
          </div>
          <div class="drawer-body" data-role="drawer-body"></div>
        </aside>
      </ha-card>
    `;

    this._initHaptics();

    const gearBtn = this.shadowRoot.querySelector('[data-role="settings-gear"]');
    const closeBtn = this.shadowRoot.querySelector('[data-role="settings-close"]');
    const backdrop = this.shadowRoot.querySelector('[data-role="drawer-backdrop"]');

    gearBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      this._toggleDrawer(!this._drawerOpen);
    });

    closeBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      this._toggleDrawer(false);
    });

    backdrop.addEventListener("click", (ev) => {
      ev.stopPropagation();
      this._toggleDrawer(false);
    });

    this.shadowRoot.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && this._drawerOpen) {
        ev.stopPropagation();
        this._toggleDrawer(false);
      }
    });

    this._domBuilt = true;
    this._syncAdminAccess();
  }

  _toggleDrawer(open) {
    if (open && !this._isAdminUser()) {
      return;
    }
    this._drawerOpen = Boolean(open);
    const haCard = this.shadowRoot.querySelector('[data-role="ha-card"]');
    const drawer = this.shadowRoot.querySelector('[data-role="settings-drawer"]');
    const backdrop = this.shadowRoot.querySelector('[data-role="drawer-backdrop"]');
    const gearBtn = this.shadowRoot.querySelector('[data-role="settings-gear"]');
    const drawerBody = this.shadowRoot.querySelector('[data-role="drawer-body"]');

    if (this._drawerOpen) {
      let liveEditor = drawerBody.querySelector('[data-role="live-editor"]');
      if (!liveEditor) {
        liveEditor = document.createElement(this._editorTag);
        liveEditor.dataset.role = "live-editor";
        liveEditor.hass = this._hass;
        liveEditor.addEventListener("config-changed", (ev) => {
          this._handleLiveEditorConfigChanged(ev);
        });
        drawerBody.appendChild(liveEditor);
      }
      liveEditor.setConfig(this._config);
    }

    if (haCard) haCard.dataset.drawerOpen = String(this._drawerOpen);
    drawer.dataset.open = String(this._drawerOpen);
    backdrop.dataset.open = String(this._drawerOpen);
    gearBtn.dataset.active = String(this._drawerOpen);
  }

  _handleLiveEditorConfigChanged(event) {
    event.stopPropagation();
    const updated = event.detail?.config;
    if (!updated || typeof updated !== "object") return;

    const cardId = this._config?.card_id || updated.card_id || "default";

    this._config = normalizeConfig(
      {
        ...deepClone(updated),
        type: `custom:${this._cardTag}`,
        card_id: cardId,
      },
      this._cardTag
    );
    this._applyConfigToView();

    const now = Date.now();
    this._localOverrideUpdatedAt = now;
    writeLocalConfigOverride(this._storagePrefix, cardId, this._config, this._baseSig, now);

    if (this._saveDebounceTimer) {
      clearTimeout(this._saveDebounceTimer);
    }
    this._saveDebounceTimer = setTimeout(() => {
      this._saveDebounceTimer = null;
      this._persistUserConfigOverride();
    }, SAVE_DEBOUNCE_MS);
  }

  async _persistUserConfigOverride() {
    if (!this._hass || typeof this._hass.callWS !== "function") {
      return;
    }

    const cardId = this._config?.card_id || "default";
    const storageKey = getStorageKey(this._storagePrefix, cardId);
    const payload = {
      base_sig: this._baseSig || computeConfigSignature(this._baseConfig || this._config, this._cardTag),
      updated_at: this._localOverrideUpdatedAt || Date.now(),
      config: deepClone(this._config),
    };

    try {
      await this._hass.callWS({
        type: "frontend/set_user_data",
        key: storageKey,
        value: payload,
      });
    } catch (err) {
      console.debug(
        `[${this._cardTag}] frontend/set_user_data unavailable, retaining localStorage override:`,
        err?.message || err
      );
    }
  }

  async _hydrateUserConfigFromHass() {
    if (
      !this.isConnected ||
      this._pickerPreviewMode ||
      this._isInsideEditDialog() ||
      !this._hass ||
      typeof this._hass.callWS !== "function"
    ) {
      return;
    }

    const userId = this._hass.user?.id || "anon";
    const cardId = this._config?.card_id || "default";
    const hydrateKey = `${userId}|${cardId}|${this._baseSig || ""}`;
    if (
      this._hydratedUserDataKey === hydrateKey ||
      this._hydratingUserDataKey === hydrateKey
    ) {
      return;
    }
    this._hydratingUserDataKey = hydrateKey;

    try {
      const res = await this._hass.callWS({
        type: "frontend/get_user_data",
        key: getStorageKey(this._storagePrefix, cardId),
      });
      this._hydratedUserDataKey = hydrateKey;
      this._hydratingUserDataKey = null;

      if (
        !this.isConnected ||
        this._pickerPreviewMode ||
        this._isInsideEditDialog() ||
        this._saveDebounceTimer
      ) {
        return;
      }

      const remoteEnv = parseOverrideEnvelope(res?.value, this._baseSig);
      if (
        res &&
        Object.prototype.hasOwnProperty.call(res, "value") &&
        res.value &&
        !remoteEnv
      ) {
        Promise.resolve(
          this._hass.callWS({
            type: "frontend/set_user_data",
            key: getStorageKey(this._storagePrefix, cardId),
            value: null,
          })
        ).catch(() => {});
        return;
      }

      if (remoteEnv && remoteEnv.updated_at >= (this._localOverrideUpdatedAt || 0)) {
        this._localOverrideUpdatedAt = remoteEnv.updated_at;
        this._config = normalizeConfig(
          {
            ...deepClone(this._baseConfig || this._spec.defaultConfig),
            ...remoteEnv.config,
            type: `custom:${this._cardTag}`,
            card_id: cardId,
          },
          this._cardTag
        );
        writeLocalConfigOverride(
          this._storagePrefix,
          cardId,
          this._config,
          this._baseSig,
          remoteEnv.updated_at
        );
        const liveEditor = this.shadowRoot?.querySelector('[data-role="live-editor"]');
        if (liveEditor && typeof liveEditor.setConfig === "function") {
          liveEditor.setConfig(this._config);
        }
        this._applyConfigToView();
      }
    } catch (_) {
      this._hydratingUserDataKey = null;
    }
  }

  _dispatchMoreInfo(entityId) {
    if (!entityId) return;
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        detail: { entityId },
        bubbles: true,
        composed: true,
      })
    );
  }

  _applyConfigToView() {
    if (!this._domBuilt) return;
    if (this._pickerPreviewMode) {
      this._applyPickerPreviewMode();
      return;
    }

    const cfg = this._config;
    this.dataset.barStyle = cfg.bar_style || "3d";
    this.dataset.heightMode = cfg.height_mode || "auto";
    this.dataset.headerHidden = String(!cfg.show_header);
    this.style.setProperty("--prism-bar-h", `${cfg.bar_height || 38}px`);
    this.style.setProperty("--prism-col-h", `${cfg.column_height || 168}px`);
    this.style.setProperty("--prism-gauge-size", `${cfg.gauge_size || 164}px`);
    this.style.setProperty("--prism-spark-h", `${cfg.spark_height || 62}px`);
    this.style.setProperty("--prism-stack-size", `${cfg.track_size || 42}px`);
    this.style.setProperty("--prism-bullet-h", `${cfg.track_height || 32}px`);

    const viewport = this.shadowRoot.querySelector('[data-role="viewport"]');
    this._applyFullscreenHeight(viewport);

    const headerEl = this.shadowRoot.querySelector('[data-role="card-header"]');
    const titleEl = this.shadowRoot.querySelector('[data-role="title-text"]');
    if (titleEl) {
      titleEl.textContent = cfg.title || "";
    }
    if (headerEl) {
      headerEl.dataset.hidden = String(!cfg.show_header || !cfg.title);
    }

    this._renderStage();
  }

  _resolveModeKey() {
    return "bar";
  }

  _renderStage() {
    const stage = this.shadowRoot?.querySelector('[data-role="prism-stage"]');
    if (!stage) return;

    const cfg = this._config;
    const records = PrismCore.computeCardTelemetry(cfg, this._hass);
    const mode = this._resolveModeKey();
    stage.innerHTML = "";

    const scalePill = this.shadowRoot.querySelector('[data-role="scale-pill"]');
    let pillText = "";

    if (mode === "stack") {
      const breakdown = PrismStageRenderers.renderStack(stage, records, cfg, this);
      pillText = breakdown.useCapacity
        ? `${breakdown.formattedTotal} / ${breakdown.formattedCapacity}`
        : `Total ${breakdown.formattedTotal}`;
    } else if (mode === "suite") {
      PrismStageRenderers.renderSuiteShowcase(stage, records, cfg, this);
      pillText = `7 Visualizers · ${cfg.bar_style === "3d" ? "3D Dimensional" : "2D Flat"}`;
    } else {
      if (mode === "gauge") {
        PrismStageRenderers.renderGauges(stage, records, cfg, this);
      } else if (mode === "sparkline") {
        PrismStageRenderers.renderSparklines(stage, records, cfg, this);
      } else if (mode === "radial") {
        PrismStageRenderers.renderRadials(stage, records, cfg, this);
      } else if (mode === "stat") {
        PrismStageRenderers.renderStats(stage, records, cfg, this);
      } else if (mode === "bullet") {
        PrismStageRenderers.renderBullets(stage, records, cfg, this);
      } else {
        PrismStageRenderers.renderBars(stage, records, cfg, this);
      }

      if (cfg.scaling_mode === "shared" && records.length > 0) {
        const u = records[0].unit ? ` ${records[0].unit}` : "";
        pillText = `Shared ${PrismCore.formatMetricNumber(records[0].min, cfg.decimals, "")}–${PrismCore.formatMetricNumber(records[0].max, cfg.decimals, "")}${u}`;
      }
    }

    if (scalePill) {
      scalePill.textContent = pillText;
      scalePill.dataset.hidden = String(!pillText);
    }
  }
}

class PrismBarCard extends PrismBaseCard {
  static get cardTag() {
    return "prism-bar";
  }

  _resolveModeKey() {
    return "bar";
  }

  getCardSize() {
    if (this._config.orientation === "vertical") return 4;
    const count = (this._config.entities || []).length || 4;
    return Math.max(2, Math.ceil((count * 46 + (this._config.show_header ? 48 : 16)) / 50));
  }
}

class PrismGaugeCard extends PrismBaseCard {
  static get cardTag() {
    return "prism-gauge";
  }

  _resolveModeKey() {
    return "gauge";
  }

  getCardSize() {
    return 4;
  }
}

class PrismSparklineCard extends PrismBaseCard {
  static get cardTag() {
    return "prism-sparkline";
  }

  _resolveModeKey() {
    return "sparkline";
  }

  getCardSize() {
    return 5;
  }
}

class PrismRadialCard extends PrismBaseCard {
  static get cardTag() {
    return "prism-radial";
  }

  _resolveModeKey() {
    return "radial";
  }

  getCardSize() {
    return 4;
  }
}

class PrismStatCard extends PrismBaseCard {
  static get cardTag() {
    return "prism-stat";
  }

  _resolveModeKey() {
    return "stat";
  }

  getCardSize() {
    return 3;
  }
}

class PrismStackCard extends PrismBaseCard {
  static get cardTag() {
    return "prism-stack";
  }

  _resolveModeKey() {
    return "stack";
  }

  getCardSize() {
    return 3;
  }
}

class PrismBulletCard extends PrismBaseCard {
  static get cardTag() {
    return "prism-bullet";
  }

  _resolveModeKey() {
    return "bullet";
  }

  getCardSize() {
    return 4;
  }
}

class PrismMetricsCard extends PrismBaseCard {
  static get cardTag() {
    return SUITE_TAG;
  }

  _resolveModeKey() {
    const ct = this._config?.chart_type || "suite";
    return VALID_CHART_TYPES.has(ct) ? ct : "suite";
  }

  getCardSize() {
    return this._resolveModeKey() === "suite" ? 8 : 4;
  }
}

/* -------------------------------------------------------------------------- */
/* Custom Element & Home Assistant Card Picker Registration                   */
/* -------------------------------------------------------------------------- */

const SUITE_REGISTRATIONS = Object.freeze([
  { tag: "prism-bar", Card: PrismBarCard, Editor: PrismBarEditor, picker: true },
  { tag: "prism-gauge", Card: PrismGaugeCard, Editor: PrismGaugeEditor, picker: true },
  { tag: "prism-sparkline", Card: PrismSparklineCard, Editor: PrismSparklineEditor, picker: true },
  { tag: "prism-radial", Card: PrismRadialCard, Editor: PrismRadialEditor, picker: true },
  { tag: "prism-stat", Card: PrismStatCard, Editor: PrismStatEditor, picker: true },
  { tag: "prism-stack", Card: PrismStackCard, Editor: PrismStackEditor, picker: true },
  { tag: "prism-bullet", Card: PrismBulletCard, Editor: PrismBulletEditor, picker: true },
  { tag: SUITE_TAG, Card: PrismMetricsCard, Editor: PrismMetricsEditor, picker: true },
]);

window.customCards = window.customCards || [];

for (const reg of SUITE_REGISTRATIONS) {
  const editorTag = `${reg.tag}-editor`;
  if (!customElements.get(editorTag)) {
    customElements.define(editorTag, reg.Editor);
  }
  if (!customElements.get(reg.tag)) {
    customElements.define(reg.tag, reg.Card);
  }
  if (reg.picker && !window.customCards.some((card) => card.type === reg.tag)) {
    const spec = CARD_SPECS[reg.tag];
    window.customCards.push({
      type: reg.tag,
      name: spec.title,
      description: spec.description,
      preview: true,
    });
  }
}

if (typeof window !== "undefined") {
  window.__forgeHaLoggedCards = window.__forgeHaLoggedCards || new Set();
  if (!window.__forgeHaLoggedCards.has(SUITE_TAG)) {
    window.__forgeHaLoggedCards.add(SUITE_TAG);
    console.info(
      `%c ${SUITE_TITLE} (7-Card Suite) %c v${CARD_VERSION} `,
      "background:#03a9f4;color:#ffffff;font-weight:700;padding:2px 6px;border-radius:4px 0 0 4px;",
      "background:#212121;color:#ffffff;font-weight:600;padding:2px 6px;border-radius:0 4px 4px 0;"
    );
  }
}
