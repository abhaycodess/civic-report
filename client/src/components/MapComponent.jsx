import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { STATUS_CONFIG, CATEGORY_ICONS, timeAgo } from '../utils/helpers'

// Fix default icon
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const STATUS_MARKER_COLORS = {
  Submitted:    '#3b82f6',
  'In Progress':'#f59e0b',
  Resolved:     '#22c55e',
  Rejected:     '#ef4444',
}

function createMarkerIcon(status) {
  const color = STATUS_MARKER_COLORS[status] || '#64748b'
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
      <path d="M16 0C7.163 0 0 7.163 0 16c0 10 16 24 16 24s16-14 16-24C32 7.163 24.837 0 16 0z"
        fill="${color}" stroke="white" stroke-width="2"/>
      <circle cx="16" cy="16" r="6" fill="white" opacity="0.9"/>
    </svg>
  `
  return L.divIcon({
    html: svg,
    className: '',
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -42],
  })
}

export default function MapComponent({ reports = [], center = [20.5937, 78.9629], zoom = 5, onSelectLocation, selectedLocation, height = '100%' }) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersRef = useRef([])
  const clickMarkerRef = useRef(null)

  useEffect(() => {
    if (mapInstanceRef.current) return
    const map = L.map(mapRef.current, { zoomControl: true }).setView(center, zoom)

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap © CARTO',
      subdomains: 'abcd',
      maxZoom: 20,
    }).addTo(map)

    mapInstanceRef.current = map

    if (onSelectLocation) {
      map.on('click', (e) => {
        const { lat, lng } = e.latlng
        onSelectLocation({ lat, lng })
        if (clickMarkerRef.current) map.removeLayer(clickMarkerRef.current)
        clickMarkerRef.current = L.marker([lat, lng]).addTo(map)
          .bindPopup(`<span style="color:#f1f5f9;font-size:12px">📍 Selected Location<br/>${lat.toFixed(5)}, ${lng.toFixed(5)}</span>`)
          .openPopup()
      })
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [])

  // Update markers when reports change
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map) return

    markersRef.current.forEach((m) => map.removeLayer(m))
    markersRef.current = []

    reports.forEach((report) => {
      if (!report.location?.coordinates?.length) return
      const [lng, lat] = report.location.coordinates
      if (!lat || !lng) return

      const icon = createMarkerIcon(report.status)
      const marker = L.marker([lat, lng], { icon }).addTo(map)

      const statusCfg = STATUS_CONFIG[report.status] || {}
      const catIcon = CATEGORY_ICONS[report.category] || '📌'
      const popupHtml = `
        <div style="min-width:200px;max-width:240px;font-family:'DM Sans',sans-serif">
          <div style="font-family:'Syne',sans-serif;font-weight:700;font-size:14px;color:#f1f5f9;margin-bottom:8px;line-height:1.4">
            ${catIcon} ${report.title}
          </div>
          <div style="font-size:11px;color:#94a3b8;margin-bottom:8px;line-height:1.5">
            ${report.description?.slice(0, 80)}${report.description?.length > 80 ? '…' : ''}
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
            <span style="font-size:11px;color:#64748b">${report.category}</span>
            <span style="font-size:11px;color:#64748b">${timeAgo(report.createdAt)}</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between">
            <span style="font-size:11px;color:#94a3b8">👍 ${report.upvoteCount || 0} · 💬 ${report.commentCount || 0}</span>
            <a href="/reports/${report._id}" style="font-size:11px;color:#22c55e;font-weight:600;text-decoration:none">View →</a>
          </div>
        </div>
      `

      marker.bindPopup(popupHtml, { maxWidth: 260 })
      markersRef.current.push(marker)
    })
  }, [reports])

  // Update selected location marker
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !selectedLocation) return
    if (clickMarkerRef.current) map.removeLayer(clickMarkerRef.current)
    clickMarkerRef.current = L.marker([selectedLocation.lat, selectedLocation.lng]).addTo(map)
    map.setView([selectedLocation.lat, selectedLocation.lng], 15)
  }, [selectedLocation])

  return (
    <div ref={mapRef} style={{ height, width: '100%', borderRadius: '0' }} />
  )
}
