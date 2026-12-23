// File generato da src/io/openecraftSymbolsCore.ts di OpenWiring (esbuild): non modificarlo a mano.
function isOpenEcraftSymbol(d) {
  const x = d;
  return !!x && x.kind === "symbol" && !!x.item && Array.isArray(x.item.prims) && Array.isArray(x.item.pins) && typeof x.item.name === "string";
}
const BY_KIND = {
  Coil: "bobina",
  No: "contatto-na",
  SwitchNo: "contatto-na",
  Nc: "contatto-nc",
  SwitchNc: "contatto-nc",
  PushbuttonNo: "pulsante-na",
  PushbuttonNc: "pulsante-nc",
  Changeover: "contatto-scambio",
  NoOnDelay: "contatto-temporizzato",
  NcOnDelay: "contatto-temporizzato",
  NoOffDelay: "contatto-temporizzato",
  NcOffDelay: "contatto-temporizzato",
  MainContact: "contatti-potenza",
  MainContacts3: "contatti-potenza",
  MainContacts4: "contatti-potenza",
  Disconnector3: "sezionatore",
  Disconnector4: "sezionatore",
  Fuse: "fusibile",
  Fuse3: "fusibile",
  Breaker1: "magnetotermico",
  Breaker2: "magnetotermico",
  Breaker3: "magnetotermico",
  Breaker4: "magnetotermico",
  ResidualCurrent: "differenziale",
  MotorProtection: "salvamotore",
  Overload: "rele-termico",
  SurgeProtection: "scaricatore",
  Motor3: "motore-3f",
  Motor1: "motore-1f",
  MotorDc: "motore-dc",
  Brake: "freno",
  FrequencyConverter: "inverter",
  SoftStarter: "soft-starter",
  Heater: "resistenza",
  SocketOutlet: "presa",
  Signal: "lampada-spia",
  Meter: "strumento",
  PowerSupply: "alimentatore",
  Transformer: "trasformatore-1f",
  CurrentTransformer: "trasformatore-corrente",
  Battery: "batteria",
  PvGenerator: "fotovoltaico",
  Terminal: "morsetto",
  PlcInput: "plc-di",
  PlcOutput: "plc-do",
  PlcAnalogInput: "plc-ai",
  PlcAnalogOutput: "plc-ao",
  Valve: "valvola",
  DirectionalValve: "valvola",
  Cylinder: "cilindro",
  Pump: "pompa",
  FluidComponent: "pneumatica",
  PlugPin: "connettore",
  Sensor: "sensore",
  SensorNc: "sensore",
  Transmitter: "sensore",
  Thermistor: "sonda-temperatura"
};
const BY_CLASS = {
  luminaire: "illuminazione",
  signal_lamp: "lampada-spia",
  acoustic_signal: "cicalino",
  resistor: "resistore",
  capacitor: "condensatore",
  diode: "diodo",
  rectifier: "raddrizzatore",
  fan: "ventilatore",
  inductor: "induttore",
  solenoid: "elettromagnete",
  temperature_sensor: "sonda-temperatura",
  pressure_sensor: "pressostato",
  level_sensor: "livello",
  flow_sensor: "flussostato",
  position_switch: "finecorsa",
  plug: "connettore",
  terminal: "morsetto",
  meter: "strumento",
  converter: "convertitore",
  smoke_detector: "rilevatore",
  semiconductor_switch: "rele-statico",
  signal_outlet: "presa",
  motor: "motore",
  transformer: "trasformatore-1f",
  fuse: "fusibile",
  relay: "rele",
  contactor: "contattore",
  manual_switch: "interruttore-comando",
  circuit_breaker: "magnetotermico",
  miniature_circuit_breaker: "magnetotermico",
  overload_relay: "rele-termico",
  motor_protection: "salvamotore",
  disconnector: "sezionatore",
  residual_current_device: "differenziale",
  surge_protection: "scaricatore",
  power_supply: "alimentatore",
  battery: "batteria",
  pv_generator: "fotovoltaico",
  heater: "resistenza",
  frequency_converter: "inverter",
  soft_starter: "soft-starter",
  brake: "freno",
  valve: "valvola",
  current_transformer: "trasformatore-corrente",
  optocoupler: "semiconduttore",
  plc: "plc-modulo"
};
const SPECIFIC = /* @__PURE__ */ new Set(["position_switch", "temperature_sensor", "pressure_sensor", "level_sensor", "flow_sensor", "smoke_detector"]);
function specificFunction(cls, name) {
  if (cls && SPECIFIC.has(cls)) return BY_CLASS[cls];
  if (cls !== "manual_switch") return void 0;
  const n = name.toLowerCase();
  if (/key/.test(n)) return "selettore-chiave";
  if (/selector/.test(n)) return "selettore";
  if (/cam/.test(n)) return "commutatore-camme";
  if (/foot|pedal/.test(n)) return "pedale";
  if (/emergency/.test(n)) return "emergenza";
  if (/push|button/.test(n)) return /\bnc\b|break/.test(n) ? "pulsante-nc" : /\bno\b|make/.test(n) ? "pulsante-na" : "pulsante";
  return "interruttore-comando";
}
const OEC_CATEGORIES = {
  switches: "Interruttori e selettori",
  loads: "Carichi",
  protection: "Protezioni",
  installation: "Impianti civili",
  contacts: "Contatti",
  measuring: "Misure",
  coils: "Bobine",
  fluid: "Fluidica",
  power: "Potenza",
  sensors: "Sensori",
  single_line: "Unifilare",
  process: "Processo",
  potentials: "Potenziali",
  semiconductors: "Semiconduttori",
  passive: "Componenti passivi",
  black_box: "Scatole nere",
  terminals: "Morsetti",
  plc: "PLC",
  plugs: "Spine e prese"
};
const OEC_STANDARDS = { iec: "IEC", nfpa: "NFPA", general: "Generali", ch: "Svizzera" };
const WITH_AUX = /^(Coil|Breaker\d|MotorProtection|Overload|ResidualCurrent|Disconnector\d|MainContacts\d|MainContact)$/;
const AUX = {
  No: { contact: "NO" },
  Nc: { contact: "NC" },
  Changeover: { contact: "CO" },
  MainNo: { contact: "power" },
  NoOnDelay: { contact: "NO", timed: true },
  NcOnDelay: { contact: "NC", timed: true },
  NoOffDelay: { contact: "NO", timed: true },
  NcOffDelay: { contact: "NC", timed: true }
};
const r = (n) => Math.round(n * 1e3) / 1e3;
const anchorOf = (a) => a === "Left" ? "start" : a === "Right" ? "end" : "middle";
const baseline = (y, size) => r(y + size * 0.35);
function evalWhen(expr, values) {
  return expr.split(/\s+or\s+/).some((alt) => alt.split(/\s+and\s+/).every((term) => {
    const neg = /^not\s+/.test(term.trim());
    const t = term.trim().replace(/^not\s+/, "");
    const m = /^(\w+)\s*(=|!=)\s*(\S+)$/.exec(t);
    const v = m ? m[2] === "=" ? values[m[1]] === m[3] : values[m[1]] !== m[3] : ["true", "1", "yes"].includes((values[t] ?? "").toLowerCase());
    return neg ? !v : v;
  }));
}
function primOf(p, values, out, tag) {
  if (p.Line) out.push({ t: "line", x1: r(p.Line.a.x), y1: r(p.Line.a.y), x2: r(p.Line.b.x), y2: r(p.Line.b.y), ...p.Line.dashed ? { dash: true } : {} });
  else if (p.Circle) out.push({ t: "circle", cx: r(p.Circle.c.x), cy: r(p.Circle.c.y), r: r(p.Circle.r), ...p.Circle.fill ? { fill: true } : {} });
  else if (p.Poly && p.Poly.pts.length >= 2) out.push({ t: "poly", pts: p.Poly.pts.map((q) => ({ x: r(q.x), y: r(q.y) })), ...p.Poly.closed ? { closed: true } : {}, ...p.Poly.fill ? { fill: true } : {} });
  else if (p.Text && p.Text.text) {
    const size = p.Text.size ?? 2.5;
    out.push({ t: "text", x: r(p.Text.pos.x), y: baseline(p.Text.pos.y, size), s: p.Text.text, size, anchor: anchorOf(p.Text.anchor) });
  } else if (p.Field?.kind === "Tag" && !tag.pos) {
    tag.pos = { x: r(p.Field.pos.x), y: baseline(p.Field.pos.y, p.Field.size ?? 2.5) };
    tag.anchor = anchorOf(p.Field.anchor);
  } else if (p.When && evalWhen(p.When.when, values)) primOf(p.When.draw, values, out, tag);
}
function pinDir(p, b) {
  const d = [[p.y - b.y0, "up"], [b.y1 - p.y, "down"], [p.x - b.x0, "left"], [b.x1 - p.x, "right"]];
  return d.sort((a, c) => a[0] - c[0])[0][1];
}
function bounds(prims, pins) {
  const xs = [], ys = [];
  const add = (x, y) => {
    xs.push(x);
    ys.push(y);
  };
  for (const p of prims) {
    if (p.t === "line") {
      add(p.x1, p.y1);
      add(p.x2, p.y2);
    } else if (p.t === "circle") {
      add(p.cx - p.r, p.cy - p.r);
      add(p.cx + p.r, p.cy + p.r);
    } else if (p.t === "poly") for (const q of p.pts) add(q.x, q.y);
  }
  for (const q of pins) add(q.x, q.y);
  if (!xs.length) add(0, 0);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}
function symbolFromOpenEcraft(f, source = "OpenECraft (MIT o Apache-2.0)", guess = () => "altro") {
  const it = f.item;
  const std = f.standard ?? "general";
  const values = Object.fromEntries((it.inputs ?? []).map((i) => [i.name, String(i.default ?? "")]));
  const prims = [];
  const tag = {};
  for (const p of it.prims) primOf(p, values, prims, tag);
  const pts = it.pins.map((p) => ({ x: r(p.pos.x), y: r(p.pos.y) }));
  const b = bounds(prims, pts);
  const pins = it.pins.map((p, i) => ({ id: String(i + 1), x: pts[i].x, y: pts[i].y, dir: pinDir(pts[i], b), label: p.label ?? "" }));
  const fn = it.func;
  const aux = typeof fn === "object" && fn?.Aux ? AUX[fn.Aux] : void 0;
  const role = aux ? "aux" : fn === "Terminal" ? "terminal" : fn === "Potential" ? "potential" : fn === "Interruption" ? "link" : typeof fn === "object" && fn?.Main !== void 0 && WITH_AUX.test(it.function_kind ?? "") ? "main" : "single";
  const cat = OEC_CATEGORIES[it.category ?? ""] ?? "Varie";
  const sym = {
    id: `oec:${std}:${it.key ?? f.key ?? it.name}`,
    name: it.name,
    category: `OpenECraft / ${OEC_STANDARDS[std] ?? std} / ${cat}`,
    letter: it.letter ?? "",
    role,
    prims,
    pins,
    ...aux ? { contact: aux.contact, ...aux.timed ? { timed: true } : {} } : {},
    ...tag.pos ? { tagPos: tag.pos, ...tag.anchor ? { tagAnchor: tag.anchor } : {} } : {},
    source
  };
  const func = specificFunction(it.class, it.name) ?? BY_KIND[it.function_kind ?? ""] ?? BY_CLASS[it.class ?? ""];
  sym.func = func ?? guess(sym);
  return sym;
}
export {
  OEC_CATEGORIES,
  OEC_STANDARDS,
  evalWhen,
  isOpenEcraftSymbol,
  symbolFromOpenEcraft
};
