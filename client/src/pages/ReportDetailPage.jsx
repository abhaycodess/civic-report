import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { reportsService } from '../services/reports'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'
import MapComponent from '../components/MapComponent'
import LoadingSpinner from '../components/LoadingSpinner'
import { timeAgo, formatDate, CATEGORY_ICONS, STATUS_LIST, getErrorMessage } from '../utils/helpers'
import toast from 'react-hot-toast'
import {
  FiThumbsUp, FiMessageCircle, FiMapPin, FiClock,
  FiUser, FiChevronLeft, FiTrash2, FiSend, FiShield
} from 'react-icons/fi'

export default function ReportDetailPage() {
  const { id } = useParams()
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [upvoting, setUpvoting] = useState(false)
  const [comment, setComment] = useState('')
  const [commenting, setCommenting] = useState(false)
  const [statusUpdate, setStatusUpdate] = useState('')
  const [adminNotes, setAdminNotes] = useState('')
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [activeImage, setActiveImage] = useState(0)

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await reportsService.getById(id)
        setReport(data.report)
        setStatusUpdate(data.report.status)
        setAdminNotes(data.report.adminNotes || '')
      } catch (err) {
        toast.error(getErrorMessage(err))
        navigate('/dashboard')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [id])

  const handleUpvote = async () => {
    if (upvoting) return
    setUpvoting(true)
    try {
      const { data } = await reportsService.upvote(id)
      setReport(r => ({ ...r, upvoteCount: data.upvoteCount, upvotes: data.upvoted
        ? [...(r.upvotes || []), user._id]
        : (r.upvotes || []).filter(uid => uid !== user._id)
      }))
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setUpvoting(false)
    }
  }

  const handleComment = async (e) => {
    e.preventDefault()
    if (!comment.trim()) return
    setCommenting(true)
    try {
      const { data } = await reportsService.addComment(id, comment.trim())
      setReport(r => ({
        ...r,
        comments: [...(r.comments || []), data.comment],
        commentCount: (r.commentCount || 0) + 1,
      }))
      setComment('')
      toast.success('Comment added')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setCommenting(false)
    }
  }

  const handleStatusUpdate = async () => {
    setUpdatingStatus(true)
    try {
      const { data } = await reportsService.updateStatus(id, statusUpdate, adminNotes)
      setReport(r => ({ ...r, status: data.report.status, adminNotes: data.report.adminNotes }))
      toast.success('Status updated')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this report?')) return
    try {
      await reportsService.delete(id)
      toast.success('Report deleted')
      navigate('/dashboard')
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (loading) return <LoadingSpinner full />
  if (!report)  return null

  const catIcon = CATEGORY_ICONS[report.category] || '📌'
  const hasUpvoted = report.upvotes?.some(uid =>
    (typeof uid === 'object' ? uid._id : uid)?.toString() === user?._id?.toString()
  )
  const isAuthor = report.author?._id?.toString() === user?._id?.toString()
  const coords = report.location?.coordinates
  const mapCenter = coords ? [coords[1], coords[0]] : [20.5937, 78.9629]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-ink-400 hover:text-ink-100 text-sm font-body mb-6 transition-colors">
        <FiChevronLeft size={16} /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-5">
          {/* Header card */}
          <div className="card p-6 animate-fade-in">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{catIcon}</span>
                <div>
                  <h1 className="font-display font-bold text-2xl text-ink-50 leading-tight">{report.title}</h1>
                  <p className="text-ink-500 text-xs font-body mt-1">{report.category}</p>
                </div>
              </div>
              <StatusBadge status={report.status} size="lg" />
            </div>

            <p className="text-ink-300 font-body leading-relaxed mb-5">{report.description}</p>

            <div className="flex flex-wrap items-center gap-4 text-ink-500 text-xs font-body border-t border-ink-700 pt-4">
              <span className="flex items-center gap-1.5">
                <FiUser size={12} />
                <span className="text-ink-400">{report.author?.name || 'Unknown'}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <FiClock size={12} />
                {timeAgo(report.createdAt)}
              </span>
              {report.location?.address && (
                <span className="flex items-center gap-1.5">
                  <FiMapPin size={12} />
                  {report.location.address}
                </span>
              )}
              <div className="ml-auto flex items-center gap-3">
                <button
                  onClick={handleUpvote}
                  disabled={upvoting}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    hasUpvoted
                      ? 'bg-civic-500/20 text-civic-400 border border-civic-500/30'
                      : 'bg-ink-700 text-ink-300 hover:bg-civic-500/20 hover:text-civic-400 border border-ink-600'
                  }`}
                >
                  <FiThumbsUp size={12} className={hasUpvoted ? 'fill-current' : ''} />
                  {report.upvoteCount || 0}
                </button>
                <span className="flex items-center gap-1.5 text-ink-500">
                  <FiMessageCircle size={12} />
                  {report.commentCount || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Images */}
          {report.images?.length > 0 && (
            <div className="card overflow-hidden animate-slide-up stagger-1">
              <div className="aspect-video bg-ink-900 overflow-hidden">
                <img src={report.images[activeImage]?.url} alt="" className="w-full h-full object-cover" />
              </div>
              {report.images.length > 1 && (
                <div className="flex gap-2 p-3 bg-ink-900/50">
                  {report.images.map((img, i) => (
                    <button key={i} onClick={() => setActiveImage(i)}
                      className={`w-14 h-10 rounded-lg overflow-hidden border-2 transition-all ${i === activeImage ? 'border-civic-500' : 'border-ink-700'}`}>
                      <img src={img.url} className="w-full h-full object-cover" alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Admin notes */}
          {report.adminNotes && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 animate-fade-in">
              <div className="flex items-center gap-2 mb-2">
                <FiShield size={14} className="text-amber-400" />
                <span className="text-amber-400 text-xs font-semibold font-body uppercase tracking-wider">Admin Note</span>
              </div>
              <p className="text-amber-200 text-sm font-body leading-relaxed">{report.adminNotes}</p>
            </div>
          )}

          {/* Comments */}
          <div className="card p-5 animate-slide-up stagger-2">
            <h3 className="font-display font-semibold text-ink-100 mb-4 flex items-center gap-2">
              <FiMessageCircle size={16} /> Comments ({report.commentCount || 0})
            </h3>

            <div className="space-y-3 mb-4 max-h-96 overflow-y-auto">
              {report.comments?.length === 0 && (
                <p className="text-ink-500 text-sm font-body text-center py-4">No comments yet. Be the first!</p>
              )}
              {report.comments?.map(c => (
                <div key={c._id}
                  className={`rounded-xl p-3.5 ${c.isAdminComment
                    ? 'bg-amber-500/10 border border-amber-500/20'
                    : 'bg-ink-900 border border-ink-700'}`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-6 h-6 bg-ink-700 rounded-lg flex items-center justify-center text-xs font-bold text-ink-300">
                      {c.author?.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <span className={`text-xs font-semibold font-body ${c.isAdminComment ? 'text-amber-400' : 'text-ink-300'}`}>
                      {c.author?.name || 'Unknown'}
                      {c.isAdminComment && <span className="ml-1.5 text-amber-500/70">· Admin</span>}
                    </span>
                    <span className="text-ink-600 text-xs font-body ml-auto">{timeAgo(c.createdAt)}</span>
                  </div>
                  <p className="text-ink-300 text-sm font-body leading-relaxed">{c.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleComment} className="flex gap-2">
              <input
                type="text"
                placeholder="Add a comment…"
                value={comment}
                onChange={e => setComment(e.target.value)}
                className="input-field flex-1"
                maxLength={500}
              />
              <button type="submit" disabled={commenting || !comment.trim()} className="btn-primary flex items-center gap-1.5 px-4">
                <FiSend size={14} />
              </button>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Map */}
          <div className="card overflow-hidden animate-slide-up stagger-1">
            <div className="p-4 border-b border-ink-700">
              <h3 className="font-display font-semibold text-ink-100 text-sm flex items-center gap-2">
                <FiMapPin size={14} /> Location
              </h3>
            </div>
            <div className="h-52">
              <MapComponent
                reports={[report]}
                center={mapCenter}
                zoom={15}
                height="100%"
              />
            </div>
            {report.location?.address && (
              <div className="px-4 py-3 bg-ink-900/50">
                <p className="text-ink-400 text-xs font-body">{report.location.address}</p>
              </div>
            )}
          </div>

          {/* Meta info */}
          <div className="card p-5 animate-slide-up stagger-2 space-y-3">
            <h3 className="font-display font-semibold text-ink-100 text-sm">Details</h3>
            <div className="space-y-2 text-sm font-body">
              <div className="flex justify-between">
                <span className="text-ink-500">Status</span>
                <StatusBadge status={report.status} size="sm" />
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Category</span>
                <span className="text-ink-300">{report.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Reported</span>
                <span className="text-ink-300">{formatDate(report.createdAt)}</span>
              </div>
              {report.resolvedAt && (
                <div className="flex justify-between">
                  <span className="text-ink-500">Resolved</span>
                  <span className="text-civic-400">{formatDate(report.resolvedAt)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-ink-500">Reporter</span>
                <span className="text-ink-300">{report.author?.name}</span>
              </div>
            </div>
          </div>

          {/* Admin panel */}
          {isAdmin && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5 animate-slide-up stagger-3">
              <h3 className="font-display font-semibold text-amber-400 text-sm mb-4 flex items-center gap-2">
                <FiShield size={14} /> Admin Controls
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="label mb-2 block text-amber-600">Update Status</label>
                  <select
                    value={statusUpdate}
                    onChange={e => setStatusUpdate(e.target.value)}
                    className="input-field text-sm"
                  >
                    {STATUS_LIST.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label mb-2 block text-amber-600">Admin Notes</label>
                  <textarea
                    value={adminNotes}
                    onChange={e => setAdminNotes(e.target.value)}
                    className="input-field resize-none text-sm"
                    rows={3}
                    placeholder="Internal notes visible to users…"
                  />
                </div>
                <button onClick={handleStatusUpdate} disabled={updatingStatus} className="btn-primary w-full text-sm">
                  {updatingStatus ? 'Updating…' : 'Update Status'}
                </button>
              </div>
            </div>
          )}

          {/* Delete */}
          {(isAuthor || isAdmin) && (
            <button onClick={handleDelete} className="btn-danger w-full flex items-center justify-center gap-2 animate-slide-up stagger-4">
              <FiTrash2 size={14} /> Delete Report
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
