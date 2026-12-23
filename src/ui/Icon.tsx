const paths = {
  phone: 'M6.6 3.5 9 8.2 7.2 10c1.2 2.8 4 5.6 6.8 6.8l1.8-1.8 4.7 2.4v2.9c0 .7-.6 1.2-1.3 1.2C10.9 21 3 13.1 3 4.800c0-.7.5-1.3 1.2-1.300z',
  chat: 'M12 3.500a8.5 8.5 0 0 0-7.3 12.800L3.5 20.500l4.3-1.100A8.5 8.5 0 1 0 12 3.500zM8.5 10.500h7M8.5 13.500h4.5',
  map: 'M12 21s7-6.2 7-11.500a7 7 0 1 0-14 0C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  close: 'M6 6l12 12M18 6 6 18',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12.500l4.5 4.500L19 7.5',
  day: 'M12 7v5l3.5 2M12 20.500a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17z',
  week: 'M4 6.500h16v13H4zM4 10.500h16M8 3.500v4M16 3.500v4',
  jobs: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM9 19.500a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  camera: 'M4 8h3.500L9 5.500h6L16.5 8H20v11H4zM12 16.500a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.400z',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  storm: 'M7 15a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.500A3.3 3.3 0 0 1 17 15M12.5 11.5 10 16h4l-2.5 4.5',
}
export type IconName = keyof typeof paths
export const Icon = ({ name, className = 'size-5' }: { name: IconName; className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" strokeLinejoin="miter"><path d={paths[name]} /></svg>
)
