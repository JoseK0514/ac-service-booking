import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { LangProvider } from './lang'
import { DemoStore } from './DemoStore'
import { LiveStore } from './LiveStore'
import { DEMO } from './store'
import './styles.css'

const Store = DEMO ? DemoStore : LiveStore

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider>
      <Store>
        <App />
      </Store>
    </LangProvider>
  </StrictMode>,
)
