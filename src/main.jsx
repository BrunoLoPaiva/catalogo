import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles.css'

const root = ReactDOM.createRoot(document.getElementById('root'))

if (!import.meta.env.VITE_FIREBASE_API_KEY) {
  // Sem config, o Firebase quebra na inicialização: mostra uma instrução clara em vez de tela branca.
  root.render(
    <main className="container narrow center-block">
      <h1 className="title-sm">Configuração pendente</h1>
      <p className="muted">Configure as variáveis <code>VITE_FIREBASE_*</code> (veja o README). Na Vercel, faça um redeploy depois de salvar.</p>
    </main>,
  )
} else {
  Promise.all([
    import('react-router-dom'),
    import('./App'),
    import('./lib/auth'),
    import('./components/Toast'),
    import('./lib/settings'),
    import('./lib/cart'),
  ]).then(([{ BrowserRouter }, { default: App }, { AuthProvider }, { ToastProvider }, { SettingsProvider }, { CartProvider }]) => {
    root.render(
      <React.StrictMode>
        <BrowserRouter>
          <AuthProvider>
            <SettingsProvider>
              <ToastProvider>
                <CartProvider>
                  <App />
                </CartProvider>
              </ToastProvider>
            </SettingsProvider>
          </AuthProvider>
        </BrowserRouter>
      </React.StrictMode>,
    )
  })
}
