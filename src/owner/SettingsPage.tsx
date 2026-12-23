import { useState } from 'react'
import { newCode } from '../domain/bookings'
import { normalizePhone, showPhone } from '../domain/contact'
import { hasPrice, parseAmount, priceFor, priceText } from '../domain/pricing'
import { KEEP_CHOICES } from '../domain/privacy'
import { clock, moment } from '../domain/time'
import type { PriceType, Service, Settings } from '../domain/types'
import { useLang } from '../lang'
import { DEMO, useOwnerStore } from '../store'
import { Button, Check, Choices, Field, Sheet, Status } from '../ui/controls'
import { PriceTag } from '../ui/PriceTag'
import { Access } from './Access'

const blankService = (): Service => ({ id: newCode(8), on: true, name: { es: '', en: '' }, about: { es: '', en: '' }, priceType: null, amount: null, townAmounts: {}, ivu: null, credited: false, covers: { es: '', en: '' }, minutes: 60, extraUnitMinutes: 0, asksUnits: false, urgent: false })

export function SettingsPage() {
  const { tx, pick, lang } = useLang()
  const { state, now } = useOwnerStore()
  const [service, setService] = useState<Service | null>(null)
  const [business, setBusiness] = useState(false)
  const { settings } = state
  const keepText = useKeepText()
  const missing = settings.services.filter((s) => s.on && !hasPrice(priceFor(s, 1, null))).length
  return (
    <div className="space-y-12">
      <section>
        <h1 tabIndex={-1} className="text-[min(1.875rem,9vw)] sm:text-4xl">{tx('Servicios y precios', 'Services and prices')}</h1>
        <p className="mb-5 mt-2 max-w-xl text-soft">{tx('Tú pones los precios. Los clientes los ven al escoger el servicio y antes de enviar.', 'You set the prices. Customers see them when choosing a service and before sending.')}</p>
        {missing > 0 && <p className="mb-5 max-w-xl font-bold">{missing === 1 ? tx('Falta el precio de 1 servicio. El cliente ve que le confirmas el costo antes de la visita.', '1 service has no price. Customers see that you confirm the cost before the visit.') : tx(`Faltan los precios de ${missing} servicios. El cliente ve que le confirmas el costo antes de la visita.`, `${missing} services have no price. Customers see that you confirm the cost before the visit.`)}</p>}
        <ul className="border-t-2 border-ink">
          {settings.services.map((s) => {
            const price = priceFor(s, 1, null)
            return (
              <li key={s.id}>
                <button className="flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-line py-4 text-left hover:bg-wash" onClick={() => setService(s)}>
                  <span><span className="wide mr-3 text-xl">{pick(s.name)}</span>{!s.on && <Status>{tx('Apagado', 'Off')}</Status>}</span>
                  <span className={hasPrice(price) ? 'wide text-lg tabular-nums' : 'font-bold underline decoration-2 underline-offset-[0.35em]'}>{hasPrice(price) ? priceText(price, lang).main : tx('Poner precio', 'Set price')}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <Button look="secondary" icon="plus" className="mt-4" onClick={() => setService(blankService())}>{tx('Añadir servicio', 'Add service')}</Button>
        {settings.priceLog.length > 0 && (
          <details className="mt-4">
            <summary className="min-h-11 py-2 font-semibold">{tx('Cambios de precio', 'Price changes')}</summary>
            <ul className="space-y-2">{[...settings.priceLog].reverse().map((l, i) => <li key={i}><strong>{l.service}:</strong> {l.from} → {l.to} <span className="text-soft">({moment(l.at, now, lang)})</span></li>)}</ul>
          </details>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-2xl">{tx('Negocio', 'Business')}</h2>
        <dl className="grid gap-x-8 border-t-2 border-ink sm:grid-cols-2 *:border-b *:border-line *:py-3">
          {[
            [tx('Teléfono y WhatsApp', 'Phone and WhatsApp'), showPhone(settings.phone) || tx('Falta', 'Missing')],
            [tx('Pueblos', 'Towns'), settings.towns.filter((t) => t.on).map((t) => t.name).join(', ')],
            [tx('Licencia', 'License'), settings.license || tx('Falta', 'Missing')],
            [tx('Horario de emergencias', 'Emergency hours'), settings.urgentHours || tx('Sin horario', 'Not set')],
            [tx('Contestas', 'You reply'), tx(`Antes de ${clock(settings.replyBefore)}: ese día a las ${clock(settings.replyBy)}. Después: a las ${clock(settings.replyNextDay)} del próximo día laborable.`, `Before ${clock(settings.replyBefore)}: that day by ${clock(settings.replyBy)}. After: by ${clock(settings.replyNextDay)} the next working day.`)],
            [tx('Viaje entre visitas', 'Travel between visits'), `${settings.travel} min`],
            [tx('Datos de clientes', 'Customer details'), settings.keepMonths ? tx(`Se borran tras ${keepText(settings.keepMonths)} sin actividad`, `Erased after ${keepText(settings.keepMonths)} without activity`) : tx('Falta decidir cuánto tiempo guardarlos', 'Decide how long to keep them')],
          ].map(([k, v]) => <div key={k}><dt className="text-soft">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
        </dl>
        <Button look="secondary" className="mt-4" onClick={() => setBusiness(true)}>{tx('Editar negocio', 'Edit business')}</Button>
      </section>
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
  const [towns, setTowns] = useState<Record<string, string>>(Object.fromEntries(Object.entries(service.townAmounts).map(([k, v]) => [k, String(v)])))
  const [minutes, setMinutes] = useState({ first: String(service.minutes), extra: String(service.extraUnitMinutes) })
  const [step, setStep] = useState<'edit' | 'preview'>('edit')
  const [tried, setTried] = useState(false)
  const set = (change: Partial<Service>) => setS({ ...s, ...change })
  const isNew = !state.settings.services.some((x) => x.id === s.id)

  const badAmount = (text: string) => { const n = parseAmount(text); return n === undefined || n === 0 }
  const badMinutes = (text: string, min: number) => !/^\d{1,3}$/.test(text) || Number(text) < min
  const amountError = wantsAmount(s.priceType) && badAmount(amount) ? tx('Escribe una cantidad mayor de cero. Si no cobras, escoge Gratis.', 'Enter an amount above zero. If you don’t charge, choose Free.') : ''
  const townError = (id: string) => (wantsAmount(s.priceType) && badAmount(towns[id] ?? '') ? tx('Escribe una cantidad mayor de cero.', 'Enter an amount above zero.') : '')
  const ivuMissing = wantsAmount(s.priceType) && !s.ivu && !!(parseAmount(amount) || Object.values(towns).some(parseAmount))
  const errors = [ivuMissing ? 'x' : '', s.name.es.trim() ? '' : 'x', amountError, ...state.settings.towns.map((t) => townError(t.id)), badMinutes(minutes.first, 15) ? 'x' : '', badMinutes(minutes.extra, 0) ? 'x' : '']

  const built: Service = {
    ...s,
    name: { es: s.name.es.trim(), en: s.name.en.trim() || s.name.es.trim() },
    amount: wantsAmount(s.priceType) ? (parseAmount(amount) ?? null) : null,
    townAmounts: wantsAmount(s.priceType) ? Object.fromEntries(Object.entries(towns).flatMap(([k, v]) => { const n = parseAmount(v); return n ? [[k, n]] : [] })) : {},
    minutes: Number(minutes.first),
    extraUnitMinutes: Number(minutes.extra),
  }
  const publish = async () => {
    if (await save({ action: 'service', service: built, lang }, tx('Publicado. Los clientes ya lo ven.', 'Published. Customers can see it.'))) onClose()
  }

  if (step === 'preview')
    return (
      <Sheet title={tx('Lo que verá el cliente', 'What customers will see')} onClose={onClose} footer={<><Button look="secondary" onClick={() => setStep('edit')}>{tx('Seguir editando', 'Keep editing')}</Button><Button onClick={publish}>{tx('Publicar', 'Publish')}</Button></>}>
        {!built.on && <p className="mb-5 font-bold">{tx('Este servicio está apagado. No aparece en la página.', 'This service is off. It won’t appear on the page.')}</p>}
        <div className="border-y border-line py-5">
          <p className="wide text-2xl">{built.name[lang]}</p>
          <p className="mb-2 mt-1 text-soft">{built.about[lang]}</p>
          <PriceTag price={priceFor(built, 1, null)} />
        </div>
        {built.priceType === 'perUnit' && built.asksUnits && <div className="mt-4"><p className="font-semibold">{tx('Con 3 unidades', 'With 3 units')}</p><PriceTag price={priceFor(built, 3, null)} /></div>}
        {Object.keys(built.townAmounts).map((id) => <div key={id} className="mt-4"><p className="font-semibold">{state.settings.towns.find((t) => t.id === id)?.name}</p><PriceTag price={priceFor(built, 1, id)} /></div>)}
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
        {s.priceType && <Button look="quiet" className="-mt-4!" onClick={() => { set({ priceType: null }); setAmount(''); setTowns({}) }}>{tx('Dejar sin precio', 'Leave without a price')}</Button>}
        {wantsAmount(s.priceType) && (
          <>
            <Field label={tx('Cantidad en dólares', 'Amount in dollars')} hint={tx('En blanco: el cliente ve que le confirmas el costo.', 'Blank: customers see that you confirm the cost.')} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} error={amountError} />
            <Choices legend="IVU" error={tried && ivuMissing ? tx('Escoge si el IVU está incluido.', 'Choose whether IVU is included.') : ''} items={[{ value: 'included' as const, label: tx('Incluido', 'Included') }, { value: 'added' as const, label: tx('Se añade', 'Added') }]} value={s.ivu} onChange={(ivu) => set({ ivu })} />
            <Check label={tx('Se acredita al trabajo', 'Credited to the job')} note={tx('Si el cliente te contrata', 'If the customer hires you')} checked={s.credited} onChange={(credited) => set({ credited })} />
            <details open={Object.keys(towns).length > 0}>
              <summary className="min-h-11 py-2 font-semibold">{tx('Otro precio por pueblo', 'Different price by town')}</summary>
              <div className="joined mt-2 grid sm:grid-cols-2">{state.settings.towns.filter((t) => t.on).map((t) => <Field key={t.id} optional label={t.name} inputMode="decimal" value={towns[t.id] ?? ''} onChange={(e) => setTowns({ ...towns, [t.id]: e.target.value })} error={townError(t.id)} />)}</div>
            </details>
          </>
        )}
        <div className="joined grid sm:grid-cols-2">
          <Field optional label={tx('Qué cubre, en español', 'What it covers, in Spanish')} value={s.covers.es} onChange={(e) => set({ covers: { ...s.covers, es: e.target.value } })} />
          <Field optional label={tx('Qué cubre, en inglés', 'What it covers, in English')} value={s.covers.en} onChange={(e) => set({ covers: { ...s.covers, en: e.target.value } })} />
        </div>
        <div className="space-y-4 border-t-2 border-ink pt-4">
          <h3 className="text-lg">{tx('Servicio', 'Service')}</h3>
          <Check label={tx('Mostrar a los clientes', 'Show to customers')} checked={s.on} onChange={(on) => set({ on })} />
          <div className="joined grid sm:grid-cols-2">
            <Field label={tx('Nombre en español', 'Name in Spanish')} value={s.name.es} onChange={(e) => set({ name: { ...s.name, es: e.target.value } })} error={tried && !s.name.es.trim() ? tx('Escribe el nombre.', 'Enter the name.') : ''} />
            <Field optional label={tx('Nombre en inglés', 'Name in English')} value={s.name.en} onChange={(e) => set({ name: { ...s.name, en: e.target.value } })} />
            <Field optional multiline label={tx('Descripción en español', 'Description in Spanish')} value={s.about.es} onChange={(e) => set({ about: { ...s.about, es: e.target.value } })} />
            <Field optional multiline label={tx('Descripción en inglés', 'Description in English')} value={s.about.en} onChange={(e) => set({ about: { ...s.about, en: e.target.value } })} />
          </div>
          <Check label={tx('Preguntar cuántas unidades', 'Ask how many units')} checked={s.asksUnits} onChange={(asksUnits) => set({ asksUnits })} />
          <Check label={tx('Mostrar aviso de emergencia', 'Show the emergency notice')} checked={s.urgent} onChange={(urgent) => set({ urgent })} />
          <div className="joined grid sm:grid-cols-2">
            <Field label={tx('Minutos de la visita', 'Visit minutes')} inputMode="numeric" value={minutes.first} onChange={(e) => setMinutes({ ...minutes, first: e.target.value })} error={badMinutes(minutes.first, 15) ? tx('Escribe 15 minutos o más.', 'Enter 15 minutes or more.') : ''} />
            {s.asksUnits && <Field label={tx('Minutos por cada unidad extra', 'Minutes per extra unit')} inputMode="numeric" value={minutes.extra} onChange={(e) => setMinutes({ ...minutes, extra: e.target.value })} error={badMinutes(minutes.extra, 0) ? tx('Escribe un número.', 'Enter a number.') : ''} />}
          </div>
        </div>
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
  const [town, setTown] = useState('')
  const bad = phone.trim() !== '' && !normalizePhone(phone)
  const set = (change: Partial<Settings>) => setF({ ...f, ...change })
  const addTown = () => {
    if (!town.trim()) return
    set({ towns: [...f.towns, { id: newCode(8), name: town.trim(), on: true }] })
    setTown('')
  }
  const hours = (label: string, key: 'replyBefore' | 'replyBy' | 'replyNextDay', from: number, to: number) => (
    <div className="relative border border-edge has-focus-visible:z-3 has-focus-visible:outline-3 has-focus-visible:outline-blue">
      <label htmlFor={key} className="block px-4 pt-2.5 text-soft">{label}</label>
      <select id={key} className="block min-h-10 w-full bg-white px-3 pb-2 text-lg font-semibold outline-none" value={f[key]} onChange={(e) => set({ [key]: Number(e.target.value) })}>
        {Array.from({ length: to - from + 1 }, (_, i) => (from + i) * 60).map((m) => <option key={m} value={m}>{clock(m)}</option>)}
      </select>
    </div>
  )
  const publish = async () => {
    const { license, urgentHours, towns, replyBefore, replyBy, replyNextDay, travel, keepMonths } = f
    if (await save({ action: 'business', business: { phone: normalizePhone(phone) ?? '', license, urgentHours, towns, replyBefore, replyBy, replyNextDay, travel, keepMonths } }, tx('Cambios publicados.', 'Changes published.'))) onClose()
  }
  return (
    <Sheet title={tx('Editar negocio', 'Edit business')} onClose={onClose} footer={<><Button look="secondary" onClick={onClose}>{tx('Volver', 'Go back')}</Button><Button disabled={bad || !f.towns.some((t) => t.on)} onClick={publish}>{tx('Publicar cambios', 'Publish changes')}</Button></>}>
      <div className="space-y-6">
        <div className="joined">
        <Field label={tx('Teléfono y WhatsApp', 'Phone and WhatsApp')} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} error={bad ? tx('El teléfono debe tener 10 números.', 'The phone needs 10 digits.') : ''} />
        <Field optional label={tx('Número de licencia', 'License number')} value={f.license} onChange={(e) => set({ license: e.target.value })} />
        <Field optional label={tx('Horario de emergencias', 'Emergency hours')} value={f.urgentHours} onChange={(e) => set({ urgentHours: e.target.value })} />
        </div>
        <fieldset>
          <legend className="font-bold">{tx('Pueblos', 'Towns')}</legend>
          {f.towns.map((t) => <Check key={t.id} label={t.name} checked={t.on} onChange={(on) => set({ towns: f.towns.map((x) => (x.id === t.id ? { ...x, on } : x)) })} />)}
          <div className="mt-2 flex items-center gap-6 *:first:grow"><Field label={tx('Otro pueblo', 'Another town')} value={town} onChange={(e) => setTown(e.target.value)} /><Button look="secondary" onClick={addTown}>{tx('Añadir', 'Add')}</Button></div>
        </fieldset>
        <div className="joined grid sm:grid-cols-2">
          {hours(tx('Solicitudes antes de', 'Requests before'), 'replyBefore', 10, 18)}
          {hours(tx('Contestas ese día a las', 'You reply that day by'), 'replyBy', 17, 21)}
          {hours(tx('Las demás, próximo día a las', 'Others, next day by'), 'replyNextDay', 9, 17)}
        </div>
        <Choices legend={tx('Viaje entre visitas', 'Travel between visits')} items={[15, 30, 45, 60].map((m) => ({ value: m, label: `${m} min` }))} value={f.travel} onChange={(travel) => set({ travel })} />
        <div>
          <Choices legend={tx('Borrar los datos de un cliente tras', 'Erase a customer’s details after')} items={[...KEEP_CHOICES.map((m) => ({ value: m as number, label: keepText(m) })), { value: 0, label: tx('No borrar', 'Don’t erase') }]} value={f.keepMonths ?? 0} onChange={(m) => set({ keepMonths: m || null })} />
          <p className="mt-2 text-soft">{tx('Cuenta desde la última actividad del trabajo. Se borran el nombre, el teléfono, la dirección, las notas y las fotos. Lo que ya pasó de ese tiempo se borra al publicar, y no se puede recuperar.', 'Counts from the last activity on the job. The name, phone, address, notes and photos are erased. Anything already older is erased when you publish, and cannot be recovered.')}</p>
        </div>
      </div>
    </Sheet>
  )
}
