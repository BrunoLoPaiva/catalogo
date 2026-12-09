import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Header from './components/Header'
import CartDrawer from './components/CartDrawer'
import Catalog from './pages/Catalog'
import ProductPage from './pages/ProductPage'
import Login from './pages/admin/Login'
import Dashboard from './pages/admin/Dashboard'
import { useAuth } from './lib/auth'

function RequireAdmin({ children }) {
  const { user, isAdmin, loading } = useAuth()
  if (loading) return <div className="page-loader"><span className="spinner" /></div>
  if (!user) return <Navigate to="/admin/login" replace />
  if (!isAdmin) return (
    <main className="container narrow center-block">
      <h1 className="title">Acesso negado</h1>
      <p className="muted">Sua conta não tem permissão de administrador.</p>
    </main>
  )
  return children
}

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return (
    <>
      <Header />
      {!pathname.startsWith('/admin') && <CartDrawer />}
      <Routes>
        <Route path="/" element={<Catalog />} />
        <Route path="/produto/:id" element={<ProductPage />} />
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin" element={<RequireAdmin><Dashboard /></RequireAdmin>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
