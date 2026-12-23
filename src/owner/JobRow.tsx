import type { ReactNode } from 'react'
import { showPhone } from '../domain/contact'
import { range, shortDate } from '../domain/time'
import type { Job } from '../domain/types'
import { useLang } from '../lang'
import { useStore } from '../store'
import { Tag } from '../ui/controls'
import { nextStep } from '../ui/labels'

export function useJobText() {
  const { state } = useStore()
  const { tx, lang, pick } = useLang()
  return (job: Job) => {
    const service = state.settings.services.find((s) => s.id === job.service)
    const slot = job.slots[0] ?? job.proposal?.slots[0]
    return {
      title: job.name || (job.phone ? showPhone(job.phone) : tx('Horario bloqueado', 'Blocked time')),
      service: service ? pick(service.name) : job.status === 'blocked' ? job.note : tx('Visita rápida', 'Quick visit'),
      town: state.settings.towns.find((t) => t.id === job.town)?.name ?? '',
      when: slot ? `${shortDate(slot.date, lang)}, ${range(slot.start, slot.end)}` : '',
      time: slot ? range(slot.start, slot.end) : '',
    }
  }
}

export function JobRow({ job, onOpen, note, timeOnly }: { job: Job; onOpen: (id: string) => void; note?: ReactNode; timeOnly?: boolean }) {
  const { pick } = useLang()
  const { now } = useStore()
  const text = useJobText()(job)
  const step = nextStep(job, now)
  return (
    <li>
      <button className="flex w-full items-center gap-4 border-b border-line py-4 text-left hover:bg-wash" onClick={() => onOpen(job.id)}>
        <span className="min-w-0 grow">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="text-lg font-bold">{text.title}</span><Tag tone={step.tone}>{pick(step.text)}</Tag></span>
          <span className="block text-soft">{[text.service, text.town].filter(Boolean).join(', ')}</span>
          {text.when && <span className="block tabular-nums">{timeOnly ? text.time : text.when}</span>}
          {note && <span className="block text-sm text-soft">{note}</span>}
        </span>
      </button>
    </li>
  )
}
