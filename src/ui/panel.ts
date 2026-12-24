import { useEffect, useState } from 'react'

/** A panel over the page that the phone's Back button closes. `close` can run something once the page is back. */
export function usePanel() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const back = () => setOpen(false)
    addEventListener('popstate', back)
    return () => removeEventListener('popstate', back)
  }, [open])
  return {
    open,
    show: () => { history.pushState(null, ''); setOpen(true) },
    close: (then?: () => void) => {
      setOpen(false)
      // Going back takes a moment. A new address set before it would be the one undone.
      if (then) addEventListener('popstate', then, { once: true })
      history.back()
    },
  }
}
