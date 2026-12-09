# Fact check: oil-production-and-demand-by-country

Claims to check: the README lede and "What stands out", the country and month counts, the `description`, the three `views` (titles, descriptions, chart labels, axis domains), the 40-country panel, and the quoted terms against the archived pages.

Recompute every number from the CSVs (Node 18+, no dependencies):

```sh
node scripts/recompute.mjs
```

and rebuild from the archive: `node scripts/build.mjs` (must leave `data/` unchanged: `git diff --stat data/`).

Independent cross-checks from the archive (not via our reader): decompress `archive/jodi-selected-rows.csv.gz` and look up the rows `US,2024-06,CRUDEOIL,INDPROD,KBD` (13239.8667) and `SA,2024-06,CRUDEOIL,INDPROD,KBD` (8830.0000); `US,2026-08,CRUDEOIL,INDPROD,KBD` is 13964.6774 and `SA,2026-02` and `SA,2026-03` are 10882 and 6967.0968. The live source should agree unless JODI has revised: annual files at https://www.jodidata.org/oil/database/data-downloads.aspx (`primary/2024.csv`, `primaryyear2026.csv`); `ASSESSMENT_CODE` is JODI's, not used here. The latest months (September 2026 has demand for 40 countries) fill in over time.

Claims not in the data: the quoted terms (https://www.jodidata.org/terms-of-use.aspx and the user guide; archived in `archive/`); the host and contributing organisations of JODI (archived overview and user guide pages).
