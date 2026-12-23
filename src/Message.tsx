import { useEffect, useRef, useState } from 'react'
import { DEMO, useStore } from './store'

/** The brand bar carries the message, so nothing floats over the page. It sits in the top layer, above open sheets. A tap sends it away. */
export function Message() {
  const { message, notify } = useStore()
  const ref = useRef<HTMLDivElement>(null)
  /** Stays filled while the line goes out. */
  const [words, setWords] = useState(message)
  if (message && message !== words) setWords(message)
  useEffect(() => {
    const box = ref.current!
    if (box.matches(':popover-open')) box.hidePopover()
    if (message) return box.showPopover()
    const id = setTimeout(() => setWords(''), 200)
    return () => clearTimeout(id)
  }, [message])
  return (
    <>
      <div popover="manual" ref={ref} onClick={() => notify('')} className={`message fixed inset-x-0 bottom-auto w-full max-w-none bg-night text-white ${DEMO ? 'top-11' : 'top-0'}`}><p aria-hidden="true" className="mx-auto flex min-h-16 max-w-[60rem] items-center px-4 py-3 font-semibold text-balance">{words}</p></div>
      <p role="status" className="sr-only">{message}</p>
    </>
  )
}
