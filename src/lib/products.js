import {
  collection, doc, getDoc, getDocs, query, where, orderBy, updateDoc,
  writeBatch, serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase'

/*
 * products/{id}            -> nome, descricao, valor, ativo, capa (base64 pequena), qtdFotos
 * products/{id}/fotos/{x}  -> ordem, data (base64 da foto em boa resolução)
 * A capa fica no doc principal para o catálogo carregar rápido; as fotos grandes
 * só são baixadas na página do produto (limite de 1 MB por documento).
 */
const col = collection(db, 'products')
const fotosCol = (id) => collection(db, 'products', id, 'fotos')
const toProduct = (d) => ({ id: d.id, ...d.data() })
const byNewest = (a, b) => (b.criadoEm?.seconds || 0) - (a.criadoEm?.seconds || 0)

export const newProductId = () => doc(col).id

/** Público: apenas ativos (a query precisa do filtro para passar nas regras). */
export async function listActiveProducts() {
  const snap = await getDocs(query(col, where('ativo', '==', true)))
  return snap.docs.map(toProduct).sort(byNewest)
}

/** Admin: todos. */
export async function listAllProducts() {
  const snap = await getDocs(query(col, orderBy('criadoEm', 'desc')))
  return snap.docs.map(toProduct)
}

export async function getPhotos(id) {
  const snap = await getDocs(query(fotosCol(id), orderBy('ordem')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/** Produto + fotos. Retorna null se não existe ou não há permissão (inativo). */
export async function getProduct(id) {
  const snap = await getDoc(doc(db, 'products', id))
  if (!snap.exists()) return null
  const fotos = await getPhotos(id)
  return { ...toProduct(snap), fotos }
}

/**
 * Salva produto e fotos numa única transação em lote.
 * fotos: [{ id?, data, ordemOriginal? }] na ordem final. Sem id = foto nova.
 * removidas: ids de fotos existentes que devem ser apagadas.
 */
export async function saveProduct(id, data, fotos, removidas = [], isNew = false) {
  const batch = writeBatch(db)
  const ref = doc(db, 'products', id)
  const base = { ...data, qtdFotos: fotos.length, atualizadoEm: serverTimestamp() }
  if (isNew) batch.set(ref, { ...base, criadoEm: serverTimestamp() })
  else batch.update(ref, base)

  removidas.forEach((fid) => batch.delete(doc(db, 'products', id, 'fotos', fid)))
  fotos.forEach((f, ordem) => {
    if (!f.id) batch.set(doc(fotosCol(id)), { ordem, data: f.data })
    else if (f.ordemOriginal !== ordem) batch.update(doc(db, 'products', id, 'fotos', f.id), { ordem })
  })
  await batch.commit()
}

export async function setActive(id, ativo) {
  await updateDoc(doc(db, 'products', id), { ativo, atualizadoEm: serverTimestamp() })
}

export async function deleteProduct(id) {
  const fotos = await getDocs(fotosCol(id))
  const batch = writeBatch(db)
  fotos.docs.forEach((d) => batch.delete(d.ref))
  batch.delete(doc(db, 'products', id))
  await batch.commit()
}
