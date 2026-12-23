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
      <div popover="manual" ref={ref} className="fixed inset-x-4 bottom-auto top-16 mx-auto w-fit max-w-md bg-blue px-5 py-3 font-bold text-white">{message}</div>
      <p role="status" className="sr-only">{message}</p>
    </>
  )
}
