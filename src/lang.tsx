import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Lang, Text } from './domain/types'

interface Value {
  lang: Lang
  setLang: (lang: Lang) => void
  /** Spanish first, English second. Keeping both side by side makes copy easy to change. */
  tx: (es: string, en: string) => string
  pick: (text: Text) => string
}
const Context = createContext<Value>(null!)
export const useLang = () => useContext(Context)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    try { return sessionStorage.getItem('jr-lang') === 'en' ? 'en' : 'es' } catch { return 'es' }
  })
  useEffect(() => {
    document.documentElement.lang = lang
    try { sessionStorage.setItem('jr-lang', lang) } catch { /* private mode */ }
  }, [lang])
  return <Context value={{ lang, setLang, tx: (es, en) => (lang === 'es' ? es : en), pick: (t) => t[lang] || t.es }}>{children}</Context>
}

export function LangSwitch() {
  const { lang, setLang } = useLang()
  const other = lang === 'es' ? 'en' : 'es'
  return (
    <button lang={other} className="min-h-11 rounded-control px-3 font-semibold text-white underline decoration-1 underline-offset-4 hover:decoration-2" onClick={() => setLang(other)}>
      {other === 'en' ? 'English' : 'Español'}
    </button>
  )
}
