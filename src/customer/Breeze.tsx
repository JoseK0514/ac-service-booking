import { useEffect, useState } from 'react'

const SEEN = 'jr-seen'

/** True only the first time this phone shows this news. Opening the link again finds everything in place. */
export function useFirstTime(news: string) {
  const read = () => { try { return { news, first: localStorage.getItem(SEEN) !== news } } catch { return { news, first: true } } }
  const [last, setLast] = useState(read)
  // The owner can answer while the page is open.
  if (last.news !== news) setLast(read())
  useEffect(() => { try { if (news) localStorage.setItem(SEEN, news) } catch { /* storage is off */ } }, [news])
  return last.first
}

/** The air leaves the unit and crosses the card, like the wave in the logo. The card's edge cuts it. */
const air = [
  'M24 41C24 78 66 88 128 81S228 60 306 71S468 90 640 75',
  'M41 41C41 67 78 75 134 68S234 46 310 57S472 77 640 61',
  'M58 41C58 57 90 62 140 55S240 32 314 43S476 63 640 47',
  'M75 41C75 47 102 49 146 42S246 18 318 29S480 49 640 33',
]
const flakes = [{ x: 172, y: 18, r: 11 }, { x: 232, y: 56, r: 8 }, { x: 288, y: 17, r: 9 }]
const arm = (r: number) => `M0 0V${-r}M${-r * 0.3} ${-r * 0.92}L0 ${-r * 0.6}L${r * 0.3} ${-r * 0.92}`

/** The drawing over the good news: the unit turns on. It snows only when the visit is confirmed. Without motion it is simply there. */
export function Breeze({ play, snow }: { play: boolean; snow: boolean }) {
  return (
    <svg viewBox="0 0 640 94" preserveAspectRatio="xMinYMin slice" aria-hidden="true" fill="none" strokeWidth="2" className={`-mr-5 mb-4 block h-23.5 w-[calc(100%+1.25rem)] sm:-mr-6 sm:w-[calc(100%+1.5rem)] ${play ? 'breeze' : ''}`}>
      {air.map((d, i) => <path key={d} d={d} pathLength={1} strokeDasharray="1" strokeLinecap="round" className={`air ${i % 2 ? 'stroke-rule' : 'stroke-blue'}`} style={{ animationDelay: `${420 + i * 70}ms` }} />)}
      <path d="M1 1h98v33H1z" className="stroke-ink" />
      <path d="M12 21h76v7H12z" className="vent fill-blue" />
      <path d="M12 10h14" className="stroke-ink" />
      <circle cx="86" cy="10" r="2.5" className="lamp fill-blue" />
      {snow && flakes.map(({ x, y, r }, i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r={r + 5} className="flake fill-white" style={{ animationDelay: `${760 + i * 110}ms` }} />
          <g className="flake stroke-blue" strokeWidth="1.75" style={{ animationDelay: `${760 + i * 110}ms` }}>
            {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d={arm(r)} transform={`rotate(${a})`} />)}
          </g>
        </g>
      ))}
    </svg>
  )
}
