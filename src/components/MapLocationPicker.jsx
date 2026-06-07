import { useEffect, useRef, useState } from 'react'

const LEAFLET_JS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
const LEAFLET_CSS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
const DEFAULT_CENTER = [36.7538, 3.0588]
const DEFAULT_ZOOM = 13

let leafletLoader = null

function ensureLeafletLoaded() {
  if (typeof window === 'undefined') return Promise.reject(new Error('Browser environment is required.'))
  if (window.L) return Promise.resolve(window.L)
  if (leafletLoader) return leafletLoader

  leafletLoader = new Promise((resolve, reject) => {
    let cssLink = document.getElementById('leaflet-css')
    if (!cssLink) {
      cssLink = document.createElement('link')
      cssLink.id = 'leaflet-css'
      cssLink.rel = 'stylesheet'
      cssLink.href = LEAFLET_CSS
      cssLink.crossOrigin = ''
      document.head.appendChild(cssLink)
    }

    let script = document.getElementById('leaflet-js')
    if (!script) {
      script = document.createElement('script')
      script.id = 'leaflet-js'
      script.src = LEAFLET_JS
      script.async = true
      document.body.appendChild(script)
    }

    script.onload = () => {
      if (window.L) resolve(window.L)
      else reject(new Error('Leaflet failed to initialize.'))
    }
    script.onerror = () => reject(new Error('Unable to load map library.'))
  })

  return leafletLoader
}

export default function MapLocationPicker({
  latitude,
  longitude,
  onChange,
  height = 340,
}) {
  const mapContainerRef = useRef(null)
  const mapRef = useRef(null)
  const markerRef = useRef(null)
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)

  const setLocation = (lat, lng, source = 'map') => {
    if (!mapRef.current || !window.L) return
    const numericLat = Number(lat)
    const numericLng = Number(lng)
    if (Number.isNaN(numericLat) || Number.isNaN(numericLng)) return

    const point = [numericLat, numericLng]
    if (!markerRef.current) {
      markerRef.current = window.L.marker(point).addTo(mapRef.current)
    } else {
      markerRef.current.setLatLng(point)
    }

    mapRef.current.setView(point, mapRef.current.getZoom() || DEFAULT_ZOOM)
    onChange?.(numericLat, numericLng, source)
  }

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported on this browser.')
      return
    }

    setError('')
    navigator.geolocation.getCurrentPosition(
      position => {
        setLocation(position.coords.latitude, position.coords.longitude, 'geolocation')
      },
      () => {
        setError('Unable to access your location. Please pick a point on the map.')
      }
    )
  }

  const searchAddress = async () => {
    if (!query.trim()) return

    try {
      setSearching(true)
      setError('')
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query.trim())}`
      const response = await fetch(url)
      const result = await response.json()
      if (!Array.isArray(result) || !result.length) {
        setError('No location found. Try another search.')
        return
      }

      const first = result[0]
      setLocation(first.lat, first.lon, 'search')
    } catch {
      setError('Search failed. Please click directly on the map.')
    } finally {
      setSearching(false)
    }
  }

  useEffect(() => {
    let cancelled = false

    const initMap = async () => {
      try {
        setLoading(true)
        setError('')
        const L = await ensureLeafletLoaded()
        if (cancelled || !mapContainerRef.current) return

        const hasCoords = latitude !== undefined && latitude !== null && longitude !== undefined && longitude !== null
        const center = hasCoords
          ? [Number(latitude), Number(longitude)]
          : DEFAULT_CENTER

        const map = L.map(mapContainerRef.current, {
          zoomControl: true,
          scrollWheelZoom: true,
        }).setView(center, DEFAULT_ZOOM)

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
        }).addTo(map)

        map.on('click', event => {
          setLocation(event.latlng.lat, event.latlng.lng)
        })

        mapRef.current = map
        if (hasCoords) {
          markerRef.current = L.marker(center).addTo(map)
        }

        setReady(true)
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || 'Unable to load map.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    initMap()
    return () => {
      cancelled = true
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
      markerRef.current = null
      setReady(false)
    }
  }, [])

  useEffect(() => {
    if (!ready || !mapRef.current) return
    if (latitude === undefined || latitude === null || longitude === undefined || longitude === null) return
    setLocation(latitude, longitude, 'sync')
  }, [latitude, longitude, ready])

  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden bg-white">
      <div className="p-3 border-b border-gray-100 bg-gray-50">
        <div className="flex flex-wrap gap-2">
          <input
            className="modal-input flex-1 min-w-[180px]"
            placeholder="Search address or city"
            value={query}
            onChange={event => setQuery(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter') {
                event.preventDefault()
                searchAddress()
              }
            }}
          />
          <button className="btn btn-outline !px-3 !py-2" onClick={searchAddress} disabled={searching}>
            {searching ? 'Searching...' : 'Search'}
          </button>
          <button className="btn btn-teal !px-3 !py-2" onClick={useCurrentLocation}>
            Use My Location
          </button>
        </div>
        {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
      </div>

      <div ref={mapContainerRef} style={{ height }} />

      <div className="px-3 py-2 bg-gray-50 border-t border-gray-100 text-xs text-gray-600">
        {loading
          ? 'Loading map...'
          : latitude !== undefined && longitude !== undefined && latitude !== '' && longitude !== ''
            ? `Selected coordinates: ${Number(latitude).toFixed(6)}, ${Number(longitude).toFixed(6)}`
            : 'Click on the map to select clinic location.'}
      </div>
    </div>
  )
}

