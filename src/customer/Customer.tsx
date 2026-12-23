import { invoiceId, visitCode } from '../router'
import { useStore } from '../store'
import { Call } from './Call'
import { DetailsStep } from './DetailsStep'
import { InvoicePage } from './InvoicePage'
import { Privacy } from './Privacy'
import { Review } from './Review'
import { Start } from './Start'
import { TimeStep } from './TimeStep'
import { ChangeTime, VisitPage } from './VisitPage'

export function Customer({ route }: { route: string }) {
  const { state, draft } = useStore()
  const code = visitCode(route)
  if (code && route.startsWith('factura')) return <InvoicePage key={route} code={code} id={invoiceId(route)} />
  if (code) return route.startsWith('cambiar') ? <ChangeTime key={code} code={code} /> : <VisitPage key={code} code={code} />
  if (route === 'llamada') return <Call />
  if (route === 'privacidad') return <Privacy />
  // The owner may have turned off the chosen service or town since then.
  const service = state.settings.services.some((s) => s.on && s.id === draft.service)
  const time = draft.slots.length > 0 && state.settings.towns.some((t) => t.on && t.id === draft.town)
  // Opening a later step without the earlier answers shows the step that is missing.
  if (route === 'hora' && service) return <TimeStep />
  if (route === 'datos' && service) return time ? <DetailsStep /> : <TimeStep />
  if (route === 'revisar' && service) return !time ? <TimeStep /> : draft.details.name && draft.details.address ? <Review /> : <DetailsStep />
  return <Start />
}
