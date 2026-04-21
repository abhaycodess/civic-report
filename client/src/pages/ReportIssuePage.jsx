import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { reportsService } from '../services/reports'
import MapComponent from '../components/MapComponent'
import { CATEGORIES, getErrorMessage } from '../utils/helpers'
import toast from 'react-hot-toast'
import { FiUpload, FiX, FiMapPin, FiInfo } from 'react-icons/fi'

export default function ReportIssuePage() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', category: '', address: '' })
  const [images, setImages] = useState([])
  const [previews, setPreviews] = useState([])
  const [location, setLocation] = useState(null)
  const [locating, setLocating] = useState(false)

  const handleFiles = (files) => {
    const valid = Array.from(files).filter(f => f.type.startsWith('image/')).slice(0, 5)
    setImages(prev => [...prev, ...valid].slice(0, 5))
    valid.forEach(file => {
      const reader = new FileReader()
      reader.onload = e => setPreviews(prev => [...prev, e.target.result].slice(0, 5))
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (i) => {
    setImages(prev => prev.filter((_, idx) => idx !== i))
    setPreviews(prev => prev.filter((_, idx) => idx !== i))
  }

  const detectLocation = () => {
    if (!navigator.geolocation) { toast.error('Geolocation not supported'); return }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setLocating(false)
        toast.success('Location detected!')
      },
      () => { toast.error('Could not detect location'); setLocating(false) }
    )
  }

  const handleMapClick = useCallback((loc) => setLocation(loc), [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!location) { toast.error('Please select a location on the map'); return }
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('title', form.title)
      fd.append('description', form.description)
      fd.append('latitude', location.lat)
      fd.append('longitude', location.lng)
      fd.append('address', form.address)
      if (form.category) fd.append('category', form.category)
      images.forEach(img => fd.append('images', img))
      const { data } = await reportsService.create(fd)
      toast.success('Issue reported successfully!')
      navigate(`/reports/${data.report._id}`)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8 animate-fade-in">
        <h1 className="font-display font-bold text-3xl text-ink-50 mb-1">Report a Civic Issue</h1>
        <p className="text-ink-400 font-body text-sm">Help your community by documenting issues that need attention</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left column */}
          <div className="space-y-5 animate-slide-up">
            {/* Title */}
            <div className="card p-5">
              <h2 className="font-display font-semibold text-ink-100 mb-4">Issue Details</h2>
              <div className="space-y-4">
                <div>
                  <label className="label mb-2 block">Issue Title *</label>
                  <input
                    type="text"
                    placeholder="e.g. Large pothole on Main Street"
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                    className="input-field"
                    required maxLength={100}
                  />
                </div>
                <div>
                  <label className="label mb-2 block">Description *</label>
                  <textarea
                    placeholder="Describe the issue in detail — severity, exact spot, how long it's been there…"
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    className="input-field resize-none"
                    rows={4}
                    required maxLength={1000}
                  />
                  <p className="text-ink-600 text-xs mt-1 font-body text-right">{form.description.length}/1000</p>
                </div>
                <div>
                  <label className="label mb-2 block">Category <span className="text-ink-600">(auto-detected if empty)</span></label>
                  <select
                    value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Auto Detect</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Images */}
            <div className="card p-5">
              <h2 className="font-display font-semibold text-ink-100 mb-4">Photos <span className="text-ink-500 font-body text-sm font-normal">(up to 5)</span></h2>
              <div
                className="border-2 border-dashed border-ink-700 hover:border-civic-500 rounded-xl p-6 text-center cursor-pointer transition-colors"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={e => e.preventDefault()}
                onDrop={e => { e.preventDefault(); handleFiles(e.dataTransfer.files) }}
              >
                <FiUpload className="mx-auto text-ink-500 mb-2" size={28} />
                <p className="text-ink-400 font-body text-sm">Drag & drop or <span className="text-civic-400">browse files</span></p>
                <p className="text-ink-600 text-xs mt-1 font-body">JPG, PNG, WebP · Max 10MB each</p>
                <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={e => handleFiles(e.target.files)} />
              </div>
              {previews.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {previews.map((src, i) => (
                    <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-ink-900 group">
                      <img src={src} className="w-full h-full object-cover" alt="" />
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <FiX size={10} className="text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right column - Map */}
          <div className="space-y-5 animate-slide-up stagger-2">
            <div className="card overflow-hidden">
              <div className="p-5 border-b border-ink-700">
                <div className="flex items-center justify-between mb-1">
                  <h2 className="font-display font-semibold text-ink-100">Location *</h2>
                  <button type="button" onClick={detectLocation} disabled={locating}
                    className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
                    <FiMapPin size={12} />
                    {locating ? 'Detecting…' : 'Use My Location'}
                  </button>
                </div>
                <p className="text-ink-500 text-xs font-body">Click anywhere on the map to set the issue location</p>
              </div>
              <div className="h-80">
                <MapComponent
                  reports={[]}
                  center={location ? [location.lat, location.lng] : [20.5937, 78.9629]}
                  zoom={location ? 14 : 5}
                  onSelectLocation={handleMapClick}
                  selectedLocation={location}
                  height="100%"
                />
              </div>
              <div className="p-4 bg-ink-900/50">
                {location ? (
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-civic-400 rounded-full animate-pulse" />
                    <span className="text-civic-400 text-xs font-mono">
                      {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-ink-500">
                    <FiInfo size={13} />
                    <span className="text-xs font-body">No location selected</span>
                  </div>
                )}
              </div>
            </div>

            {/* Address */}
            <div className="card p-5">
              <label className="label mb-2 block">Address / Landmark <span className="text-ink-600">(optional)</span></label>
              <div className="relative">
                <FiMapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500" size={15} />
                <input
                  type="text"
                  placeholder="e.g. Near City Hall, MG Road"
                  value={form.address}
                  onChange={e => setForm({ ...form, address: e.target.value })}
                  className="input-field pl-10"
                />
              </div>
            </div>

            <button type="submit" disabled={loading || !location} className="btn-primary w-full py-3 text-base">
              {loading ? 'Submitting…' : '🚨 Submit Issue Report'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
