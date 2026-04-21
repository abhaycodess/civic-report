import { formatDistanceToNow, format } from 'date-fns'

export const timeAgo = (date) => {
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true })
  } catch {
    return 'Unknown'
  }
}

export const formatDate = (date, fmt = 'MMM d, yyyy') => {
  try {
    return format(new Date(date), fmt)
  } catch {
    return 'Unknown'
  }
}

export const STATUS_CONFIG = {
  Submitted:   { color: 'bg-blue-500/20 text-blue-300 border-blue-500/30',   dot: 'bg-blue-400',   label: 'Submitted' },
  'In Progress': { color: 'bg-amber-500/20 text-amber-300 border-amber-500/30', dot: 'bg-amber-400', label: 'In Progress' },
  Resolved:    { color: 'bg-civic-500/20 text-civic-300 border-civic-500/30', dot: 'bg-civic-400',  label: 'Resolved' },
  Rejected:    { color: 'bg-red-500/20 text-red-300 border-red-500/30',       dot: 'bg-red-400',    label: 'Rejected' },
}

export const CATEGORIES = [
  'Road Damage',
  'Street Light',
  'Garbage',
  'Water Supply',
  'Sewage',
  'Public Safety',
  'Park & Recreation',
  'Traffic',
  'Other',
]

export const CATEGORY_ICONS = {
  'Road Damage':      '🛣️',
  'Street Light':     '💡',
  'Garbage':          '🗑️',
  'Water Supply':     '💧',
  'Sewage':           '🚰',
  'Public Safety':    '🛡️',
  'Park & Recreation':'🌳',
  'Traffic':          '🚦',
  'Other':            '📌',
}

export const STATUS_LIST = ['Submitted', 'In Progress', 'Resolved', 'Rejected']

export const getErrorMessage = (error) =>
  error?.response?.data?.message || error?.message || 'Something went wrong'

export const truncate = (str, n = 120) =>
  str?.length > n ? str.slice(0, n) + '…' : str
