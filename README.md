# Flight-Delay-Cancellation-Prediction

A Machine Learning project to predict flight delays and cancellations using airline, route, schedule, and weather data.

## Frontend UI/UX (AeroPredict Single-Page Website)

- **Website entry point:** [`index.html`](index.html)
- **Shared configuration & router:**
  - `aeropredict_flight_intelligence_platform/shared/tailwind-config.js`
  - `aeropredict_flight_intelligence_platform/shared/app.js`
- **Design system:** `aeropredict_flight_intelligence_platform/aeropredict_design_system.md`

### Views (Inside `index.html`)

1. **Landing Page** (`#landing`) — Hero overview + **Creator Login** modal
2. **About** (`#about`) — Platform Capabilities & How Prediction Works
3. **Main Dashboard** (`#dashboard`) — KPIs, 7-day chart, weather, flight search & route telemetry
4. **Predict Delay** (`#predict`) — Flight delay & cancellation inference workspace

### Preview Locally

```bash
python -m http.server 5500
```

Then open `http://127.0.0.1:5500/`.
