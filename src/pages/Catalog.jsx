import { useEffect, useMemo, useState } from 'react'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'
import { IconSearch } from '../components/Icons'
import { listActiveProducts } from '../lib/products'
import { useSettings } from '../lib/settings'

const SORTS = {
  recentes: { label: 'Mais recentes', fn: () => 0 },
  menor: { label: 'Menor preço', fn: (a, b) => a.valor - b.valor },
  maior: { label: 'Maior preço', fn: (a, b) => b.valor - a.valor },
}
const normalize = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function Catalog() {
  const { storeName, loading: loadingSettings } = useSettings()
  const [products, setProducts] = useState(null)
  const [error, setError] = useState(false)
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('recentes')

  useEffect(() => {
    listActiveProducts().then(setProducts).catch((e) => { console.error(e); setError(true) })
  }, [])

  const visible = useMemo(() => {
    if (!products) return []
    const term = normalize(q.trim())
    const list = term ? products.filter((p) => normalize(p.nome + ' ' + p.descricao).includes(term)) : products
    return [...list].sort(SORTS[sort].fn)
  }, [products, q, sort])

  return (
    <main className="container">
      <section className="hero">
        {loadingSettings ? <div className="skeleton" style={{ height: 44, width: 260 }} /> : <h1 className="title">{storeName}</h1>}
        <p className="muted">Escolha um produto e fale com a gente direto pelo WhatsApp.</p>
      </section>

      <div className="toolbar">
        <label className="search">
          <IconSearch />
          <input type="search" placeholder="Buscar produtos" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar produtos" />
        </label>
        <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar">
          {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {error ? (
        <div className="empty"><h2>Não foi possível carregar o catálogo</h2><p className="muted">Verifique sua conexão e tente novamente.</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>Tentar novamente</button></div>
      ) : !products ? (
        <div className="grid">{Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}</div>
      ) : visible.length === 0 ? (
        <div className="empty">
          <h2>{q ? 'Nenhum produto encontrado' : 'Nenhum produto por aqui ainda'}</h2>
          <p className="muted">{q ? 'Tente buscar por outro termo.' : 'Volte em breve para ver as novidades.'}</p>
          {q && <button className="btn btn-ghost" onClick={() => setQ('')}>Limpar busca</button>}
        </div>
      ) : (
        <>
          <p className="result-count muted">{visible.length} {visible.length === 1 ? 'produto' : 'produtos'}</p>
          <div className="grid">{visible.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div>
        </>
      )}
    </main>
  )
}
