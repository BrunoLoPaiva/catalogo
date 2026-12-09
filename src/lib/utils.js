const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const formatPrice = (v) => brl.format(Number(v) || 0)

export function whatsappLink(product, number = '') {
  const url = `${window.location.origin}/produto/${product.id}`
  const msg =
    `Olá! Tenho interesse no produto *${product.nome}* (${formatPrice(product.valor)}).\n` +
    `Ainda está disponível?\n\n${url}`
  const digits = String(number).replace(/\D/g, '')
  const base = digits ? `https://wa.me/${digits}` : 'https://wa.me/'
  return `${base}?text=${encodeURIComponent(msg)}`
}

/** Mensagem de pedido com todos os itens do carrinho. */
export function cartWhatsappLink(items, number = '', { nome = '', obs = '' } = {}) {
  const total = items.reduce((n, i) => n + i.qtd * i.valor, 0)
  const itens = items.map((i) =>
    `• ${i.qtd}x *${i.nome}*\n   ${i.qtd > 1 ? `${formatPrice(i.valor)} cada · ` : ''}${formatPrice(i.qtd * i.valor)}`)
  const linhas = ['Olá! Gostaria de fazer um pedido:', '', ...itens, '', `*Total: ${formatPrice(total)}*`]
  if (nome.trim()) linhas.push('', `Nome: ${nome.trim()}`)
  if (obs.trim()) linhas.push(`${nome.trim() ? '' : '\n'}Observações: ${obs.trim()}`)
  const msg = linhas.join('\n')
  const digits = String(number).replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`
}

/** "1.234,56" | "1234.56" | "R$ 10" -> number */
export function parsePrice(input) {
  if (typeof input === 'number') return input
  let s = String(input).replace(/[^\d.,]/g, '')
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.')
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '') // "1.500" = mil e quinhentos
  const n = parseFloat(s)
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN
}

/**
 * Redimensiona a imagem e devolve um data URL (base64), reduzindo a qualidade
 * até caber em `maxChars`. As fotos ficam salvas direto no Firestore.
 */
export async function imageToDataUrl(source, { maxSize = 1280, maxChars = 600_000 } = {}) {
  const blob = typeof source === 'string' ? await (await fetch(source)).blob() : source
  const bitmap = await createImageBitmap(blob)
  let size = maxSize
  for (let attempt = 0; attempt < 8; attempt++) {
    const scale = Math.min(1, size / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff' // fundo branco para PNG transparente virar JPEG
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    for (const quality of [0.82, 0.72, 0.6, 0.5]) {
      let url = canvas.toDataURL('image/webp', quality)
      if (!url.startsWith('data:image/webp')) url = canvas.toDataURL('image/jpeg', quality) // Safari antigo
      if (url.length <= maxChars) return url
    }
    size = Math.round(size * 0.8)
  }
  throw new Error('Imagem muito grande')
}

export const coverFrom = (src) => imageToDataUrl(src, { maxSize: 600, maxChars: 120_000 })

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
