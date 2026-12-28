// File generato da src/io/oecItem.ts di OpenWiring (esbuild): non modificarlo a mano.
// src/model/partDocKind.ts
var isWebDoc = (path) => /^https?:\/\//i.test(path);
var isAbsPath = (path) => /^(\/|[A-Za-z]:[\\/]|\\\\)/.test(path);
var fileName = (path) => path.split(/[\\/]/).pop() ?? path;
var DOC_KINDS = [
  { kind: "datasheet", label: "Scheda tecnica", folder: "Data Sheet" },
  { kind: "ce", label: "Dichiarazione CE", folder: "Dichiarazioni/CE" },
  { kind: "ul", label: "Dichiarazione UL", folder: "Dichiarazioni/UL" },
  { kind: "decl", label: "Altra dichiarazione", folder: "Dichiarazioni/Altre" },
  { kind: "manual", label: "Manuale", folder: "Manuali" },
  { kind: "other", label: "Altro documento", folder: "" }
];
function kindFromFolder(path) {
  const p = `/${path.replace(/\\/g, "/").toLowerCase()}`;
  for (const d of [...DOC_KINDS].sort((a, b) => b.folder.length - a.folder.length)) {
    if (!d.folder) continue;
    const f = `/${d.folder.toLowerCase()}/`;
    if (isAbsPath(path) ? p.includes(`/documenti${f}`) : p.startsWith(f)) return d.kind;
  }
  return void 0;
}
function kindFromName(text) {
  const w = ` ${text.toLowerCase().replace(/\.pdf$/, "").replace(/[^a-z0-9àèéìòù]+/g, " ")} `;
  const has = (re) => re.test(w);
  if (has(/ (ul|cul|ulus|culus|csa|ul508a?|ul 508a?|ul listed|ul recognized) /)) return "ul";
  if (has(/ (ce|ue|eu|doc|dop|konformitätserklärung|konformitatserklarung|konformit\w*|conformit\w*|declaration of conformity|dichiarazione di conformit\w*) /)) return "ce";
  if (has(/ (rohs|reach|atex|iecex|ukca|ccc|eac|weee|dichiarazione|declaration|erklärung|erklarung|certificat\w*|zertifikat) /)) return "decl";
  if (has(/ (manual\w*|handbuch|istruzion\w*|instructions?|anleitung|bedienungsanleitung|betriebsanleitung|guida|guide|montageanleitung) /)) return "manual";
  if (has(/ (datasheet|data sheet|datenblatt|scheda tecnica|scheda|technical data|technische daten) /)) return "datasheet";
  return void 0;
}
var docKind = (doc) => doc.kind ?? kindFromFolder(doc.path) ?? kindFromName(`${doc.name} ${fileName(doc.path)}`) ?? "datasheet";

// src/io/oecItem.ts
var FN_NAMES = {
  Coil: "Bobina",
  No: "Contatto NA",
  Nc: "Contatto NC",
  Changeover: "Contatto in scambio",
  PushbuttonNo: "Pulsante NA",
  PushbuttonNc: "Pulsante NC",
  MainContact: "Contatto di potenza",
  MainContacts3: "Contatto di potenza",
  MainContacts4: "Contatto di potenza",
  Breaker1: "Polo interruttore",
  Breaker2: "Polo interruttore",
  Breaker3: "Polo interruttore",
  Breaker4: "Polo interruttore",
  MotorProtection: "Polo salvamotore",
  Overload: "Polo rel\xE8 termico",
  Fuse: "Fusibile",
  Fuse3: "Fusibile",
  Disconnector3: "Polo sezionatore",
  Disconnector4: "Polo sezionatore",
  ResidualCurrent: "Polo differenziale",
  SurgeProtection: "Scaricatore di sovratensione",
  PowerSupply: "Alimentatore",
  Signal: "Segnalazione",
  SocketOutlet: "Presa",
  PlcInput: "Ingresso PLC",
  PlcOutput: "Uscita PLC",
  PlcAnalogInput: "Ingresso analogico",
  PlcAnalogOutput: "Uscita analogica",
  Meter: "Contatore di energia",
  CurrentTransformer: "Trasformatore di corrente",
  PvGenerator: "Generatore fotovoltaico",
  Battery: "Batteria",
  FluidComponent: "Componente fluidico",
  Generic: "Funzione generica",
  Terminal: "Morsetto"
};
var POLE_KINDS = /^(MainContacts\d|Breaker\d|MotorProtection|Overload|Fuse\d|Disconnector\d|ResidualCurrent)$/;
var ORDER = "number type_number order_number manufacturer supplier description note descriptions? notes? top_group group subgroup identifier erp_number? pdm_number? price currency price_unit prices? pack_quantity quantity_unit voltage current power tech_data certificates datasheet links? width height depth weight mounting mounting_data? functions symbol? plan_symbol? source_data? eplan_macro? eplan_variants? native_macro? picture? accessories required_accessories? accessory_list? accessory? accessory_mount? fits? components? model_2d? model_3d? photometry? connection_points? catalog? lifecycle? successor? variant_of? variant? variant_rule? attachments? revision? modified? portal_id? licence? drive_device_type?".split(" ");
var KEYS = ORDER.map((k) => k.replace("?", ""));
var OPTIONAL = new Set(ORDER.filter((k) => k.endsWith("?")).map((k) => k.slice(0, -1)));
var MAPPED = /* @__PURE__ */ new Set([
  "number",
  "type_number",
  "order_number",
  "manufacturer",
  "supplier",
  "description",
  "note",
  "descriptions",
  "notes",
  "top_group",
  "group",
  "subgroup",
  "identifier",
  "price",
  "currency",
  "price_unit",
  "pack_quantity",
  "quantity_unit",
  "voltage",
  "current",
  "power",
  "tech_data",
  "certificates",
  "datasheet",
  "width",
  "height",
  "depth",
  "weight",
  "mounting",
  "mounting_data",
  "functions",
  "accessories",
  "accessory",
  "accessory_mount",
  "fits",
  "connection_points",
  "licence",
  "picture"
]);
var SERVER_ONLY = /* @__PURE__ */ new Set(["catalog", "revision", "modified", "portal_id", "attachments"]);
var FN_KEYS = ["kind", "pins", "description"];
var str = (v) => typeof v === "string" ? v : "";
var t = (v) => typeof v === "string" && v.trim() ? v.trim() : void 0;
var pos = (v) => typeof v === "number" && Number.isFinite(v) && v > 0 ? v : void 0;
var nonEmpty = (v) => !(v === void 0 || v === null || v === "" || v === 0 || v === false || Array.isArray(v) && !v.length || typeof v === "object" && !Array.isArray(v) && !Object.keys(v).length);
var linkKind = (k) => k === "Manual" ? "manual" : k === "Datasheet" ? "datasheet" : "other";
var LINK_NAMES = { ProductPage: "Pagina del prodotto", Downloads: "Download", Datasheet: "Scheda tecnica", Manual: "Manuale" };
function templatesOf(fns) {
  const out = [];
  fns.forEach((f, i) => {
    const kind = str(f.kind) || "Generic";
    const pins = str(f.pins).split(/\s+/).filter(Boolean);
    const own = str(f.description);
    const description = own || FN_NAMES[kind] || kind;
    const extra = Object.fromEntries(Object.entries(f).filter(([k, v]) => !FN_KEYS.includes(k) && typeof v === "string" && v));
    const base = { kind, oecFn: i, ...Object.keys(extra).length ? { oec: extra } : {} };
    if (POLE_KINDS.test(kind) && pins.length >= 4 && pins.length % 2 === 0) {
      const n = pins.length / 2;
      for (let j = 0; j < n; j++) out.push({ pos: out.length + 1, description, connections: [pins[j], pins[j + n]], ...base });
      return;
    }
    const category = kind === "No" || kind === "PushbuttonNo" ? "201" : kind === "Nc" || kind === "PushbuttonNc" ? "202" : void 0;
    out.push({ pos: out.length + 1, description, connections: pins, ...category ? { category } : {}, ...base });
  });
  return out;
}
function oecFunctionsOf(ts, fallback) {
  const out = [];
  for (let i = 0; i < ts.length; ) {
    const f = ts[i];
    if (!f.kind) {
      const run2 = [];
      while (i < ts.length && !ts[i].kind) run2.push(ts[i++]);
      out.push(...fallback(run2));
      continue;
    }
    const run = [f];
    i++;
    if (f.oecFn !== void 0) while (i < ts.length && ts[i].kind === f.kind && ts[i].oecFn === f.oecFn) run.push(ts[i++]);
    const pins = run.length > 1 && run.every((r) => r.connections.length === 2) ? [...run.map((r) => r.connections[0]), ...run.map((r) => r.connections[1])] : run.flatMap((r) => r.connections);
    const d = f.description.trim();
    out.push({ kind: f.kind, pins: pins.join(" "), description: d === (FN_NAMES[f.kind] ?? f.kind) ? "" : d, ...f.oec ?? {} });
  }
  return out;
}
function partFromOecItem(item, o = {}) {
  const lang = o.lang ?? "it";
  const extra = {};
  for (const [k, v] of Object.entries(item)) if (!MAPPED.has(k) && v !== void 0) extra[k] = v;
  const descriptions = { ...item.descriptions ?? {} };
  const description = str(item.description);
  if (description) descriptions.en = description;
  const notes = item.notes ?? {};
  const md = { ...item.mounting_data ?? {} };
  const fns = Array.isArray(item.functions) ? item.functions : [];
  const tech = str(item.tech_data);
  const docs = [];
  const sheet = str(item.datasheet);
  if (sheet) docs.push({ name: "Scheda tecnica", path: sheet, kind: "datasheet", oec: "datasheet" });
  for (const l of Array.isArray(item.links) ? item.links : [])
    if (l.url && /^https?:\/\//i.test(l.url)) docs.push({ name: l.title || LINK_NAMES[l.kind ?? ""] || l.kind || "Collegamento", path: l.url, oec: "link", kind: linkKind(l.kind) });
  const fill = (url) => url.replace(/\{(order_number|type_number|number)\}/g, (_m, k) => encodeURIComponent(str(item[k]) || str(item.type_number) || str(item.number)));
  for (const l of o.catalogLinks ?? []) {
    if (!l.url || !/^https?:\/\//i.test(l.url) || /\{order_number\}/.test(l.url) && !str(item.order_number)) continue;
    docs.push({ name: l.title || LINK_NAMES[l.kind ?? ""] || l.kind || "Collegamento", path: fill(l.url), oec: "catalog", kind: linkKind(l.kind) });
  }
  const list = (v) => Array.isArray(v) && v.length ? v.slice() : void 0;
  const picture = str(item.picture);
  const p = {
    partNr: str(item.number),
    typeNr: t(item.type_number),
    orderNr: t(item.order_number),
    manufacturer: t(item.manufacturer) ?? o.maker,
    supplier: t(item.supplier),
    descr1: (descriptions[lang] ?? description) || void 0,
    ...Object.keys(descriptions).length ? { descriptions } : {},
    note: str(item.note) || void 0,
    ...Object.keys(notes).length ? { notes: { ...notes } } : {},
    topGroup: t(item.top_group),
    productGroup: t(item.group),
    subGroup: t(item.subgroup),
    identifier: t(item.identifier),
    price: pos(item.price),
    currency: t(item.currency),
    priceUnit: pos(item.price_unit),
    packQty: pos(item.pack_quantity),
    qtyUnit: t(item.quantity_unit),
    voltage: t(item.voltage),
    current: t(item.current),
    power: t(item.power),
    techData: tech || void 0,
    certificates: t(item.certificates),
    width: pos(item.width),
    height: pos(item.height),
    depth: pos(item.depth),
    weight: pos(item.weight),
    mounting: t(item.mounting),
    ...Object.keys(md).length ? { mountingData: md } : {},
    ...pos(md.power_loss) ? { powerLoss: md.power_loss } : {},
    functionTemplates: templatesOf(fns),
    // Morsetto: piani dalla riga «Levels: N» dei dati tecnici
    ...fns.some((f) => f.kind === "Terminal") ? { terminal: { levels: Math.min(3, Number(/^Levels:\s*(\d)/m.exec(tech)?.[1]) || 1) } } : {},
    accessories: list(item.accessories),
    fits: list(item.fits),
    ...item.accessory ? { accessory: true, accessoryMount: str(item.accessory_mount) || void 0 } : {},
    ...Array.isArray(item.connection_points) && item.connection_points.length ? { connectionPoints: item.connection_points } : {},
    license: t(item.licence),
    .../^[A-Za-z0-9+/=\s]{40,}$/.test(picture) ? { picture: `data:image/jpeg;base64,${picture.replace(/\s+/g, "")}` } : {},
    docs,
    ...Object.keys(extra).length ? { oecExtra: extra } : {},
    attrs: o.source ? { Fonte: o.source } : {},
    source: o.source
  };
  for (const k of Object.keys(p)) if (p[k] === void 0) delete p[k];
  return p;
}
var clean = (s) => (s ?? "").trim();
var num = (v) => typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0;
var yes = (s) => /^(sì|si|yes|true)$/i.test(clean(s));
var listOf = (s) => (s ?? "").split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean);
function oecFieldsOf(p) {
  const a = p.attrs ?? {};
  const legacyTech = clean(a["Dati tecnici"]);
  let note = clean(p.note);
  if (!p.techData && legacyTech && note.startsWith(legacyTech)) note = note.slice(legacyTech.length).trim();
  return {
    english: clean(p.descriptions?.en) || clean(a["OpenECraft descrizione"]),
    group: clean(a["OpenECraft gruppo"]) || clean(p.productGroup),
    identifier: clean(p.identifier ?? a["Lettera di sigla"]),
    techData: clean(p.techData ?? legacyTech),
    mounting: clean(p.mounting ?? a["Montaggio"]),
    accessories: p.accessories ?? listOf(a["Accessori"]),
    accessory: p.accessory ?? yes(a["Accessorio"]),
    accessoryMount: clean(p.accessoryMount ?? a["Montaggio accessorio"]),
    jumper: /^Jumper:\s*(\S+)/m.exec(clean(p.techData ?? legacyTech))?.[1] ?? clean(a["Ponticello"]),
    note
  };
}
var LEGACY_ATTRS = ["Lettera di sigla", "Dati tecnici", "Montaggio", "Accessori", "Accessorio", "Montaggio accessorio", "Ponticello", "OpenECraft descrizione", "OpenECraft gruppo", "Gruppo"];
var plainFunctions = (run) => run.filter((f) => f.connections.length).map((f) => ({ kind: "Generic", pins: f.connections.join(" "), description: f.description.trim() }));
function oecItemFromPart(p, o = {}) {
  const lang = o.lang ?? "it";
  const f = oecFieldsOf(p);
  const extra = p.oecExtra ?? {};
  const descr1 = clean(p.descr1);
  const description = lang === "en" ? descr1 || f.english : f.english || descr1 || clean(p.descr2) || clean(p.typeNr);
  const descriptions = { ...p.descriptions ?? {} };
  delete descriptions.en;
  if (lang !== "en" && descr1 && descr1 !== description) descriptions[lang] = descr1;
  const web = (p.docs ?? []).filter((d) => isWebDoc(d.path) && d.oec !== "catalog");
  const sheet = web.find((d) => d.oec === "datasheet") ?? web.find((d) => !d.oec && docKind(d) === "datasheet") ?? web.find((d) => !d.oec);
  const ownLinks = web.filter((d) => d !== sheet && !d.oec).map((d) => ({ kind: docKind(d) === "manual" ? "Manual" : "ProductPage", url: d.path, title: d.name }));
  const links = [...extra.links ?? [], ...ownLinks];
  const md = { ...p.mountingData ?? {} };
  if (num(p.powerLoss)) md.power_loss = p.powerLoss;
  else delete md.power_loss;
  const functions = oecFunctionsOf(p.functionTemplates, o.functions ?? plainFunctions);
  if (p.terminal && !functions.length) for (let i = 0; i < p.terminal.levels; i++) functions.push({ kind: "Terminal", pins: p.terminal.levels > 1 ? `${2 * i + 1} ${2 * i + 2}` : "1 2", description: "" });
  const sorted = (m) => Object.fromEntries(Object.keys(m).sort().filter((k) => m[k]).map((k) => [k, m[k]]));
  const jpeg = /^data:image\/jpeg;base64,(.+)$/.exec(p.picture ?? "")?.[1];
  const values = {
    ...extra,
    number: p.partNr.trim(),
    type_number: clean(p.typeNr),
    order_number: clean(p.orderNr),
    manufacturer: clean(p.manufacturer),
    supplier: clean(p.supplier),
    description,
    note: f.note,
    descriptions: sorted(descriptions),
    notes: sorted(p.notes ?? {}),
    top_group: clean(p.topGroup) || "Electrical",
    group: f.group,
    subgroup: clean(p.subGroup),
    identifier: f.identifier,
    price: num(p.price),
    currency: clean(p.currency) || "EUR",
    price_unit: p.priceUnit && p.priceUnit > 0 ? Math.round(p.priceUnit) : 1,
    pack_quantity: p.packQty && p.packQty > 0 ? Math.round(p.packQty) : 1,
    quantity_unit: clean(p.qtyUnit) || "pcs",
    voltage: clean(p.voltage),
    current: clean(p.current),
    power: clean(p.power),
    tech_data: f.techData,
    certificates: clean(p.certificates),
    datasheet: sheet?.path ?? "",
    links,
    width: num(p.width),
    height: num(p.height),
    depth: num(p.depth),
    weight: num(p.weight),
    mounting: f.mounting,
    mounting_data: md,
    functions,
    ...o.picture && jpeg ? { picture: jpeg } : {},
    accessories: f.accessories,
    accessory: f.accessory,
    accessory_mount: f.accessory ? f.accessoryMount : "",
    fits: p.fits ?? [],
    ...p.kit?.length && !extra.components ? { components: p.kit.map((k) => ({ number: k.partNr, quantity: k.qty ?? 1 })) } : {},
    connection_points: p.connectionPoints ?? [],
    licence: clean(p.license) || o.licence || ""
  };
  return orderItem(values);
}
function orderItem(values) {
  const out = {};
  for (const k of KEYS) {
    if (SERVER_ONLY.has(k) || !(k in values)) continue;
    const v = values[k];
    if (OPTIONAL.has(k) && !nonEmpty(v)) continue;
    out[k] = v;
  }
  for (const [k, v] of Object.entries(values)) if (!(k in out) && !SERVER_ONLY.has(k) && !KEYS.includes(k) && v !== void 0) out[k] = v;
  return out;
}
export {
  FN_NAMES,
  LEGACY_ATTRS,
  POLE_KINDS,
  oecFieldsOf,
  oecFunctionsOf,
  oecItemFromPart,
  orderItem,
  partFromOecItem,
  templatesOf
};
