# Weather Forecasting (Node + React)

This workspace contains a simple weather forecasting example with:

- server/: Node + Express backend that proxies calls to the Open-Meteo APIs (no API key required)
- client/: Vite + React frontend that calls the backend and shows a 7-day forecast

Requirements
- Node.js (>=16) and npm

Run (PowerShell example)

1) Start the backend

```powershell
cd "C:\Users\AVENTIX\weather forecasting\server"
npm install
npm start
```

The server listens on port 4000 by default. Endpoint:
- GET http://localhost:4000/api/forecast?city=London

2) Start the frontend

```powershell
cd "C:\Users\AVENTIX\weather forecasting\client"
npm install
npm run dev
```

Open the URL shown by Vite (usually http://localhost:5173) and use the UI to fetch forecasts.

Notes
- This example uses Open-Meteo's free APIs (geocoding + forecast) and is intended as a starting point.
- For production, add proper error handling, rate limiting, environment configuration, HTTPS and deployment configuration.
