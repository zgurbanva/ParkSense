# ParkSense architecture and audit

## Audit snapshot

The repository is a small dependency-free Node.js application. `server.js` serves the static frontend and JSON endpoints; `model.js` contains synthetic sites and a Monte Carlo parking-demand simulator; `congestion-model.js` contains the separate hypothetical ordinal congestion estimator; `public/` is a browser UI; `forecast.test.js` and `congestion.test.js` cover model invariants and API paths.

The existing test suite passed before the changes in this iteration. The repository has no database, migrations, Python backend, authentication, actual parking observations, verified parking coordinates, or validated prediction model. The user-provided CSV attachment was not present at its stated path. The available data-source archive contains metadata for four datasets but no raw dataset files; it did not include a bus-route KMZ entry.

## Current runtime

```text
Browser ── same-origin HTTP ── Node.js server
                                  ├── static files in public/
                                  ├── /api/v1/locations
                                  ├── /api/v1/forecasts
                                  ├── /api/v1/congestion-probability
                                  ├── /api/v1/data-sources
                                  └── /api/v1/health
```

The older `/api/locations` and `/api/forecast` endpoints are retained for existing callers. Forecast inputs use integer selector values validated by the model. The UI and API both identify the generated estimates as simulation-only.

## Frontend workspace

The vanilla JavaScript frontend keeps API requests in a small service object and renders page views from shared client state. Its navigation covers overview, schematic map, congestion probability, parking, hypothetical weather, events, scenario comparison, dataset metadata, and local settings. It uses no chart or map SDK; charts are generated from API results. The map is explicitly schematic and Google Maps is an external destination search.

CSV import is a local-only structural check in the browser. It validates UTF-8 text, headers, quoting, and row widths without sending a file to the server. Catalog export creates a CSV from registered metadata. No file is persisted or ingested.

## Prediction semantics

For assumed capacity `C`, each simulation trial draws demand from the configured normal distribution, rounds it to an integer, and clamps it to zero. A trial has availability when `demand < C`; it is full otherwise. Expected occupancy is the mean of `min(demand, C) / C` over the trials. The 15-, 30-, and 60-minute projections reuse the synthetic time-of-day curve by interpolating between hourly values. A Wilson interval summarizes only finite-trial error for the availability probability.

None of these parking calculations learns from observed parking data. The simulator has no calibrated reliability, confidence in its scenario assumptions, current-data timestamp, or live update feed. Static vehicle and transit datasets must not be joined to parking occupancy or interpreted as live congestion.

## Congestion probability semantics

`congestion-model.js` is a deterministic, rule-based scenario engine, separate from the parking-demand Monte Carlo model. Its mutually exclusive categories are ordinal logistic transforms of one hypothetical score:

```text
low      = 1 - sigmoid(score + 1.2)
moderate = sigmoid(score + 1.2) - sigmoid(score)
heavy    = sigmoid(score) - sigmoid(score - 1.2)
severe   = sigmoid(score - 1.2)
congestion = heavy + severe = sigmoid(score)
```

The score uses explicit assumed terms for hour, weekday rush periods, weekday/weekend, temperature extremes, weather and rainfall interactions, wind, and event type/distance. Since no observed traffic data is connected, location has no fitted coefficient, rush hours are a generic assumed schedule, and no holidays are identified. The ±0.65 score sensitivity range is not a statistical confidence interval. There is no training, validation, calibration, or operational accuracy claim.

The versioned API accepts one location/date/time or a full-day request and returns all 24 hourly scenarios, a seven-day/hour scenario heatmap, category probabilities, sensitivity analyses, and provenance flags. The UI can request Open-Meteo hourly weather after the user provides coordinates and explicitly requests it; weather is third-party input data, not a congestion label. No Google Maps key/geocoder is configured, so the interface cannot pick a map point or resolve an address to coordinates.

## Provenance catalog

`data/sources.json` contains four entries copied from the supplied data-source catalog. Every entry remains `metadata_registered` with `rawDataAvailable: false`; none is treated as an occupancy source. License metadata is retained as provided, including the unspecified bus-stop license. There is no ingestion or redistribution in this iteration.

## Scope completed in this iteration

- Versioned health, location, data-catalog, and forecast endpoints, while retaining the legacy API paths.
- Forecast response distinguishes availability, full probability, expected occupancy, simulation status, and 15/30/60-minute scenario projections.
- Wilson intervals are labeled as Monte Carlo sampling intervals, not model confidence.
- UI states that the map is schematic and no availability/occupancy observations are connected.
- Four public dataset metadata records are visible with status, provenance role, and license caveats.
- Request JSON size/content-type validation and explicit error responses are applied to forecast requests.
- Responsive multi-view shell with selectable language labels (AZ/EN/RU), dark/light themes, search, details, notifications, and working scenario/data controls.
- Congestion probability page accepts weather, temperature, date/time, event, and optional coordinate inputs; the rule-based estimate is labelled hypothetical and separate from parking availability.
- Congestion categories sum to 100%; the primary congestion probability is defined as heavy plus severe. Full-day forecasts, scenario comparisons, weather sensitivities, and an assumption-only weekly/hour heatmap are available.
- Open-Meteo hourly weather can be fetched on explicit user action for provided coordinates; this does not change the untrained model's provenance.

## Remaining production phases

1. **Backend and persistence:** migrate to FastAPI, PostgreSQL/PostGIS, SQLAlchemy, Alembic, typed schemas, settings, structured logs, pagination, and readiness checks.
2. **Data ingestion:** obtain each permitted raw file, preserve raw inputs, inspect actual columns and encoding, validate schemas and ranges, and track import history/errors. Verify attribution and license before redistribution. The missing KMZ and CSV attachment must be supplied or located.
3. **Geospatial UI:** use verified parking and transit coordinates with a real map provider. Until then, retain the explicitly schematic view.
4. **Observed availability and ML:** collect quality-controlled time-stamped occupancy observations before training or evaluating a model. Use time-based splits, leakage checks, calibration, versioning, and prediction logs. Do not call the current scenario simulator ML.
5. **Mobility analytics:** only analyze static transit and national statistics for their supported scope; live congestion requires a verified time/location traffic feed.
6. **Security and operations:** add authentication/RBAC only with an account model and deployment requirements; configure secrets, rate limits, CORS allowlists, Docker, migrations, CI, monitoring, and deployment documentation.
7. **Product UI:** add localized Azerbaijani/English/Russian content, user preferences, accessible theme controls, and separate analytics/detail pages as real data and APIs become available.

The app remains a classroom/demo simulator, not a production smart-parking platform.
