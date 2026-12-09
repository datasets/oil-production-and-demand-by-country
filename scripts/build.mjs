// Build data/*.csv from archive/jodi-selected-rows.csv.gz (written by scripts/fetch.mjs).
//   node scripts/build.mjs
// Stops (exit 1, nothing written) if a check fails.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const fail = (m) => { console.error("BUILD FAILED: " + m); process.exit(1); };

const ISO3 = Object.fromEntries(`AE ARE,AL ALB,AM ARM,AO AGO,AR ARG,AT AUT,AU AUS,AZ AZE,BB BRB,BD BGD,BE BEL,BG BGR,BH BHR,BM BMU,BN BRN,BO BOL,BR BRA,BY BLR,BZ BLZ,CA CAN,CH CHE,CL CHL,CN CHN,CO COL,CR CRI,CU CUB,CY CYP,CZ CZE,DE DEU,DK DNK,DO DOM,DZ DZA,EC ECU,EE EST,EG EGY,ES ESP,FI FIN,FR FRA,GA GAB,GB GBR,GD GRD,GE GEO,GM GMB,GQ GNQ,GR GRC,GT GTM,GY GUY,HK HKG,HN HND,HR HRV,HT HTI,HU HUN,ID IDN,IE IRL,IN IND,IQ IRQ,IR IRN,IS ISL,IT ITA,JM JAM,JP JPN,KR KOR,KW KWT,KZ KAZ,LT LTU,LU LUX,LV LVA,LY LBY,MA MAR,MD MDA,MK MKD,MM MMR,MT MLT,MU MUS,MX MEX,MY MYS,NE NER,NG NGA,NI NIC,NL NLD,NO NOR,NP NPL,NZ NZL,OM OMN,PA PAN,PE PER,PG PNG,PH PHL,PL POL,PT PRT,PY PRY,QA QAT,RO ROU,RS SRB,RU RUS,SA SAU,SD SDN,SE SWE,SG SGP,SI SVN,SK SVK,SR SUR,SV SLV,SY SYR,SZ SWZ,TH THA,TJ TJK,TN TUN,TR TUR,TT TTO,TW TWN,UA UKR,US USA,UY URY,VE VEN,VN VNM,YE YEM,ZA ZAF`.split(",").map((s) => s.split(" ")));
const NAME_OVERRIDE = { HK: "Hong Kong", MM: "Myanmar", TR: "Turkey", TT: "Trinidad and Tobago", KR: "South Korea", BN: "Brunei", CZ: "Czechia", MK: "North Macedonia", SZ: "Eswatini", TW: "Taiwan" };
const dn = new Intl.DisplayNames(["en"], { type: "region" });
const nameOf = (c) => NAME_OVERRIDE[c] ?? dn.of(c);

// Countries that report oil demand in every month from 2002-01 to 2026-08 (found 9 Dec 2026 from the 2026-09 release).
// A fixed list, so the panel total is comparable month to month; the month is left blank if a member is missing.
const PANEL = ["AT", "AU", "AZ", "BE", "BN", "CA", "CH", "CL", "CZ", "DE", "DK", "EE", "ES", "FI", "FR", "GB", "GR", "HK", "HU", "IE", "IS", "IT", "JP", "KR", "LU", "LV", "MX", "NL", "NO", "NZ", "PL", "PT", "SA", "SE", "SI", "SK", "TH", "TR", "TW", "US"];

const SERIES = {
  "CRUDEOIL,INDPROD,KBD": "crude_production_kbd",
  "CRUDEOIL,REFINOBS,KBD": "refinery_intake_kbd",
  "TOTPRODS,TOTDEMO,KBD": "products_demand_kbd",
  "CRUDEOIL,CLOSTLV,KBBL": "crude_stocks_kb",
  "TOTPRODS,CLOSTLV,KBBL": "product_stocks_kb",
};
const COLS = Object.values(SERIES);

const lines = gunzipSync(readFileSync(join(ROOT, "archive", "jodi-selected-rows.csv.gz"))).toString("utf8").split("\n").filter(Boolean);
if (lines[0] !== "REF_AREA,TIME_PERIOD,ENERGY_PRODUCT,FLOW_BREAKDOWN,UNIT_MEASURE,OBS_VALUE,ASSESSMENT_CODE") fail("unexpected archive header");
const cells = new Map(); // "CC|YYYY-MM" -> {col: number}
const flags = new Map();
const seen = new Set();
for (const l of lines.slice(1)) {
  const [cc, per, prod, flow, unit, val] = l.split(",");
  const col = SERIES[`${prod},${flow},${unit}`];
  if (!col) fail("row outside the selection: " + l);
  if (!/^[A-Z]{2}$/.test(cc) || !/^\d{4}-\d\d$/.test(per)) fail("bad key: " + l);
  const k = `${cc}|${per}|${col}`;
  if (seen.has(k)) fail("duplicate " + k);
  seen.add(k);
  if (!/^-?\d+(\.\d+)?$/.test(val)) { flags.set(val, (flags.get(val) ?? 0) + 1); continue; } // x, -, N/A: not a number, left blank
  const n = Number(val);
  const kk = `${cc}|${per}`;
  if (!cells.has(kk)) cells.set(kk, {});
  cells.get(kk)[col] = n;
}
console.log("Non-numeric OBS_VALUE codes left blank:", Object.fromEntries(flags));

const fmt = (n) => (n === undefined ? "" : String(Math.round(n * 1e4) / 1e4));
const keys = [...cells.keys()].sort();
const rows = [];
const negatives = [];
const countries = new Map();
for (const k of keys) {
  const [cc, per] = k.split("|");
  const v = cells.get(k);
  if (!COLS.some((c) => v[c] !== undefined)) continue;
    for (const c of COLS) {
    if (v[c] === undefined) continue;
    if (v[c] > 2e6) fail(`implausible ${c} ${v[c]} for ${cc} ${per}`);
    if (v[c] < 0) { negatives.push(`${cc} ${per} ${c} ${v[c]}`); delete v[c]; } // a negative flow or stock is a reporting error: left blank
  }
  if (!COLS.some((c) => v[c] !== undefined)) continue;
  if (v.crude_production_kbd > 20000) fail(`crude production above 20 mb/d for ${cc} ${per}`);
  if (!ISO3[cc]) console.warn(`NOTE: no ISO3 for ${cc}; add it to ISO3 in scripts/build.mjs`);
  rows.push([cc, ISO3[cc] ?? "", nameOf(cc), per + "-01", ...COLS.map((c) => fmt(v[c]))]);
  if (!countries.has(cc)) countries.set(cc, { first: per, last: per, p: [], d: [] });
  const c = countries.get(cc);
  c.last = per;
  if (v.crude_production_kbd !== undefined) c.p.push(per);
  if (v.products_demand_kbd !== undefined) c.d.push(per);
}
rows.sort((a, b) => a[2].localeCompare(b[2]) || a[3].localeCompare(b[3]));
const esc = (s) => (/[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s);
const toCsv = (head, rs) => [head.join(","), ...rs.map((r) => r.map((x) => esc(String(x))).join(","))].join("\n") + "\n";
mkdirSync(join(ROOT, "data"), { recursive: true });
writeFileSync(join(ROOT, "data", "oil-by-country-monthly.csv"), toCsv(["country_code", "iso3", "country", "date", ...COLS], rows));

// countries.csv
const crows = [...countries.entries()].map(([cc, c]) => [cc, ISO3[cc] ?? "", nameOf(cc), c.first + "-01", c.last + "-01", c.p.length ? c.p[0] + "-01" : "", c.p.length ? c.p.at(-1) + "-01" : "", c.d.length ? c.d[0] + "-01" : "", c.d.length ? c.d.at(-1) + "-01" : ""]).sort((a, b) => a[2].localeCompare(b[2]));
writeFileSync(join(ROOT, "data", "countries.csv"), toCsv(["country_code", "iso3", "country", "first_month", "last_month", "crude_production_first", "crude_production_last", "demand_first", "demand_last"], crows));

console.log(`Negative values left blank: ${negatives.length}`, negatives.slice(0, 20));

// Fixed-panel demand total
const months = [...new Set(keys.map((k) => k.split("|")[1]))].sort();
const prow = [];
let complete = 0, early = 0;
for (const m of months) {
  let sum = 0, n = 0;
  for (const cc of PANEL) { const x = cells.get(`${cc}|${m}`)?.products_demand_kbd; if (x !== undefined) { sum += x; n++; } }
  if (n === PANEL.length) { prow.push([m + "-01", fmt(sum), n]); if (m <= "2025-12") complete++; }
  if (m <= "2025-12") early++;
}
if (complete < early * 0.97) fail(`panel complete in only ${complete} of ${early} months to 2025-12; revisit PANEL`);
writeFileSync(join(ROOT, "data", "demand-panel-monthly.csv"), toCsv(["date", "demand_kbd", "countries"], prow));

// Checks
if (countries.size < 100) fail(`only ${countries.size} countries`);
const get = (cc, m, c) => cells.get(`${cc}|${m}`)?.[c];
const us = get("US", "2024-06", "crude_production_kbd"), sa = get("SA", "2024-06", "crude_production_kbd");
if (!(us > 12000 && us < 14500)) fail("US crude production June 2024 outside 12-14.5 mb/d: " + us);
if (!(sa > 8000 && sa < 10000)) fail("Saudi crude production June 2024 outside 8-10 mb/d: " + sa);
const worldDem = prow.find((r) => r[0] === "2019-12-01")?.[1];
if (!(worldDem > 45000 && worldDem < 60000)) fail("panel demand Dec 2019 outside 45-60 mb/d: " + worldDem);
console.log(`oil-by-country-monthly.csv ${rows.length} rows, ${countries.size} countries, ${keys[0].split("|")[1]} to ${months.at(-1)}; demand-panel-monthly.csv ${prow.length} rows; panel ${PANEL.length} countries`);
