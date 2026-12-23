import { useEffect, useState } from 'react'

// Each screen has its own address, so the phone's Back button works.
const read = () => location.hash.slice(1) || 'inicio'

export function useRoute() {
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const change = () => setRoute(read())
    addEventListener('hashchange', change)
    return () => removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    scrollTo(0, 0)
    document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
  }, [route])
  return route
}

export const go = (route: string) => { location.hash = route }
/** Swaps the current screen, so Back does not return to a sent form. */
export const replace = (route: string) => location.replace(`#${route}`)
export const visitLink = (code: string) => `${location.href.split('#')[0]}#visita-${code}`
