import { useState } from 'react'
import { confirmBlock, needsFollowUp } from '../domain/bookings'
import { whatsapp } from '../domain/contact'
import { owed } from '../domain/invoices'
import { openingOf } from '../domain/owner'
import { dollars } from '../domain/pricing'
import { addDays, at, dateOf, longDate, moment, monday, range } from '../domain/time'
import type { Job } from '../domain/types'
import { useLang } from '../lang'
import { message } from '../messages'
import { useOwnerStore } from '../store'
import { Button, Check, LinkButton, Sheet, Status } from '../ui/controls'
import { Actions, JobMark, JobRow, useJobText } from './JobRow'

export function Today({ onOpen }: { onOpen: (id: string) => void }) {
  const { tx, lang } = useLang()
  const { state, now, save, mailFailing } = useOwnerStore()
  const [moving, setMoving] = useState(false)
  const text = useJobText()
  const today = dateOf(now)
  const visits = state.jobs.filter((j) => j.status === 'confirmed' && j.slots[0].date === today).sort((a, b) => a.slots[0].start - b.slots[0].start)
  const [next, ...rest] = visits
  const urgency = (j: Job) => (j.status === 'late' ? 0 : j.status === 'call' ? j.createdAt + 6 * 3600_000 : (j.replyBy ?? j.proposal?.until ?? 0))
  const waiting = state.jobs.filter((j) => ['requested', 'late', 'call'].includes(j.status) || j.proposal?.by === 'customer').sort((a, b) => urgency(a) - urgency(b))
  const follow = state.jobs.filter((j) => needsFollowUp(j, now) || j.status === 'followup')

  const late = owed(state, today).overdue
  const nextWeek = addDays(monday(today), 7)
  const noHours = !state.published.some((s) => s.date >= nextWeek && s.date < addDays(nextWeek, 7))
  /** Confirmed a moment ago from this list. The row stays and asks for the next step: telling the customer. */
  const [agreed, setAgreed] = useState<string[]>([])
  const list = [...waiting, ...agreed.flatMap((id) => state.jobs.filter((j) => j.id === id && j.status === 'confirmed' && !waiting.includes(j)))]
  const agree = async (job: Job) => { if (await save({ action: 'confirm', id: job.id, opening: openingOf(job) })) setAgreed((ids) => [...ids, job.id]) }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_auto_1fr]">
      <div className="lg:col-span-2">
        <h1 tabIndex={-1} className="first-letter:uppercase">{longDate(today, lang)}</h1>
        <p className="mt-1 text-soft">{visits.length === 1 ? tx('1 visita hoy', '1 visit today') : tx(`${visits.length} visitas hoy`, `${visits.length} visits today`)}{waiting.length > 0 && `, ${tx(`${waiting.length} por contestar`, `${waiting.length} to answer`)}`}</p>
        {late > 0 && <p className="mt-1"><a href="#facturas" className="inline-flex min-h-11 items-center font-medium text-bad underline-offset-4 hover:underline">{tx(`Te deben ${dollars(late)} de facturas vencidas`, `You are owed ${dollars(late)} on overdue invoices`)}</a></p>}
        {noHours && <p className="mt-1"><a href="#proxima" className="inline-flex min-h-11 items-center font-medium text-blue underline-offset-4 hover:underline">{state.drafts[nextWeek] ? tx('Falta publicar el horario de la próxima semana', 'Next week’s hours are not published yet') : tx('Falta el horario de la próxima semana', 'Next week has no hours yet')}</a></p>}
        {mailFailing && <p className="mt-3 max-w-[60ch] font-medium text-bad">{tx('El último aviso por correo no salió. Entra aquí a menudo para ver solicitudes nuevas.', 'The last email alert did not go out. Check here often for new requests.')}</p>}
      </div>

      {next && (
        <section className="card self-start p-5 lg:col-start-2">
          <h2 className="text-label font-medium text-soft">{tx('Próxima parada', 'Next stop')}</h2>
          <p className="mt-1 text-h1 tabular-nums">{range(next.slots[0].start, next.slots[0].end)}</p>
          <button className="mt-3 block min-h-11 text-left text-title text-blue underline-offset-4 hover:underline" onClick={() => onOpen(next.id)}>{text(next).title}</button>
          <p>{text(next).service}</p>
          <p className="text-soft">{[next.address, next.area, text(next).town].filter(Boolean).join(', ')}</p>
          {next.phone && <div className="mt-5"><Actions job={next} /></div>}
        </section>
      )}

      <section className="lg:col-start-1 lg:row-span-2 lg:row-start-2">
        <h2 className="mb-3">{tx('Por contestar', 'Needs your reply')}</h2>
        {list.length === 0 && <p className="text-soft">{tx('Contestaste todo. Las solicitudes nuevas salen aquí.', 'You answered everything. New requests show up here.')}</p>}
        {list.length > 0 && <ul className="card divide-y divide-line px-4 sm:px-5">
          {list.map((job) => (waiting.includes(job) ? <Waiting key={job.id} job={job} onOpen={onOpen} agree={() => agree(job)} /> : <Agreed key={job.id} job={job} onOpen={onOpen} />))}
        </ul>}
      </section>

      <div className="space-y-10 lg:col-start-2">
        {rest.length > 0 && (
          <section>
            <h2 className="mb-3">{tx('Más tarde hoy', 'Later today')}</h2>
            <ul className="card divide-y divide-line overflow-clip">{rest.map((job) => <JobRow key={job.id} job={job} onOpen={onOpen} timeOnly />)}</ul>
          </section>
        )}
        {follow.length > 0 && (
          <section>
            <h2 className="mb-3">{tx('Seguimiento', 'Follow up')}</h2>
            <ul className="card divide-y divide-line overflow-clip">{follow.map((job) => <JobRow key={job.id} job={job} onOpen={onOpen} />)}</ul>
          </section>
        )}
        {visits.some((j) => at(today, j.slots[0].end) > now) && <Button look="secondary" icon="storm" onClick={() => setMoving(true)}>{tx('Mover visitas de hoy', 'Move today’s visits')}</Button>}
      </div>
      {moving && <MoveToday visits={visits} onClose={() => setMoving(false)} />}
    </div>
  )
}

function Waiting({ job, onOpen, agree }: { job: Job; onOpen: (id: string) => void; agree: () => Promise<void> }) {
  const { tx, lang } = useLang()
  const { state, now } = useOwnerStore()
  const t = useJobText()(job)
  const block = confirmBlock(state, job, now)
  const canConfirm = job.status !== 'call' && !block
  const slot = job.proposal?.slots[0] ?? job.slots[0]
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
      <div className="flex min-w-0 grow basis-60 items-start gap-4">
        <JobMark job={job} />
        <div className="min-w-0">
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className="text-title">{t.title}</span>
            {job.status === 'late' && <Status tone="bad">{tx('Tarde', 'Late')}</Status>}
            {job.proposal && <Status tone="act">{tx('Cambio de hora', 'Time change')}</Status>}
          </p>
          <p className="text-soft">{[t.service, t.town].filter(Boolean).join(', ')}</p>
          {job.status !== 'call' && slot && <p className="tabular-nums"><span className="sr-only">{longDate(slot.date, lang)}, </span>{range(slot.start, slot.end)}</p>}
          {job.status === 'requested' && job.replyBy && <p className="text-soft">{tx('Contesta antes de', 'Reply before')}: {moment(job.replyBy, now, lang)}</p>}
          {block && <p className="font-medium text-bad">{block === 'taken' ? tx('Otra persona tomó esta hora.', 'Someone else took this time.') : tx('La visita es muy pronto. Llama al cliente.', 'The visit is too soon. Call the customer.')}</p>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {canConfirm && <Button onClick={agree}>{job.proposal ? tx('Aceptar cambio', 'Accept change') : tx('Confirmar', 'Confirm')}</Button>}
        {(job.status === 'call' || block === 'too-late') && <LinkButton look="primary" icon="phone" href={`tel:${job.phone}`}>{tx('Llamar', 'Call')}</LinkButton>}
        <Button look="secondary" aria-label={`${tx('Ver', 'View')} ${t.title}`} onClick={() => onOpen(job.id)}>{tx('Ver', 'View')}</Button>
      </div>
    </li>
  )
}

/** The answer appears where the question was, with what is left to do. */
function Agreed({ job, onOpen }: { job: Job; onOpen: (id: string) => void }) {
  const { tx } = useLang()
  const { now, save } = useOwnerStore()
  const t = useJobText()(job)
  const [opened, setOpened] = useState(false)
  const told = job.sent.includes('confirm')
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
      <div className="flex min-w-0 grow basis-60 items-start gap-4">
        <JobMark job={job} />
        <div className="min-w-0">
          <p className="text-title">{t.title}</p>
          <p className="tabular-nums text-soft">{t.when}</p>
          <p role="status" className="font-semibold text-blue-deep">{told ? tx('Visita confirmada. Ya le avisaste.', 'Visit confirmed. You told them.') : tx('Visita confirmada. Falta avisarle.', 'Visit confirmed. They don’t know yet.')}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {!told && job.phone && (opened
          ? <Button onClick={() => save({ action: 'sent', id: job.id, message: 'confirm' })}>{tx('Ya lo envié', 'I sent it')}</Button>
          : <LinkButton look="primary" icon="whatsapp" href={whatsapp(job.phone, message('confirm', job, now))} onClick={() => setOpened(true)}>{tx('Avisarle', 'Tell them')}</LinkButton>)}
        <Button look="secondary" aria-label={`${tx('Ver', 'View')} ${t.title}`} onClick={() => onOpen(job.id)}>{tx('Ver', 'View')}</Button>
      </div>
    </li>
  )
}

function MoveToday({ visits, onClose }: { visits: Job[]; onClose: () => void }) {
  const { tx } = useLang()
  const { state, now, save } = useOwnerStore()
  const text = useJobText()
  const [listed] = useState(visits)
  const [ids, setIds] = useState(visits.map((v) => v.id))
  const [done, setDone] = useState(false)
  return (
    <Sheet
      title={done ? tx('Avísales por WhatsApp', 'Tell them on WhatsApp') : tx('Mover visitas de hoy', 'Move today’s visits')}
      onClose={onClose}
      footer={done ? <Button onClick={onClose}>{tx('Listo', 'Done')}</Button> : <><Button look="secondary" onClick={onClose}>{tx('Volver', 'Go back')}</Button><Button disabled={!ids.length} onClick={async () => setDone(await save({ action: 'outage', ids }))}>{tx(`Mover ${ids.length}`, `Move ${ids.length}`)}</Button></>}
    >
      {done ? (
        <ul className="divide-y divide-line">
          {ids.map((id) => state.jobs.find((j) => j.id === id)!).map((job) => (
            <li key={job.id} className="flex items-center justify-between gap-3 py-2">
              <span className="font-medium">{text(job).title}</span>
              {job.phone ? <LinkButton icon="whatsapp" href={whatsapp(job.phone, message('moved', job, now))}>{tx('Abrir mensaje', 'Open message')}</LinkButton> : <span className="text-soft">{tx('Sin teléfono', 'No phone')}</span>}
            </li>
          ))}
        </ul>
      ) : (
        <>
          <p className="mb-3">{tx('Para tormentas o apagones. Se libera la hora y cada cliente escoge otra, sin costo.', 'For storms or power cuts. The time is released and each customer picks another, at no cost.')}</p>
          {listed.map((job) => <Check key={job.id} label={text(job).title} note={[text(job).time, job.town].filter(Boolean).join(', ')} checked={ids.includes(job.id)} onChange={(on) => setIds(on ? [...ids, job.id] : ids.filter((x) => x !== job.id))} />)}
        </>
      )}
    </Sheet>
  )
}
