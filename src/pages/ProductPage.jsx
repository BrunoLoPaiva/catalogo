import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Carousel from '../components/Carousel'
import { IconBack, IconWhatsApp } from '../components/Icons'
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

  useEffect(() => {
    setProduct(undefined)
    getProduct(id).then(setProduct).catch(() => setProduct(null))
  }, [id])

  useEffect(() => {
    if (product) document.title = `${product.nome} · ${storeName}`
    return () => { document.title = storeName }
  }, [product, storeName])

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
          <a className="btn btn-whatsapp btn-lg cta-desktop" href={whatsappLink(product, whatsapp)} target="_blank" rel="noopener noreferrer">
            <IconWhatsApp /> Tenho interesse
          </a>
          {product.descricao && (
            <div className="product-desc">
              <h2>Descrição</h2>
              <p>{product.descricao}</p>
            </div>
          )}
        </div>
      </div>
      <div className="cta-sticky">
        <div>
          <span className="cta-name">{product.nome}</span>
          <strong>{formatPrice(product.valor)}</strong>
        </div>
        <a className="btn btn-whatsapp" href={whatsappLink(product, whatsapp)} target="_blank" rel="noopener noreferrer">
          <IconWhatsApp /> Tenho interesse
        </a>
      </div>
    </main>
  )
}
