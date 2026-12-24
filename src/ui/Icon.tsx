import type { ReactNode } from 'react'

/**
 * One set, drawn for this business: square ends and sharp corners like the lettering, a 2 px line,
 * and one solid part that says what the picture is about.
 */
const solid = (d: string) => <path d={d} fill="currentColor" stroke="none" fillRule="evenodd" />
const line = (d: string) => <path d={d} />

const pictures = {
  // The handset, solid, as on a dial key.
  phone: solid('M3 3h5.6l1.8 5.4-2.7 2a13 13 0 0 0 5.9 5.9l2-2.7L21 15.4V21h-2.5C9.9 21 3 14.1 3 5.5z'),
  // WhatsApp's own mark, so people recognize it. From Simple Icons, CC0.
  whatsapp: solid('M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z'),
  // A turn on the road that ends in an arrow.
  map: <>{line('M6 21v-9.5h8.5')}{solid('M13.5 5.5 21 11.5l-7.5 6z')}</>,
  close: line('M5.5 5.5l13 13M18.5 5.5l-13 13'),
  back: line('M15.5 4.5 8 12l7.5 7.5'),
  next: line('M8.5 4.5 16 12l-7.5 7.5'),
  plus: line('M12 4.5v15M4.5 12h15'),
  minus: line('M4.5 12h15'),
  check: line('M4.5 12.5l5 5 10-11'),
  // The week, with one day taken.
  week: <>{line('M3 5h18v14H3zM9 5v14M15 5v14')}{solid('M9 5h6v14H9z')}</>,
  // Today's sheet. The owner's menu writes the date on it.
  day: <>{line('M4 4h16v16H4z')}{solid('M4 4h16v5H4z')}</>,
  // The unit on the wall, with its louver.
  jobs: <>{line('M2.5 5h19v9h-19zM7 17v3.5M12 17v3.5M17 17v3.5')}{solid('M5.5 9.5h13v2.5h-13z')}</>,
  // A sheet with its total.
  bill: <>{line('M5 3h14v18H5zM8.5 7.5h7M8.5 11h7')}{solid('M12 14.5h4.5v3.5H12z')}</>,
  // The thermostat.
  settings: <>{line('M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z')}{solid('M11 4h2v8h-2zM12 9.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z')}</>,
  camera: solid('M8 4h8l1.5 3H22v13H2V7h4.5zM12 9a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 11a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z'),
  lock: <>{line('M8 11V7.5a4 4 0 0 1 8 0V11')}{solid('M4.5 10.5h15V21h-15z')}</>,
  // A question, with its dot solid.
  ask: <>{line('M7.5 9a4.5 4.5 0 1 1 7 3.7c-1.6 1.1-2.5 1.8-2.5 3.8')}{solid('M10.7 18.5h2.6v2.6h-2.6z')}</>,
  storm: solid('M13.5 2 4.5 13.5H11L9.5 22l10-12.5H13z'),
  print: <>{line('M7 8V3h10v5M7 17H3V8h18v9h-4')}{solid('M7 13h10v8H7z')}</>,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof pictures
export const Icon = ({ name, className = 'size-5', number }: { name: IconName; className?: string; number?: number }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2">
    {name === 'day' && number ? (
      <>{line('M4 3h16v18H4z')}{solid('M4 3h16v4H4z')}<text x="12" y="17.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor" stroke="none" className="tabular-nums">{number}</text></>
    ) : pictures[name]}
  </svg>
)
