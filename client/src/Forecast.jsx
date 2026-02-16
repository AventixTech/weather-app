import React from 'react'

function weatherCodeToText(code) {
  // simplified mapping from Open-Meteo weathercode
  const map = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    71: 'Slight snow',
    73: 'Moderate snow',
    75: 'Heavy snow',
    80: 'Rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers'
  }
  return map[code] || 'Unknown'
}

export default function Forecast({ data }) {
  const daily = data.daily
  if (!daily) return null

  return (
    <div className="forecast">
      <div className="row header">
        <div>Date</div>
        <div>Min</div>
        <div>Max</div>
        <div>Weather</div>
      </div>
      {daily.time.map((t, i) => (
        <div key={t} className="row">
          <div>{t}</div>
          <div>{daily.temperature_2m_min[i]}°C</div>
          <div>{daily.temperature_2m_max[i]}°C</div>
          <div>{weatherCodeToText(daily.weathercode[i])}</div>
        </div>
      ))}
    </div>
  )
}
