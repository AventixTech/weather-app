import React, { useState } from 'react'
import Forecast from './Forecast'

export default function App() {
  const [city, setCity] = useState('London')
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  async function fetchForecast(e) {
    e && e.preventDefault()
    setLoading(true)
    setError(null)
    setData(null)
    try {
      const resp = await fetch(`http://localhost:4000/api/forecast?city=${encodeURIComponent(city)}`)
      if (!resp.ok) throw new Error((await resp.json()).error || resp.statusText)
      const json = await resp.json()
      setData(json)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <h1>Weather Forecast</h1>
      <form onSubmit={fetchForecast} className="search">
        <input value={city} onChange={e => setCity(e.target.value)} placeholder="City name (e.g., London)" />
        <button type="submit">Get Forecast</button>
      </form>

      {loading && <p>Loading…</p>}
      {error && <p className="error">{error}</p>}

      {data && (
        <div>
          <h2>{data.city}, {data.country}</h2>
          <Forecast data={data} />
        </div>
      )}
    </div>
  )
}
