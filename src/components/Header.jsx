import { Link, useLocation } from 'react-router-dom'
import { useSettings } from '../lib/settings'
import { useAuth } from '../lib/auth'
import { IconLogout } from './Icons'

export default function Header() {
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const { storeName, loading } = useSettings()
  const inAdmin = pathname.startsWith('/admin')

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="brand">{loading ? <span className="skeleton line" style={{ width: 120, display: 'block' }} /> : storeName}</Link>
        {inAdmin && user ? (
          <div className="header-actions">
            <Link to="/" className="btn btn-ghost btn-sm">Ver loja</Link>
            <button className="btn btn-ghost btn-sm" onClick={logout} aria-label="Sair"><IconLogout /> <span className="hide-sm">Sair</span></button>
          </div>
        ) : inAdmin ? null : (
          <span className="header-tag">Catálogo</span>
        )}
      </div>
    </header>
  )
}
