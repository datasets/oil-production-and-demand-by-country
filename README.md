The United States now produces about 14 million barrels of crude oil a day, more than Saudi Arabia or Russia ever reported in this data. This dataset gives monthly crude oil production, refinery intake, total oil products demand and closing stocks for 111 countries and territories from January 2002 to October 2026, from the Joint Organisations Data Initiative (JODI) Oil World Database, plus a fixed panel of 40 countries whose combined demand is comparable month to month.

## What stands out

- **US crude output has more than tripled since 2008.** It was 4.0 million barrels a day in September 2008 and rose to 14.0 million in September 2026, a record in this data. It has been above Russia since March 2018 and above Saudi Arabia since May 2020. Saudi Arabia's highest month was 12.0 million (April 2020) and Russia's 10.8 million (August 2019).
- **Saudi crude output fell by a third in one month.** It was 10.9 million barrels a day in February 2026 and 7.0 million in March, and stayed between about 6.2 and 8.4 million until September. October's early figure, 10.6 million, is almost back to February's level.
- **The five biggest crude producers among the countries that report, in 2025:** United States 13.6 million barrels a day, Saudi Arabia 9.5 million, China 4.3 million, Canada 4.2 million and Brazil 3.8 million. Russia, Iraq, Iran and the UAE are missing because they stopped reporting (see Caveats).
- **China's oil demand has more than tripled.** It averaged 4.8 million barrels a day in 2004 and 16.6 million in 2025 (18.1 million in December 2025), against 20.7 million for the United States and 5.5 million for India. China's reported demand then fell to 11.7 million in June 2026 and had partly recovered to 14.6 million by October.
- **Demand in the 40 steady reporters fell by a quarter in the first Covid spring.** The panel peaked at 55.4 million barrels a day in December 2005, was 52.3 million in December 2019, fell to 38.9 million in April 2020, and was 50.6 million in September 2026.
- **Refining is concentrated.** In 2025 the US took in 16.4 million barrels of crude a day at its refineries, China 15.8 million and India 5.5 million.

## Data

- `data/oil-by-country-monthly.csv`: one row per country and month that has any value (26,426 rows). Columns: `country_code` (JODI's code, ISO alpha-2), `iso3`, `country`, `date` (first day of the month), `crude_production_kbd`, `refinery_intake_kbd`, `products_demand_kbd` (thousand barrels a day, JODI's own unit, not converted), `crude_stocks_kb` and `product_stocks_kb` (thousand barrels at the end of the month: a level, not a daily rate). Blank means the country did not report that value that month; a zero can mean that too (see Caveats).
- `data/demand-panel-monthly.csv`: total oil products demand summed over 40 countries that have reported in every month since 2002 (listed in `scripts/build.mjs`: mostly rich countries, plus Saudi Arabia, Mexico, Thailand, Turkey, Taiwan and Hong Kong). A month is left out if any of the 40 has not yet reported it. It is not a world total.
- `data/countries.csv`: each country's first and last month, and the first and last month with crude production and with demand, so gaps are visible.

The five series are JODI's "Crude oil" production, "Crude oil" refinery observed intake and "Crude oil" closing stocks (primary products) and "Total oil products" demand and closing stocks (secondary products). JODI also publishes natural gas liquids, individual products (gasoline, diesel, jet fuel and others), trade, stock changes and units of tonnes and litres; these are not included here.

## Caveats

- **Reporting is patchy and has shrunk.** About 87 countries reported oil demand above zero in a typical month of 2015; by 2025 about 61 do. Russia stops after March 2023, Iraq after March 2024, and Iran, the UAE and Qatar after 2018, so these data cannot rank the world's producers today, and there is no world total here. The latest month (October 2026) has demand for only 43 countries because late reporters have not filed yet; earlier months fill in as they do.
- **Some zeros mean "not reported".** JODI publishes 0 for many months a country did not file, and those zeros are kept here as published. No country's oil demand is really zero, yet about 1,500 country-months show it (Cuba, Haiti and Gabon for years at a time, Venezuela from mid-2025). Gabon and Equatorial Guinea also show zero crude production until the end of 2008, though both were producers. Leave zero demand out before you average or add up, and be wary of a zero in the other columns for a country that reports positive values at other times.
- **A few months look wrong in the source.** Five negative stock values (Belize, Malta, Nicaragua) are blank here. JODI marks missing values with `-` (56,804 in these series) and those are blank too.
- **Demand is what JODI's reporters call demand,** often computed as deliveries or "apparent demand", and not measured the same way in every country. Treat it as indicative, especially for China and for small countries.
- **Crude oil is crude oil only.** JODI separates natural gas liquids and "other sources" from crude; the US figure of 14 million excludes the natural gas liquids and other sources that JODI adds to reach its "total crude" series, so it will not match "total liquids" figures from other sources.
- **Revisions.** Countries revise past months, and JODI re-publishes all years each month; a refresh may change old values.
- **Units.** Flows are thousand barrels a day; stocks are thousand barrels. To get monthly barrels, multiply a flow by the days in the month.

## Source and licence

Joint Organisations Data Initiative (JODI), [JODI-Oil World Database](https://www.jodidata.org/oil/database/data-downloads.aspx) (annual CSV downloads, 2002 to 2026, from the producer's own site, not a republisher), retrieved 9 December 2026 (2025 and 2026 files: 23 December 2026) and archived in `archive/` (the rows used, the sha256 of every file downloaded, the terms page and the user guide). JODI is hosted by the International Energy Forum (IEF) and fed by country submissions to APEC, Eurostat, the IEA, OLADE, OPEC and the UN Statistics Division.

Terms, recorded as published (retrieved 9 December 2026). JODI has no separate data licence. Its [Website Terms of Use](https://www.jodidata.org/terms-of-use.aspx) say:

> The Intellectual Property rights in the JODI Website, and in the material published on it, are protected by Intellectual Property laws and treaties around the world. All such rights are reserved.

> Although we make reasonable efforts to update the information on the JODI Website, we make no representations, warranties or guarantees, whether expressed or implied, that the content on the JODI Website is accurate, complete or up-to-date.

The [JODI-Oil user guide](https://www.jodidata.org/oil/support/user-guide.aspx) says: "The JODI-Oil World Database is freely available and is updated on or around the 20th of each month", and asks: "As a matter of standard practice, when using data from the JODI Oil or JODI Gas World Databases, please acknowledge the Joint Organizations Data Initiative (JODI) as the data source in any publication, presentation, or derivative work utilizing the data and cite the source as follows: International Energy Forum (IEF). Joint Organizations Data Initiative (JODI) Database. JODI Oil and Gas World Databases: www.jodidata.org , Accessed [Day | Month | Year]."

The terms do not forbid downloading or reuse and the database is stated to be freely available; they do not grant a licence either, so this dataset republishes only a selection of the monthly values and attributes them. If JODI asks for removal (jodiinfo@ief.org), it will be removed.

Cite as: International Energy Forum (IEF). Joint Organizations Data Initiative (JODI) Database. JODI Oil and Gas World Databases: www.jodidata.org, Accessed 23 December 2026.

Changes made here: five series selected from the database, thousand-barrel-a-day and thousand-barrel values kept as published, country names and ISO3 codes added, non-numeric codes and five negative stock values left blank, and the 40-country panel total computed. JODI has not endorsed these changes.

## Upkeep

Living, updated monthly. JODI updates its database around the 20th; a GitHub Action (`.github/workflows/update.yml`) runs on the 25th, re-downloads the annual files, rebuilds the CSVs, runs the data gate (no empty or shrunken files, same columns) and commits straight to `main`. When the data changed it opens an issue so an agent can update the figures quoted here and in the chart labels. `scripts/fetch.mjs` and `scripts/build.mjs` rebuild everything from the source; `scripts/recompute.mjs` prints every number quoted here.
