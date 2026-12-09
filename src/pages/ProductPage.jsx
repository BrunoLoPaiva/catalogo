import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Carousel from '../components/Carousel'
import { IconBack, IconBag, IconWhatsApp } from '../components/Icons'
import QtyStepper from '../components/QtyStepper'
import { useToast } from '../components/Toast'
import { useCart } from '../lib/cart'
import { getProduct } from '../lib/products'
import { formatPrice, whatsappLink } from '../lib/utils'
import { useAuth } from '../lib/auth'
import { useSettings } from '../lib/settings'

export default function ProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const { storeName, whatsapp } = useSettings()
  const [product, setProduct] = useState(undefined)
  const [qtd, setQtd] = useState(1)
  const cart = useCart()
  const toast = useToast()

  useEffect(() => {
    setProduct(undefined)
    setQtd(1)
    getProduct(id).then(setProduct).catch(() => setProduct(null))
  }, [id])

  useEffect(() => {
    if (product) document.title = `${product.nome} · ${storeName}`
    return () => { document.title = storeName }
  }, [product, storeName])

  const addToCart = () => {
    cart.add({ ...product, capa: product.capa }, qtd)
    toast(`${qtd > 1 ? `${qtd}x ` : ''}"${product.nome}" adicionado ao carrinho`)
    setQtd(1)
  }

  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))

  if (product === undefined) {
    return (
      <main className="container product-page">
        <div className="product-layout">
          <div className="skeleton carousel-skeleton" />
          <div className="product-info">
            <div className="skeleton line" style={{ width: '70%', height: 32 }} />
            <div className="skeleton line" style={{ width: '30%', height: 28 }} />
            <div className="skeleton line" /><div className="skeleton line" /><div className="skeleton line" style={{ width: '60%' }} />
          </div>
        </div>
      </main>
    )
  }

  if (!product) {
    return (
      <main className="container narrow center-block">
        <h1 className="title">Produto indisponível</h1>
        <p className="muted">Este produto não existe ou não está mais disponível.</p>
        <Link to="/" className="btn btn-primary">Ver catálogo</Link>
      </main>
    )
  }

  return (
    <main className="container product-page">
      <button className="back-link" onClick={back}><IconBack /> Voltar</button>
      <div className="product-layout">
        <Carousel images={(product.fotos || []).map((f) => ({ url: f.data }))} alt={product.nome} />
        <div className="product-info">
          {isAdmin && !product.ativo && <span className="badge badge-off">Inativo — visível só para admin</span>}
          <h1 className="product-title">{product.nome}</h1>
          <p className="product-price">{formatPrice(product.valor)}</p>
          {product.ativo !== false && (
            <div className="buy-box cta-desktop">
              <QtyStepper value={qtd} onChange={setQtd} />
              <button className="btn btn-primary btn-lg" onClick={addToCart}><IconBag width="20" height="20" /> Adicionar ao carrinho</button>
            </div>
          )}
          <a className="btn btn-ghost cta-desktop wa-secondary" href={whatsappLink(product, whatsapp)} target="_blank" rel="noopener noreferrer">
            <IconWhatsApp /> Tirar dúvidas no WhatsApp
          </a>
          {product.descricao && (
            <div className="product-desc">
              <h2>Descrição</h2>
              <p>{product.descricao}</p>
            </div>
          )}
        </div>
      </div>
      {product.ativo !== false && <div className="cta-sticky">
        <a className="btn btn-ghost icon-only" href={whatsappLink(product, whatsapp)} target="_blank" rel="noopener noreferrer" aria-label="Tirar dúvidas no WhatsApp">
          <IconWhatsApp />
        </a>
        <QtyStepper value={qtd} onChange={setQtd} />
        <button className="btn btn-primary grow" onClick={addToCart}><IconBag width="18" height="18" /> Adicionar</button>
      </div>}
    </main>
  )
}
