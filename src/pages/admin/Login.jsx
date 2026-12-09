import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../lib/auth'

const ERRORS = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/invalid-email': 'E-mail inválido.',
  'auth/too-many-requests': 'Muitas tentativas. Aguarde um pouco e tente de novo.',
  'auth/network-request-failed': 'Sem conexão com a internet.',
}

export default function Login() {
  const { user, isAdmin, loading, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!loading && user && isAdmin) return <Navigate to="/admin" replace />

  const submit = async (e) => {
    e.preventDefault()
    setError(''); setBusy(true)
    try { await login(email.trim(), password) }
    catch (err) { setError(ERRORS[err.code] || 'Não foi possível entrar.') }
    finally { setBusy(false) }
  }

  return (
    <main className="container login-wrap">
      <form className="panel login" onSubmit={submit}>
        <h1 className="title-sm">Painel administrativo</h1>
        <p className="muted">Entre para gerenciar o catálogo.</p>
        <label className="field"><span>E-mail</span>
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field"><span>Senha</span>
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        {user && !isAdmin && !loading && <p className="form-error">Esta conta não é administradora.</p>}
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? <span className="spinner sm" /> : 'Entrar'}</button>
      </form>
    </main>
  )
}
