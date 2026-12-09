import { IconMinus, IconPlus } from './Icons'
import { MAX_QTY } from '../lib/cart'

export default function QtyStepper({ value, onChange, min = 1, size = 'md', label = 'Quantidade' }) {
  return (
    <div className={`qty qty-${size}`} role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Diminuir"><IconMinus /></button>
      <span aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label="Aumentar"><IconPlus width="16" height="16" /></button>
    </div>
  )
}
