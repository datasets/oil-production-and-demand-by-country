// Download the JODI-Oil World Database annual CSVs and keep the rows this dataset uses.
//   node scripts/fetch.mjs        (Node 18+)
//
// Data (required): the "annual CSV" files on https://www.jodidata.org/oil/database/data-downloads.aspx, one
// primary-products file and one secondary-products file per year from 2002 (about 12 MB and 26 MB each, keyless).
// The current year's file is named primaryyear<Y>.csv / secondaryyear<Y>.csv, past years <Y>.csv; both names are tried.
// Only the rows used are kept, byte for byte as published, in archive/jodi-selected-rows.csv.gz:
//   primary   CRUDEOIL  INDPROD   KBD    crude oil production
//   primary   CRUDEOIL  REFINOBS  KBD    crude oil refinery intake
//   primary   CRUDEOIL  CLOSTLV   KBBL   crude oil closing stocks
//   secondary TOTPRODS  TOTDEMO   KBD    total oil products demand
//   secondary TOTPRODS  CLOSTLV   KBBL   total oil products closing stocks
// archive/sources.json records each downloaded file's URL, size and sha256. Terms and background pages are archived
// for provenance and may fail (a GitHub runner can be refused): the archived copy is then kept.
import { writeFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARCHIVE = join(ROOT, "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const BASE = "https://www.jodidata.org/_resources/files/downloads/oil-data/annual-csv";
const HEADER = "REF_AREA,TIME_PERIOD,ENERGY_PRODUCT,FLOW_BREAKDOWN,UNIT_MEASURE,OBS_VALUE,ASSESSMENT_CODE";
const KEEP = {
  primary: new Set(["CRUDEOIL,INDPROD,KBD", "CRUDEOIL,REFINOBS,KBD", "CRUDEOIL,CLOSTLV,KBBL"]),
  secondary: new Set(["TOTPRODS,TOTDEMO,KBD", "TOTPRODS,CLOSTLV,KBBL"]),
};
const PAGES = [
  ["https://www.jodidata.org/terms-of-use.aspx", "jodi-website-terms-of-use.html"],
  ["https://www.jodidata.org/oil/database/data-downloads.aspx", "jodi-oil-data-downloads.html"],
  ["https://www.jodidata.org/oil/support/user-guide.aspx", "jodi-oil-user-guide.html"],
  ["https://www.jodidata.org/oil/database/overview.aspx", "jodi-oil-database-overview.html"],
];
const FILES = [["https://www.jodidata.org/_resources/files/downloads/oil-data/jodi-oil-country-note.xlsx", "jodi-oil-country-note.xlsx"]];
const sha = (b) => createHash("sha256").update(b).digest("hex");
const retrieved = new Date().toISOString().slice(0, 10);
mkdirSync(ARCHIVE, { recursive: true });
const srcPath = join(ARCHIVE, "sources.json");
const previous = existsSync(srcPath) ? JSON.parse(readFileSync(srcPath, "utf8")) : [];

const get = async (url, tries = 4) => {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow", signal: AbortSignal.timeout(240000) });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (e) {
      if (i >= tries) throw e;
      await new Promise((r) => setTimeout(r, 4000 * i));
    }
  }
};

const thisYear = new Date().getUTCFullYear();
const selected = [];
const sources = [];
let rowsSeen = 0;
for (const kind of ["primary", "secondary"]) {
  for (let y = 2002; y <= thisYear; y++) {
    const urls = [`${BASE}/${kind}/${y}.csv`, `${BASE}/${kind}/${kind}year${y}.csv`];
    let buf = null, used = null;
    for (const u of urls) { buf = await get(u); if (buf) { used = u; break; } }
    if (!buf) {
      // The current year's file may not exist yet in early January; any earlier year must.
      if (y >= thisYear) { console.log(`${kind} ${y}: not published yet`); continue; }
      throw new Error(`${kind} ${y}: no file at ${urls.join(" or ")}`);
    }
    const text = buf.toString("utf8");
    const lines = text.split(/\r?\n/);
    if (lines[0].replace(/^﻿/, "") !== HEADER) throw new Error(`${used}: unexpected header: ${lines[0].slice(0, 200)}`);
    let kept = 0;
    for (let i = 1; i < lines.length; i++) {
      const l = lines[i];
      if (!l) continue;
      rowsSeen++;
      const f = l.split(",");
      if (f.length !== 7) throw new Error(`${used}: line ${i + 1} has ${f.length} fields`);
      if (KEEP[kind].has(`${f[2]},${f[3]},${f[4]}`)) { selected.push(l); kept++; }
    }
    if (kept < 1000) throw new Error(`${used}: only ${kept} rows kept; the file looks wrong`);
    console.log(`${kind} ${y}: ${buf.length} bytes, ${kept} rows kept`);
    sources.push({ url: used, file: `${kind}-${y}.csv (not stored; selected rows are in jodi-selected-rows.csv.gz)`, retrieved, bytes: buf.length, sha256: sha(buf), rowsKept: kept });
  }
}
if (rowsSeen < 5_000_000) throw new Error(`only ${rowsSeen} source rows read; expected about 15 million`);
selected.sort();
const out = Buffer.from(HEADER + "\n" + selected.join("\n") + "\n", "utf8");
writeFileSync(join(ARCHIVE, "jodi-selected-rows.csv.gz"), gzipSync(out, { level: 9 }));
console.log(`jodi-selected-rows.csv.gz: ${selected.length} rows`);

// Provenance pages and the country-note workbook: archived when reachable, kept when not.
const redact = (t) => t.replace(/<script[\s\S]*?<\/script>/gi, "<script></script>");
for (const [url, name] of [...PAGES, ...FILES]) {
  try {
    const buf = await get(url);
    if (!buf) throw new Error("404");
    const isHtml = name.endsWith(".html");
    const body = isHtml ? Buffer.from(redact(buf.toString("utf8")), "utf8") : buf;
    if (body.length < 1000) throw new Error("too short");
    const old = previous.find((p) => p.file === name);
    const same = old && old.sha256 === sha(body);
    writeFileSync(join(ARCHIVE, name), body);
    sources.push({ url, file: name, retrieved: same ? old.retrieved : retrieved, bytes: body.length, sha256: sha(body) });
    console.log(`${name}: ${body.length} bytes${same ? " (unchanged)" : ""}`);
  } catch (e) {
    const old = previous.find((p) => p.file === name);
    if (old) sources.push(old);
    console.log(`${name}: not refreshed (${e.message}); archived copy kept`);
  }
}
// A year file's retrieval date is the date of this fetch only when its bytes changed.
for (const s of sources) {
  const old = previous.find((p) => p.url === s.url);
  if (old && old.sha256 === s.sha256) s.retrieved = old.retrieved;
}
writeFileSync(srcPath, JSON.stringify(sources, null, 2) + "\n");
