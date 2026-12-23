import type { ReactNode } from 'react'
import { directions, showPhone, whatsapp } from '../domain/contact'
import { isErased } from '../domain/privacy'
import { range, shortDate } from '../domain/time'
import type { Job } from '../domain/types'
import { useLang } from '../lang'
import { useOwnerStore } from '../store'
import { LinkButton, Status } from '../ui/controls'
import { nextStep } from '../ui/labels'

export function useJobText() {
  const { state } = useOwnerStore()
  const { tx, lang, pick } = useLang()
  return (job: Job) => {
    const service = state.settings.services.find((s) => s.id === job.service)
    const slot = job.slots[0] ?? job.proposal?.slots[0]
    return {
      title: job.name || (job.phone ? showPhone(job.phone) : isErased(job) ? tx('Cliente borrado', 'Erased customer') : tx('Horario bloqueado', 'Blocked time')),
      service: service ? pick(service.name) : job.status === 'blocked' ? job.note : tx('Visita rápida', 'Quick visit'),
      town: state.settings.towns.find((t) => t.id === job.town)?.name ?? '',
      when: slot ? `${shortDate(slot.date, lang)}, ${range(slot.start, slot.end)}` : '',
      time: slot ? range(slot.start, slot.end) : '',
    }
  }
}

export function JobRow({ job, onOpen, note, timeOnly }: { job: Job; onOpen: (id: string) => void; note?: ReactNode; timeOnly?: boolean }) {
  const { pick } = useLang()
  const { now } = useOwnerStore()
  const text = useJobText()(job)
  const step = nextStep(job, now)
  return (
    <li>
      <button className="flex w-full flex-wrap items-baseline justify-between gap-x-4 border-b border-line py-4 text-left hover:bg-wash" onClick={() => onOpen(job.id)}>
        <span className="min-w-0 grow basis-48">
          <span className="wide block text-xl">{text.title}</span>
          <span className="block text-soft">{[text.service, text.town].filter(Boolean).join(', ')}</span>
          {text.when && <span className="block tabular-nums">{timeOnly ? text.time : text.when}</span>}
          {note && <span className="block text-soft">{note}</span>}
        </span>
        <Status tone={step.tone}>{pick(step.text)}</Status>
      </button>
    </li>
  )
}

/** Call, write and drive, as one row of large cells. */
export function Actions({ job, town }: { job: Job; town: string }) {
  const { tx } = useLang()
  const map = job.address || job.pin
  return (
    <div className="joined flex flex-wrap *:grow *:basis-28">
      <LinkButton look="cell" icon="phone" href={`tel:${job.phone}`}>{tx('Llamar', 'Call')}</LinkButton>
      <LinkButton look="cell" icon="chat" href={whatsapp(job.phone)}>WhatsApp</LinkButton>
      {map && <LinkButton look="cell" icon="map" className="max-sm:basis-full!" href={directions(job, town)}>{tx('Cómo llegar', 'Directions')}</LinkButton>}
    </div>
  )
}
