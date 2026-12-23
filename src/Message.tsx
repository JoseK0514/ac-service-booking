import { useEffect, useRef, useState } from 'react'
import { useStore } from './store'

/** The line at the top. It sits in the top layer, so it stays visible over open sheets. */
export function Message() {
  const { message } = useStore()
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
      <div popover="manual" ref={ref} className="message fixed inset-x-4 top-20 bottom-auto mx-auto w-fit max-w-md rounded-control bg-ink px-4 py-3 font-medium text-white shadow-[0_8px_24px_rgb(15_23_42/0.18)]">{words}</div>
      <p role="status" className="sr-only">{message}</p>
    </>
  )
}
