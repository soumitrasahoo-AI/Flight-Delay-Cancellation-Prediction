# Flight-Delay-Cancellation-Prediction

A Machine Learning project to predict flight delays and cancellations using airline, route, schedule, and weather data. It involves EDA, data preprocessing, feature engineering, classification, regression, and model evaluation.

## Frontend Flow (AeroPredict)

Entry point: [`index.html`](index.html) (redirects to `01_login/index.html`)

1. **Login / Sign Up** — `aeropredict_flight_intelligence_platform/01_login/index.html`
2. **Landing Page** — `aeropredict_flight_intelligence_platform/02_landing/index.html`
3. **Main Dashboard** — `aeropredict_flight_intelligence_platform/03_dashboard/index.html`
4. **Predict Delay** — `aeropredict_flight_intelligence_platform/04_predict/index.html`

Shared design tokens and UI scripts live in `aeropredict_flight_intelligence_platform/shared/`.

### Preview Locally

```bash
python -m http.server 5500
```

Then open `http://localhost:5500` in your browser.
