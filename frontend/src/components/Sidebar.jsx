import { Headset, LayoutDashboard, Plus, Ticket } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'

const links = [
  { to: '/', label: 'Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/tickets', label: 'All Tickets', Icon: Ticket },
  { to: '/tickets/new', label: 'Create Ticket', Icon: Plus, end: true },
]

export default function Sidebar({ open, onNavigate }) {
  const { pathname } = useLocation()
  const isCreatePage = pathname.replace(/\/+$/, '').toLowerCase() === '/tickets/new'

  return (
    <aside id="app-sidebar" className={open ? 'sidebar sidebar--open' : 'sidebar'}>
      <div className="sidebar__brand">
        <span className="sidebar__mark"><Headset size={20} aria-hidden="true" /></span>
        <span>ResolveIT</span>
      </div>
      <nav className="sidebar__nav" aria-label="Main navigation">
        {links.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end || (to === '/tickets' && isCreatePage)}
            onClick={onNavigate}
          >
            <Icon size={19} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
