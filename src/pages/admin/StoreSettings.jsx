import { useEffect, useState } from 'react'
import { useSettings } from '../../lib/settings'
import { useToast } from '../../components/Toast'
import { IconWhatsApp } from '../../components/Icons'

/** (69) 99999-9999 a partir de dígitos sem o 55 */
const maskPhone = (digits) => {
  const d = digits.slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export default function StoreSettings({ onClose }) {
  const settings = useSettings()
  const toast = useToast()
  const [nome, setNome] = useState(settings.nome)
  // guarda só DDD + número; o 55 é adicionado ao salvar
  const [fone, setFone] = useState((settings.whatsapp || '').replace(/^55/, ''))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !busy && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const submit = async (e) => {
    e.preventDefault()
    const digits = fone.replace(/\D/g, '')
    if (!nome.trim()) return setError('Informe o nome da loja.')
    if (digits.length < 10 || digits.length > 11) return setError('WhatsApp inválido. Use DDD + número.')
    setError(''); setBusy(true)
    try {
      await settings.save({ nome: nome.trim(), whatsapp: '55' + digits })
      toast('Configurações salvas!')
      onClose()
    } catch {
      toast('Erro ao salvar configurações.', 'error')
      setBusy(false)
    }
  }

  const digits = fone.replace(/\D/g, '')
  return (
    <div className="overlay center" onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <form className="dialog" onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="ss-title">
        <h2 id="ss-title" className="title-sm">Configurações da loja</h2>
        <p className="muted">Aparecem no topo do catálogo e no botão do WhatsApp.</p>
        <label className="field"><span>Nome da loja</span>
          <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={60} placeholder="Ex: Loja da Maria" autoFocus />
        </label>
        <label className="field"><span>WhatsApp (com DDD)</span>
          <div className="prefix-input"><span>+55</span>
            <input inputMode="tel" value={maskPhone(digits)} onChange={(e) => setFone(e.target.value.replace(/\D/g, ''))} placeholder="(69) 99999-9999" />
          </div>
        </label>
        {digits.length >= 10 && (
          <a className="test-link" href={`https://wa.me/55${digits}`} target="_blank" rel="noopener noreferrer">
            <IconWhatsApp width="16" height="16" /> Testar número
          </a>
        )}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>Cancelar</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? <span className="spinner sm" /> : 'Salvar'}</button>
        </div>
      </form>
    </div>
  )
}
