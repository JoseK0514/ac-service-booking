import { useState } from 'react'
import { newCode } from '../domain/bookings'
import { normalizePhone, showPhone } from '../domain/contact'
import { hasPrice, parseAmount, priceFor, priceText } from '../domain/pricing'
import { KEEP_CHOICES } from '../domain/privacy'
import { clock, moment } from '../domain/time'
import type { PriceType, Service, Settings } from '../domain/types'
import { useLang } from '../lang'
import { DEMO, useOwnerStore } from '../store'
import { Button, Check, Choices, Fact, Facts, Field, PhoneField, Sheet, Status } from '../ui/controls'
import { PriceTag } from '../ui/PriceTag'
import { ServiceArt } from '../ui/ServiceArt'
import { BillingSettings } from './BillingSheet'
import { Access } from './Access'

const blankService = (): Service => ({ id: newCode(8), on: true, removed: false, name: { es: '', en: '' }, about: { es: '', en: '' }, priceType: null, amount: null, ivu: null, credited: false, covers: { es: '', en: '' }, minutes: 60, extraUnitMinutes: 0, asksUnits: false, urgent: false })

export function SettingsPage() {
  const { tx, pick, lang } = useLang()
  const { state, now } = useOwnerStore()
  const [service, setService] = useState<Service | null>(null)
  const [business, setBusiness] = useState(false)
  const { settings } = state
  const services = settings.services.filter((s) => !s.removed)
  const keepText = useKeepText()
  return (
    <div className="space-y-12">
      <section>
        <h1 tabIndex={-1}>{tx('Servicios y precios', 'Services and prices')}</h1>
        <p className="mt-1.5 mb-4 max-w-[60ch] text-soft">{tx('Tú pones los precios. Si uno está en blanco, el cliente ve que se determina según la cotización.', 'You set the prices. If one is blank, customers see that it depends on the quote.')}</p>
        {services.length === 0 && <p className="font-medium">{tx('No hay servicios. Los clientes no pueden pedir una visita.', 'There are no services. Customers can’t request a visit.')}</p>}
        {services.length > 0 && <ul className="card divide-y divide-line overflow-clip">
          {services.map((s) => {
            const price = priceFor(s, 1)
            return (
              <li key={s.id}>
                <button className="flex w-full items-center gap-4 px-4 py-2.5 text-left transition-colors duration-160 hover:bg-canvas active:bg-tint sm:px-5" onClick={() => setService(s)}>
                  <ServiceArt id={s.id} className={`size-10 ${s.on ? '' : 'opacity-45'}`} />
                  <span className="flex min-w-0 grow items-baseline flex-wrap justify-between gap-x-4">
                  <span className="min-w-0 grow basis-36"><span className="mr-3 break-words text-title">{pick(s.name)}</span>{!s.on && <Status>{tx('Apagado', 'Off')}</Status>}</span>
                  <span className={hasPrice(price) ? 'font-semibold tabular-nums' : 'shrink-0 font-medium text-blue'}>{hasPrice(price) ? priceText(price, lang).main : tx('Poner precio', 'Set price')}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>}
        <Button look="secondary" icon="plus" className="mt-4" onClick={() => setService(blankService())}>{tx('Añadir servicio', 'Add service')}</Button>
        {settings.priceLog.length > 0 && (
          <details className="mt-4">
            <summary className="min-h-11 py-2 font-medium">{tx('Cambios de precio', 'Price changes')}</summary>
            <ul className="space-y-2">{[...settings.priceLog].reverse().map((l, i) => <li key={i}><strong>{l.service}:</strong> {l.from} → {l.to} <span className="text-soft">({moment(l.at, now, lang)})</span></li>)}</ul>
          </details>
        )}
      </section>

      <section>
        <h2 className="mb-3">{tx('Negocio', 'Business')}</h2>
        <Facts className="card px-4 sm:px-5">
          {[
            [tx('Teléfono', 'Phone'), showPhone(settings.phone) || tx('Falta', 'Missing')],
            [tx('Licencia', 'License'), settings.license || tx('Falta', 'Missing')],
            [tx('Emergencias', 'Emergencies'), settings.urgentHours || tx('Sin horario', 'Not set')],
            [tx('Contestas', 'You reply'), tx(`Antes de ${clock(settings.replyBefore)}: ese día a las ${clock(settings.replyBy)}. Después: a las ${clock(settings.replyNextDay)} del próximo día laborable.`, `Before ${clock(settings.replyBefore)}: that day by ${clock(settings.replyBy)}. After: by ${clock(settings.replyNextDay)} the next working day.`)],
            [tx('Viaje', 'Travel'), tx(`${settings.travel} minutos entre visitas`, `${settings.travel} minutes between visits`)],
            [tx('Asistente', 'Assistant'), settings.assistant ? tx('Encendido. Contesta preguntas de los clientes', 'On. It answers customers’ questions') : tx('Apagado', 'Off')],
            [tx('Datos de clientes', 'Customer details'), settings.keepMonths ? tx(`Se borran tras ${keepText(settings.keepMonths)} sin actividad`, `Erased after ${keepText(settings.keepMonths)} without activity`) : tx('Falta decidir cuánto tiempo guardarlos', 'Decide how long to keep them')],
          ].map(([k, v]) => <Fact key={k} label={k}>{v}</Fact>)}
        </Facts>
        <Button look="secondary" className="mt-4" onClick={() => setBusiness(true)}>{tx('Editar negocio', 'Edit business')}</Button>
      </section>
      <BillingSettings />
      {!DEMO && <Access />}
      {service && <ServiceSheet service={service} onClose={() => setService(null)} />}
      {business && <BusinessSheet onClose={() => setBusiness(false)} />}
    </div>
  )
}

const show = (n: number | null | undefined) => (n == null ? '' : String(n))
const wantsAmount = (type: PriceType | null) => type === 'fixed' || type === 'from' || type === 'perUnit'

function ServiceSheet({ service, onClose }: { service: Service; onClose: () => void }) {
  const { tx, lang } = useLang()
  const { state, save } = useOwnerStore()
  const [s, setS] = useState(service)
  const [amount, setAmount] = useState(show(service.amount))
  const [minutes, setMinutes] = useState({ first: String(service.minutes), extra: String(service.extraUnitMinutes) })
  const [step, setStep] = useState<'edit' | 'preview' | 'delete'>('edit')
  const [tried, setTried] = useState(false)
  const set = (change: Partial<Service>) => setS({ ...s, ...change })
  const isNew = !state.settings.services.some((x) => x.id === s.id)

  const badAmount = (text: string) => { const n = parseAmount(text); return n === undefined || n === 0 }
  const badMinutes = (text: string, min: number) => !/^\d{1,3}$/.test(text) || Number(text) < min
  const amountError = wantsAmount(s.priceType) && badAmount(amount) ? tx('Escribe una cantidad mayor de cero. Si no cobras, escoge Gratis.', 'Enter an amount above zero. If you don’t charge, choose Free.') : ''
  const errors = [s.name.es.trim() ? '' : 'x', amountError, badMinutes(minutes.first, 15) ? 'x' : '', badMinutes(minutes.extra, 0) ? 'x' : '']

  const built: Service = {
    ...s,
    name: { es: s.name.es.trim(), en: s.name.en.trim() || s.name.es.trim() },
    amount: wantsAmount(s.priceType) ? (parseAmount(amount) ?? null) : null,
    minutes: Number(minutes.first),
    extraUnitMinutes: Number(minutes.extra),
  }
  const publish = async () => {
    if (await save({ action: 'service', service: built, lang }, tx('Publicado. Los clientes ya lo ven.', 'Published. Customers can see it.'))) onClose()
  }

  if (step === 'delete') {
    const jobs = state.jobs.filter((j) => j.service === s.id).length
    return (
      <Sheet title={tx(`¿Borrar ${service.name.es}?`, `Delete ${service.name.en}?`)} onClose={() => setStep('edit')} footer={<><Button look="secondary" onClick={() => setStep('edit')}>{tx('No, dejarlo', 'No, keep it')}</Button><Button look="danger" onClick={async () => { if (await save({ action: 'removeService', service: s.id }, tx('Servicio borrado.', 'Service deleted.'))) onClose() }}>{tx('Borrar servicio', 'Delete service')}</Button></>}>
        <div className="space-y-3">
          <p>{tx('Los clientes dejan de verlo ahora mismo. No se puede deshacer.', 'Customers stop seeing it right away. You cannot undo this.')}</p>
          {jobs > 0 && <p>{jobs === 1 ? tx('Un trabajo lo usa. Mantiene su nombre, su hora y su precio.', 'One job uses it. It keeps its name, time and price.') : tx(`${jobs} trabajos lo usan. Mantienen su nombre, su hora y su precio.`, `${jobs} jobs use it. They keep their name, time and price.`)}</p>}
          <p className="text-soft">{tx('Si solo quieres esconderlo por un tiempo, apaga “Mostrar a los clientes”.', 'To hide it for a while, turn off “Show to customers” instead.')}</p>
        </div>
      </Sheet>
    )
  }

  if (step === 'preview')
    return (
      <Sheet title={tx('Lo que verá el cliente', 'What customers will see')} onClose={onClose} footer={<><Button look="secondary" onClick={() => setStep('edit')}>{tx('Seguir editando', 'Keep editing')}</Button><Button onClick={publish}>{tx('Publicar', 'Publish')}</Button></>}>
        {!built.on && <p className="mb-5 font-medium">{tx('Este servicio está apagado. No aparece en la página.', 'This service is off. It won’t appear on the page.')}</p>}
        <div className="card p-4">
          <p className="text-title">{built.name[lang]}</p>
          <p className="mb-1.5 text-soft">{built.about[lang]}</p>
          <PriceTag price={priceFor(built, 1)} />
        </div>
        {built.priceType === 'perUnit' && built.asksUnits && <div className="mt-4"><p className="font-medium">{tx('Con 3 unidades', 'With 3 units')}</p><PriceTag price={priceFor(built, 3)} /></div>}
        <p className="mt-5 text-soft">{tx('Las solicitudes que ya recibiste mantienen su precio.', 'Requests you already received keep their price.')}</p>
      </Sheet>
    )

  return (
    <Sheet title={isNew ? tx('Añadir servicio', 'Add service') : s.name[lang]} onClose={onClose} footer={<Button onClick={() => (errors.some(Boolean) ? setTried(true) : setStep('preview'))}>{tx('Ver como cliente', 'Preview as customer')}</Button>}>
      <div className="space-y-6">
        <Choices<PriceType>
          legend={tx('¿Cómo cobras?', 'How do you charge?')}
          className="grid grid-cols-2"
          items={[
            { value: 'fixed', label: tx('Precio fijo', 'Fixed price') },
            { value: 'from', label: tx('Desde', 'Starting at') },
            { value: 'perUnit', label: tx('Por unidad', 'Per unit') },
            { value: 'quote', label: tx('Después de la visita', 'After the visit') },
            { value: 'free', label: tx('Gratis', 'Free'), note: tx('Sin ningún cobro', 'No charge at all') },
          ]}
          value={s.priceType}
          onChange={(priceType) => set({ priceType, asksUnits: priceType === 'perUnit' ? true : s.asksUnits })}
        />
        {s.priceType && <Button look="quiet" className="-mt-4!" onClick={() => { set({ priceType: null }); setAmount('') }}>{tx('Dejar sin precio', 'Leave without a price')}</Button>}
        {wantsAmount(s.priceType) && (
          <>
            <Field label={tx('Cantidad en dólares', 'Amount in dollars')} hint={tx('En blanco: el cliente ve que le confirmas el costo.', 'Blank: customers see that you confirm the cost.')} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} error={amountError} />
            <Choices legend="IVU" items={[{ value: 'none' as const, label: tx('Sin IVU', 'No IVU') }, { value: 'added' as const, label: tx('Se añade', 'Added') }, { value: 'included' as const, label: tx('Incluido', 'Included') }]} value={s.ivu ?? 'none'} onChange={(ivu) => set({ ivu: ivu === 'none' ? null : ivu })} />
            <Check label={tx('Se acredita al trabajo', 'Credited to the job')} note={tx('Si el cliente te contrata', 'If the customer hires you')} checked={s.credited} onChange={(credited) => set({ credited })} />
          </>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field optional label={tx('Qué cubre, en español', 'What it covers, in Spanish')} value={s.covers.es} onChange={(e) => set({ covers: { ...s.covers, es: e.target.value } })} />
          <Field optional label={tx('Qué cubre, en inglés', 'What it covers, in English')} value={s.covers.en} onChange={(e) => set({ covers: { ...s.covers, en: e.target.value } })} />
        </div>
        <div className="space-y-4 border-t border-line pt-5">
          <h3>{tx('Servicio', 'Service')}</h3>
          <Check label={tx('Mostrar a los clientes', 'Show to customers')} checked={s.on} onChange={(on) => set({ on })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={tx('Nombre en español', 'Name in Spanish')} value={s.name.es} onChange={(e) => set({ name: { ...s.name, es: e.target.value } })} error={tried && !s.name.es.trim() ? tx('Escribe el nombre.', 'Enter the name.') : ''} />
            <Field optional label={tx('Nombre en inglés', 'Name in English')} value={s.name.en} onChange={(e) => set({ name: { ...s.name, en: e.target.value } })} />
            <Field optional multiline label={tx('Descripción en español', 'Description in Spanish')} value={s.about.es} onChange={(e) => set({ about: { ...s.about, es: e.target.value } })} />
            <Field optional multiline label={tx('Descripción en inglés', 'Description in English')} value={s.about.en} onChange={(e) => set({ about: { ...s.about, en: e.target.value } })} />
          </div>
          <Check label={tx('Preguntar cuántas unidades', 'Ask how many units')} checked={s.asksUnits} onChange={(asksUnits) => set({ asksUnits })} />
          <Check label={tx('Mostrar aviso de emergencia', 'Show the emergency notice')} checked={s.urgent} onChange={(urgent) => set({ urgent })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={tx('Minutos de la visita', 'Visit minutes')} inputMode="numeric" value={minutes.first} onChange={(e) => setMinutes({ ...minutes, first: e.target.value })} error={badMinutes(minutes.first, 15) ? tx('Escribe 15 minutos o más.', 'Enter 15 minutes or more.') : ''} />
            {s.asksUnits && <Field label={tx('Minutos por cada unidad extra', 'Minutes per extra unit')} inputMode="numeric" value={minutes.extra} onChange={(e) => setMinutes({ ...minutes, extra: e.target.value })} error={badMinutes(minutes.extra, 0) ? tx('Escribe un número.', 'Enter a number.') : ''} />}
          </div>
        </div>
        {!isNew && <div className="border-t border-line pt-3"><Button look="remove" onClick={() => setStep('delete')}>{tx('Borrar servicio', 'Delete service')}</Button></div>}
      </div>
    </Sheet>
  )
}

function useKeepText() {
  const { tx } = useLang()
  return (months: number) => (months < 12 ? tx(`${months} meses`, `${months} months`) : months === 12 ? tx('1 año', '1 year') : tx(`${months / 12} años`, `${months / 12} years`))
}

function BusinessSheet({ onClose }: { onClose: () => void }) {
  const { tx } = useLang()
  const keepText = useKeepText()
  const { state, save } = useOwnerStore()
  const [f, setF] = useState<Settings>(state.settings)
  const [phone, setPhone] = useState(showPhone(f.phone))
  const bad = phone.trim() !== '' && !normalizePhone(phone)
  const set = (change: Partial<Settings>) => setF({ ...f, ...change })
  const hours = (label: string, key: 'replyBefore' | 'replyBy' | 'replyNextDay', from: number, to: number) => (
    <div>
      <label htmlFor={key} className="mb-1.5 block text-label font-medium">{label}</label>
      <select id={key} className="field" value={f[key]} onChange={(e) => set({ [key]: Number(e.target.value) })}>
        {Array.from({ length: to - from + 1 }, (_, i) => (from + i) * 60).map((m) => <option key={m} value={m}>{clock(m)}</option>)}
      </select>
    </div>
  )
  const publish = async () => {
    const { license, urgentHours, replyBefore, replyBy, replyNextDay, travel, keepMonths, assistant } = f
    if (await save({ action: 'business', business: { phone: normalizePhone(phone) ?? '', license, urgentHours, replyBefore, replyBy, replyNextDay, travel, keepMonths, assistant } }, tx('Cambios publicados.', 'Changes published.'))) onClose()
  }
  return (
    <Sheet title={tx('Editar negocio', 'Edit business')} onClose={onClose} footer={<><Button look="secondary" onClick={onClose}>{tx('Volver', 'Go back')}</Button><Button disabled={bad} onClick={publish}>{tx('Publicar cambios', 'Publish changes')}</Button></>}>
      <div className="space-y-6">
        <div className="space-y-4">
        <PhoneField label={tx('Teléfono y WhatsApp', 'Phone and WhatsApp')} value={phone} onValue={setPhone} error={bad ? tx('El teléfono debe tener 10 números.', 'The phone needs 10 digits.') : ''} />
        <Field optional label={tx('Número de licencia', 'License number')} value={f.license} onChange={(e) => set({ license: e.target.value })} />
        <Field optional label={tx('Horario de emergencias', 'Emergency hours')} value={f.urgentHours} onChange={(e) => set({ urgentHours: e.target.value })} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {hours(tx('Solicitudes antes de', 'Requests before'), 'replyBefore', 10, 18)}
          {hours(tx('Contestas ese día a las', 'You reply that day by'), 'replyBy', 17, 21)}
          {hours(tx('Las demás, próximo día a las', 'Others, next day by'), 'replyNextDay', 9, 17)}
        </div>
        <Choices legend={tx('Viaje entre visitas', 'Travel between visits')} items={[15, 30, 45, 60].map((m) => ({ value: m, label: `${m} min` }))} value={f.travel} onChange={(travel) => set({ travel })} />
        <div>
          <Choices legend={tx('Asistente para los clientes', 'Assistant for customers')} items={[{ value: 1, label: tx('Encendido', 'On') }, { value: 0, label: tx('Apagado', 'Off') }]} value={f.assistant ? 1 : 0} onChange={(on) => set({ assistant: on === 1 })} />
          <p className="mt-2 text-label text-soft">{tx('Contesta las preguntas de los clientes con tus servicios, tus precios y las horas que publicas. No ve a tus clientes ni sus datos, y no puede dar, cambiar ni cancelar una visita. Cada respuesta tiene un costo pequeño.', 'It answers customers’ questions with your services, your prices and the hours you publish. It can’t see your customers or their details, and it can’t give, change or cancel a visit. Each answer has a small cost.')}</p>
        </div>
        <div>
          <Choices legend={tx('Borrar los datos de un cliente tras', 'Erase a customer’s details after')} items={[...KEEP_CHOICES.map((m) => ({ value: m as number, label: keepText(m) })), { value: 0, label: tx('No borrar', 'Don’t erase') }]} value={f.keepMonths ?? 0} onChange={(m) => set({ keepMonths: m || null })} className="flex flex-wrap" />
          <p className="mt-2 text-label text-soft">{tx('Cuenta desde la última actividad del trabajo. Se borran el nombre, el teléfono, la dirección, las notas y las fotos. Lo que ya pasó de ese tiempo se borra al publicar, y no se puede recuperar.', 'Counts from the last activity on the job. The name, phone, address, notes and photos are erased. Anything already older is erased when you publish, and cannot be recovered.')}</p>
        </div>
      </div>
    </Sheet>
  )
}
