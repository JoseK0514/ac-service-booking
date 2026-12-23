import { Customer } from './customer/Customer'
import { DemoBar } from './DemoBar'
import { DemoStore } from './DemoStore'
import { Message } from './Message'
import { Owner } from './owner/Owner'
import { isOwner } from './router'

/** The example preview: both sides in one tab, with made-up people. */
export default function DemoApp({ route }: { route: string }) {
  return (
    <DemoStore>
      <DemoBar owner={isOwner(route)} />
      {isOwner(route) ? <Owner route={route} /> : <Customer route={route} />}
      <Message />
    </DemoStore>
  )
}
