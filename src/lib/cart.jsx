import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../firebase'

const KEY = 'catalogo:carrinho'
const MAX_QTY = 99
const CartContext = createContext(null)

const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
}

/** Item: { id, nome, valor, capa, qtd } */
export function CartProvider({ children }) {
  const [items, setItems] = useState(load)
  const [open, setOpen] = useState(false)
  const [bump, setBump] = useState(0) // anima o ícone ao adicionar

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)) }
    catch { localStorage.setItem(KEY, JSON.stringify(items.map(({ capa, ...i }) => i))) } // cota cheia: salva sem imagens
  }, [items])

  // Sincroniza entre abas
  useEffect(() => {
    const onStorage = (e) => e.key === KEY && setItems(load())
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  // Atualiza preço/nome e remove itens que saíram do catálogo (inativos ou excluídos)
  useEffect(() => {
    const saved = load()
    if (!saved.length) return
    Promise.allSettled(saved.map((i) => getDoc(doc(db, 'products', i.id)))).then((results) => {
      setItems((current) => current.flatMap((item) => {
        const idx = saved.findIndex((s) => s.id === item.id)
        if (idx === -1) return [item]
        const r = results[idx]
        // permission-denied = produto inativo para o público; outros erros (offline) mantêm o item
        if (r.status === 'rejected') return r.reason?.code === 'permission-denied' ? [] : [item]
        if (!r.value.exists() || r.value.data().ativo !== true) return []
        const p = r.value.data()
        return [{ ...item, nome: p.nome, valor: p.valor, capa: p.capa || item.capa }]
      }))
    })
  }, [])

  const add = useCallback((product, qtd = 1) => {
    setItems((list) => {
      const found = list.find((i) => i.id === product.id)
      if (found) return list.map((i) => (i.id === product.id ? { ...i, qtd: Math.min(MAX_QTY, i.qtd + qtd) } : i))
      return [...list, { id: product.id, nome: product.nome, valor: product.valor, capa: product.capa || '', qtd }]
    })
    setBump((b) => b + 1)
  }, [])

  const setQty = useCallback((id, qtd) => {
    setItems((list) => (qtd <= 0 ? list.filter((i) => i.id !== id) : list.map((i) => (i.id === id ? { ...i, qtd: Math.min(MAX_QTY, qtd) } : i))))
  }, [])

  const remove = useCallback((id) => setItems((list) => list.filter((i) => i.id !== id)), [])
  const clear = useCallback(() => setItems([]), [])

  const value = useMemo(() => ({
    items, open, setOpen, bump, add, setQty, remove, clear,
    count: items.reduce((n, i) => n + i.qtd, 0),
    total: items.reduce((n, i) => n + i.qtd * i.valor, 0),
  }), [items, open, bump, add, setQty, remove, clear])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
export { MAX_QTY }
