import { Link } from 'react-router-dom'
import { formatPrice } from '../lib/utils'
import { useCart } from '../lib/cart'
import { useToast } from './Toast'
import { IconImage, IconPlus } from './Icons'

export default function ProductCard({ product, index = 0 }) {
  const { add } = useCart()
  const toast = useToast()
  const cover = product.capa

  const quickAdd = (e) => {
    e.preventDefault()
    e.stopPropagation()
    add(product, 1)
    toast(`"${product.nome}" adicionado ao carrinho`)
  }

  return (
    <Link to={`/produto/${product.id}`} className="card" style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}>
      <div className="card-media">
        {cover ? <img src={cover} alt={product.nome} loading="lazy" /> : <div className="no-photo"><IconImage /></div>}
        {product.qtdFotos > 1 && <span className="card-count">{product.qtdFotos} fotos</span>}
        <button className="card-add" onClick={quickAdd} aria-label={`Adicionar ${product.nome} ao carrinho`} title="Adicionar ao carrinho">
          <IconPlus />
        </button>
      </div>
      <div className="card-body">
        <h3 className="card-title">{product.nome}</h3>
        <p className="card-price">{formatPrice(product.valor)}</p>
      </div>
    </Link>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="card skeleton-card" aria-hidden="true">
      <div className="card-media skeleton" />
      <div className="card-body">
        <div className="skeleton line" style={{ width: '80%' }} />
        <div className="skeleton line" style={{ width: '40%' }} />
      </div>
    </div>
  )
}
