import { hasPrice, priceText } from '../domain/pricing'
import type { Price } from '../domain/types'
import { useLang } from '../lang'

export function PriceTag({ price }: { price: Price }) {
  const { lang } = useLang()
  const { main, notes } = priceText(price, lang)
  return (
    <span className="block tabular-nums">
      <span className={`block ${hasPrice(price) ? 'text-title' : ''}`}>{main}</span>
      {notes.map((n) => <span key={n} className="block text-label text-soft">{n}</span>)}
    </span>
  )
}
