const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Simple in-memory cache
const cache = new Map();
const CACHE_TTL = 1000 * 60 * 5; // 5 minutes

function setCache(key, value) {
  cache.set(key, { value, ts: Date.now() });
}

function getCache(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > CACHE_TTL) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

// GET /api/forecast?city=London
// Uses Open-Meteo geocoding to find lat/lon then calls forecast API
app.get('/api/forecast', async (req, res) => {
  try {
    const { city } = req.query;
    if (!city) return res.status(400).json({ error: 'Missing city query param' });

    const cacheKey = `forecast:${city.toLowerCase()}`;
    const cached = getCache(cacheKey);
    if (cached) return res.json(cached);

    // 1) Geocoding
    const geoUrl = 'https://geocoding-api.open-meteo.com/v1/search';
    const geoResp = await axios.get(geoUrl, { params: { name: city, count: 1 } });
    const results = geoResp.data && geoResp.data.results;
    if (!results || results.length === 0) {
      return res.status(404).json({ error: 'City not found' });
    }
    const place = results[0];
    const lat = place.latitude;
    const lon = place.longitude;

    // 2) Forecast (7-day daily summary + hourly temperature for today)
    const forecastUrl = 'https://api.open-meteo.com/v1/forecast';
    const params = {
      latitude: lat,
      longitude: lon,
      daily: ['temperature_2m_max', 'temperature_2m_min', 'weathercode'].join(',') ,
      hourly: ['temperature_2m','weathercode'].join(','),
      timezone: 'auto',
      forecast_days: 7
    };

    const fcResp = await axios.get(forecastUrl, { params });
    const payload = {
      city: place.name,
      country: place.country,
      latitude: lat,
      longitude: lon,
      daily: fcResp.data.daily,
      hourly: fcResp.data.hourly,
      generationtime_ms: fcResp.data.generationtime_ms || null
    };

    setCache(cacheKey, payload);
    res.json(payload);
  } catch (err) {
    console.error('Error in /api/forecast', err.message || err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

app.get('/', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Weather server listening on port ${PORT}`);
});
