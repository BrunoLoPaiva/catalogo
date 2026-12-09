import { useState } from 'react'

export default function ConfirmDialog({ title, message, confirmLabel = 'Confirmar', onCancel, onConfirm }) {
  const [busy, setBusy] = useState(false)
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && !busy && onCancel()}>
      <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="cd-title">
        <h2 id="cd-title" className="title-sm">{title}</h2>
        <p className="muted">{message}</p>
        <div className="dialog-actions">
          <button className="btn btn-ghost" onClick={onCancel} disabled={busy} autoFocus>Cancelar</button>
          <button className="btn btn-danger" disabled={busy} onClick={async () => { setBusy(true); await onConfirm() }}>
            {busy ? <span className="spinner sm" /> : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
