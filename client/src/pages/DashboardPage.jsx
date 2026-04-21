import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { reportsService } from '../services/reports'
import { useAuth } from '../context/AuthContext'
import IssueCard from '../components/IssueCard'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import { CATEGORIES, STATUS_LIST, getErrorMessage } from '../utils/helpers'
import toast from 'react-hot-toast'
import { FiPlus, FiFilter, FiSearch, FiRefreshCw, FiMap } from 'react-icons/fi'

export default function DashboardPage() {
  const { user } = useAuth()
  const [reports, setReports] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ status: '', category: '', search: '' })
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')

  const fetchReports = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 12 }
      if (filters.status)   params.status   = filters.status
      if (filters.category) params.category = filters.category
      if (filters.search)   params.search   = filters.search
      const { data } = await reportsService.getAll(params)
      setReports(data.reports)
      setPagination(data.pagination)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [filters, page])

  useEffect(() => { fetchReports() }, [fetchReports])

  const applySearch = () => {
    setFilters(f => ({ ...f, search: searchInput }))
    setPage(1)
  }

  const resetFilters = () => {
    setFilters({ status: '', category: '', search: '' })
    setSearchInput('')
    setPage(1)
  }

  const hasFilters = filters.status || filters.category || filters.search

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10 animate-fade-in">
        <div>
          <h1 className="font-display font-bold text-3xl text-ink-50 tracking-tight">
            Welcome, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-ink-400 font-body text-base mt-2">
            {pagination.total ?? '—'} issues in your community
          </p>
        </div>
        <div className="flex gap-4">
          <Link to="/map" className="btn-secondary flex items-center gap-2 text-base px-6 py-2 rounded-lg shadow-sm">
            <FiMap size={18} /> Map View
          </Link>
          <Link to="/report" className="btn-primary flex items-center gap-2 text-base px-6 py-2 rounded-lg shadow-sm">
            <FiPlus size={18} /> Report Issue
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-6 mb-8 animate-slide-up stagger-1 bg-ink-900/80 border border-ink-800 rounded-2xl shadow-md">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="flex-1 flex gap-3">
            <div className="relative flex-1">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500" size={15} />
              <input
                type="text"
                placeholder="Search issues…"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && applySearch()}
                className="input-field pl-10"
              />
            </div>
            <button onClick={applySearch} className="btn-secondary px-4">
              <FiSearch size={15} />
            </button>
          </div>

          {/* Status filter */}
          <select
            value={filters.status}
            onChange={(e) => { setFilters(f => ({ ...f, status: e.target.value })); setPage(1) }}
            className="input-field w-full sm:w-44"
          >
            <option value="">All Statuses</option>
            {STATUS_LIST.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          {/* Category filter */}
          <select
            value={filters.category}
            onChange={(e) => { setFilters(f => ({ ...f, category: e.target.value })); setPage(1) }}
            className="input-field w-full sm:w-48"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          {hasFilters && (
            <button onClick={resetFilters} className="btn-secondary flex items-center gap-2 flex-shrink-0">
              <FiRefreshCw size={14} /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Active filter pills */}
      {hasFilters && (
        <div className="flex flex-wrap gap-2 mb-4 animate-fade-in">
          {filters.status && (
            <span className="flex items-center gap-1.5 text-xs font-semibold font-body px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full">
              Status: {filters.status}
              <button onClick={() => setFilters(f => ({ ...f, status: '' }))} className="hover:text-white">×</button>
            </span>
          )}
          {filters.category && (
            <span className="flex items-center gap-1.5 text-xs font-semibold font-body px-3 py-1 bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-full">
              {filters.category}
              <button onClick={() => setFilters(f => ({ ...f, category: '' }))} className="hover:text-white">×</button>
            </span>
          )}
          {filters.search && (
            <span className="flex items-center gap-1.5 text-xs font-semibold font-body px-3 py-1 bg-ink-700 text-ink-300 border border-ink-600 rounded-full">
              "{filters.search}"
              <button onClick={() => { setFilters(f => ({ ...f, search: '' })); setSearchInput('') }} className="hover:text-white">×</button>
            </span>
          )}
        </div>
      )}

      {/* Issues grid */}
      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
      ) : reports.length === 0 ? (
        <div className="text-center py-20 animate-fade-in">
          <div className="text-5xl mb-4">🏙️</div>
          <h3 className="font-display font-bold text-xl text-ink-300 mb-2">No issues found</h3>
          <p className="text-ink-500 font-body text-sm mb-6">
            {hasFilters ? 'Try adjusting your filters' : 'Be the first to report a civic issue'}
          </p>
          <Link to="/report" className="btn-primary inline-flex items-center gap-2">
            <FiPlus size={15} /> Report First Issue
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {reports.map((report, i) => (
              <div key={report._id} className="animate-slide-up opacity-0" style={{ animationDelay: `${i * 0.04}s`, animationFillMode: 'forwards' }}>
                <IssueCard report={report} />
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-8">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary px-4 py-2 disabled:opacity-40"
              >
                ← Prev
              </button>
              <span className="text-ink-400 font-body text-sm">
                Page {page} of {pagination.pages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                disabled={page === pagination.pages}
                className="btn-secondary px-4 py-2 disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
