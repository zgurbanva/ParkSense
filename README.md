# ParkSense Baku

ParkSense is a local scenario workspace for illustrative parking demand and hypothetical traffic-congestion probabilities in Baku. It is not a live parking or traffic service, does not use a trained ML model, and does not have verified parking coordinates, occupancy observations, or labelled traffic observations. The UI labels simulated estimates and explicitly withholds real-time claims.

## Run locally

Use Node.js 18 or newer:

```sh
npm run dev
```

Open <http://127.0.0.1:3000>. Stop the server with Ctrl+C. To use another port, set `PORT=3100`.

Run the model and HTTP integration tests with:

```sh
npm test
```

## Interactive workspace

The browser app includes Overview, Live Map, Congestion Probability, Parking Analytics, Weather Intelligence, Events & Football, Scenario Simulator, Data Analytics, and Settings views. The congestion view accepts an address, date, time or full-day range, temperature, weather, rainfall, wind, event type/distance, and optional coordinates. It updates the estimate when inputs change, supports saved comparisons and a 24-hour tomorrow view, and labels all untrained outputs as hypothetical.

The CSV picker validates a selected file locally in the browser; it does not upload, persist, or ingest it. Catalog export downloads the registered metadata as CSV. The parking simulator remains separate from the congestion estimator. Traffic probabilities are rule-based scenario outputs; they are not observations, forecasts from a trained model, or operational guidance.

## What the simulator means

Parking capacities, location marker positions, baseline demand ratios, and demand modifiers are illustrative assumptions. Each trial samples normally distributed demand with a standard deviation of 12% of the assumed capacity, rounds demand to a whole vehicle, and clamps it at zero.

- **Probability of finding a space**: fraction of trials with at least one space free (`demand < capacity`).
- **Probability the facility is full**: complement of the above event.
- **Expected occupancy rate**: average occupied capacity across the simulated trials.
- **15/30/60-minute scenario projections**: the same simulated demand curve interpolated at the selected arrival time plus each horizon. These are not observations or validated forecasts.
- **95% availability interval**: Wilson interval for Monte Carlo sampling error only. It does not represent uncertainty in the assumptions or real-world model accuracy.

The map overview is schematic; its marker positions are not geographic coordinates. The Google Maps action searches for a named destination and is not a verified parking entrance or navigation integration.

## Congestion probability estimator

`POST /api/v1/congestion-probability` evaluates a selected location, calendar date, time (or `fullDay: true`), temperature, weather, optional rainfall/wind, event type and optional event distance. The four exclusive category probabilities are:

```text
P(low)      = 1 - sigmoid(score + 1.2)
P(moderate) = sigmoid(score + 1.2) - sigmoid(score)
P(heavy)    = sigmoid(score) - sigmoid(score - 1.2)
P(severe)   = sigmoid(score - 1.2)
P(congestion) = P(heavy) + P(severe) = sigmoid(score)
```

These ordinal severity cuts are on a hypothetical latent score (low below -1.2, moderate from -1.2 to 0, heavy from 0 to 1.2, severe above 1.2), not measured road-speed or flow thresholds. The score is an explicitly hypothetical hand-authored scenario rule. It includes a weekday rush-hour modifier, generic weekday/weekend and hour-of-day assumptions, a symmetric temperature-extreme term, context-dependent weather/rain modifiers, an optional wind modifier, and a distance-decayed event modifier. Location has a neutral effect because no location-specific traffic observations are available. No training examples or labels are fabricated. The displayed uncertainty range is a sensitivity envelope (`score ± 0.65`), not a confidence interval; Brier score, log loss, ROC-AUC, precision/recall, and calibration are unavailable until labelled traffic observations exist.

The form may request hourly weather from Open-Meteo after the user provides coordinates and explicitly selects **Get weather forecast** (or requests tomorrow with coordinates set). The browser sends the supplied coordinates and date to the public provider. Forecast support is limited to today through 15 days ahead; historical weather is not connected. Weather observations do not make the congestion estimate a real model prediction.

No Google Maps JavaScript key or geocoder is configured. Address search opens Google Maps in a separate tab; coordinates can be entered manually or obtained through the user's explicit browser geolocation action. The app does not provide in-app map point picking or live traffic overlays.

## Registered data catalog

`data/sources.json` records four public dataset metadata entries: vehicle age structure, national vehicle counts, BakuBus passenger trips, and BakuBus stop coordinates. They are all `metadata_registered`; no raw data files have been downloaded, inspected, or validated. These datasets are not parking occupancy sources. Bus passenger trips are a transport-demand indicator, and bus stop coordinates are static infrastructure context. The stop dataset's reuse license is unspecified and must be checked before redistribution. The separate bus route KMZ is not present in the supplied catalog/archive.

The versioned read-only catalog endpoint is `GET /api/v1/data-sources`.

## API

- `GET /api/v1/health` — process liveness and demo-mode label.
- `GET /api/v1/locations` — illustrative locations, schematic marker positions, capacities, and baselines.
- `GET /api/v1/data-sources` — registered dataset metadata and provenance status.
- `POST /api/v1/forecasts` — scenario forecast. Example body:

```json
{"i":0,"h":18,"day":0,"traffic":1,"weather":0,"eventType":0}
```

The response includes availability and full probabilities, expected occupancy, sampling intervals, 15/30/60-minute projections, and `dataStatus: "simulated"`, `modelStatus: "simulated_baseline"`, and `isLive: false`. The previous `/api/locations` and `/api/forecast` paths remain available for compatibility.

- `POST /api/v1/congestion-probability` — hypothetical congestion categories and probability. Example body:

```json
{
  "location": "Baku, Azerbaijan",
  "date": "2026-12-18",
  "time": "08:00",
  "fullDay": false,
  "temperatureC": 15,
  "weather": "rainy",
  "rainfallMm": 4,
  "windSpeedKph": 12,
  "eventType": "football",
  "eventDistanceKm": 2
}
```

Set `fullDay` to `true` to receive hourly results for 00:00–23:00. The response includes a seven-day/hour scenario heatmap, sensitivity analyses, category probabilities that sum to one, and `modelStatus: "hypothetical_rule_based_scenario"`, `trainingStatus: "not_trained_no_labelled_traffic_data"`, and `isLive: false`.

## Architecture and limitations

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the repository audit, current design, completed scope, and remaining work. PostgreSQL/PostGIS, FastAPI, authentication, dataset ingestion, live feeds, and validated ML are not implemented. Do not deploy this demo as an operational parking availability product.
