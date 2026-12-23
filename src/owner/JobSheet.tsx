import { useState, type ReactNode } from 'react'
import { cancel, confirm, confirmBlock, decline, edit, finish, jobMinutes, markSent, offer, schedule, setQuote } from '../domain/bookings'
import { directions, showPhone, whatsapp } from '../domain/contact'
import { options } from '../domain/schedule'
import { at, dateOf, longDate, minutesOf, moment, range } from '../domain/time'
import type { Job, QuoteResult, Slot } from '../domain/types'
import { useLang } from '../lang'
import { message, type MessageKind } from '../messages'
import { useStore } from '../store'
import { Button, Choices, Field, LinkButton, Notice, Sheet, Tag } from '../ui/controls'
import { floors, nextStep, quotes, unitCount, unitTypes } from '../ui/labels'
import { PriceTag } from '../ui/PriceTag'
import { TimePicker } from '../ui/TimePicker'
import { useJobText } from './JobRow'

export function JobSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const { tx, lang, pick } = useLang()
  const { state, now, run } = useStore()
  const [mode, setMode] = useState<'view' | 'time' | 'edit' | 'cancel'>('view')
  const describe = useJobText()
  const job = state.jobs.find((j) => j.id === id)
  if (!job) return null
  const text = describe(job)
  const step = nextStep(job, now)
  const s = job.slots[0]
  const block = confirmBlock(state, job, now)
  const change = job.proposal?.by === 'customer' ? job.proposal : null

  if (mode === 'time') return <PickTime job={job} onDone={() => setMode('view')} />
  if (mode === 'edit') return <EditJob job={job} onDone={() => setMode('view')} />
  if (mode === 'cancel') {
    const confirmed = job.status === 'confirmed'
    return (
      <Sheet title={confirmed ? tx('¿Cancelar esta visita?', 'Cancel this visit?') : tx('¿Rechazar la solicitud?', 'Decline the request?')} onClose={() => setMode('view')} footer={<><Button look="secondary" onClick={() => setMode('view')}>{tx('No, mantenerla', 'No, keep it')}</Button><Button look="danger" onClick={() => { run((st, t) => (confirmed ? cancel(st, id, 'owner', t) : decline(st, id, t))); setMode('view') }}>{confirmed ? tx('Cancelar visita', 'Cancel visit') : tx('Rechazar', 'Decline')}</Button></>}>
        <p>{tx('La hora se abre para otros clientes. Avísale al cliente por WhatsApp o por teléfono.', 'The time opens for other customers. Tell the customer by WhatsApp or phone.')}</p>
      </Sheet>
    )
  }

  if (job.status === 'blocked')
    return (
      <Sheet title={tx('Horario bloqueado', 'Blocked time')} onClose={onClose} footer={<Button look="secondary" onClick={() => { run((st, t) => cancel(st, id, 'owner', t), tx('Horario abierto otra vez.', 'Time open again.')); onClose() }}>{tx('Quitar bloqueo', 'Remove block')}</Button>}>
        <p className="text-lg font-semibold first-letter:uppercase">{longDate(s.date, lang)}, {range(s.start, s.end)}</p>
      </Sheet>
    )

  const pending = job.status === 'requested' || job.status === 'late'
  const reschedule = ['requested', 'late', 'offered', 'followup', 'confirmed', 'call'].includes(job.status)
  const footer = (
    <>
      {pending && !block && <Button onClick={() => run((st, t) => confirm(st, id, t), tx('Visita confirmada.', 'Visit confirmed.'))}>{tx('Confirmar visita', 'Confirm visit')}</Button>}
      {change && <><Button onClick={() => run((st, t) => confirm(st, id, t), tx('Hora cambiada.', 'Time changed.'))}>{tx('Aceptar cambio', 'Accept change')}</Button><Button look="secondary" onClick={() => run((st, t) => decline(st, id, t))}>{tx('Mantener hora original', 'Keep original time')}</Button></>}
      {reschedule && !change && <Button look={(pending && !block) || job.status === 'confirmed' ? 'secondary' : 'primary'} onClick={() => setMode('time')}>{job.status === 'call' ? tx('Agendar visita', 'Schedule visit') : tx('Sugerir otra hora', 'Suggest another time')}</Button>}
    </>
  )

  return (
    <Sheet title={text.title} onClose={onClose} footer={reschedule ? footer : undefined}>
      <div className="space-y-6">
        <div>
          <Tag tone={step.tone}>{pick(step.text)}</Tag>
          {s && <p className="mt-2 text-lg"><span className="block font-bold first-letter:uppercase">{longDate(s.date, lang)}</span>{range(s.start, s.end)}{job.slots.length > 1 && <span className="block text-sm text-soft">{tx(`Reserva ${job.slots.length} horarios seguidos`, `Reserves ${job.slots.length} windows in a row`)}</span>}</p>}
          {job.status === 'requested' && <p className="text-soft">{tx('Contesta antes de', 'Reply before')}: {moment(job.replyBy!, now, lang)}</p>}
        </div>
        {block && <Notice tone="bad">{block === 'taken' ? tx('Otra persona tomó esta hora. Sugiere otra.', 'Someone else took this time. Suggest another.') : tx('Ya pasaron las 6 PM del día antes. Llama al cliente antes de ir.', 'It is past 6 PM the day before. Call the customer before going.')}</Notice>}
        {job.proposal && (
          <Notice tone={change ? 'warn' : 'info'}>
            <p className="font-semibold">{change ? tx('Quiere cambiar a:', 'Wants to change to:') : tx('Le propusiste:', 'You suggested:')}</p>
            <p>{longDate(job.proposal.slots[0].date, lang)}, {range(job.proposal.slots[0].start, job.proposal.slots[0].end)}</p>
            <p className="text-sm">{tx('Guardada hasta', 'Held until')}: {moment(job.proposal.until, now, lang)}</p>
          </Notice>
        )}

        {job.phone && (
          <div className="grid grid-cols-2 gap-2">
            <LinkButton icon="phone" href={`tel:${job.phone}`}>{tx('Llamar', 'Call')}</LinkButton>
            <LinkButton icon="chat" href={whatsapp(job.phone)}>WhatsApp</LinkButton>
            {(job.address || job.pin) && <LinkButton icon="map" className="col-span-2" href={directions(job, text.town)}>{tx('Cómo llegar', 'Directions')}</LinkButton>}
          </div>
        )}

        {job.status === 'confirmed' && s.date <= dateOf(now) && (
          <div className="flex flex-wrap gap-2 *:grow">
            <Button icon="check" onClick={() => run((st, t) => finish(st, id, 'completed', t), tx('Visita completada.', 'Visit completed.'))}>{tx('Visita completada', 'Visit completed')}</Button>
            <Button look="secondary" onClick={() => run((st, t) => finish(st, id, 'noshow', t))}>{tx('Cliente no estaba', 'Not available')}</Button>
          </div>
        )}
        {job.status === 'completed' && <Choices<QuoteResult> legend={tx('Cotización', 'Quote')} items={(Object.keys(quotes) as QuoteResult[]).map((q) => ({ value: q, label: pick(quotes[q]) }))} value={job.quote} onChange={(q) => run((st, t) => setQuote(st, id, q, t))} />}

        <dl className="divide-y divide-line border-y border-line *:py-3">
          <Row label={tx('Servicio', 'Service')}>{[text.service, job.service && `${tx('unidades', 'units')}: ${unitCount(job.units)}`, job.unitType && pick(unitTypes[job.unitType])].filter(Boolean).join(', ')}</Row>
          <Row label={tx('Dirección', 'Address')}>{[job.address, job.area, text.town].filter(Boolean).join(', ') || tx('Falta', 'Missing')}</Row>
          {(job.landmark || job.floor || job.gate) && <Row label={tx('Acceso', 'Access')}>{[job.landmark, job.floor && pick(floors[job.floor]), job.gate && tx('Portón o control de acceso', 'Gate or access control')].filter(Boolean).join(', ')}</Row>}
          {job.phone && <Row label={tx('Teléfono', 'Phone')}>{showPhone(job.phone)}</Row>}
          {job.bestTime && <Row label={tx('Mejor hora para llamar', 'Best time to call')}>{job.bestTime === 'morning' ? tx('Mañana', 'Morning') : tx('Tarde', 'Afternoon')}</Row>}
          {job.price && <Row label={tx('Precio que vio el cliente', 'Price the customer saw')}><PriceTag price={job.price} /></Row>}
          {job.note && <Row label={tx('Nota', 'Note')}>{job.note}</Row>}
        </dl>
        {job.photos.length > 0 && <div className="grid grid-cols-2 gap-2">{job.photos.map((src, i) => <img key={i} src={src} alt={tx(`Foto ${i + 1} del cliente`, `Customer photo ${i + 1}`)} className="w-full rounded-control" />)}</div>}

        {job.phone && <Messages job={job} />}

        <div className="flex flex-wrap gap-x-2 *:px-2!">
          <Button look="quiet" onClick={() => setMode('edit')}>{tx('Editar detalles', 'Edit details')}</Button>
          <LinkButton look="quiet" href={`#visita-${job.code}`}>{tx('Ver página del cliente', 'See customer page')}</LinkButton>
          {(reschedule && !change) && <Button look="quiet" className="text-bad!" onClick={() => setMode('cancel')}>{job.status === 'confirmed' ? tx('Cancelar visita', 'Cancel visit') : tx('Rechazar', 'Decline')}</Button>}
        </div>

        {job.history.length > 0 && (
          <details>
            <summary className="min-h-11 py-2 font-semibold">{tx('Historial', 'History')}</summary>
            <ol className="space-y-2 text-sm">{job.history.map((h, i) => <li key={i}>{pick(h.what)} <span className="text-soft first-letter:uppercase">{moment(h.at, now, lang)}</span></li>)}</ol>
          </details>
        )}
      </div>
    </Sheet>
  )
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => <div className="break-words"><dt className="text-sm text-soft">{label}</dt><dd>{children}</dd></div>

/** Opening a draft proves nothing, so he marks each message himself. */
function Messages({ job }: { job: Job }) {
  const { tx } = useLang()
  const { now, update } = useStore()
  const [minutes, setMinutes] = useState(20)
  const [opened, setOpened] = useState<MessageKind[]>([])
  const kinds: [MessageKind, string][] = [
    ...(job.status === 'confirmed' ? [['confirm', tx('Visita confirmada', 'Visit confirmed')] as [MessageKind, string]] : []),
    ...(job.proposal?.by === 'owner' ? [['offer', tx('Otra hora', 'Another time')] as [MessageKind, string]] : []),
    ...(job.status === 'confirmed' && job.slots[0].date === dateOf(now) ? [['way', tx('Voy de camino', 'On my way')] as [MessageKind, string]] : []),
    ...(job.status === 'followup' && job.priority ? [['moved', tx('Visita movida', 'Visit moved')] as [MessageKind, string]] : []),
    ...(job.status === 'call' ? [['call', tx('Preguntar cuándo llamar', 'Ask when to call')] as [MessageKind, string]] : []),
    ...(job.quote === 'sent' ? [['followup', tx('Seguimiento de cotización', 'Quote follow-up')] as [MessageKind, string]] : []),
    ...(job.status !== 'completed' ? [['link', tx('Enlace de la visita', 'Visit link')] as [MessageKind, string]] : []),
  ]
  if (!kinds.length) return null
  return (
    <section>
      <h3 className="text-lg">{tx('Mensajes listos', 'Ready messages')}</h3>
      <p className="mb-2 text-sm text-soft">{tx('Se abren en WhatsApp. Tú los envías.', 'They open in WhatsApp. You send them.')}</p>
      <ul className="divide-y divide-line border-y border-line">
        {kinds.map(([kind, label]) => (
          <li key={kind} className="py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold">{label}</span>
              <span className="flex items-center gap-2">
                {job.sent.includes(kind) ? <Tag tone="good">{tx('Enviado', 'Sent')}</Tag> : opened.includes(kind) && <Button look="quiet" onClick={() => update((st) => markSent(st, job.id, kind))}>{tx('Ya lo envié', 'I sent it')}</Button>}
                <LinkButton href={whatsapp(job.phone, message(kind, job, now, minutesOf(now) + minutes))} onClick={() => setOpened([...opened, kind])} aria-label={`${tx('Abrir', 'Open')}: ${label}`}>{tx('Abrir', 'Open')}</LinkButton>
              </span>
            </div>
            {kind === 'way' && <Choices hideLegend legend={tx('Minutos para llegar', 'Minutes to arrive')} className="mt-2 grid grid-cols-4 gap-2 *:justify-center *:px-1!" items={[10, 20, 30, 45].map((m) => ({ value: m, label: `${m} min` }))} value={minutes} onChange={setMinutes} />}
          </li>
        ))}
      </ul>
    </section>
  )
}

function PickTime({ job, onDone }: { job: Job; onDone: () => void }) {
  const { tx } = useLang()
  const { state, now, run } = useStore()
  const [town, setTown] = useState(job.town || state.settings.towns[0]?.id)
  const [slots, setSlots] = useState<Slot[]>([])
  const direct = job.status === 'call'
  const list = options(state, { town, minutes: jobMinutes(state, job), now, owner: true, exceptJob: job.id }).filter((o) => o.slots[0].id !== job.slots[0]?.id && (direct || at(o.date, 0) - 6 * 3600_000 > now))
  const save = () => {
    const saved = run((s, t) => (direct ? schedule(s, job.id, slots, t) : offer(s, job.id, slots, t)), direct ? tx('Visita agendada.', 'Visit scheduled.') : tx('Hora guardada. Ahora envíale el mensaje.', 'Time held. Now send the message.'))
    if (saved) onDone()
  }
  return (
    <Sheet title={direct ? tx('Agendar visita', 'Schedule visit') : tx('Sugerir otra hora', 'Suggest another time')} onClose={onDone} footer={<><Button look="secondary" onClick={onDone}>{tx('Volver', 'Go back')}</Button><Button disabled={!slots.length} onClick={save}>{direct ? tx('Guardar visita', 'Save visit') : tx('Guardar y proponer', 'Hold and suggest')}</Button></>}>
      <div className="space-y-5">
        {!direct && <p>{job.status === 'confirmed' ? tx('La hora actual se mantiene hasta que el cliente acepte.', 'The current time stays until the customer accepts.') : tx('Guardamos la hora nueva por 4 horas y soltamos la anterior.', 'We hold the new time for 4 hours and release the old one.')}</p>}
        <Choices legend={tx('Pueblo', 'Town')} items={state.settings.towns.filter((t) => t.on).map((t) => ({ value: t.id, label: t.name }))} value={town} onChange={(t) => { setTown(t); setSlots([]) }} />
        {list.some((o) => o.free) ? <TimePicker key={town} options={list} value={slots[0] ?? null} onChange={(o) => setSlots(o.slots)} /> : <Notice>{tx('No hay horas abiertas en este pueblo. Añade horas en Semana.', 'No open times in this town. Add times in Week.')}</Notice>}
      </div>
    </Sheet>
  )
}

function EditJob({ job, onDone }: { job: Job; onDone: () => void }) {
  const { tx, pick } = useLang()
  const { state, run, notify } = useStore()
  const [f, setF] = useState({ name: job.name, phone: showPhone(job.phone), address: job.address, area: job.area, landmark: job.landmark, note: job.note, pin: job.pin, service: job.service })
  const save = () => {
    const saved = run((s, t) => edit(s, job.id, f, 'owner', t), tx('Detalles guardados.', 'Details saved.'))
    if (saved) onDone()
    else notify(tx('Revisa el teléfono o el enlace del mapa.', 'Check the phone or the map link.'))
  }
  const text = (key: 'name' | 'phone' | 'address' | 'area' | 'landmark' | 'note' | 'pin') => ({ value: f[key], onChange: (e: { target: { value: string } }) => setF({ ...f, [key]: e.target.value }) })
  return (
    <Sheet title={tx('Editar detalles', 'Edit details')} onClose={onDone} footer={<><Button look="secondary" onClick={onDone}>{tx('Volver', 'Go back')}</Button><Button onClick={save}>{tx('Guardar', 'Save')}</Button></>}>
      <div className="space-y-4">
        {!job.price && <Choices legend={tx('Servicio', 'Service')} items={state.settings.services.filter((s) => s.on).map((s) => ({ value: s.id, label: pick(s.name) }))} value={f.service} onChange={(service) => setF({ ...f, service })} />}
        <Field label={tx('Nombre', 'Name')} {...text('name')} />
        <Field label={tx('Teléfono', 'Phone')} type="tel" {...text('phone')} />
        <Field label={tx('Dirección', 'Address')} {...text('address')} />
        <Field optional label={tx('Urbanización o barrio', 'Neighborhood or barrio')} {...text('area')} />
        <Field optional label={tx('Punto de referencia', 'Landmark')} {...text('landmark')} />
        <Field optional label={tx('Enlace del mapa', 'Map link')} hint={tx('Pega el que te enviaron por WhatsApp', 'Paste the one they sent on WhatsApp')} {...text('pin')} />
        <Field optional multiline label={tx('Nota', 'Note')} hint={tx('El cliente no la ve', 'The customer can’t see it')} {...text('note')} />
      </div>
    </Sheet>
  )
}
