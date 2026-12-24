import { useEffect, useState, type ReactNode } from 'react'
import { jobMinutes, MAX_PHOTOS } from '../domain/bookings'
import { visitOf } from '../domain/customer'
import { options } from '../domain/schedule'
import { showPhone } from '../domain/contact'
import { at, dateOf, longDate, moment, range } from '../domain/time'
import type { Job, Slot, Text } from '../domain/types'
import { useLang } from '../lang'
import { go, replace } from '../router'
import { useStore } from '../store'
import { Button, Fact, Facts, Field, LinkButton, Sheet } from '../ui/controls'
import { DayTile, type DayLook } from '../ui/DayTile'
import { Icon } from '../ui/Icon'
import { unitCount } from '../ui/labels'
import { VisitPhoto } from '../ui/Photo'
import { shrink } from '../ui/photos'
import { PriceTag } from '../ui/PriceTag'
import { TimePicker } from '../ui/TimePicker'
import { TopBar } from '../ui/TopBar'
import { Breeze, useFirstTime } from './Breeze'
import { VisitInvoices } from './InvoicePage'
import { Legal } from './Privacy'
import { Contact, Track } from './Shell'

/** One time of a visit. The leaf is an outline until both sides agree. `from` is how it looked before, and the new look rises over it. */
function When({ slot, look, from, note }: { slot: Slot; look: DayLook; from?: DayLook; note?: ReactNode }) {
  const { lang } = useLang()
  return (
    <div className="flex items-center gap-4">
      {from ? <span className="grid shrink-0 *:col-start-1 *:row-start-1"><DayTile date={slot.date} look={from} big /><span className="fills grid bg-white"><DayTile date={slot.date} look={look} big /></span></span> : <DayTile date={slot.date} look={look} big />}
      <p className="min-w-0"><span className="block text-h2 first-letter:uppercase">{longDate(slot.date, lang)}</span><span className="block tabular-nums">{range(slot.start, slot.end)}</span>{note && <span className="block text-soft">{note}</span>}</p>
    </div>
  )
}

/** Google Calendar link. It opens a draft the customer saves. */
function calendarLink(job: Job, name: string) {
  const s = job.slots[0]
  const stamp = (m: number) => new Date(at(s.date, m)).toISOString().replace(/[-:]|\.\d{3}/g, '')
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: `JR Climate Solutions: ${name}`, dates: `${stamp(s.start)}/${stamp(s.end)}`, location: job.address })}`
}

const headings = (now: number, job: Job): { title: Text; text: Text } => {
  const reply = job.replyBy ? { es: moment(job.replyBy, now, 'es'), en: moment(job.replyBy, now, 'en') } : { es: '', en: '' }
  const map: Record<Job['status'], { title: Text; text: Text }> = {
    requested: { title: { es: 'Recibimos su solicitud', en: 'We got your request' }, text: { es: `Su visita todavía no está confirmada. Le contestamos a más tardar ${reply.es}.`, en: `Your visit is not confirmed yet. We reply no later than ${reply.en}.` } },
    late: { title: { es: 'Aún no hemos confirmado su visita', en: 'We haven’t confirmed your visit yet' }, text: { es: 'Se nos hizo tarde para contestarle. Puede esperar nuestra respuesta o elegir otra hora.', en: 'We are late to reply. You can wait for our answer or choose another time.' } },
    offered: { title: { es: 'Le proponemos otra hora', en: 'We suggest another time' }, text: { es: 'Acéptela y su visita queda confirmada.', en: 'Accept it and your visit is confirmed.' } },
    confirmed: { title: { es: 'Su visita está confirmada', en: 'Your visit is confirmed' }, text: { es: 'El técnico llega dentro de esta hora.', en: 'The technician arrives within this hour.' } },
    followup: { title: { es: 'Escoja otra hora', en: 'Choose another time' }, text: job.priority ? { es: 'Tuvimos que mover su visita por el tiempo o la falta de luz. El cambio no tiene costo.', en: 'We had to move your visit because of weather or a power cut. The change has no cost.' } : { es: 'Ahora mismo no tiene una hora reservada.', en: 'You have no time reserved right now.' } },
    call: { title: { es: 'Le vamos a llamar', en: 'We will call you' }, text: { es: 'Todavía no hay una visita reservada.', en: 'No visit is reserved yet.' } },
    completed: { title: { es: 'Visita completada', en: 'Visit complete' }, text: { es: 'Gracias por recibirnos.', en: 'Thank you for having us.' } },
    noshow: { title: { es: 'No pudimos hacer la visita', en: 'We couldn’t complete the visit' }, text: { es: 'Llámenos para buscar otra hora.', en: 'Call us to find another time.' } },
    declined: { title: { es: 'No podemos hacer esta visita', en: 'We can’t make this visit' }, text: { es: 'Llámenos si quiere buscar otra opción.', en: 'Call us if you want to look for another option.' } },
    withdrawn: { title: { es: 'Retiró su solicitud', en: 'You withdrew your request' }, text: { es: 'No hay ninguna visita reservada.', en: 'No visit is reserved.' } },
    canceled: { title: { es: 'Visita cancelada', en: 'Visit canceled' }, text: { es: 'No hay ninguna visita reservada.', en: 'No visit is reserved.' } },
    blocked: { title: { es: '', en: '' }, text: { es: '', en: '' } },
  }
  return map[job.status]
}

function Progress({ step, play }: { step: number; play: boolean }) {
  const { tx } = useLang()
  const [done, setDone] = useState(play ? step : step + 1)
  useEffect(() => {
    const id = setTimeout(() => setDone(step + 1), 420)
    return () => clearTimeout(id)
  }, [step])
  const steps = [tx('Solicitada', 'Requested'), tx('Confirmada', 'Confirmed'), tx('Visita', 'Visit')]
  return (
    <div className="mt-6">
      <Track done={done} of={3} />
      <ol className="mt-2 grid grid-cols-3 gap-1.5 text-label">
        {steps.map((label, i) => <li key={label} aria-current={i === step ? 'step' : undefined} className={`${['', 'text-center', 'text-right'][i]} ${i <= step ? 'font-semibold' : 'text-soft'}`}>{label}{i <= step && <span className="sr-only">, {tx('listo', 'done')}</span>}</li>)}
      </ol>
    </div>
  )
}

export function VisitPage({ code }: { code: string }) {
  const { tx, pick } = useLang()
  const { state, now, act } = useStore()
  const [canceling, setCanceling] = useState(false)
  const job = visitOf(state, code)
  /** The parts that move start again with each piece of news. The rest of the page keeps what the customer is typing. */
  const news = job ? `${job.id} ${job.status} ${job.slots[0]?.id ?? ''}` : ''
  const first = useFirstTime(news)
  if (!job) return <Missing />

  const { title, text } = headings(now, job)
  const service = state.settings.services.find((s) => s.id === job.service)
  const today = job.status === 'confirmed' && job.slots[0].date <= dateOf(now)
  const active = ['requested', 'late', 'offered', 'confirmed', 'followup', 'call'].includes(job.status)
  const ownerOffer = job.proposal?.by === 'owner' ? job.proposal : null
  const step = job.status === 'completed' ? 2 : job.status === 'confirmed' ? 1 : 0
  const confirmed = job.status === 'confirmed'
  const good = confirmed || job.status === 'requested' || job.status === 'call'
  const play = good && first

  return (
    <>
      <TopBar />
      <main className="enter mx-auto max-w-[37.5rem] space-y-8 px-4 pt-6 pb-4 sm:pt-10">
        <article className="paper paper-cut card *:p-5 sm:*:p-6">
          <header className="overflow-clip">
            {good && <Breeze key={`air ${news}`} play={play} snow={confirmed} />}
            <p className="mb-2 text-label"><span className="font-semibold">{job.status === 'call' ? tx('Solicitud de llamada', 'Call request') : tx('Solicitud de visita', 'Visit request')}</span>{job.createdAt > 0 && <span className="text-soft">, {tx(`recibida ${moment(job.createdAt, now, 'es')}`, `received ${moment(job.createdAt, now, 'en')}`)}</span>}</p>
            <h1 tabIndex={-1} className="text-display">{pick(title)}</h1>
            <p className="mt-2.5 text-soft">{pick(text)}</p>
            {(active || job.status === 'completed') && job.status !== 'call' && <Progress key={`line ${news}`} step={step} play={play} />}
          </header>
          {job.slots[0] && active && (
            <section>
              {ownerOffer && confirmed && <h2 className="mb-3 text-title">{tx('Su visita actual', 'Your current visit')}</h2>}
              <When key={news} slot={job.slots[0]} look={confirmed ? 'set' : job.status === 'late' ? 'plain' : 'asked'} from={play ? (confirmed ? 'asked' : 'plain') : undefined} note={job.status === 'late' && tx('Esta hora ya no está guardada para usted.', 'This time is no longer held for you.')} />
            </section>
          )}
          {ownerOffer && (
            <section>
              <h2 className="mb-3 text-title">{confirmed ? tx('Le proponemos cambiar a', 'We suggest moving to') : tx('Hora propuesta', 'Suggested time')}</h2>
              <When slot={ownerOffer.slots[0]} look="asked" note={tx(`Se la guardamos hasta ${moment(ownerOffer.until, now, 'es')}.`, `We are holding it until ${moment(ownerOffer.until, now, 'en')}.`)} />
              <div className="mt-5 flex flex-wrap gap-3">
                <Button onClick={() => act({ action: 'answer', code, accept: true, opening: ownerOffer.slots[0].id }, tx('Visita confirmada.', 'Visit confirmed.'))}>{tx('Aceptar esta hora', 'Accept this time')}</Button>
                <Button look="secondary" onClick={() => act({ action: 'answer', code, accept: false, opening: ownerOffer.slots[0].id })}>{tx('No me sirve', 'Doesn’t work')}</Button>
              </div>
            </section>
          )}
          {job.proposal?.by === 'customer' && (
            <section>
              <h2 className="mb-3 text-title">{tx('Usted pidió cambiar a', 'You asked to change to')}</h2>
              <When slot={job.proposal.slots[0]} look="asked" note={tx('Su visita original sigue en pie hasta que aceptemos el cambio.', 'Your original visit stands until we accept the change.')} />
            </section>
          )}
          {(service || job.price || job.address) && (
            <Facts className="py-1.5! sm:py-2!">
              {service && <Fact label={tx('Servicio', 'Service')}>{pick(service.name)}{service.asksUnits && <span className="block text-soft">{tx('Unidades', 'Units')}: {unitCount(job.units)}</span>}</Fact>}
              {job.address && <Fact label={tx('Dirección', 'Address')}>{job.address}<span className="block text-soft">{[job.area, job.town].filter(Boolean).join(', ')}</span></Fact>}
              {job.price && <Fact label={tx('Precio', 'Price')}><PriceTag price={job.price} /></Fact>}
            </Facts>
          )}
          {active && job.status !== 'call' && (today
            ? <p className="font-semibold">{tx('La visita es hoy. Para cambiarla, llámenos.', 'The visit is today. To change it, call us.')}</p>
            : <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4!">
                <LinkButton look={job.status === 'late' || job.status === 'followup' ? 'primary' : 'secondary'} href={`#cambiar-${job.code}`}>{tx('Elegir otra hora', 'Choose another time')}</LinkButton>
                {confirmed && <LinkButton icon="week" href={calendarLink(job, service ? pick(service.name) : tx('visita', 'visit'))}>{tx('Añadir al calendario', 'Add to calendar')}</LinkButton>}
                <Button look="quiet" onClick={() => setCanceling(true)}>{confirmed ? tx('Cancelar visita', 'Cancel visit') : tx('Retirar solicitud', 'Withdraw request')}</Button>
              </div>)}
          {/* Like any paper from the business, it ends with who issued it. */}
          <footer className="py-4! text-label text-soft">{['JR Climate Solutions', state.settings.phone && showPhone(state.settings.phone), state.settings.license && `${tx('Licencia', 'License')} ${state.settings.license}`].filter(Boolean).join(' · ')}</footer>
        </article>
        <VisitInvoices job={job} />

        {active && job.status !== 'call' && <Extras job={job} />}

        <section>
          <h2 className="mb-3">{tx('¿Tiene una pregunta?', 'Have a question?')}</h2>
          <Contact />
          {!active && <LinkButton look="quiet" className="mt-2" href="#inicio">{tx('Pedir otra visita', 'Request another visit')}</LinkButton>}
        </section>
        <footer className="border-t border-line pt-2"><Legal /></footer>
      </main>
      {canceling && (
        <Sheet
          title={confirmed ? tx('¿Cancelar la visita?', 'Cancel the visit?') : tx('¿Retirar la solicitud?', 'Withdraw the request?')}
          onClose={() => setCanceling(false)}
          footer={<><Button look="secondary" onClick={() => setCanceling(false)}>{tx('No, mantenerla', 'No, keep it')}</Button><Button look="danger" onClick={async () => { await act({ action: 'cancel', code }); setCanceling(false) }}>{confirmed ? tx('Cancelar visita', 'Cancel visit') : tx('Retirar solicitud', 'Withdraw request')}</Button></>}
        >
          {job.slots[0] && <When slot={job.slots[0]} look={confirmed ? 'set' : 'asked'} />}
          <p className="mt-4 first:mt-0">{tx('Le damos esa hora a otra persona. Si la quiere otra vez, tiene que pedirla de nuevo.', 'We give that time to someone else. To get it back, you would have to ask again.')}</p>
        </Sheet>
      )}
    </>
  )
}

function Extras({ job }: { job: Job }) {
  const { tx } = useLang()
  const { act, addPhoto, notify } = useStore()
  const { code } = job
  /** Pictures still on their way. They already stand in their place. */
  const [coming, setComing] = useState<string[]>([])
  const sending = coming.length
  const [pin, setPin] = useState('')
  const [saving, setSaving] = useState(false)
  const savePin = async (value: string) => {
    const saved = await act({ action: 'edit', code, pin: value }, tx('Ubicación guardada.', 'Location saved.'))
    if (saved.ok) setPin('')
    else if (saved.problem === 'missing') notify(tx('Pegue un enlace de Google Maps, Apple Maps o Waze.', 'Paste a Google Maps, Apple Maps or Waze link.'))
  }
  const locate = () => {
    const failed = () => notify(tx('No pudimos leer la ubicación. Pegue un enlace del mapa.', 'We could not read the location. Paste a map link.'))
    if (!navigator.geolocation) return failed()
    // The phone may need several seconds, and the button waits for all of it.
    return new Promise<void>((done) => navigator.geolocation.getCurrentPosition((p) => done(savePin(`${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`)), () => done(failed()), { enableHighAccuracy: true, timeout: 10_000 }))
  }
  const add = async (files: FileList) => {
    const chosen = [...files].slice(0, MAX_PHOTOS - job.photos.length)
    const looks = chosen.map((file) => URL.createObjectURL(file))
    setComing(looks)
    for (const file of chosen) {
      let picture: Blob | null = null
      try { picture = await shrink(file) } catch { notify(tx(`No pudimos abrir ${file.name}. Su solicitud sigue igual.`, `We could not open ${file.name}. Your request is unchanged.`)) }
      if (picture) {
        const saved = await addPhoto(code, picture)
        if (!saved.ok) {
          if (saved.problem === 'offline') notify(tx('No hay buena señal y la foto no llegó. Su solicitud sigue igual.', 'The signal is weak and the photo did not arrive. Your request is unchanged.'))
          break
        }
      }
      setComing((left) => left.slice(1))
    }
    setComing([])
    for (const look of looks) URL.revokeObjectURL(look)
  }
  return (
    <section>
      <h2>{tx('Ayúdenos a llegar preparados', 'Help us arrive prepared')}</h2>
      <p className="mb-4 text-soft">{tx('Opcional. Su solicitud ya está guardada.', 'Optional. Your request is already saved.')}</p>
      <div className="space-y-6">
        <div>
          <p className="font-medium">{tx('Fotos de la unidad y su etiqueta', 'Photos of the unit and its label')}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {job.photos.map((photo, i) => (
              <div key={photo} className="relative">
                <VisitPhoto id={photo} code={code} alt={tx(`Foto ${i + 1}`, `Photo ${i + 1}`)} className="size-24 rounded-control object-cover outline-1 -outline-offset-1 outline-black/10" />
                <Button look="corner" className="absolute! right-0 top-0" icon="close" aria-label={tx(`Quitar foto ${i + 1}`, `Remove photo ${i + 1}`)} onClick={() => act({ action: 'removePhoto', code, photo })} />
              </div>
            ))}
            {coming.map((look) => (
              <div key={look} aria-hidden="true" className="working size-24 rounded-control bg-line text-blue"><div className="size-full bg-cover bg-center opacity-50" style={{ backgroundImage: `url(${look})` }} /></div>
            ))}
            {sending === 0 && job.photos.length < MAX_PHOTOS && (
              <label className="tile">
                <Icon name="camera" /><span className="font-medium">{tx('Añadir fotos', 'Add photos')}</span>
                <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { if (e.target.files) add(e.target.files); e.target.value = '' }} />
              </label>
            )}
          </div>
          <p role="status" className="mt-2 text-soft empty:hidden">{sending > 0 && (sending === 1 ? tx('Guardando la foto', 'Saving the photo') : tx(`Guardando ${sending} fotos`, `Saving ${sending} photos`))}</p>
        </div>
        <div>
          <p className="font-medium">{tx('Ubicación en el mapa', 'Location on the map')}</p>
          {job.pin ? (
            <p className="mt-1 flex flex-wrap items-center gap-x-4"><a className="inline-flex min-h-11 items-center font-medium text-blue underline-offset-4 hover:underline" href={job.pin} target="_blank" rel="noreferrer">{tx('Ver ubicación guardada', 'See saved location')}</a><Button look="quiet" onClick={() => act({ action: 'edit', code, pin: '' })}>{tx('Quitar', 'Remove')}</Button></p>
          ) : (
            <div className="mt-2 space-y-3">
              <Button look="secondary" icon="map" doing={tx('Buscando su ubicación', 'Finding your location')} onClick={locate}>{tx('Estoy en la casa, usar mi ubicación', 'I’m at the house, use my location')}</Button>
              <form className="flex flex-wrap items-end gap-2 *:first:grow" onSubmit={async (e) => { e.preventDefault(); if (!pin) return; setSaving(true); await savePin(pin); setSaving(false) }}>
                <Field label={tx('O pegue un enlace del mapa', 'Or paste a map link')} value={pin} onChange={(e) => setPin(e.target.value)} />
                <Button look="secondary" type="submit" busy={saving}>{tx('Guardar', 'Save')}</Button>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export function ChangeTime({ code }: { code: string }) {
  const { tx } = useLang()
  const { state, now, act } = useStore()
  const job = visitOf(state, code)
  const [slots, setSlots] = useState<Slot[]>([])
  const [error, setError] = useState(false)
  if (!job) return <Missing />
  const list = options(state, { minutes: jobMinutes(state, job), now, exceptJob: job.id }).filter((o) => o.slots[0].id !== job.slots[0]?.id || job.status === 'late')
  const save = async () => {
    if (!slots.length) return setError(true)
    const confirmed = job.status === 'confirmed'
    const sent = await act({ action: 'change', code, opening: slots[0].id }, confirmed ? tx('Pedimos el cambio.', 'We asked for the change.') : tx('Enviamos la hora nueva.', 'We sent the new time.'))
    if (sent.ok) replace(`visita-${code}`)
    else if (sent.problem === 'taken') setSlots([])
  }
  return (
    <>
      <TopBar back={`visita-${job.code}`} />
      <main className="enter mx-auto max-w-[37.5rem] space-y-6 px-4 pt-6 pb-16 sm:pt-10">
        <div>
          <h1 tabIndex={-1}>{tx('Elija otra hora', 'Choose another time')}</h1>
          <p className="mt-1.5 text-soft">{job.status === 'confirmed' ? tx('Su visita actual sigue en pie hasta que aceptemos el cambio.', 'Your current visit stands until we accept the change.') : tx('Le contestamos para confirmar la hora nueva.', 'We reply to confirm the new time.')}</p>
        </div>
        {list.some((o) => o.free) ? <TimePicker options={list} value={slots[0] ?? null} onChange={(o) => { setSlots(o.slots); setError(false) }} error={error ? tx('Escoja una hora de llegada para continuar.', 'Choose an arrival time to continue.') : undefined} /> : <><p className="font-semibold">{tx('No hay otras horas disponibles. Llámenos o escríbanos.', 'No other times are open. Call us or write.')}</p><Contact /></>}
        <div className="flex flex-wrap gap-3">
          {list.some((o) => o.free) && <Button onClick={save}>{tx('Pedir esta hora', 'Request this time')}</Button>}
          <Button look="secondary" onClick={() => go(`visita-${job.code}`)}>{tx('Volver', 'Go back')}</Button>
        </div>
      </main>
    </>
  )
}

export function Missing() {
  const { tx } = useLang()
  return (
    <>
      <TopBar />
      <main className="enter mx-auto max-w-[37.5rem] space-y-5 px-4 py-10">
        <h1 tabIndex={-1}>{tx('No encontramos esta visita', 'We can’t find this visit')}</h1>
        <p>{tx('Revise que el enlace esté completo, o llámenos.', 'Check that the link is complete, or call us.')}</p>
        <Contact />
        <LinkButton href="#inicio">{tx('Ir al inicio', 'Go to the start')}</LinkButton>
      </main>
    </>
  )
}
