import { useEffect, useRef } from 'react'
import { Customer } from './customer/Customer'
import { DemoBar } from './DemoBar'
import { Owner } from './owner/Owner'
import { useRoute } from './router'
import { DEMO, useStore } from './store'

/** Sits in the top layer, so it stays visible over open sheets. */
function Toast({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = ref.current!
    if (box.matches(':popover-open')) box.hidePopover()
    if (text) box.showPopover()
  }, [text])
  return <div popover="manual" ref={ref} className="fixed inset-x-4 bottom-auto top-16 mx-auto w-fit max-w-md bg-blue px-5 py-3 font-bold text-white">{text}</div>
}

const OWNER = ['hoy', 'semana', 'trabajos', 'ajustes']

export function App() {
  const route = useRoute()
  const { message } = useStore()
  const owner = DEMO && OWNER.includes(route)
  return (
    <>
      {DEMO && <DemoBar owner={owner} />}
      {DEMO && owner ? <Owner route={route} /> : <Customer route={route} />}
      <Toast text={message} />
      <p role="status" className="sr-only">{message}</p>
    </>
  )
}
