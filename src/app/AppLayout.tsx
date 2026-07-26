import { NavLink, Outlet } from 'react-router'
import './AppLayout.css'

const NAV_ITEMS = [
  { to: '/', label: 'Start', end: true },
  { to: '/suche', label: 'Suche', end: false },
  { to: '/raeume', label: 'Räume', end: false },
  { to: '/einstellungen', label: 'Mehr', end: false },
]

export function AppLayout() {
  return (
    <div className="app-layout">
      <div className="app-content">
        <Outlet />
      </div>
      <nav className="bottom-nav" aria-label="Hauptnavigation">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `bottom-nav-link${isActive ? ' active' : ''}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
