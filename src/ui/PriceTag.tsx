import { hasPrice, priceText } from '../domain/pricing'
import type { Price } from '../domain/types'
import { useLang } from '../lang'

export function PriceTag({ price, large }: { price: Price; large?: boolean }) {
  const { lang } = useLang()
  const { main, notes } = priceText(price, lang)
  return (
    <span className="block">
      <span className={`block ${hasPrice(price) ? `font-bold ${large ? 'text-2xl' : 'text-lg'}` : 'text-soft'}`}>{main}</span>
      {notes.map((n) => <span key={n} className="block text-sm text-soft">{n}</span>)}
    </span>
  )
}
