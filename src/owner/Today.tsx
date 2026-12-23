import { useState } from 'react'
import { confirm, confirmBlock, moveForOutage, needsFollowUp } from '../domain/bookings'
import { directions, whatsapp } from '../domain/contact'
import { at, dateOf, longDate, moment, range } from '../domain/time'
import type { Job } from '../domain/types'
import { useLang } from '../lang'
import { message } from '../messages'
import { useStore } from '../store'
import { Button, Check, LinkButton, Sheet, Tag } from '../ui/controls'
import { JobRow, useJobText } from './JobRow'

export function Today({ onOpen }: { onOpen: (id: string) => void }) {
  const { tx, lang } = useLang()
  const { state, now, run } = useStore()
  const [moving, setMoving] = useState(false)
  const text = useJobText()
  const today = dateOf(now)
  const visits = state.jobs.filter((j) => j.status === 'confirmed' && j.slots[0].date === today).sort((a, b) => a.slots[0].start - b.slots[0].start)
  const [next, ...rest] = visits
  const urgency = (j: Job) => (j.status === 'late' ? 0 : j.status === 'call' ? j.createdAt + 6 * 3600_000 : (j.replyBy ?? j.proposal?.until ?? 0))
  const waiting = state.jobs.filter((j) => ['requested', 'late', 'call'].includes(j.status) || j.proposal?.by === 'customer').sort((a, b) => urgency(a) - urgency(b))
  const follow = state.jobs.filter((j) => needsFollowUp(j, now) || j.status === 'followup')

  return (
    <div className="space-y-10">
      <div>
        <h1 tabIndex={-1} className="text-3xl first-letter:uppercase sm:text-4xl">{longDate(today, lang)}</h1>
        <p className="mt-1 text-soft">{visits.length === 1 ? tx('1 visita hoy', '1 visit today') : tx(`${visits.length} visitas hoy`, `${visits.length} visits today`)}{waiting.length > 0 && `, ${tx(`${waiting.length} por contestar`, `${waiting.length} to answer`)}`}</p>
      </div>

      {next && (
        <section className="on-dark rounded-card bg-night p-5 text-white sm:p-6">
          <h2 className="mb-1 text-base font-semibold text-frost">{tx('Próxima parada', 'Next stop')}</h2>
          <p className="text-3xl font-bold tabular-nums">{range(next.slots[0].start, next.slots[0].end)}</p>
          <button className="mt-2 block py-1 text-left text-xl font-bold underline decoration-1 underline-offset-4" onClick={() => onOpen(next.id)}>{text(next).title}</button>
          <p className="text-frost">{text(next).service}</p>
          <p className="mb-5 text-frost">{[next.address, next.area, text(next).town].filter(Boolean).join(', ')}</p>
          <div className="grid grid-cols-2 gap-2 *:first:col-span-2 sm:grid-cols-3 sm:*:first:col-span-1">
            {next.address && <LinkButton look="light" icon="map" href={directions(next, text(next).town)}>{tx('Cómo llegar', 'Directions')}</LinkButton>}
            {next.phone && <LinkButton look="dark" icon="phone" href={`tel:${next.phone}`}>{tx('Llamar', 'Call')}</LinkButton>}
            {next.phone && <LinkButton look="dark" icon="chat" href={whatsapp(next.phone)}>WhatsApp</LinkButton>}
          </div>
        </section>
      )}

      <section>
        <h2 className="border-b border-line pb-3 text-2xl">{tx('Por contestar', 'Needs your reply')}</h2>
        {waiting.length === 0 && <p className="py-4 text-soft">{tx('No tienes solicitudes pendientes.', 'You have no pending requests.')}</p>}
        <ul>
          {waiting.map((job) => {
            const t = text(job)
            const block = confirmBlock(state, job, now)
            const until = job.replyBy ?? job.proposal?.until
            const canConfirm = job.status !== 'call' && !block
            return (
              <li key={job.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line py-4">
                <div className="min-w-0 grow basis-60">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-lg font-bold">{t.title}</span>
                    {job.status === 'late' && <Tag tone="bad">{tx('Tarde', 'Late')}</Tag>}
                    {job.status === 'call' && <Tag tone="info">{tx('Llamar', 'Call')}</Tag>}
                    {job.proposal && <Tag tone="warn">{tx('Cambio de hora', 'Time change')}</Tag>}
                  </p>
                  <p className="text-soft">{[t.service, t.town].filter(Boolean).join(', ')}</p>
                  {job.status !== 'call' && <p className="tabular-nums">{job.proposal ? `${longDate(job.proposal.slots[0].date, lang)}, ${range(job.proposal.slots[0].start, job.proposal.slots[0].end)}` : t.when}</p>}
                  {job.status === 'requested' && until && <p className="text-sm text-soft">{tx('Contesta antes de', 'Reply before')}: {moment(until, now, lang)}</p>}
                  {block && <p className="text-sm font-semibold text-bad">{block === 'taken' ? tx('Otra persona tomó esta hora.', 'Someone else took this time.') : tx('La visita es muy pronto. Llama al cliente.', 'The visit is too soon. Call the customer.')}</p>}
                </div>
                <div className="flex grow gap-2 *:grow sm:grow-0">
                  {canConfirm && <Button onClick={() => run((s, n) => confirm(s, job.id, n), tx('Visita confirmada.', 'Visit confirmed.'))}>{job.proposal ? tx('Aceptar cambio', 'Accept change') : tx('Confirmar', 'Confirm')}</Button>}
                  {(job.status === 'call' || block === 'too-late') && <LinkButton look="primary" icon="phone" href={`tel:${job.phone}`}>{tx('Llamar', 'Call')}</LinkButton>}
                  <Button look="secondary" aria-label={`${tx('Ver', 'View')} ${t.title}`} onClick={() => onOpen(job.id)}>{tx('Ver', 'View')}</Button>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      {rest.length > 0 && (
        <section>
          <h2 className="border-b border-line pb-3 text-2xl">{tx('Más tarde hoy', 'Later today')}</h2>
          <ul>{rest.map((job) => <JobRow key={job.id} job={job} onOpen={onOpen} timeOnly />)}</ul>
        </section>
      )}
      {follow.length > 0 && (
        <section>
          <h2 className="border-b border-line pb-3 text-2xl">{tx('Seguimiento', 'Follow up')}</h2>
          <ul>{follow.map((job) => <JobRow key={job.id} job={job} onOpen={onOpen} />)}</ul>
        </section>
      )}
      {visits.some((j) => at(today, j.slots[0].end) > now) && <Button look="secondary" icon="storm" onClick={() => setMoving(true)}>{tx('Mover visitas de hoy', 'Move today’s visits')}</Button>}
      {moving && <MoveToday visits={visits} onClose={() => setMoving(false)} />}
    </div>
  )
}

function MoveToday({ visits, onClose }: { visits: Job[]; onClose: () => void }) {
  const { tx } = useLang()
  const { state, now, update } = useStore()
  const text = useJobText()
  const [listed] = useState(visits)
  const [ids, setIds] = useState(visits.map((v) => v.id))
  const [done, setDone] = useState(false)
  return (
    <Sheet
      title={done ? tx('Avísales por WhatsApp', 'Tell them on WhatsApp') : tx('Mover visitas de hoy', 'Move today’s visits')}
      onClose={onClose}
      footer={done ? <Button onClick={onClose}>{tx('Listo', 'Done')}</Button> : <><Button look="secondary" onClick={onClose}>{tx('Volver', 'Go back')}</Button><Button disabled={!ids.length} onClick={() => { update((s, t) => moveForOutage(s, ids, t)); setDone(true) }}>{tx(`Mover ${ids.length}`, `Move ${ids.length}`)}</Button></>}
    >
      {done ? (
        <ul className="space-y-3">
          {ids.map((id) => state.jobs.find((j) => j.id === id)!).map((job) => (
            <li key={job.id} className="flex items-center justify-between gap-3">
              <span className="font-semibold">{text(job).title}</span>
              {job.phone ? <LinkButton icon="chat" href={whatsapp(job.phone, message('moved', job, now))}>{tx('Abrir mensaje', 'Open message')}</LinkButton> : <span className="text-soft">{tx('Sin teléfono', 'No phone')}</span>}
            </li>
          ))}
        </ul>
      ) : (
        <>
          <p className="mb-3">{tx('Para tormentas o apagones. Se libera la hora y cada cliente escoge otra, sin costo.', 'For storms or power cuts. The time is released and each customer picks another, at no cost.')}</p>
          {listed.map((job) => <Check key={job.id} label={text(job).title} note={`${text(job).time}, ${text(job).town}`} checked={ids.includes(job.id)} onChange={(on) => setIds(on ? [...ids, job.id] : ids.filter((x) => x !== job.id))} />)}
        </>
      )}
    </Sheet>
  )
}
