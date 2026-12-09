import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../lib/cart'
import { useSettings } from '../lib/settings'
import { cartWhatsappLink, formatPrice } from '../lib/utils'
import QtyStepper from './QtyStepper'
import { IconBag, IconImage, IconTrash, IconWhatsApp, IconX } from './Icons'

export default function CartDrawer() {
  const { items, open, setOpen, setQty, remove, clear, count, total } = useCart()
  const { whatsapp } = useSettings()
  const [nome, setNome] = useState('')
  const [obs, setObs] = useState('')
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open, setOpen])

  useEffect(() => { if (!open) setSent(false) }, [open])

  if (!open) return null
  const close = () => setOpen(false)

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <aside className="drawer cart" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <div className="drawer-head">
          <h2 id="cart-title" className="title-sm">Carrinho {count > 0 && <span className="muted cart-count">({count} {count === 1 ? 'item' : 'itens'})</span>}</h2>
          <button className="icon-btn" onClick={close} aria-label="Fechar carrinho"><IconX /></button>
        </div>

        {sent ? (
          <div className="cart-empty">
            <div className="cart-empty-icon ok"><IconWhatsApp width="28" height="28" /></div>
            <h3>Pedido enviado para o WhatsApp</h3>
            <p className="muted">Conseguiu enviar a mensagem? Se sim, você pode esvaziar o carrinho.</p>
            <div className="empty-actions">
              <button className="btn btn-primary" onClick={() => { clear(); setNome(''); setObs(''); close() }}>Sim, esvaziar carrinho</button>
              <button className="btn btn-ghost" onClick={() => setSent(false)}>Voltar ao carrinho</button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty-icon"><IconBag width="28" height="28" /></div>
            <h3>Seu carrinho está vazio</h3>
            <p className="muted">Explore o catálogo e adicione os produtos que gostar.</p>
            <button className="btn btn-primary" onClick={close}>Ver produtos</button>
          </div>
        ) : (
          <>
            <div className="drawer-body">
              <ul className="cart-list">
                {items.map((i) => (
                  <li key={i.id} className="cart-item">
                    <Link to={`/produto/${i.id}`} onClick={close} className="cart-thumb">
                      {i.capa ? <img src={i.capa} alt="" /> : <IconImage width="20" height="20" />}
                    </Link>
                    <div className="cart-info">
                      <Link to={`/produto/${i.id}`} onClick={close} className="cart-name">{i.nome}</Link>
                      <span className="muted cart-unit">{formatPrice(i.valor)} {i.qtd > 1 && 'cada'}</span>
                      <div className="cart-row">
                        <QtyStepper size="sm" value={i.qtd} min={0} onChange={(q) => setQty(i.id, q)} label={`Quantidade de ${i.nome}`} />
                        <strong>{formatPrice(i.valor * i.qtd)}</strong>
                      </div>
                    </div>
                    <button className="icon-btn danger cart-remove" onClick={() => remove(i.id)} aria-label={`Remover ${i.nome}`}><IconTrash width="16" height="16" /></button>
                  </li>
                ))}
              </ul>

              <details className="cart-extra">
                <summary>Adicionar nome e observações <span className="muted">(opcional)</span></summary>
                <label className="field"><span>Seu nome</span>
                  <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} placeholder="Como podemos te chamar?" />
                </label>
                <label className="field"><span>Observações</span>
                  <textarea rows={3} value={obs} onChange={(e) => setObs(e.target.value)} maxLength={500} placeholder="Tamanho, cor, forma de entrega..." />
                </label>
              </details>
            </div>

            <div className="drawer-foot cart-foot">
              <div className="cart-total">
                <span>Total</span>
                <strong>{formatPrice(total)}</strong>
              </div>
              <a
                className={`btn btn-whatsapp btn-lg btn-block ${whatsapp ? '' : 'is-disabled'}`}
                href={whatsapp ? cartWhatsappLink(items, whatsapp, { nome, obs }) : undefined}
                target="_blank" rel="noopener noreferrer"
                onClick={() => whatsapp && setSent(true)}
                aria-disabled={!whatsapp}
              >
                <IconWhatsApp /> Finalizar pedido no WhatsApp
              </a>
              {!whatsapp && <p className="form-error center">A loja ainda não configurou o WhatsApp.</p>}
              <button className="link-btn" onClick={close}>Continuar comprando</button>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
