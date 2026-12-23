import { useEffect, useState } from 'react'

// Each screen has its own address, so the phone's Back button works.
const read = () => location.hash.slice(1) || 'inicio'

export function useRoute() {
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const change = () => {
      document.documentElement.dataset.moved = ''
      setRoute(read())
    }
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
/** The private code in an address such as #visita-abc, #cambiar-abc or #factura-abc-def. */
export const visitCode = (route: string) => route.match(/^(?:visita|cambiar|factura)-(\w+)(?:-\w+)?$/)?.[1] ?? null
export const visitLink = (code: string) => `${location.href.split('#')[0]}#visita-${code}`
export const invoiceId = (route: string) => route.match(/^factura-\w+-(\w+)$/)?.[1] ?? null
export const invoiceLink = (code: string, id: string) => `${location.href.split('#')[0]}#factura-${code}-${id}`
export const isOwner = (route: string) => ['hoy', 'semana', 'proxima', 'trabajos', 'facturas', 'ajustes'].includes(route)
