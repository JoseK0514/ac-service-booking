import { lazy, Suspense } from 'react'
import { Customer } from './customer/Customer'
import { LiveStore } from './LiveStore'
import { Message } from './Message'
import { isOwner, useRoute } from './router'
import { DEMO } from './store'
import { OwnerLoading } from './ui/Loading'

// Separate downloads, so a customer's phone never gets the owner's screens.
const Other = import.meta.env.MODE === 'demo' ? lazy(() => import('./DemoApp')) : lazy(() => import('./owner/OwnerSite'))

export function App() {
  const route = useRoute()
  // An owner's address opens the sign-in. The server decides who sees anything after it.
  if (DEMO || isOwner(route) || route.startsWith('entrar-')) return <Suspense fallback={DEMO ? null : <OwnerLoading door={route.startsWith('entrar-')} />}><Other route={route} /></Suspense>
  return (
    <LiveStore route={route}>
      <Customer route={route} />
      <Message />
    </LiveStore>
  )
}
