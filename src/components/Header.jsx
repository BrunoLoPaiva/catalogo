import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useSettings } from '../lib/settings'
import { useCart } from '../lib/cart'
import { IconBag, IconLogout } from './Icons'

export default function Header() {
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const { storeName, loading } = useSettings()
  const { count, setOpen, bump } = useCart()
  const inAdmin = pathname.startsWith('/admin')

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="brand">{loading ? <span className="skeleton line" style={{ width: 120, display: 'block' }} /> : storeName}</Link>
        {inAdmin ? (
          user && (
            <div className="header-actions">
              <Link to="/" className="btn btn-ghost btn-sm">Ver loja</Link>
              <button className="btn btn-ghost btn-sm" onClick={logout} aria-label="Sair"><IconLogout /> <span className="hide-sm">Sair</span></button>
            </div>
          )
        ) : (
          <button className="cart-btn" onClick={() => setOpen(true)} aria-label={`Abrir carrinho, ${count} ${count === 1 ? 'item' : 'itens'}`}>
            <IconBag />
            {count > 0 && <span key={bump} className="cart-badge">{count > 99 ? '99+' : count}</span>}
          </button>
        )}
      </div>
    </header>
  )
}
