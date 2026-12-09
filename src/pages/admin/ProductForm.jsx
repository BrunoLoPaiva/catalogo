import { useEffect, useRef, useState } from 'react'
import { useToast } from '../../components/Toast'
import { IconChevron, IconImage, IconX } from '../../components/Icons'
import { getPhotos, newProductId, saveProduct } from '../../lib/products'
import { coverFrom, imageToDataUrl, parsePrice, uid } from '../../lib/utils'

const MAX_PHOTOS = 10

export default function ProductForm({ product, onClose, onSaved }) {
  const toast = useToast()
  const isNew = !product
  const fileInput = useRef(null)

  const [nome, setNome] = useState(product?.nome || '')
  const [descricao, setDescricao] = useState(product?.descricao || '')
  const [valor, setValor] = useState(product ? String(product.valor).replace('.', ',') : '')
  const [ativo, setAtivo] = useState(product?.ativo ?? true)
  // foto: { key, id?, data, ordemOriginal?, processing? }
  const [fotos, setFotos] = useState(isNew ? [] : null)
  const [removidas, setRemovidas] = useState([])
  const [dragOver, setDragOver] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})

  const processing = fotos?.some((f) => f.processing)

  useEffect(() => {
    if (isNew) return
    getPhotos(product.id)
      .then((list) => setFotos(list.map((f) => ({ key: uid(), id: f.id, data: f.data, ordemOriginal: f.ordem }))))
      .catch(() => { toast('Erro ao carregar as fotos.', 'error'); setFotos([]) })
  }, [])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !saving && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  })

  const addFiles = (fileList) => {
    const files = [...fileList].filter((f) => f.type.startsWith('image/'))
    const room = MAX_PHOTOS - (fotos?.length || 0)
    if (files.length > room) toast(`Máximo de ${MAX_PHOTOS} fotos por produto.`, 'error')
    files.slice(0, Math.max(room, 0)).forEach(async (file) => {
      const key = uid()
      const preview = URL.createObjectURL(file)
      setFotos((list) => [...list, { key, data: preview, processing: true }])
      try {
        const data = await imageToDataUrl(file)
        setFotos((list) => list.map((f) => (f.key === key ? { key, data } : f)))
      } catch (e) {
        console.error(e)
        setFotos((list) => list.filter((f) => f.key !== key))
        toast(`Não foi possível processar "${file.name}".`, 'error')
      } finally {
        URL.revokeObjectURL(preview)
      }
    })
  }

  const move = (i, dir) => setFotos((list) => {
    const j = i + dir
    if (j < 0 || j >= list.length) return list
    const copy = [...list]; [copy[i], copy[j]] = [copy[j], copy[i]]
    return copy
  })

  const remove = (f) => {
    setFotos((list) => list.filter((x) => x.key !== f.key))
    if (f.id) setRemovidas((r) => [...r, f.id])
  }

  const submit = async (e) => {
    e.preventDefault()
    const price = parsePrice(valor)
    const errs = {}
    if (!nome.trim()) errs.nome = 'Informe o nome.'
    if (!Number.isFinite(price) || price < 0) errs.valor = 'Informe um valor válido.'
    setErrors(errs)
    if (Object.keys(errs).length) return

    setSaving(true)
    try {
      const capa = fotos.length ? await coverFrom(fotos[0].data) : ''
      const data = { nome: nome.trim(), descricao: descricao.trim(), valor: price, ativo, capa }
      await saveProduct(isNew ? newProductId() : product.id, data, fotos, removidas, isNew)
      toast(isNew ? 'Produto cadastrado!' : 'Alterações salvas!')
      onSaved()
    } catch (err) {
      console.error(err)
      toast('Erro ao salvar. Verifique sua conexão e permissões.', 'error')
      setSaving(false)
    }
  }

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}>
      <form className="drawer" onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="pf-title">
        <div className="drawer-head">
          <h2 id="pf-title" className="title-sm">{isNew ? 'Novo produto' : 'Editar produto'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar" disabled={saving}><IconX /></button>
        </div>

        <div className="drawer-body">
          <section>
            <div className="section-label">
              <span>Fotos</span><span className="muted">{fotos?.length || 0}/{MAX_PHOTOS} · a primeira é a capa</span>
            </div>
            {!fotos ? (
              <div className="photo-grid">{[0, 1, 2].map((i) => <div key={i} className="photo skeleton" />)}</div>
            ) : (
              <div className="photo-grid">
                {fotos.map((f, i) => (
                  <div key={f.key} className={`photo ${i === 0 ? 'cover' : ''} ${f.processing ? 'is-processing' : ''}`}>
                    <img src={f.data} alt="" />
                    {i === 0 && <span className="photo-badge">Capa</span>}
                    {f.processing ? (
                      <div className="photo-center"><span className="spinner sm" /></div>
                    ) : (
                      <div className="photo-tools">
                        <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Mover para esquerda"><IconChevron dir="left" width="16" /></button>
                        <button type="button" onClick={() => remove(f)} aria-label="Remover foto"><IconX width="16" /></button>
                        <button type="button" onClick={() => move(i, 1)} disabled={i === fotos.length - 1} aria-label="Mover para direita"><IconChevron width="16" /></button>
                      </div>
                    )}
                  </div>
                ))}
                {fotos.length < MAX_PHOTOS && (
                  <button
                    type="button"
                    className={`dropzone ${dragOver ? 'over' : ''}`}
                    onClick={() => fileInput.current?.click()}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files) }}
                  >
                    <IconImage /><span>Adicionar fotos</span><small>ou arraste aqui</small>
                  </button>
                )}
              </div>
            )}
            <input ref={fileInput} type="file" accept="image/*" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = '' }} />
            <p className="hint muted">As fotos são otimizadas automaticamente antes de salvar.</p>
          </section>

          <label className="field"><span>Nome *</span>
            <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={120} placeholder="Ex: Tênis de corrida" aria-invalid={!!errors.nome} />
            {errors.nome && <small className="form-error">{errors.nome}</small>}
          </label>

          <label className="field"><span>Valor (R$) *</span>
            <div className="prefix-input"><span>R$</span>
              <input inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0,00" aria-invalid={!!errors.valor} />
            </div>
            {errors.valor && <small className="form-error">{errors.valor}</small>}
          </label>

          <label className="field"><span>Descrição</span>
            <textarea rows={5} value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={5000} placeholder="Detalhes, tamanhos, cores, material..." />
          </label>

          <label className="switch switch-row">
            <input type="checkbox" checked={ativo} onChange={(e) => setAtivo(e.target.checked)} />
            <span className="switch-ui" />
            <span>
              <strong>{ativo ? 'Ativo' : 'Inativo'}</strong>
              <small className="muted block">{ativo ? 'Visível no catálogo público.' : 'Oculto do catálogo, visível só para admins.'}</small>
            </span>
          </label>
        </div>

        <div className="drawer-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>Cancelar</button>
          <button className="btn btn-primary" disabled={saving || processing || !fotos}>
            {saving ? <span className="spinner sm" /> : processing ? 'Processando fotos…' : isNew ? 'Cadastrar' : 'Salvar'}
          </button>
        </div>
      </form>
    </div>
  )
}
