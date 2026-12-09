import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductForm from './ProductForm'
import ConfirmDialog from './ConfirmDialog'
import StoreSettings from './StoreSettings'
import { useSettings } from '../../lib/settings'
import { useToast } from '../../components/Toast'
import { IconEdit, IconImage, IconPlus, IconSearch, IconSettings, IconTrash } from '../../components/Icons'
import { deleteProduct, listAllProducts, setActive } from '../../lib/products'
import { formatPrice } from '../../lib/utils'
import { seedSampleProducts } from '../../lib/seed'

const FILTERS = { todos: 'Todos', ativos: 'Ativos', inativos: 'Inativos' }

export default function Dashboard() {
  const toast = useToast()
  const [products, setProducts] = useState(null)
  const [filter, setFilter] = useState('todos')
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState(null) // null | 'new' | product
  const [toDelete, setToDelete] = useState(null)
  const [showSettings, setShowSettings] = useState(false)
  const [seeding, setSeeding] = useState(null) // null | { done, total }
  const settings = useSettings()

  const load = () => listAllProducts().then(setProducts).catch((e) => {
    console.error(e); setProducts([]); toast('Erro ao carregar produtos.', 'error')
  })
  useEffect(() => { load() }, [])

  const stats = useMemo(() => {
    const list = products || []
    return { total: list.length, ativos: list.filter((p) => p.ativo).length }
  }, [products])

  const visible = useMemo(() => (products || []).filter((p) => {
    if (filter === 'ativos' && !p.ativo) return false
    if (filter === 'inativos' && p.ativo) return false
    return !q || p.nome.toLowerCase().includes(q.toLowerCase())
  }), [products, filter, q])

  const toggle = async (p) => {
    setProducts((list) => list.map((x) => (x.id === p.id ? { ...x, ativo: !p.ativo } : x)))
    try {
      await setActive(p.id, !p.ativo)
      toast(!p.ativo ? `"${p.nome}" agora está visível` : `"${p.nome}" foi ocultado`)
    } catch {
      setProducts((list) => list.map((x) => (x.id === p.id ? { ...x, ativo: p.ativo } : x)))
      toast('Não foi possível alterar o status.', 'error')
    }
  }

  const seed = async () => {
    setSeeding({ done: 0, total: 5 })
    try {
      await seedSampleProducts((done, total) => setSeeding({ done, total }))
      toast('Produtos de exemplo adicionados!')
    } catch (e) {
      console.error(e)
      toast('Erro ao adicionar exemplos. Verifique as regras e sua conexão.', 'error')
    }
    setSeeding(null)
    load()
  }

  const confirmDelete = async () => {
    const p = toDelete
    try {
      await deleteProduct(p.id)
      setProducts((list) => list.filter((x) => x.id !== p.id))
      toast('Produto excluído.')
    } catch { toast('Erro ao excluir produto.', 'error') }
    setToDelete(null)
  }

  return (
    <main className="container admin">
      <div className="admin-head">
        <div>
          <h1 className="title-sm">Produtos</h1>
          <p className="muted">{stats.total} no total · {stats.ativos} ativos · {stats.total - stats.ativos} inativos</p>
        </div>
        <div className="admin-head-actions">
          <button className="btn btn-ghost" onClick={() => setShowSettings(true)}><IconSettings /> Loja</button>
          <button className="btn btn-primary" onClick={() => setEditing('new')}><IconPlus /> Novo produto</button>
        </div>
      </div>

      {!settings.loading && !settings.whatsapp && (
        <button className="alert" onClick={() => setShowSettings(true)}>
          <strong>Configure o WhatsApp da loja</strong>
          <span>Sem o número, o botão “Tenho interesse” não sabe para onde enviar. Clique para configurar.</span>
        </button>
      )}

      <div className="toolbar">
        <div className="tabs" role="tablist">
          {Object.entries(FILTERS).map(([k, v]) => (
            <button key={k} role="tab" aria-selected={filter === k} className={`tab ${filter === k ? 'on' : ''}`} onClick={() => setFilter(k)}>{v}</button>
          ))}
        </div>
        <label className="search">
          <IconSearch />
          <input type="search" placeholder="Buscar" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar produtos" />
        </label>
      </div>

      {!products ? (
        <div className="admin-list">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="admin-row skeleton" style={{ height: 76 }} />)}</div>
      ) : visible.length === 0 ? (
        <div className="empty">
          <h2>{products.length ? 'Nenhum produto neste filtro' : 'Seu catálogo está vazio'}</h2>
          {!products.length && <><p className="muted">Cadastre o primeiro produto para começar.</p>
            <div className="empty-actions">
              <button className="btn btn-primary" onClick={() => setEditing('new')} disabled={!!seeding}><IconPlus /> Novo produto</button>
              <button className="btn btn-ghost" onClick={seed} disabled={!!seeding}>
                {seeding ? <><span className="spinner sm dark" /> Adicionando {seeding.done}/{seeding.total}…</> : 'Adicionar produtos de exemplo'}
              </button>
            </div></>}
        </div>
      ) : (
        <ul className="admin-list">
          {visible.map((p) => (
            <li key={p.id} className={`admin-row ${p.ativo ? '' : 'is-off'}`}>
              <Link to={`/produto/${p.id}`} className="admin-thumb" title="Ver na loja">
                {p.capa ? <img src={p.capa} alt="" /> : <IconImage width="22" height="22" />}
              </Link>
              <div className="admin-main">
                <strong>{p.nome}</strong>
                <span className="muted">{formatPrice(p.valor)} · {p.qtdFotos || 0} fotos</span>
              </div>
              <label className="switch" title={p.ativo ? 'Ativo' : 'Inativo'}>
                <input type="checkbox" checked={!!p.ativo} onChange={() => toggle(p)} aria-label={`Ativo: ${p.nome}`} />
                <span className="switch-ui" />
                <span className="switch-label hide-sm">{p.ativo ? 'Ativo' : 'Inativo'}</span>
              </label>
              <div className="admin-actions">
                <button className="icon-btn" onClick={() => setEditing(p)} aria-label={`Editar ${p.nome}`}><IconEdit /></button>
                <button className="icon-btn danger" onClick={() => setToDelete(p)} aria-label={`Excluir ${p.nome}`}><IconTrash /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <ProductForm
          product={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load() }}
        />
      )}
      {showSettings && <StoreSettings onClose={() => setShowSettings(false)} />}
      {toDelete && (
        <ConfirmDialog
          title="Excluir produto?"
          message={`"${toDelete.nome}" e suas fotos serão removidos permanentemente.`}
          confirmLabel="Excluir"
          onCancel={() => setToDelete(null)}
          onConfirm={confirmDelete}
        />
      )}
    </main>
  )
}
