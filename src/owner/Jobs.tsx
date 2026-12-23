import { useState } from 'react'
import { moment } from '../domain/time'
import { useLang } from '../lang'
import { useOwnerStore } from '../store'
import { Choices, Field } from '../ui/controls'
import { JobRow, useJobText } from './JobRow'

const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export function Jobs({ onOpen }: { onOpen: (id: string) => void }) {
  const { tx, lang } = useLang()
  const { state, now } = useOwnerStore()
  const [query, setQuery] = useState('')
  const [show, setShow] = useState<'open' | 'all'>('open')
  const text = useJobText()
  const ended = ['declined', 'withdrawn', 'canceled', 'noshow']
  const digits = query.replace(/\D/g, '')
  const jobs = state.jobs
    .filter((j) => j.status !== 'blocked' && (j.source !== 'block'))
    .filter((j) => show === 'all' || !(ended.includes(j.status) || j.quote === 'won' || j.quote === 'lost'))
    .filter((j) => !query || plain([j.name, text(j).town, j.area, j.address, text(j).service].join(' ')).includes(plain(query.trim())) || (digits.length > 2 && j.phone.includes(digits)))
    .sort((a, b) => b.createdAt - a.createdAt)
  return (
    <>
      <h1 tabIndex={-1} className="mb-5">{tx('Trabajos', 'Jobs')}</h1>
      <div className="mb-4 space-y-4">
        <Field label={tx('Buscar por nombre, pueblo o teléfono', 'Search by name, town or phone')} type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Choices hideLegend legend={tx('Mostrar', 'Show')} items={[{ value: 'open' as const, label: tx('Abiertos', 'Open') }, { value: 'all' as const, label: tx('Todos', 'All') }]} value={show} onChange={setShow} className="flex" />
      </div>
      <p role="status" className="mb-2 text-label text-soft">{jobs.length === 1 ? tx('1 trabajo', '1 job') : tx(`${jobs.length} trabajos`, `${jobs.length} jobs`)}</p>
      {jobs.length > 0 && <ul className="card divide-y divide-line overflow-clip">{jobs.map((job) => <JobRow key={job.id} job={job} onOpen={onOpen} note={`${tx('Recibido', 'Received')} ${moment(job.createdAt, now, lang)}`} />)}</ul>}
    </>
  )
}
