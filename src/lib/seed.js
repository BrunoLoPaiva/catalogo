import { newProductId, saveProduct } from './products'
import { coverFrom, imageToDataUrl } from './utils'

const img = (id) => `https://images.unsplash.com/photo-${id}?w=1280&q=80&fm=jpg`

/** Produtos de exemplo (loja de departamentos). Fotos: Unsplash. */
export const SAMPLE_PRODUCTS = [
  {
    nome: 'Fone de Ouvido Bluetooth Over-Ear',
    valor: 349.9,
    descricao: 'Fone sem fio com cancelamento de ruído ativo e até 30 horas de bateria.\n\n• Bluetooth 5.3 com conexão multiponto\n• Almofadas macias de espuma com memória\n• Microfone embutido para chamadas\n• Cabo P2 incluso para uso com fio\n\nCor: preto fosco.',
    fotos: [img('1505740420928-5e560c06d30e'), img('1583394838336-acd977736f90')],
  },
  {
    nome: 'Smartwatch Fitness com GPS',
    valor: 899.0,
    descricao: 'Relógio inteligente com tela AMOLED, GPS integrado e monitoramento de saúde.\n\n• Frequência cardíaca e oxigenação (SpO2)\n• Mais de 100 modos de exercício\n• Resistente à água (5 ATM)\n• Bateria de até 7 dias\n\nPulseira de silicone inclusa. Compatível com Android e iOS.',
    fotos: [img('1546868871-7041f2a55e12'), img('1523275335684-37898b6baf30')],
  },
  {
    nome: 'Tênis de Corrida Performance',
    valor: 459.9,
    descricao: 'Tênis leve com cabedal em malha respirável e entressola de alto amortecimento, ideal para treinos e provas de rua.\n\n• Solado de borracha antiderrapante\n• Palmilha anatômica removível\n• Peso aproximado: 260 g (tam. 40)\n\nTamanhos disponíveis: 37 ao 44.',
    fotos: [img('1542291026-7eec264c27ff'), img('1491553895911-0055eca6402d')],
  },
  {
    nome: 'Sofá 3 Lugares em Veludo Verde',
    valor: 2799.0,
    descricao: 'Sofá retrô em veludo verde-esmeralda com pés de madeira maciça. Conforto e estilo para a sala de estar.\n\n• Dimensões: 210 × 88 × 82 cm\n• Assento com espuma D33\n• Estrutura em madeira de reflorestamento\n\nEntrega e montagem inclusas na região.',
    fotos: [img('1555041469-a586c61ea9bc')],
  },
  {
    nome: 'Caixa de Som Portátil à Prova d’Água',
    valor: 529.9,
    descricao: 'Som potente e grave profundo em um formato compacto. Leve para a praia, piscina ou trilha.\n\n• Certificação IP67 (à prova d’água e poeira)\n• Até 20 horas de reprodução\n• Pareamento de várias caixas\n• Carregamento USB-C\n\nCor: preto.',
    fotos: [img('1608043152269-423dbba4e7e1')],
  },
]

/** Cria os produtos de exemplo. onProgress(feitos, total). */
export async function seedSampleProducts(onProgress) {
  const total = SAMPLE_PRODUCTS.length
  for (let i = 0; i < total; i++) {
    const { fotos: urls, ...p } = SAMPLE_PRODUCTS[i]
    const fotos = await Promise.all(urls.map(async (u) => ({ data: await imageToDataUrl(u) })))
    const capa = await coverFrom(fotos[0].data)
    await saveProduct(newProductId(), { ...p, descricao: p.descricao, ativo: true, capa }, fotos, [], true)
    onProgress?.(i + 1, total)
  }
}
