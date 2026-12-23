import { useStore } from '../store'
import { Call } from './Call'
import { DetailsStep } from './DetailsStep'
import { Review } from './Review'
import { Start } from './Start'
import { TimeStep } from './TimeStep'
import { ChangeTime, VisitPage } from './VisitPage'

export function Customer({ route }: { route: string }) {
  const { draft } = useStore()
  const [, page, code] = route.match(/^(visita|cambiar)-(\w+)$/) ?? []
  if (page === 'visita') return <VisitPage code={code} />
  if (page === 'cambiar') return <ChangeTime code={code} />
  if (route === 'llamada') return <Call />
  // Opening a later step without the earlier answers shows the step that is missing.
  if (route === 'hora' && draft.service) return <TimeStep />
  if (route === 'datos' && draft.service) return draft.slots.length ? <DetailsStep /> : <TimeStep />
  if (route === 'revisar' && draft.service) return !draft.slots.length ? <TimeStep /> : draft.details.name && draft.details.address ? <Review /> : <DetailsStep />
  return <Start />
}
