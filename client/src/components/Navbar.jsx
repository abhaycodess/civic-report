import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  FiMap, FiPlusCircle, FiGrid, FiUser, FiShield,
  FiLogOut, FiMenu, FiX, FiAlertCircle
} from 'react-icons/fi'

const NavItem = ({ to, icon: Icon, label, onClick }) => (
  <NavLink
    to={to}
    onClick={onClick}
    className={({ isActive }) =>
      `flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold font-body transition-all duration-200 ${
        isActive
          ? 'bg-civic-500/20 text-civic-400'
          : 'text-ink-400 hover:text-ink-100 hover:bg-ink-800'
      }`
    }
  >
    <Icon size={16} />
    {label}
  </NavLink>
)

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const close = () => setMobileOpen(false)

  return (
    <nav className="sticky top-0 z-50 bg-ink-950/80 backdrop-blur-xl border-b border-ink-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-civic-500 rounded-lg flex items-center justify-center">
              <FiAlertCircle className="text-white" size={18} />
            </div>
            <span className="font-display font-bold text-lg text-ink-50 tracking-tight">
              CivicReport
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            <NavItem to="/dashboard" icon={FiGrid}      label="Dashboard" />
            <NavItem to="/map"       icon={FiMap}       label="Map View" />
            <NavItem to="/report"    icon={FiPlusCircle} label="Report Issue" />
            {isAdmin && <NavItem to="/admin" icon={FiShield} label="Admin" />}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-2">
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold font-body transition-all duration-200 ${
                  isActive ? 'text-civic-400' : 'text-ink-400 hover:text-ink-100'
                }`
              }
            >
              <div className="w-7 h-7 bg-civic-500/20 border border-civic-500/30 rounded-lg flex items-center justify-center">
                <span className="text-civic-400 text-xs font-bold">{user?.name?.[0]?.toUpperCase()}</span>
              </div>
              <span className="max-w-[100px] truncate">{user?.name}</span>
            </NavLink>
            <button onClick={handleLogout} className="p-2 text-ink-500 hover:text-red-400 transition-colors rounded-xl hover:bg-red-400/10">
              <FiLogOut size={16} />
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-ink-400 hover:text-ink-100 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-ink-900 border-t border-ink-800 px-4 py-4 space-y-1 animate-fade-in">
          <NavItem to="/dashboard" icon={FiGrid}       label="Dashboard"    onClick={close} />
          <NavItem to="/map"       icon={FiMap}        label="Map View"     onClick={close} />
          <NavItem to="/report"    icon={FiPlusCircle} label="Report Issue" onClick={close} />
          <NavItem to="/profile"   icon={FiUser}       label="Profile"      onClick={close} />
          {isAdmin && <NavItem to="/admin" icon={FiShield} label="Admin Panel" onClick={close} />}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold font-body text-red-400 hover:bg-red-400/10 transition-all w-full"
          >
            <FiLogOut size={16} /> Logout
          </button>
        </div>
      )}
    </nav>
  )
}
