import { Outlet, NavLink } from 'react-router-dom'
import { LayoutDashboard, BookOpen, ClipboardList, FolderOpen, User, Search, History, ClipboardCheck, Ship, ShieldCheck } from 'lucide-react'
import { StatusProvider, useStatus } from '../contexts/StatusContext'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/analyze', icon: Search, label: 'Analyze' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/practice', icon: BookOpen, label: 'Practice' },
  { to: '/assessments', icon: ClipboardList, label: 'Assessments' },
  { to: '/resources', icon: FolderOpen, label: 'Resources' },
  { to: '/profile', icon: User, label: 'Profile' },
  { to: '/prp/07-test', icon: ClipboardCheck, label: 'Test Checklist' },
  { to: '/prp/08-ship', icon: Ship, label: 'Ship' },
  { to: '/prp/proof', icon: ShieldCheck, label: 'Proof' },
]

function StatusBadge() {
  const { isShipped } = useStatus()
  return (
    <span
      className={`px-3 py-1 text-xs font-medium rounded-full ${
        isShipped
          ? 'bg-green-100 text-green-800 border border-green-200'
          : 'bg-gray-100 text-gray-600 border border-gray-200'
      }`}
    >
      {isShipped ? 'Shipped' : 'In Progress'}
    </span>
  )
}

export default function DashboardLayout() {
  return (
    <StatusProvider>
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Placement Prep</h2>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 border-b border-gray-200 flex items-center justify-between px-6 bg-white gap-4">
          <span className="text-gray-500">Placement Prep</span>
          <div className="flex items-center gap-4">
            <StatusBadge />
            <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center">
            <User className="w-5 h-5 text-primary" />
          </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
    </StatusProvider>
  )
}
