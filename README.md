# Flight-Delay-Cancellation-Prediction

A Machine Learning project to predict flight delays and cancellations using airline, route, schedule, and weather data.

## Frontend UI/UX (AeroPredict Single-Page Website)

- **Website entry point:** [`index.html`](index.html)
- **Shared configuration & router:**
  - `aeropredict_flight_intelligence_platform/shared/tailwind-config.js`
  - `aeropredict_flight_intelligence_platform/shared/app.js`
- **Design system:** `aeropredict_flight_intelligence_platform/aeropredict_design_system.md`

### Page Sequence (Inside `index.html`)

1. **Landing Page** (`#landing`) — Entry view, includes **Creator Login** modal
2. **Main Dashboard** (`#dashboard`)
3. **Predict Delay** (`#predict`)

### Preview Locally

```bash
python -m http.server 5500
```

Then open `http://127.0.0.1:5500/`.
