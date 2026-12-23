# Provenance

Retrieved 2026-12-09 (2025 and 2026 files: 2026-12-23) by `scripts/fetch.mjs`. No key or login. Every request sends `User-Agent: datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`. The terms page was read before the bulk download (see Licence).

## What was fetched

| File here | Source URL | Notes |
|---|---|---|
| `jodi-selected-rows.csv.gz` | `https://www.jodidata.org/_resources/files/downloads/oil-data/annual-csv/primary/<year>.csv` and `.../secondary/<year>.csv` for 2002 to 2025, and `primaryyear2026.csv` / `secondaryyear2026.csv` for the current year | JODI-Oil World Database "annual CSV" downloads: one primary-products and one secondary-products file per year, each about 12 MB and 26 MB (about 15 million rows in all, every country, product, flow and unit). Only the rows used are kept, byte for byte as published: CRUDEOIL INDPROD KBD (crude production), CRUDEOIL REFINOBS KBD (refinery intake), CRUDEOIL CLOSTLV KBBL (crude closing stocks) from the primary files, and TOTPRODS TOTDEMO KBD (oil products demand) and TOTPRODS CLOSTLV KBBL (products closing stocks) from the secondary files. Columns as published: `REF_AREA` (ISO alpha-2 country), `TIME_PERIOD` (YYYY-MM), `ENERGY_PRODUCT`, `FLOW_BREAKDOWN`, `UNIT_MEASURE`, `OBS_VALUE` (a number, or `-` where missing), `ASSESSMENT_CODE` (1, 2 or 3: JODI's assessment of the value; not used here). |
| `sources.json` | | URL, size and sha256 of every annual file downloaded (the files themselves are not stored: they are 900 MB in all). |
| `jodi-website-terms-of-use.html` | https://www.jodidata.org/terms-of-use.aspx | The terms (see Licence). |
| `jodi-oil-user-guide.html`, `jodi-oil-database-overview.html`, `jodi-oil-data-downloads.html` | https://www.jodidata.org/oil/support/user-guide.aspx, `.../oil/database/overview.aspx`, `.../oil/database/data-downloads.aspx` | The statement that the database is "freely available", the citation request, the product and flow definitions, and the list of downloads. |
| `jodi-oil-country-note.xlsx` | https://www.jodidata.org/_resources/files/downloads/oil-data/jodi-oil-country-note.xlsx | JODI's country-by-country notes on definitions (kept for reference; not used by the build). |

HTML pages have their `<script>` blocks emptied (they carried an analytics id). Only the data files are required in a refresh job; if a page refuses the request the archived copy is kept.

## What the build does

`scripts/build.mjs` reads the selected rows, turns each country-month into one row with five value columns, leaves non-numeric `OBS_VALUE` (`-`) blank, blanks five negative stock values, adds ISO3 codes and country names (Intl.DisplayNames with a few overrides), sums a fixed panel of 40 countries for `demand-panel-monthly.csv`, and writes `countries.csv`. Checks (the build stops if any fails): no duplicate country-month-series, no value above 2 million, crude production under 20 million barrels a day, 100 or more countries, US crude production in June 2024 between 12 and 14.5 million and Saudi Arabia's between 8 and 10 million barrels a day, the panel complete in at least 97% of months to 2025-12, and the panel total in December 2019 between 45 and 60 million.

Why JODI and not OWID, the EIA or the Energy Institute: JODI is the producer of these monthly country submissions. The EIA's and the Energy Institute's series are annual or include estimates; OWID republishes them.

## Licence

JODI Website Terms of Use (all rights reserved on the website's material; no data licence) and the user guide's "freely available" statement and citation request, quoted in the README. Rufus OKed semi-closed sources on 2026-12-04 (Factory `raw/2026-12-04-closed-sources-ok.md`). The terms page also sets Saudi law as governing law, with jodiinfo@ief.org as the contact.
