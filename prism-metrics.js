/*!
 * Prism Bar (prism-metrics)
 * @version 1.0.0
 * @author neural-tinker
 * @license MIT
 * Copyright (c) 2026 neural-tinker
 * Zero-helper standalone Home Assistant custom card packaged for HACS & HA Marketplace.
 */

const SUITE_TAG = "prism-metrics";
const PRIMARY_CARD_TAG = "prism-bar";
const CARD_TITLE = "Prism Bar";
const SUITE_TITLE = "Prism Metrics";
const CARD_VERSION = "1.0.0";
const CARD_DESCRIPTION =
  "Modern multi-entity horizontal & vertical telemetry bar card with 2D/3D styling, shared/independent scaling, and 3-tier severity coloring.";
const ASSET_BASE_URL = `/local/cards/${SUITE_TAG}/assets`;
const SAVE_DEBOUNCE_MS = 400;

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
  "mdi:water": "M12 20A6 6 0 0 1 6 14C6 10 12 3.25 12 3.25S18 10 18 14A6 6 0 0 1 12 20Z",
  "mdi:memory":
    "M17 17H7V7H17M21 11V9H19V7C19 5.89 18.1 5 17 5H15V3H13V5H11V3H9V5H7C5.89 5 5 5.89 5 7V9H3V11H5V13H3V15H5V17A2 2 0 0 0 7 19H9V21H11V19H13V21H15V19H17A2 2 0 0 0 19 17V15H21V13H19V11M15 15H9V9H15V15Z",
});

/**
 * Default per-entity settings applied to every newly added entity bar in the
 * Visual UI Editor and used when normalizing minimal YAML items.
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

const DEFAULT_CONFIG = Object.freeze({
  type: `custom:${PRIMARY_CARD_TAG}`,
  card_id: null,
  orientation: "horizontal", // "horizontal" | "vertical"
  bar_style: "3d", // "3d" | "flat"
  label_layout: "inline", // "inline" | "split" (horizontal layout)
  title: "Prism Bar",
  show_header: true,
  show_icon: true,
  show_name: true,
  show_value: true,
  bar_height: 38,
  column_height: 168,
  decimals: -1, // -1 = Auto, 0..3 = fixed decimals
  scaling_mode: "independent", // "independent" | "shared"
  shared_auto_range: true,
  shared_min: 0,
  shared_max: 100,
  height_mode: "auto", // "auto" | "fullscreen" | "fixed"
  card_height: 320,
  entities: DEFAULT_ENTITIES,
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

function normalizeConfig(rawConfig, cardTag = PRIMARY_CARD_TAG) {
  const incoming = deepClone(rawConfig || {});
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

  // Strip retired card-level per-entity keys so saved config stays clean
  delete incoming.bipolar_mode;
  delete incoming.show_ticks;
  delete incoming.show_target;
  delete incoming.target_value;
  delete incoming.color_mode;
  delete incoming.threshold_unit;
  delete incoming.warning_threshold;
  delete incoming.critical_threshold;
  delete incoming.invert_severity;

  const rawEntities = Array.isArray(incoming.entities)
    ? incoming.entities
    : deepClone(DEFAULT_ENTITIES);
  const entities = (rawEntities.length > 0 ? rawEntities : deepClone(DEFAULT_ENTITIES))
    .slice(0, 24)
    .map((entry, idx) => normalizeEntityItem(entry, idx, legacyEntityFallbacks));

  const orientation = incoming.orientation === "vertical" ? "vertical" : "horizontal";
  const barStyle = Object.prototype.hasOwnProperty.call(PRISM_BAR_STYLES, incoming.bar_style)
    ? incoming.bar_style
    : DEFAULT_CONFIG.bar_style;
  const labelLayout = incoming.label_layout === "split" ? "split" : "inline";
  const scalingMode = incoming.scaling_mode === "shared" ? "shared" : "independent";
  const heightMode =
    incoming.height_mode === "fullscreen" || incoming.height_mode === "fixed"
      ? incoming.height_mode
      : "auto";

  const barHeight = clampNumber(
    Number.isFinite(Number(incoming.bar_height)) ? Number(incoming.bar_height) : DEFAULT_CONFIG.bar_height,
    20,
    56
  );
  const columnHeight = clampNumber(
    Number.isFinite(Number(incoming.column_height))
      ? Number(incoming.column_height)
      : DEFAULT_CONFIG.column_height,
    100,
    280
  );
  const cardHeight = clampNumber(
    Number.isFinite(Number(incoming.card_height))
      ? Number(incoming.card_height)
      : DEFAULT_CONFIG.card_height,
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
    : DEFAULT_CONFIG.shared_min;
  const sharedMax = Number.isFinite(Number(incoming.shared_max))
    ? Number(incoming.shared_max)
    : DEFAULT_CONFIG.shared_max;

  const resolvedType =
    typeof incoming.type === "string" &&
    (incoming.type === `custom:${PRIMARY_CARD_TAG}` || incoming.type === `custom:${SUITE_TAG}`)
      ? incoming.type
      : `custom:${cardTag}`;

  return {
    ...deepClone(DEFAULT_CONFIG),
    ...incoming,
    type: resolvedType,
    card_id: incoming.card_id || null,
    orientation,
    bar_style: barStyle,
    label_layout: labelLayout,
    title: typeof incoming.title === "string" ? incoming.title : DEFAULT_CONFIG.title,
    show_header: incoming.show_header !== false,
    show_icon: incoming.show_icon !== false,
    show_name: incoming.show_name !== false,
    show_value: incoming.show_value !== false,
    bar_height: barHeight,
    column_height: columnHeight,
    decimals,
    scaling_mode: scalingMode,
    shared_auto_range: incoming.shared_auto_range !== false,
    shared_min: sharedMin,
    shared_max: sharedMax,
    height_mode: heightMode,
    card_height: cardHeight,
    entities,
  };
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
/* PrismCore: Shared Telemetry Calculation Engine                             */
/* -------------------------------------------------------------------------- */

const PrismCore = Object.freeze({
  inferDefaultIcon(deviceClass, domain, unit) {
    const dc = String(deviceClass || "").toLowerCase();
    const u = String(unit || "").trim();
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
        if (itemCfg.attribute && attrs[itemCfg.attribute] !== undefined) {
          numericValue = toOptionalNumber(attrs[itemCfg.attribute]);
        } else {
          numericValue = toOptionalNumber(stateObj.state);
          if (numericValue === null && domain === "climate") {
            numericValue = toOptionalNumber(attrs.current_temperature);
          } else if (numericValue === null && domain === "weather") {
            numericValue = toOptionalNumber(attrs.temperature);
          } else if (numericValue === null && domain === "light" && attrs.brightness !== undefined) {
            const br = toOptionalNumber(attrs.brightness);
            numericValue = br !== null ? Math.round((br / 255) * 100) : (stateObj.state === "on" ? 100 : 0);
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
      // Standalone zero-helper starter item (`entity: ""`)
      numericValue = itemCfg.preview_value !== null ? itemCfg.preview_value : 0;
    }

    const autoUnit =
      attrs.unit_of_measurement ||
      attrs.temperature_unit ||
      (domain === "climate" ? hass?.config?.unit_system?.temperature || "°C" : "") ||
      (domain === "light" ? "%" : "");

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
      stateObj,
      displayName,
      icon,
      unit,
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

      if (!rec.unavailable && Number.isFinite(rec.numericValue)) {
        const valPosPct = clampNumber(((rec.numericValue - min) / span) * 100, 0, 100);
        if (useBipolar) {
          fillStartPct = Math.min(zeroPct, valPosPct);
          fillSizePct = Math.abs(valPosPct - zeroPct);
          const maxArm = Math.max(Math.abs(max), Math.abs(min), 1e-6);
          normalizedPct = clampNumber((Math.abs(rec.numericValue) / maxArm) * 100, 0, 100);
        } else {
          fillStartPct = 0;
          fillSizePct = valPosPct;
          normalizedPct = valPosPct;
        }
      }

      const severity = this.evaluateSeverity(rec, normalizedPct, min, max);

      let targetPct = null;
      if (rec.showTarget && rec.target !== null && rec.target >= min && rec.target <= max) {
        targetPct = clampNumber(((rec.target - min) / span) * 100, 0, 100);
      }

      const tickPcts = this.computeThresholdTicks(min, max, rec, useBipolar);

      return {
        ...rec,
        min,
        max,
        useBipolar,
        zeroPct,
        fillStartPct,
        fillSizePct,
        fillEndPct: fillStartPct + fillSizePct,
        normalizedPct,
        severityRole: severity.role,
        fillColor: severity.color,
        targetPct,
        tickPcts,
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

    // Percentage threshold evaluation (`0..100%`)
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
      return ticks;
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
    return ticks;
  },

  resolveMdiPath(iconName) {
    const key = String(iconName || "").trim().toLowerCase();
    return MDI_ICON_PATHS[key] || MDI_ICON_PATHS["mdi:gauge"];
  },
});

/* -------------------------------------------------------------------------- */
/* Shared Visual Configuration Editor (`<prism-bar-editor>`)                  */
/* -------------------------------------------------------------------------- */

const TOP_LEVEL_CONTROLS = Object.freeze([
  { key: "orientation", type: "select" },
  { key: "bar_style", type: "select" },
  { key: "label_layout", type: "select" },
  { key: "decimals", type: "select_number" },
  { key: "scaling_mode", type: "select" },
  { key: "shared_auto_range", type: "boolean" },
  { key: "shared_min", type: "number" },
  { key: "shared_max", type: "number" },
  { key: "title", type: "text" },
  { key: "show_header", type: "boolean" },
  { key: "show_icon", type: "boolean" },
  { key: "show_name", type: "boolean" },
  { key: "show_value", type: "boolean" },
  { key: "bar_height", type: "range", unit: "px" },
  { key: "column_height", type: "range", unit: "px" },
  { key: "height_mode", type: "select" },
  { key: "card_height", type: "range", unit: "px" },
]);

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

class PrismBarEditor extends HTMLElement {
  static get cardTag() {
    return PRIMARY_CARD_TAG;
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = normalizeConfig(DEFAULT_CONFIG, this.constructor.cardTag);
    this._hass = null;
    this._rendered = false;
    this._expandedEntityIdx = 0;
    this._entitySignature = "";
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
        }
        .ha-picker-slot ha-selector,
        .ha-picker-slot ha-entity-picker,
        .ha-picker-slot ha-icon-picker {
          display: block;
          width: 100%;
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
        <!-- 1. Layout & Bar Style -->
        <section class="section-card">
          <div class="section-title">Layout &amp; Bar Style</div>

          <div class="grid-2">
            <div class="control-row">
              <label class="control-header" for="ctrl-orientation">Orientation</label>
              <select id="ctrl-orientation" data-key="orientation">
                <option value="horizontal">Horizontal Rows</option>
                <option value="vertical">Vertical Columns</option>
              </select>
            </div>

            <div class="control-row">
              <label class="control-header" for="ctrl-bar_style">Bar Surface</label>
              <select id="ctrl-bar_style" data-key="bar_style">
                <option value="3d">3D Dimensional</option>
                <option value="flat">2D Flat</option>
              </select>
            </div>
          </div>

          <div class="grid-2">
            <div class="control-row" data-row="label_layout">
              <label class="control-header" for="ctrl-label_layout">Row Label Style</label>
              <select id="ctrl-label_layout" data-key="label_layout">
                <option value="inline">Inline Capsule</option>
                <option value="split">Split Header Above Bar</option>
              </select>
            </div>

            <div class="control-row">
              <label class="control-header" for="ctrl-decimals">Value Precision</label>
              <select id="ctrl-decimals" data-key="decimals">
                <option value="-1">Auto Precision</option>
                <option value="0">0 Decimals</option>
                <option value="1">1 Decimal</option>
                <option value="2">2 Decimals</option>
                <option value="3">3 Decimals</option>
              </select>
            </div>
          </div>

          <div class="control-row">
            <label class="control-header" for="ctrl-scaling_mode">Scaling Mode</label>
            <select id="ctrl-scaling_mode" data-key="scaling_mode">
              <option value="independent">Independent (Per-Entity Min/Max)</option>
              <option value="shared">Shared Scale (Proportional Comparison)</option>
            </select>
          </div>

          <div class="control-row inline" data-row="shared_auto_range">
            <label class="control-header" for="ctrl-shared_auto_range">Auto-Fit Shared Min/Max Envelope</label>
            <input id="ctrl-shared_auto_range" type="checkbox" data-key="shared_auto_range" />
          </div>

          <div class="grid-2" data-row="shared_bounds">
            <div class="control-row">
              <label class="control-header" for="ctrl-shared_min">Shared Min</label>
              <input id="ctrl-shared_min" type="number" step="any" data-key="shared_min" />
            </div>
            <div class="control-row">
              <label class="control-header" for="ctrl-shared_max">Shared Max</label>
              <input id="ctrl-shared_max" type="number" step="any" data-key="shared_max" />
            </div>
          </div>

          <div class="control-row">
            <label class="control-header" for="ctrl-title">Card Title</label>
            <input id="ctrl-title" type="text" data-key="title" placeholder="Prism Bar" />
          </div>

          <div class="toggle-strip">
            <div class="control-row inline">
              <label class="control-header" for="ctrl-show_header">Header</label>
              <input id="ctrl-show_header" type="checkbox" data-key="show_header" />
            </div>
            <div class="control-row inline">
              <label class="control-header" for="ctrl-show_icon">Icons</label>
              <input id="ctrl-show_icon" type="checkbox" data-key="show_icon" />
            </div>
            <div class="control-row inline">
              <label class="control-header" for="ctrl-show_name">Names</label>
              <input id="ctrl-show_name" type="checkbox" data-key="show_name" />
            </div>
            <div class="control-row inline">
              <label class="control-header" for="ctrl-show_value">Values</label>
              <input id="ctrl-show_value" type="checkbox" data-key="show_value" />
            </div>
          </div>

          <div class="control-row" data-row="bar_height">
            <div class="control-header">
              <label for="ctrl-bar_height">Horizontal Bar Height</label>
              <span class="value-badge" data-badge-for="bar_height"></span>
            </div>
            <input id="ctrl-bar_height" type="range" min="20" max="56" step="2" data-key="bar_height" />
          </div>

          <div class="control-row" data-row="column_height">
            <div class="control-header">
              <label for="ctrl-column_height">Vertical Track Height</label>
              <span class="value-badge" data-badge-for="column_height"></span>
            </div>
            <input id="ctrl-column_height" type="range" min="100" max="280" step="8" data-key="column_height" />
          </div>

          <div class="grid-2">
            <div class="control-row">
              <label class="control-header" for="ctrl-height_mode">Card Height</label>
              <select id="ctrl-height_mode" data-key="height_mode">
                <option value="auto">Auto (Fit Rows / Panel)</option>
                <option value="fullscreen">Full-Screen Height</option>
                <option value="fixed">Fixed Pixel Height</option>
              </select>
            </div>

            <div class="control-row" data-row="card_height">
              <div class="control-header">
                <label for="ctrl-card_height">Fixed Height</label>
                <span class="value-badge" data-badge-for="card_height"></span>
              </div>
              <input id="ctrl-card_height" type="range" min="180" max="800" step="20" data-key="card_height" />
            </div>
          </div>
        </section>

        <!-- 2. Multi-Entity List Manager -->
        <section class="section-card">
          <div class="section-title">
            <span>Entities</span>
            <span class="value-badge" data-role="entity-count"></span>
          </div>
          <div class="entities-list" data-role="entities-list"></div>
          <button type="button" class="add-btn" data-role="add-entity">+ Add Entity Bar</button>
        </section>

        <div class="editor-footer">
          <button type="button" class="reset-btn" data-role="reset-defaults">
            Reset to Defaults
          </button>
        </div>
      </div>
    `;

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
    for (const def of TOP_LEVEL_CONTROLS) {
      const el = this.shadowRoot.querySelector(`[data-key="${def.key}"]`);
      if (!el) continue;

      if (def.type === "boolean") {
        el.addEventListener("change", () => {
          this._updateField(def.key, el.checked);
        });
      } else if (def.type === "select") {
        el.addEventListener("change", () => {
          this._updateField(def.key, el.value);
        });
      } else if (def.type === "select_number") {
        el.addEventListener("change", () => {
          this._updateField(def.key, Number(el.value));
        });
      } else if (def.type === "range") {
        el.addEventListener("input", () => {
          const val = Number(el.value);
          const badge = this.shadowRoot.querySelector(`[data-badge-for="${def.key}"]`);
          if (badge) {
            badge.textContent = `${val}${def.unit || ""}`;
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

  _canUseNativeHaSelectors() {
    return (
      Boolean(this._hass) &&
      typeof customElements !== "undefined" &&
      Boolean(
        customElements.get("ha-selector") ||
          (customElements.get("ha-entity-picker") && customElements.get("ha-icon-picker"))
      )
    );
  }

  _mountPickerIntoSlot(slotEl, kind, idx, initialValue) {
    if (!slotEl) return;
    const useNative = this._canUseNativeHaSelectors();
    const desiredMode = useNative ? "native" : "fallback";
    if (slotEl.dataset.mountedMode === desiredMode) {
      return;
    }

    slotEl.innerHTML = "";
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
        this._updateEntityField(idx, kind, nextVal);
      });
      slotEl.appendChild(picker);
      return;
    }

    const fallbackInput = document.createElement("input");
    fallbackInput.type = "text";
    fallbackInput.dataset.entityField = kind;
    fallbackInput.placeholder = kind === "entity" ? "Select entity..." : "mdi:gauge";
    fallbackInput.value = initialValue || "";
    fallbackInput.addEventListener("input", () => {
      this._updateEntityField(idx, kind, fallbackInput.value);
    });
    slotEl.appendChild(fallbackInput);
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
        const pickerEl = cardEl.querySelector(`[data-ha-picker="${kind}"]`);
        if (!pickerEl) continue;
        if (this._hass && pickerEl.hass !== this._hass) {
          pickerEl.hass = this._hass;
        }
        const desiredVal = item[kind] || "";
        if ((pickerEl.value || "") !== desiredVal) {
          pickerEl.value = desiredVal;
        }
      }
    });
  }

  _syncControlsFromConfig() {
    if (!this._rendered) return;
    const cfg = this._config;

    for (const def of TOP_LEVEL_CONTROLS) {
      const ctrl = this.shadowRoot.querySelector(`[data-key="${def.key}"]`);
      if (!ctrl) continue;
      const val = cfg[def.key];

      if (def.type === "boolean") {
        ctrl.checked = Boolean(val);
      } else if (this.shadowRoot.activeElement !== ctrl) {
        ctrl.value = val === null || val === undefined ? "" : String(val);
      }

      const badge = this.shadowRoot.querySelector(`[data-badge-for="${def.key}"]`);
      if (badge) {
        badge.textContent = `${val ?? ""}${def.unit || ""}`;
      }
    }

    const isHoriz = cfg.orientation === "horizontal";
    this._setRowHidden("label_layout", !isHoriz);
    this._setRowHidden("bar_height", !isHoriz);
    this._setRowHidden("column_height", isHoriz);
    this._setRowHidden("card_height", cfg.height_mode !== "fixed");
    this._setRowHidden("shared_auto_range", cfg.scaling_mode !== "shared");
    this._setRowHidden(
      "shared_bounds",
      cfg.scaling_mode !== "shared" || Boolean(cfg.shared_auto_range)
    );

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

      // Sync HA entity & icon pickers (or fallback inputs)
      const entitySlot = cardEl.querySelector('[data-picker-slot="entity"]');
      const iconSlot = cardEl.querySelector('[data-picker-slot="icon"]');
      this._mountPickerIntoSlot(entitySlot, "entity", idx, item.entity);
      this._mountPickerIntoSlot(iconSlot, "icon", idx, item.icon);

      // Sync unit dropdown (preserving any custom YAML unit dynamically)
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

      // Switch per-entity threshold inputs between % range slider and raw number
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

      // Sync standard per-entity text / number / select / checkbox inputs in-place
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

      // Update threshold value badges
      const suffix = isValueBasis ? "" : "%";
      const warnBadge = cardEl.querySelector('[data-entity-badge="warning_threshold"]');
      if (warnBadge) {
        warnBadge.textContent = `${item.warning_threshold}${suffix}`;
      }
      const critBadge = cardEl.querySelector('[data-entity-badge="critical_threshold"]');
      if (critBadge) {
        critBadge.textContent = `${item.critical_threshold}${suffix}`;
      }

      // Contextual per-entity row visibility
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
        <div class="entity-summary" data-role="toggle-entity">
          <span class="entity-summary-title" data-role="entity-summary-label"></span>
          <div class="entity-actions">
            <button type="button" class="mini-btn" data-role="move-up" title="Move Up" ${idx === 0 ? "disabled" : ""}>&uarr;</button>
            <button type="button" class="mini-btn" data-role="move-down" title="Move Down" ${idx === entities.length - 1 ? "disabled" : ""}>&darr;</button>
            <button type="button" class="mini-btn danger" data-role="remove-entity" title="Remove" ${entities.length <= 1 ? "disabled" : ""}>&times;</button>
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
              <span class="hint">Anchors 0 inside negative-to-positive ranges so negative values fill left/down and positive values fill right/up (e.g., solar grid export/import).</span>
            </div>
            <input id="ent-bipolar-${idx}" type="checkbox" data-entity-field="bipolar" />
          </div>

          <div class="toggle-strip">
            <div class="control-row inline">
              <label class="control-header" for="ent-ticks-${idx}">Threshold Ticks</label>
              <input id="ent-ticks-${idx}" type="checkbox" data-entity-field="show_ticks" />
            </div>
            <div class="control-row inline">
              <label class="control-header" for="ent-show-target-${idx}">Target Marker</label>
              <input id="ent-show-target-${idx}" type="checkbox" data-entity-field="show_target" />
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
              <option value="percent">Percentage of Bar Span (%)</option>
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
            <input id="ent-invert-${idx}" type="checkbox" data-entity-field="invert_severity" />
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
    nextEntities[index][field] = value;

    // Binding a real Home Assistant entity clears any starter demo preview_value
    if (field === "entity" && value) {
      nextEntities[index].preview_value = null;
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
        ...deepClone(DEFAULT_CONFIG),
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

class PrismMetricsEditor extends PrismBarEditor {
  static get cardTag() {
    return SUITE_TAG;
  }
}

/* -------------------------------------------------------------------------- */
/* Primary Telemetry Card (`<prism-bar>` + `<prism-metrics>` Suite Alias)     */
/* -------------------------------------------------------------------------- */

class PrismBarCard extends HTMLElement {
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
    return {
      ...deepClone(DEFAULT_CONFIG),
      type: `custom:${this.cardTag}`,
      card_id: this.generateCardId(),
    };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = normalizeConfig(DEFAULT_CONFIG, this._cardTag);
    this._baseConfig = normalizeConfig(DEFAULT_CONFIG, this._cardTag);
    this._baseSig = "";
    this._localOverrideUpdatedAt = 0;
    this._hydratedUserDataKey = null;
    this._hydratingUserDataKey = null;
    this._hass = null;
    this._isPanel = false;
    this._pickerPreviewMode = false;
    this._drawerOpen = false;
    this._domBuilt = false;
    this._resizeObserver = null;
    this._saveDebounceTimer = null;
    this._postLayoutTimer = null;
    this._lastEntityStatesKey = "";
    this._renderedStructureSig = "";
    this._boundWindowResize = () => this._handleViewportEnvironmentChange();
    this._resolveAssetUrl = (relPath) => resolveAssetUrl(relPath, this._hass);
  }

  get _cardTag() {
    return this.constructor.cardTag || PRIMARY_CARD_TAG;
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
      throw new Error(`${CARD_TITLE}: Invalid configuration provided.`);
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
      this._renderBars();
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
    if (this._config.orientation === "vertical") {
      return 4;
    }
    const count = (this._config.entities || []).length || 4;
    return Math.max(2, Math.ceil((count * 46 + (this._config.show_header ? 48 : 16)) / 50));
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 6,
      rows: this._config.orientation === "vertical" ? 5 : 4,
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
    if (typeof window !== "undefined") {
      window.removeEventListener("resize", this._boundWindowResize);
    }
    if (this._postLayoutTimer) {
      clearTimeout(this._postLayoutTimer);
      this._postLayoutTimer = null;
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

  /* -------------- Card Picker, Panel & Google Cast Helpers ----------------- */

  _getCardHeight() {
    const raw = Number(this._config.card_height ?? DEFAULT_CONFIG.card_height);
    if (!Number.isFinite(raw)) return DEFAULT_CONFIG.card_height;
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
      pickerTitle.textContent = this._config.title || CARD_TITLE;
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

  /* ------------------------------ DOM & Styling ---------------------------- */

  _buildShadowDOM() {
    this.shadowRoot.innerHTML = `
      <style>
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
        :host([data-picker-preview="true"]) .bars-stage,
        :host([data-picker-preview="true"]) .settings-gear-btn {
          display: none !important;
        }

        /* Zero-Lag Card Picker Static Preview */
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
        .picker-bars {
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
          border-radius: 0;
          background: linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 45%, rgba(0,0,0,0.16) 100%), var(--p-col);
        }

        /* Header */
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
          gap: 10px;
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

        /* Stage */
        .bars-stage {
          display: flex;
          flex-direction: column;
          gap: 9px;
          flex: 1;
        }
        :host([data-header-hidden="true"]) .bars-stage {
          padding-right: 0;
        }
        :host([data-fullscreen="true"]) .bars-stage[data-orientation="horizontal"] {
          justify-content: center;
          gap: 14px;
        }
        .bars-stage[data-orientation="vertical"] {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(68px, 1fr));
          gap: 12px;
          align-items: end;
          padding-top: 4px;
        }
        :host([data-fullscreen="true"]) .bars-stage[data-orientation="vertical"] {
          align-items: stretch;
          gap: 20px;
        }

        /* Interactive Entity Item Common */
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

        /* ---------------- Horizontal Mode ---------------- */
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
        .bar-item.horizontal[data-label-layout="split"] .split-header {
          display: flex;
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
          font-weight: 500;
          color: var(--prism-text);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .split-value {
          font-size: 13px;
          font-weight: 600;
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

        /* 3D Recessed Track Depth */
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
          border-radius: 0;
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

        /* Dual-Layer Synchronized Inline Foreground for Guaranteed Light/Dark Contrast */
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
          letter-spacing: 0.005em;
        }
        .inline-value {
          font-size: 13.5px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
          flex-shrink: 0;
        }
        :host([data-fullscreen="true"]) .inline-name,
        :host([data-fullscreen="true"]) .inline-value {
          font-size: 15.5px;
        }

        /* ---------------- Vertical Mode ---------------- */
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
          line-height: 1.2;
        }
        .bar-track.vertical-track {
          position: relative;
          width: min(46px, 82%);
          height: var(--prism-col-h);
          border-radius: 999px;
          overflow: hidden;
          background: var(--prism-surface);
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
          border-radius: 0;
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

        /* ---------------- Markers: Ticks, Target & Bipolar Zero ---------------- */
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
          opacity: 0.82;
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

        /* Icons */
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

        /* ---------------- Settings Gear & Live Drawer ---------------- */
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
      </style>

      <ha-card data-role="ha-card" data-drawer-open="false">
        <div class="viewport" data-role="viewport">
          <!-- Lightweight zero-asset static preview for <hui-card-picker> -->
          <div class="picker-preview" data-role="picker-preview" aria-hidden="true">
            <div class="picker-header">
              <span data-role="picker-title">${CARD_TITLE}</span>
              <span class="picker-pill">2D / 3D Telemetry</span>
            </div>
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
          </div>

          <header class="card-header" data-role="card-header">
            <div class="header-title-wrap">
              <h2 class="card-title" data-role="title-text"></h2>
              <span class="scale-pill" data-role="scale-pill" data-hidden="true"></span>
            </div>
          </header>

          <div class="bars-stage" data-role="bars-stage" data-orientation="horizontal"></div>
        </div>

        <button
          type="button"
          class="settings-gear-btn"
          data-role="settings-gear"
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
            <span class="drawer-title">${CARD_TITLE} Settings</span>
            <button
              type="button"
              class="drawer-close-btn"
              data-role="settings-close"
              aria-label="Close Settings"
            >
              &times;
            </button>
          </div>
          <div class="drawer-body" data-role="drawer-body"></div>
        </aside>
      </ha-card>
    `;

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

  /* ------------ Card-Owned Persistence (Live Settings Drawer) -------------- */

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
            ...deepClone(this._baseConfig || DEFAULT_CONFIG),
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

  /* -------------------------- Telemetry Bar Rendering ---------------------- */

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

    this._renderBars();
  }

  _createIconNode(iconName) {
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

  _renderBars() {
    const stage = this.shadowRoot?.querySelector('[data-role="bars-stage"]');
    if (!stage) return;

    const cfg = this._config;
    const records = PrismCore.computeCardTelemetry(cfg, this._hass);
    stage.dataset.orientation = cfg.orientation;

    const scalePill = this.shadowRoot.querySelector('[data-role="scale-pill"]');
    if (scalePill) {
      if (cfg.scaling_mode === "shared" && records.length > 0) {
        const u = records[0].unit ? ` ${records[0].unit}` : "";
        scalePill.textContent = `Shared ${PrismCore.formatMetricNumber(records[0].min, cfg.decimals, "")}–${PrismCore.formatMetricNumber(records[0].max, cfg.decimals, "")}${u}`;
        scalePill.dataset.hidden = "false";
      } else {
        scalePill.dataset.hidden = "true";
      }
    }

    const structureSig = JSON.stringify({
      orientation: cfg.orientation,
      labelLayout: cfg.label_layout,
      showIcon: cfg.show_icon,
      showName: cfg.show_name,
      showValue: cfg.show_value,
      items: records.map((r) => ({
        entityId: r.entityId,
        icon: r.icon,
        ticks: r.tickPcts.length,
        hasTarget: r.targetPct !== null,
        bipolar: r.useBipolar,
      })),
    });

    if (this._renderedStructureSig !== structureSig) {
      this._renderedStructureSig = structureSig;
      stage.innerHTML = "";
      for (const rec of records) {
        stage.appendChild(
          cfg.orientation === "vertical"
            ? this._buildVerticalBarDOM(rec, cfg)
            : this._buildHorizontalBarDOM(rec, cfg)
        );
      }
    }

    const barNodes = stage.querySelectorAll(".bar-item");
    records.forEach((rec, idx) => {
      const node = barNodes[idx];
      if (!node) return;

      node.style.setProperty("--bar-color", rec.fillColor);
      node.style.setProperty("--fill-start", `${rec.fillStartPct.toFixed(2)}%`);
      node.style.setProperty("--fill-size", `${rec.fillSizePct.toFixed(2)}%`);
      node.style.setProperty("--fill-end", `${rec.fillEndPct.toFixed(2)}%`);
      node.setAttribute("aria-label", `${rec.displayName}: ${rec.formattedValue}`);
      node.setAttribute("aria-valuemin", String(rec.min));
      node.setAttribute("aria-valuemax", String(rec.max));
      if (Number.isFinite(rec.numericValue)) {
        node.setAttribute("aria-valuenow", String(rec.numericValue));
      } else {
        node.removeAttribute("aria-valuenow");
      }

      for (const nameEl of node.querySelectorAll('[data-part="name"]')) {
        nameEl.textContent = cfg.show_name ? rec.displayName : "";
        nameEl.style.display = cfg.show_name ? "" : "none";
      }
      for (const valEl of node.querySelectorAll('[data-part="value"]')) {
        valEl.textContent = cfg.show_value ? rec.formattedValue : "";
        valEl.style.display = cfg.show_value ? "" : "none";
      }

      const tickEls = node.querySelectorAll('[data-part="tick"]');
      rec.tickPcts.forEach((pct, tIdx) => {
        const tEl = tickEls[tIdx];
        if (!tEl) return;
        if (cfg.orientation === "vertical") {
          tEl.style.bottom = `${pct.toFixed(2)}%`;
        } else {
          tEl.style.left = `${pct.toFixed(2)}%`;
        }
      });

      const targetEl = node.querySelector('[data-part="target"]');
      if (targetEl && rec.targetPct !== null) {
        if (cfg.orientation === "vertical") {
          targetEl.style.bottom = `${rec.targetPct.toFixed(2)}%`;
        } else {
          targetEl.style.left = `${rec.targetPct.toFixed(2)}%`;
        }
        targetEl.title = `Target: ${PrismCore.formatMetricNumber(rec.target, cfg.decimals, rec.unit)}`;
      }

      const zeroEl = node.querySelector('[data-part="zero"]');
      if (zeroEl && rec.useBipolar) {
        if (cfg.orientation === "vertical") {
          zeroEl.style.bottom = `${rec.zeroPct.toFixed(2)}%`;
        } else {
          zeroEl.style.left = `${rec.zeroPct.toFixed(2)}%`;
        }
      }
    });
  }

  _attachBarInteractivity(itemEl, entityId) {
    itemEl.setAttribute("role", "meter");
    const clickable = Boolean(entityId);
    itemEl.dataset.clickable = String(clickable);
    if (clickable) {
      itemEl.tabIndex = 0;
      itemEl.addEventListener("click", () => this._dispatchMoreInfo(entityId));
      itemEl.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          this._dispatchMoreInfo(entityId);
        }
      });
    }
  }

  _appendTrackMarkers(trackEl, rec) {
    for (let i = 0; i < rec.tickPcts.length; i += 1) {
      const tick = document.createElement("span");
      tick.className = "marker-tick";
      tick.dataset.part = "tick";
      trackEl.appendChild(tick);
    }
    if (rec.useBipolar) {
      const zero = document.createElement("span");
      zero.className = "marker-zero";
      zero.dataset.part = "zero";
      trackEl.appendChild(zero);
    }
    if (rec.targetPct !== null) {
      const target = document.createElement("span");
      target.className = "marker-target";
      target.dataset.part = "target";
      trackEl.appendChild(target);
    }
  }

  _buildHorizontalBarDOM(rec, cfg) {
    const item = document.createElement("div");
    item.className = "bar-item horizontal";
    item.dataset.labelLayout = cfg.label_layout || "inline";
    this._attachBarInteractivity(item, rec.entityId);

    const splitHeader = document.createElement("div");
    splitHeader.className = "split-header";
    const splitLeft = document.createElement("div");
    splitLeft.className = "split-left";
    if (cfg.show_icon) {
      const sIcon = document.createElement("span");
      sIcon.className = "split-icon";
      sIcon.appendChild(this._createIconNode(rec.icon));
      splitLeft.appendChild(sIcon);
    }
    const splitName = document.createElement("span");
    splitName.className = "split-name";
    splitName.dataset.part = "name";
    splitLeft.appendChild(splitName);

    const splitVal = document.createElement("span");
    splitVal.className = "split-value";
    splitVal.dataset.part = "value";
    splitHeader.append(splitLeft, splitVal);

    const track = document.createElement("div");
    track.className = "bar-track horizontal-track";

    const fill = document.createElement("div");
    fill.className = "bar-fill horizontal-fill";
    track.appendChild(fill);

    this._appendTrackMarkers(track, rec);

    for (const layerKind of ["base-layer", "on-fill-layer"]) {
      const layer = document.createElement("div");
      layer.className = `inline-layer ${layerKind}`;
      if (layerKind === "on-fill-layer") {
        layer.setAttribute("aria-hidden", "true");
      }

      const left = document.createElement("div");
      left.className = "inline-left";
      if (cfg.show_icon) {
        const badge = document.createElement("span");
        badge.className = "inline-icon-badge";
        badge.appendChild(this._createIconNode(rec.icon));
        left.appendChild(badge);
      }
      const nameSpan = document.createElement("span");
      nameSpan.className = "inline-name";
      nameSpan.dataset.part = "name";
      left.appendChild(nameSpan);

      const valSpan = document.createElement("span");
      valSpan.className = "inline-value";
      valSpan.dataset.part = "value";

      layer.append(left, valSpan);
      track.appendChild(layer);
    }

    item.append(splitHeader, track);
    return item;
  }

  _buildVerticalBarDOM(rec, cfg) {
    const item = document.createElement("div");
    item.className = "bar-item vertical";
    this._attachBarInteractivity(item, rec.entityId);

    const valTop = document.createElement("div");
    valTop.className = "vert-value";
    valTop.dataset.part = "value";

    const track = document.createElement("div");
    track.className = "bar-track vertical-track";

    const fill = document.createElement("div");
    fill.className = "bar-fill vertical-fill";
    track.appendChild(fill);

    this._appendTrackMarkers(track, rec);

    if (cfg.show_icon) {
      const iconPill = document.createElement("span");
      iconPill.className = "vert-icon-pill";
      iconPill.appendChild(this._createIconNode(rec.icon));
      track.appendChild(iconPill);
    }

    const nameBottom = document.createElement("div");
    nameBottom.className = "vert-name";
    nameBottom.dataset.part = "name";

    item.append(valTop, track, nameBottom);
    return item;
  }
}

class PrismMetricsCard extends PrismBarCard {
  static get cardTag() {
    return SUITE_TAG;
  }
}

/* -------------------------------------------------------------------------- */
/* Custom Element & Home Assistant Card Picker Registration                   */
/* -------------------------------------------------------------------------- */

if (!customElements.get(`${PRIMARY_CARD_TAG}-editor`)) {
  customElements.define(`${PRIMARY_CARD_TAG}-editor`, PrismBarEditor);
}

if (!customElements.get(PRIMARY_CARD_TAG)) {
  customElements.define(PRIMARY_CARD_TAG, PrismBarCard);
}

if (!customElements.get(`${SUITE_TAG}-editor`)) {
  customElements.define(`${SUITE_TAG}-editor`, PrismMetricsEditor);
}

if (!customElements.get(SUITE_TAG)) {
  customElements.define(SUITE_TAG, PrismMetricsCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === PRIMARY_CARD_TAG)) {
  window.customCards.push({
    type: PRIMARY_CARD_TAG,
    name: CARD_TITLE,
    description: CARD_DESCRIPTION,
    preview: true,
  });
}

if (typeof window !== "undefined") {
  window.__forgeHaLoggedCards = window.__forgeHaLoggedCards || new Set();
  if (!window.__forgeHaLoggedCards.has(SUITE_TAG)) {
    window.__forgeHaLoggedCards.add(SUITE_TAG);
    console.info(
      `%c ${SUITE_TITLE} (${PRIMARY_CARD_TAG}) %c v${CARD_VERSION} `,
      "background:#03a9f4;color:#ffffff;font-weight:700;padding:2px 6px;border-radius:4px 0 0 4px;",
      "background:#212121;color:#ffffff;font-weight:600;padding:2px 6px;border-radius:0 4px 4px 0;"
    );
  }
}
