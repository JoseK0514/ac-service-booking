import { useState } from 'react'
import { confirmBlock, jobMinutes } from '../domain/bookings'
import { showPhone, whatsapp } from '../domain/contact'
import { owes } from '../domain/invoices'
import { openingOf, type JobFields } from '../domain/owner'
import { canErase, isErased } from '../domain/privacy'
import { options } from '../domain/schedule'
import { at, dateOf, longDate, minutesOf, moment, range } from '../domain/time'
import type { Job, QuoteResult, Slot } from '../domain/types'
import { useLang } from '../lang'
import { message, type MessageKind } from '../messages'
import { DEMO, useOwnerStore } from '../store'
import { Button, Choices, Fact, Facts, Field, LinkButton, PhoneField, Sheet, Status } from '../ui/controls'
import { floors, nextStep, quotes, unitCount, unitTypes } from '../ui/labels'
import { photoLink } from '../ui/Photo'
import { PriceTag } from '../ui/PriceTag'
import { TimePicker } from '../ui/TimePicker'
import { InvoiceRow } from './Invoices'
import { InvoiceSheet } from './InvoiceSheet'
import { Actions, JobMark, useJobText } from './JobRow'

export function JobSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const { tx, lang, pick } = useLang()
  const { state, now, save } = useOwnerStore()
  const [mode, setMode] = useState<'view' | 'time' | 'edit' | 'cancel' | 'erase'>('view')
  const [bill, setBill] = useState<{ invoice?: string; job?: Job } | null>(null)
  /** The tapped answer shows at once and goes back if it was not saved. */
  const [quote, setQuote] = useState<QuoteResult | null>(null)
  const describe = useJobText()
  const job = state.jobs.find((j) => j.id === id)
  if (!job) return null
  const text = describe(job)
  const step = nextStep(job, now)
  const s = job.slots[0]
  const block = confirmBlock(state, job, now)
  const opening = openingOf(job)
  const change = job.proposal?.by === 'customer' ? job.proposal : null

  if (bill) return <InvoiceSheet {...bill} onClose={() => setBill(null)} />
  if (mode === 'time') return <PickTime job={job} onDone={() => setMode('view')} />
  if (mode === 'edit') return <EditJob job={job} onDone={() => setMode('view')} />
  if (mode === 'cancel') {
    const confirmed = job.status === 'confirmed'
    return (
      <Sheet title={confirmed ? tx('¿Cancelar esta visita?', 'Cancel this visit?') : tx('¿Rechazar la solicitud?', 'Decline the request?')} onClose={() => setMode('view')} footer={<><Button look="secondary" onClick={() => setMode('view')}>{tx('No, mantenerla', 'No, keep it')}</Button><Button look="danger" onClick={async () => { await save({ action: confirmed ? 'cancel' : 'decline', id, opening }); setMode('view') }}>{confirmed ? tx('Cancelar visita', 'Cancel visit') : tx('Rechazar', 'Decline')}</Button></>}>
        <div className="flex items-center gap-4"><JobMark job={job} /><p className="min-w-0"><span className="block text-title">{text.title}</span><span className="block text-soft">{text.service}</span>{text.when && <span className="block tabular-nums">{text.when}</span>}</p></div>
        <p className="mt-4">{tx('La hora queda abierta para otros clientes. Después te damos el mensaje para avisarle.', 'The time opens for other customers. Next you get the message to tell them.')}</p>
      </Sheet>
    )
  }

  if (mode === 'erase')
    return (
      <Sheet title={tx('¿Borrar los datos de este cliente?', 'Erase this customer’s details?')} onClose={() => setMode('view')} footer={<><Button look="secondary" onClick={() => setMode('view')}>{tx('No, guardarlos', 'No, keep them')}</Button><Button look="danger" onClick={async () => { await save({ action: 'erase', id }, tx('Datos borrados.', 'Details erased.')); setMode('view') }}>{tx('Borrar datos', 'Erase details')}</Button></>}>
        <div className="space-y-3">
          <p>{tx(`Se borran el nombre, el teléfono, la dirección, las notas y las fotos de ${text.title}. Su enlace deja de abrir.`, `This erases the name, phone, address, notes and photos of ${text.title}. Their link stops working.`)}</p>
          <p>{tx('Se quedan el servicio, el pueblo, la fecha, el precio, la cotización y las facturas sin su nombre. No se puede deshacer.', 'The service, town, date, price, quote and invoices without the name stay. You cannot undo this.')}</p>
        </div>
      </Sheet>
    )

  const erased = isErased(job)
  const invoices = state.invoices.filter((i) => i.job === id)
  const billable = job.status === 'completed' && !erased
  if (job.status === 'blocked')
    return (
      <Sheet title={tx('Horario bloqueado', 'Blocked time')} onClose={onClose} footer={<Button look="secondary" onClick={async () => { if (await save({ action: 'cancel', id, opening }, tx('Horario abierto otra vez.', 'Time open again.'))) onClose() }}>{tx('Quitar bloqueo', 'Remove block')}</Button>}>
        <p className="text-title tabular-nums first-letter:uppercase">{longDate(s.date, lang)}, {range(s.start, s.end)}</p>
      </Sheet>
    )

  const pending = job.status === 'requested' || job.status === 'late'
  const reschedule = ['requested', 'late', 'offered', 'followup', 'confirmed', 'call'].includes(job.status)
  const footer = (
    <>
      {pending && !block && <Button onClick={() => save({ action: 'confirm', id, opening }, tx('Visita confirmada.', 'Visit confirmed.'))}>{tx('Confirmar visita', 'Confirm visit')}</Button>}
      {change && <><Button onClick={() => save({ action: 'confirm', id, opening }, tx('Hora cambiada.', 'Time changed.'))}>{tx('Aceptar cambio', 'Accept change')}</Button><Button look="secondary" onClick={() => save({ action: 'keep', id })}>{tx('Mantener hora original', 'Keep original time')}</Button></>}
      {reschedule && !change && <Button look={(pending && !block) || job.status === 'confirmed' ? 'secondary' : 'primary'} onClick={() => setMode('time')}>{job.status === 'call' ? tx('Agendar visita', 'Schedule visit') : tx('Sugerir otra hora', 'Suggest another time')}</Button>}
    </>
  )

  return (
    <Sheet title={text.title} onClose={onClose} footer={reschedule ? footer : undefined}>
      <div className="space-y-6">
        <div className="flex items-start gap-4">
          <JobMark job={job} />
          <div className="min-w-0">
          <p><Status tone={step.tone}>{pick(step.text)}</Status></p>
          {s && <p className="tabular-nums"><span className="block text-h2 first-letter:uppercase">{longDate(s.date, lang)}</span>{range(s.start, s.end)}{job.slots.length > 1 && <span className="block text-label text-soft">{tx(`Reserva ${job.slots.length} horarios seguidos`, `Reserves ${job.slots.length} windows in a row`)}</span>}</p>}
          {job.status === 'requested' && <p className="text-soft">{tx('Contesta antes de', 'Reply before')}: {moment(job.replyBy!, now, lang)}</p>}
          </div>
        </div>
        {block && <p className="font-medium text-bad">{block === 'taken' ? tx('Otra persona tomó esta hora. Sugiere otra.', 'Someone else took this time. Suggest another.') : tx('Ya pasaron las 6 PM del día antes. Llama al cliente antes de ir.', 'It is past 6 PM the day before. Call the customer before going.')}</p>}
        {job.proposal && (
          <section className="border-t border-line pt-4">
            <p>{change ? tx('Quiere cambiar a:', 'Wants to change to:') : tx('Le propusiste:', 'You suggested:')}</p>
            <p className="text-title tabular-nums first-letter:uppercase">{longDate(job.proposal.slots[0].date, lang)}, {range(job.proposal.slots[0].start, job.proposal.slots[0].end)}</p>
            <p className="text-soft">{tx('Guardada hasta', 'Held until')}: {moment(job.proposal.until, now, lang)}</p>
          </section>
        )}

        {job.phone && (
          <Actions job={job} town={text.town} />
        )}

        {job.status === 'confirmed' && s.date <= dateOf(now) && (
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => save({ action: 'finish', id, outcome: 'completed' }, tx('Visita completada.', 'Visit completed.'))}>{tx('Visita completada', 'Visit completed')}</Button>
            <Button look="secondary" onClick={() => save({ action: 'finish', id, outcome: 'noshow' })}>{tx('Cliente no estaba', 'Not available')}</Button>
          </div>
        )}
        {job.status === 'completed' && job.slots.length > 0 && <Choices<QuoteResult> legend={tx('Cotización', 'Quote')} items={(Object.keys(quotes) as QuoteResult[]).map((q) => ({ value: q, label: pick(quotes[q]) }))} value={quote ?? job.quote} onChange={async (q) => { setQuote(q); await save({ action: 'quote', id, quote: q }); setQuote(null) }} />}

        {job.phone && <Messages job={job} />}

        {(invoices.length > 0 || billable) && (
          <section>
            <h3 className="mb-2">{tx('Facturas', 'Invoices')}</h3>
            {invoices.length > 0 && <ul className="-mx-5 mb-3 divide-y divide-line border-y border-line">{invoices.map((i) => <InvoiceRow key={i.id} hideWho invoice={i} onOpen={() => setBill({ invoice: i.id })} />)}</ul>}
            {billable && <Button look="secondary" icon={invoices.length ? 'plus' : 'bill'} onClick={() => setBill({ job })}>{invoices.length ? tx('Otra factura', 'Another invoice') : tx('Crear factura', 'Create invoice')}</Button>}
          </section>
        )}

        <Facts className="border-y border-line">
          <Fact label={tx('Servicio', 'Service')}>{text.service}{(job.service || job.unitType) && <span className="block text-soft">{[job.service && `${tx('Unidades', 'Units')}: ${unitCount(job.units)}`, job.unitType && pick(unitTypes[job.unitType])].filter(Boolean).join(', ')}</span>}</Fact>
          {!erased && <Fact label={tx('Dirección', 'Address')}>{[job.address, job.area, text.town].filter(Boolean).join(', ') || tx('Falta', 'Missing')}</Fact>}
          {(job.landmark || job.floor || job.gate) && <Fact label={tx('Acceso', 'Access')}>{[job.landmark, job.floor && pick(floors[job.floor]), job.gate && tx('Portón o control de acceso', 'Gate or access control')].filter(Boolean).join(', ')}</Fact>}
          {job.phone && <Fact label={tx('Teléfono', 'Phone')}><span className="tabular-nums">{showPhone(job.phone)}</span></Fact>}
          {job.bestTime && <Fact label={tx('Llamar en la', 'Call in the')}>{job.bestTime === 'morning' ? tx('Mañana', 'Morning') : tx('Tarde', 'Afternoon')}</Fact>}
          {job.price && <Fact label={tx('Precio que vio', 'Price they saw')}><PriceTag price={job.price} /></Fact>}
          {job.note && <Fact label={tx('Nota', 'Note')}>{job.note}</Fact>}
        </Facts>
        {job.photos.length > 0 && <div className="grid grid-cols-2 gap-2">{job.photos.map((photo, i) => {
          const image = <img src={photoLink(photo)} alt={tx(`Foto ${i + 1} del cliente`, `Customer photo ${i + 1}`)} loading="lazy" className="aspect-square w-full rounded-control bg-line object-cover outline-1 -outline-offset-1 outline-black/10" />
          // Opens whole, to zoom in on the unit's label. A browser does not open the example's pictures alone.
          return DEMO ? <div key={photo}>{image}</div> : <a key={photo} href={photoLink(photo)} target="_blank" rel="noreferrer">{image}</a>
        })}</div>}

        <div className="flex flex-wrap gap-x-6">
          {!erased && <><Button look="quiet" onClick={() => setMode('edit')}>{tx('Editar detalles', 'Edit details')}</Button>
          <LinkButton look="quiet" href={`#visita-${job.code}`}>{tx('Ver página del cliente', 'See customer page')}</LinkButton></>}
          {canErase(job) && !owes(state, id) && <Button look="remove" onClick={() => setMode('erase')}>{tx('Borrar datos del cliente', 'Erase customer details')}</Button>}
          {(reschedule && !change) && <Button look="remove" onClick={() => setMode('cancel')}>{job.status === 'confirmed' ? tx('Cancelar visita', 'Cancel visit') : tx('Rechazar', 'Decline')}</Button>}
        </div>

        {canErase(job) && owes(state, id) && <p className="text-soft">{tx('Tiene una factura sin pagar. Anota el pago o anúlala antes de borrar sus datos.', 'There is an unpaid invoice. Record the payment or void it before erasing their details.')}</p>}

        {job.history.length > 0 && (
          <details>
            <summary className="min-h-11 py-2 font-medium">{tx('Historial', 'History')}</summary>
            <ol className="space-y-2">{job.history.map((h, i) => <li key={i}>{pick(h.what)} <span className="text-soft first-letter:uppercase">{moment(h.at, now, lang)}</span></li>)}</ol>
          </details>
        )}
      </div>
    </Sheet>
  )
}

/** Opening a draft proves nothing, so he marks each message himself. */
function Messages({ job }: { job: Job }) {
  const { tx } = useLang()
  const { now, save } = useOwnerStore()
  const [minutes, setMinutes] = useState(20)
  const [opened, setOpened] = useState<MessageKind[]>([])
  const kinds: [MessageKind, string][] = [
    ...(job.status === 'confirmed' ? [['confirm', tx('Visita confirmada', 'Visit confirmed')] as [MessageKind, string]] : []),
    ...(job.proposal?.by === 'owner' ? [['offer', tx('Otra hora', 'Another time')] as [MessageKind, string]] : []),
    ...(job.status === 'confirmed' && job.slots[0].date === dateOf(now) ? [['way', tx('Voy de camino', 'On my way')] as [MessageKind, string]] : []),
    ...(job.status === 'followup' && job.priority ? [['moved', tx('Visita movida', 'Visit moved')] as [MessageKind, string]] : []),
    ...(job.status === 'call' ? [['call', tx('Preguntar cuándo llamar', 'Ask when to call')] as [MessageKind, string]] : []),
    ...(job.quote === 'sent' ? [['followup', tx('Seguimiento de cotización', 'Quote follow-up')] as [MessageKind, string]] : []),
    // Only when the owner ended it. A customer who canceled already knows.
    ...(['canceled', 'declined'].includes(job.status) && job.history.at(-1)?.who === 'owner' ? [['canceled', tx('No podemos ir', 'We can’t come')] as [MessageKind, string]] : []),
    ...(['requested', 'late', 'offered', 'confirmed', 'followup', 'call'].includes(job.status) ? [['link', tx('Enlace de la visita', 'Visit link')] as [MessageKind, string]] : []),
  ]
  if (!kinds.length) return null
  return (
    <section>
      <h3>{tx('Mensajes listos', 'Ready messages')}</h3>
      <p className="mb-2 text-soft">{tx('Se abren en WhatsApp. Tú los envías.', 'They open in WhatsApp. You send them.')}</p>
      <ul className="divide-y divide-line border-y border-line">
        {kinds.map(([kind, label]) => (
          <li key={kind} className="py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="min-w-0 grow basis-40"><span className="block font-medium">{label}</span><span className="line-clamp-2 text-label text-soft">{message(kind, job, now, minutesOf(now) + minutes)}</span></span>
              <span className="flex items-center gap-4">
                {job.sent.includes(kind) ? <Status>{tx('Enviado', 'Sent')}</Status> : opened.includes(kind) && <Button look="quiet" onClick={() => save({ action: 'sent', id: job.id, message: kind })}>{tx('Ya lo envié', 'I sent it')}</Button>}
                <LinkButton icon="whatsapp" href={whatsapp(job.phone, message(kind, job, now, minutesOf(now) + minutes))} onClick={() => setOpened([...opened, kind])} aria-label={`${tx('Abrir', 'Open')}: ${label}`}>{tx('Abrir', 'Open')}</LinkButton>
              </span>
            </div>
            {kind === 'way' && <Choices hideLegend legend={tx('Minutos para llegar', 'Minutes to arrive')} className="mt-2 grid grid-cols-4 *:justify-center *:px-1!" items={[10, 20, 30, 45].map((m) => ({ value: m, label: `${m} min` }))} value={minutes} onChange={setMinutes} />}
          </li>
        ))}
      </ul>
    </section>
  )
}

function PickTime({ job, onDone }: { job: Job; onDone: () => void }) {
  const { tx } = useLang()
  const { state, now, save } = useOwnerStore()
  const [town, setTown] = useState(job.town || state.settings.towns[0]?.id)
  const [slots, setSlots] = useState<Slot[]>([])
  const direct = job.status === 'call'
  const list = options(state, { town, minutes: jobMinutes(state, job), now, owner: true, exceptJob: job.id }).filter((o) => o.slots[0].id !== job.slots[0]?.id && (direct || at(o.date, 0) - 6 * 3600_000 > now))
  const submit = async () => {
    const saved = await save({ action: direct ? 'schedule' : 'offer', id: job.id, opening: slots[0].id }, direct ? tx('Visita agendada.', 'Visit scheduled.') : tx('Hora guardada. Ahora envíale el mensaje.', 'Time held. Now send the message.'))
    if (saved) onDone()
  }
  return (
    <Sheet title={direct ? tx('Agendar visita', 'Schedule visit') : tx('Sugerir otra hora', 'Suggest another time')} onClose={onDone} footer={<><Button look="secondary" onClick={onDone}>{tx('Volver', 'Go back')}</Button><Button disabled={!slots.length} onClick={submit}>{direct ? tx('Guardar visita', 'Save visit') : tx('Guardar y proponer', 'Hold and suggest')}</Button></>}>
      <div className="space-y-5">
        {!direct && <p>{job.status === 'confirmed' ? tx('La hora actual se mantiene hasta que el cliente acepte.', 'The current time stays until the customer accepts.') : tx('Guardamos la hora nueva por 4 horas y soltamos la anterior.', 'We hold the new time for 4 hours and release the old one.')}</p>}
        <Choices legend={tx('Pueblo', 'Town')} items={state.settings.towns.filter((t) => t.on).map((t) => ({ value: t.id, label: t.name }))} value={town} onChange={(t) => { setTown(t); setSlots([]) }} />
        {list.some((o) => o.free) ? <TimePicker key={town} options={list} value={slots[0] ?? null} onChange={(o) => setSlots(o.slots)} /> : <p className="font-medium">{tx('No hay horas abiertas en este pueblo. Añade horas en Semana.', 'No open times in this town. Add times in Week.')}</p>}
      </div>
    </Sheet>
  )
}

function EditJob({ job, onDone }: { job: Job; onDone: () => void }) {
  const { tx, pick } = useLang()
  const { state, save } = useOwnerStore()
  const [first] = useState({ name: job.name, phone: showPhone(job.phone), address: job.address, area: job.area, landmark: job.landmark, note: job.note, pin: job.pin, service: job.service ?? '' })
  const [f, setF] = useState(first)
  const submit = async () => {
    // Sends only what he changed, so a map pin the customer adds meanwhile stays.
    const fields: JobFields = Object.fromEntries(Object.entries(f).filter(([k, v]) => v !== first[k as keyof typeof first]))
    if (!Object.keys(fields).length || (await save({ action: 'edit', id: job.id, fields }, tx('Detalles guardados.', 'Details saved.')))) onDone()
  }
  const text = (key: 'name' | 'phone' | 'address' | 'area' | 'landmark' | 'note' | 'pin') => ({ value: f[key], onChange: (e: { target: { value: string } }) => setF({ ...f, [key]: e.target.value }) })
  return (
    <Sheet title={tx('Editar detalles', 'Edit details')} onClose={onDone} footer={<><Button look="secondary" onClick={onDone}>{tx('Volver', 'Go back')}</Button><Button onClick={submit}>{tx('Guardar', 'Save')}</Button></>}>
      <div className="space-y-6">
        {!job.price && <Choices legend={tx('Servicio', 'Service')} items={state.settings.services.filter((s) => s.on).map((s) => ({ value: s.id, label: pick(s.name) }))} value={f.service} onChange={(service) => setF({ ...f, service })} />}
        <div className="space-y-4">
        <Field label={tx('Nombre', 'Name')} {...text('name')} />
        <PhoneField label={tx('Teléfono', 'Phone')} value={f.phone} onValue={(phone) => setF((now) => ({ ...now, phone }))} />
        <Field label={tx('Dirección', 'Address')} {...text('address')} />
        <Field optional label={tx('Urbanización o barrio', 'Neighborhood or barrio')} {...text('area')} />
        <Field optional label={tx('Punto de referencia', 'Landmark')} {...text('landmark')} />
        <Field optional label={tx('Enlace del mapa', 'Map link')} hint={tx('Pega el que te enviaron por WhatsApp', 'Paste the one they sent on WhatsApp')} {...text('pin')} />
        <Field optional multiline label={tx('Nota', 'Note')} hint={tx('El cliente no la ve', 'The customer can’t see it')} {...text('note')} />
        </div>
      </div>
    </Sheet>
  )
}
