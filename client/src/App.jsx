import React, { useState, useEffect, useRef } from 'react'
import Forecast from './Forecast'

export default function App() {
  const [query, setQuery] = useState('London')
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [unit, setUnit] = useState('C') // 'C' or 'F'

  const searchTimer = useRef(null)

  useEffect(() => {
    // fetch suggestions when typing
    if (!query || query.length < 2) {
      setSuggestions([])
      return
    }
    if (searchTimer.current) clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(fetchSuggestions, 300)
    return () => clearTimeout(searchTimer.current)
  }, [query])

  async function fetchSuggestions() {
    try {
      const resp = await fetch(`http://localhost:4000/api/search?query=${encodeURIComponent(query)}`)
      if (!resp.ok) return
      const json = await resp.json()
      setSuggestions(json.results || [])
    } catch (e) {
      // ignore
    }
  }

  async function fetchForecastByCity(e) {
    e && e.preventDefault()
    setError(null)
    setData(null)
    setLoading(true)
    try {
      console.log('fetchForecastByCity: city=', query)
      const resp = await fetch(`http://localhost:4000/api/forecast?city=${encodeURIComponent(query)}`)
      if (!resp.ok) throw new Error((await resp.json()).error || resp.statusText)
      const json = await resp.json()
      setData(json)
      setSuggestions([])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function fetchForecastByCoords(lat, lon) {
    console.log('fetchForecastByCoords called with', lat, lon)
    setError(null)
    setData(null)
    setLoading(true)
    try {
      if (lat == null || lon == null) throw new Error('Missing coordinates')
      const resp = await fetch(`http://localhost:4000/api/forecast?lat=${lat}&lon=${lon}`)
      if (!resp.ok) throw new Error((await resp.json()).error || resp.statusText)
      const json = await resp.json()
      setData(json)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function chooseSuggestion(s) {
    setQuery(s.name + (s.country ? ', ' + s.country : ''))
    setSuggestions([])
    fetchForecastByCoords(s.latitude, s.longitude)
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setError('Geolocation not supported — trying IP-based location')
      // fall through to IP fallback
    }
    setLoading(true)
    let handled = false
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => { handled = true; fetchForecastByCoords(pos.coords.latitude, pos.coords.longitude) },
        async err => {
          // permission denied or other error -> fallback to IP-based
          console.warn('Geolocation failed:', err.message)
          try {
            const ipResp = await fetch('https://ipapi.co/json/')
            const ipJson = await ipResp.json()
            if (ipJson && ipJson.latitude && ipJson.longitude) {
              handled = true
              fetchForecastByCoords(ipJson.latitude, ipJson.longitude)
            } else {
              setError('Unable to determine location (geolocation denied and IP fallback failed)')
              setLoading(false)
            }
          } catch (e) {
            setError('Geolocation denied and IP lookup failed')
            setLoading(false)
          }
        },
        { timeout: 10000 }
      )
    }
    // If geolocation not available, try IP lookup directly
    if (!navigator.geolocation) {
      (async () => {
        try {
          const ipResp = await fetch('https://ipapi.co/json/')
          const ipJson = await ipResp.json()
          if (ipJson && ipJson.latitude && ipJson.longitude) {
            fetchForecastByCoords(ipJson.latitude, ipJson.longitude)
          } else {
            setError('Unable to determine location via IP')
            setLoading(false)
          }
        } catch (e) {
          setError('IP lookup failed: ' + (e.message || e))
          setLoading(false)
        }
      })()
    }
  }

  function toggleUnit() {
    setUnit(u => (u === 'C' ? 'F' : 'C'))
  }

  return (
    <div className="container">
      <div className="top">
        <h1>Weather Forecast</h1>
        <div className="controls">
          <button onClick={toggleUnit} className="btn small">Unit: {unit}</button>
          <button onClick={useMyLocation} className="btn small">Use my location</button>
        </div>
      </div>

      <form onSubmit={fetchForecastByCity} className="search">
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="City name (e.g., London)" />
        <button type="submit">Search</button>
      </form>

      {suggestions.length > 0 && (
        <div className="suggestions">
          {suggestions.map(s => (
            <div key={`${s.name}-${s.latitude}-${s.longitude}`} className="suggestion" onClick={() => chooseSuggestion(s)}>
              {s.name}{s.country ? ', ' + s.country : ''}
            </div>
          ))}
        </div>
      )}

      {loading && <p>Loading…</p>}
      {error && <p className="error">{error}</p>}

      {data && (
        <div>
          <h2>{data.city}{data.country ? ', ' + data.country : ''}</h2>
          <Forecast data={data} unit={unit} />
        </div>
      )}
    </div>
  )
}
