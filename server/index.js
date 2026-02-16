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
  console.log('/api/forecast called with query:', req.query);
  try {
    // Accept either city OR lat & lon
    const { city, lat: latQ, lon: lonQ } = req.query;

    let lat = null;
    let lon = null;
    let place = null;
    let cacheKey = null;

    if (latQ && lonQ) {
      lat = parseFloat(latQ);
      lon = parseFloat(lonQ);
      cacheKey = `forecast:${lat}:${lon}`;
      const cached = getCache(cacheKey);
      if (cached) return res.json(cached);

      // Try reverse geocoding to get a place name
      try {
        const revUrl = 'https://geocoding-api.open-meteo.com/v1/reverse';
        const rev = await axios.get(revUrl, { params: { latitude: lat, longitude: lon, count: 1 } });
        if (rev.data && rev.data.results && rev.data.results.length) {
          place = rev.data.results[0];
        }
      } catch (e) {
        // non-fatal
        console.warn('Reverse geocoding failed', e.message || e);
      }
    } else if (city) {
      cacheKey = `forecast:${city.toLowerCase()}`;
      const cached = getCache(cacheKey);
      if (cached) return res.json(cached);

      // Geocoding by city name
      const geoUrl = 'https://geocoding-api.open-meteo.com/v1/search';
      const geoResp = await axios.get(geoUrl, { params: { name: city, count: 1 } });
      const results = geoResp.data && geoResp.data.results;
      if (!results || results.length === 0) {
        return res.status(404).json({ error: 'City not found' });
      }
      place = results[0];
      lat = place.latitude;
      lon = place.longitude;
    } else {
      return res.status(400).json({ error: 'Missing city or lat/lon query param' });
    }

    // 2) Forecast (7-day daily summary + hourly temperature)
    const forecastUrl = 'https://api.open-meteo.com/v1/forecast';
    const params = {
      latitude: lat,
      longitude: lon,
      daily: ['temperature_2m_max', 'temperature_2m_min', 'weathercode'].join(','),
      hourly: ['temperature_2m','weathercode'].join(','),
      timezone: 'auto',
      forecast_days: 7
    };

    const fcResp = await axios.get(forecastUrl, { params });
    const payload = {
      city: place ? (place.name || place.latitude + ',' + place.longitude) : 'Location',
      country: place && place.country ? place.country : null,
      latitude: lat,
      longitude: lon,
      daily: fcResp.data.daily,
      hourly: fcResp.data.hourly,
      generationtime_ms: fcResp.data.generationtime_ms || null
    };

    setCache(cacheKey || `forecast:${lat}:${lon}`, payload);
    res.json(payload);
  } catch (err) {
    console.error('Error in /api/forecast', err.message || err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Search suggestions: /api/search?query=lon
app.get('/api/search', async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) return res.status(400).json({ error: 'Missing query' });
    const url = 'https://geocoding-api.open-meteo.com/v1/search';
    const resp = await axios.get(url, { params: { name: query, count: 5 } });
    const results = resp.data && resp.data.results ? resp.data.results.map(r => ({ name: r.name, country: r.country, latitude: r.latitude, longitude: r.longitude })) : [];
    res.json({ results });
  } catch (err) {
    console.error('Error in /api/search', err.message || err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Weather server listening on port ${PORT}`);
});
