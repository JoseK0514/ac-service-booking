import type { ReactNode } from 'react'

/** The wall unit that all the drawings share. */
const unit = (y: number) => (
  <>
    <path d={`M5 ${y}h46v17H5z`} />
    <path d={`M11 ${y + 9.5}h34v4H11z`} className="fill-blue stroke-none" />
  </>
)

/** What happens to the unit in each service. */
const drawings: Record<string, ReactNode> = {
  // It goes up on its plate, held by two screws.
  install: <><path d="M12 7h32v8" strokeDasharray="3 3" /><path d="M12 7v8" strokeDasharray="3 3" />{unit(17)}<path d="M28 50V39M22.5 44.5 28 39l5.5 5.5" className="stroke-blue" /></>,
  // The old one behind, the new one in front.
  replace: <><path d="M13 21V8h38v17h-3" className="stroke-edge" strokeDasharray="3 3" /><path d="M5 24h40v17H5z" className="fill-white" /><path d="M10.5 33.5h29v4h-29z" className="fill-blue stroke-none" /><path d="M10.5 28.5h8" /></>,
  // It drips.
  repair: <>{unit(9)}<path d="M17 32c3 4.5 4.5 6.8 4.5 9a4.5 4.5 0 0 1-9 0c0-2.2 1.5-4.5 4.5-9z" className="fill-blue stroke-none" /><path d="M31 31.5l4 5-4 4 4 6M42 31.5l4 5-4 4 4 6" className="stroke-edge" /></>,
  // Air runs through it again.
  clean: <>{unit(9)}<path d="M13 31.5c0 5-4 5-4 10M23 31.5c0 5-4 5-4 10v5M33 31.5c0 5 4 5 4 10v5M43 31.5c0 5 4 5 4 10" className="stroke-blue" /></>,
}
/** For services the owner adds. */
const plain = <>{unit(12)}<path d="M15 34.5v7M28 34.5v11M41 34.5v7" className="stroke-blue" /></>

export const ServiceArt = ({ id, className = 'size-14' }: { id: string; className?: string }) => (
  <svg viewBox="0 0 56 56" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" className={`shrink-0 ${className}`}>{drawings[id] ?? plain}</svg>
)
