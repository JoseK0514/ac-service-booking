import type { ReactNode } from 'react'
import { directions, showPhone, whatsapp } from '../domain/contact'
import { isErased } from '../domain/privacy'
import { range, shortDate } from '../domain/time'
import type { Job } from '../domain/types'
import { useLang } from '../lang'
import { useOwnerStore } from '../store'
import { LinkButton, Status } from '../ui/controls'
import { DayTile, type DayLook } from '../ui/DayTile'
import { nextStep } from '../ui/labels'
import { ServiceArt } from '../ui/ServiceArt'

export function useJobText() {
  const { state } = useOwnerStore()
  const { tx, lang, pick } = useLang()
  return (job: Job) => {
    const service = state.settings.services.find((s) => s.id === job.service)
    const slot = job.slots[0] ?? job.proposal?.slots[0]
    return {
      title: job.name || (job.phone ? showPhone(job.phone) : isErased(job) ? tx('Cliente borrado', 'Erased customer') : tx('Horario bloqueado', 'Blocked time')),
      service: service ? pick(service.name) : job.status === 'blocked' ? job.note : job.slots.length ? tx('Visita rápida', 'Quick visit') : tx('Solo factura', 'Invoice only'),
      town: state.settings.towns.find((t) => t.id === job.town)?.name ?? '',
      when: slot ? `${shortDate(slot.date, lang)}, ${range(slot.start, slot.end)}` : '',
      time: slot ? range(slot.start, slot.end) : '',
    }
  }
}

const LOOK: Partial<Record<Job['status'], DayLook>> = { confirmed: 'set', requested: 'asked', offered: 'asked' }
/** The leaf that goes with a job, or the drawing of its service when it has no day. */
export function JobMark({ job }: { job: Job }) {
  const slot = job.proposal?.by === 'customer' ? job.proposal.slots[0] : (job.slots[0] ?? job.proposal?.slots[0])
  if (slot) return <DayTile date={slot.date} look={job.proposal ? 'asked' : (LOOK[job.status] ?? 'plain')} />
  return <span className="grid min-h-15 min-w-12 shrink-0 place-items-center"><ServiceArt id={job.service ?? ''} className="size-10" /></span>
}

export function JobRow({ job, onOpen, note, timeOnly }: { job: Job; onOpen: (id: string) => void; note?: ReactNode; timeOnly?: boolean }) {
  const { pick } = useLang()
  const { now } = useOwnerStore()
  const text = useJobText()(job)
  const step = nextStep(job, now)
  return (
    <li>
      <button className="flex w-full items-center gap-4 px-4 py-3 text-left transition-colors duration-160 hover:bg-canvas active:bg-tint sm:px-5" onClick={() => onOpen(job.id)}>
        {!timeOnly && <JobMark job={job} />}
        <span className="flex min-w-0 grow flex-wrap items-baseline justify-between gap-x-4">
          <span className="min-w-0 grow basis-44">
            {timeOnly && <span className="block font-semibold tabular-nums">{text.time}</span>}
            <span className="block text-title">{text.title}</span>
            <span className="block text-soft">{[text.service, text.town].filter(Boolean).join(', ')}</span>
            {text.time && !timeOnly && <span className="sr-only">{text.when}</span>}
            {text.time && !timeOnly && <span aria-hidden="true" className="block tabular-nums sm:hidden">{text.time}</span>}
            {note && <span className="block text-label text-soft">{note}</span>}
          </span>
          {text.time && !timeOnly && <span aria-hidden="true" className="basis-40 text-soft tabular-nums max-sm:hidden">{text.time}</span>}
          <Status tone={step.tone}>{pick(step.text)}</Status>
        </span>
      </button>
    </li>
  )
}

/** Call, write and drive, as one row of large buttons. */
export function Actions({ job, town }: { job: Job; town: string }) {
  const { tx } = useLang()
  const map = job.address || job.pin
  return (
    <div className="flex flex-wrap gap-2 *:grow *:basis-28">
      <LinkButton look="secondary" icon="phone" href={`tel:${job.phone}`}>{tx('Llamar', 'Call')}</LinkButton>
      <LinkButton look="secondary" icon="whatsapp" href={whatsapp(job.phone)}>WhatsApp</LinkButton>
      {map && <LinkButton look="secondary" icon="map" className="max-sm:basis-full!" href={directions(job, town)}>{tx('Cómo llegar', 'Directions')}</LinkButton>}
    </div>
  )
}
