import React, { useState } from 'react'
import Icon from './components/Icon'
import HourlyChart from './components/HourlyChart'

function weatherCodeToText(code) {
  const map = {
    0: 'Clear', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
    45: 'Fog', 48: 'Rime fog', 51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
    61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
    71: 'Slight snow', 73: 'Moderate snow', 75: 'Heavy snow',
    80: 'Rain showers', 81: 'Moderate showers', 82: 'Violent showers'
  }
  return map[code] || 'Unknown'
}

function cToF(v) { return Math.round((v * 9/5) + 32) }

export default function Forecast({ data, unit = 'C' }) {
  const daily = data.daily
  const hourly = data.hourly
  const [selected, setSelected] = useState(0)
  if (!daily) return null

  const temps = daily.time.map((t, i) => ({
    date: t,
    min: daily.temperature_2m_min[i],
    max: daily.temperature_2m_max[i],
    code: daily.weathercode[i]
  }))

  // hourly arrays are aligned; we filter hourly by selected date
  const selectedDate = daily.time[selected]
  const hourlyTimes = hourly.time || []
  const hourlyTemps = hourly.temperature_2m || []
  const hourlyFiltered = hourlyTimes.map((tt, idx) => ({ time: tt, temp: hourlyTemps[idx] })).filter(h => h.time.startsWith(selectedDate))

  function displayTemp(v) {
    if (v == null) return '—'
    return unit === 'C' ? `${Math.round(v)}°C` : `${cToF(v)}°F`
  }

  return (
    <div className="forecast-cards">
      <div className="cards">
        {temps.map((d, i) => (
          <div key={d.date} className={`card ${i === selected ? 'active' : ''}`} onClick={() => setSelected(i)}>
            <div className="card-date">{d.date}</div>
            <div className="card-icon"><Icon code={d.code} /></div>
            <div className="card-temps"><span className="max">{displayTemp(d.max)}</span> <span className="min">{displayTemp(d.min)}</span></div>
            <div className="card-desc">{weatherCodeToText(d.code)}</div>
          </div>
        ))}
      </div>

      <div className="hourly-chart">
        <h3>Hourly for {selectedDate}</h3>
        <HourlyChart data={hourlyFiltered} unit={unit} />
      </div>
    </div>
  )
}
