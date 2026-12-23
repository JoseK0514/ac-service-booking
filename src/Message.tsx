import { useEffect, useRef } from 'react'
import { useStore } from './store'

/** The line at the top. It sits in the top layer, so it stays visible over open sheets. */
export function Message() {
  const { message } = useStore()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = ref.current!
    if (box.matches(':popover-open')) box.hidePopover()
    if (message) box.showPopover()
  }, [message])
  return (
    <>
      <div popover="manual" ref={ref} className="fixed inset-x-4 top-20 bottom-auto mx-auto w-fit max-w-md rounded-control bg-ink px-4 py-3 font-medium text-white shadow-[0_8px_24px_rgb(15_23_42/0.18)]">{message}</div>
      <p role="status" className="sr-only">{message}</p>
    </>
  )
}
