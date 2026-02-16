import React from 'react'

export default function HourlyChart({ data = [], unit = 'C' }) {
  if (!data || data.length === 0) return <p>No hourly data</p>

  const temps = data.map(d => d.temp)
  const min = Math.min(...temps)
  const max = Math.max(...temps)
  const points = temps.map((t, i) => {
    const x = (i / (temps.length - 1)) * 100
    const y = ((max - t) / (max - min || 1)) * 60 + 10
    return `${x},${y}`
  }).join(' ')

  function display(t) {
    if (unit === 'C') return Math.round(t) + '°C'
    return Math.round((t * 9/5) + 32) + '°F'
  }

  return (
    <div className="hourly">
      <svg viewBox="0 0 100 80" preserveAspectRatio="none" className="spark">
        <polyline points={points} fill="none" stroke="#ff6b6b" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div className="hourly-list">
        {data.map((d, i) => (
          <div key={d.time} className="hourly-item" title={`${d.time} — ${display(d.temp)}`}>
            <div className="hour">{d.time.slice(11,16)}</div>
            <div className="temp">{display(d.temp)}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
