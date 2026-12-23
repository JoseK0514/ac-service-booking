import { useState, type ReactNode } from 'react'
import logo from '../assets/logo-full.webp'
import { LangSwitch, useLang } from '../lang'
import { Button, Field } from '../ui/controls'
import { enterWithDevice, openLink, saveDevice, sendLink, type Answer } from './auth'

/** Dark, so the whole metallic logo can stand on it. */
const Door = ({ title, children }: { title: string; children: ReactNode }) => {
  const { tx } = useLang()
  return (
    <div className="on-dark flex min-h-dvh flex-col bg-night px-4 pb-10 text-white">
      <div className="-mr-1 flex min-h-16 items-center justify-end"><LangSwitch /></div>
      <main className="mx-auto w-full max-w-[26rem] sm:my-auto">
        <a href="#inicio" className="mx-auto mb-7 block w-fit"><img src={logo} alt={tx('JR Climate Solutions, inicio', 'JR Climate Solutions, home')} width={720} height={261} className="w-60 max-w-full" /></a>
        <div className="rounded-card border border-white/10 bg-night-card p-5 sm:p-7">
          <h1 tabIndex={-1}>{title}</h1>
          {children}
        </div>
      </main>
    </div>
  )
}
const Problem = ({ children }: { children: ReactNode }) => <p role="alert" className="mt-3 font-medium empty:mt-0">{children}</p>

export function useAnswer() {
  const { tx } = useLang()
  return (answer: Answer | null, refused: string) =>
    answer === null || answer === 'ok' ? '' : {
      refused,
      offline: tx('Sin conexión. Inténtalo otra vez.', 'No connection. Try again.'),
      'too-many': tx('Demasiados intentos. Espera un minuto.', 'Too many attempts. Wait a minute.'),
      stale: tx('Por seguridad, cierra la sesión y entra otra vez. Después guarda este equipo.', 'For your security, sign out and sign in again. Then save this device.'),
    }[answer]
}

export function SignIn({ onDone }: { onDone: () => void }) {
  const { tx } = useLang()
  const explain = useAnswer()
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState<'device' | 'link' | null>(null)
  const [device, setDevice] = useState<Answer | null>(null)
  const [link, setLink] = useState<Answer | null>(null)
  // One way in at a time. The other button keeps its look and does nothing meanwhile.
  const enter = async () => {
    if (busy) return
    setBusy('device')
    const answer = await enterWithDevice()
    setBusy(null)
    setDevice(answer)
    if (answer === 'ok') onDone()
  }
  const send = async () => {
    if (busy) return
    setBusy('link')
    setLink(await sendLink(email.trim()))
    setBusy(null)
  }
  return (
    <Door title={tx('Entra a tu agenda', 'Open your schedule')}>
      <p className="mt-1.5 mb-5 text-frost">{tx('Solo para el dueño del negocio.', 'For the business owner only.')}</p>
      <Button className="w-full" doing={tx('Entrando', 'Signing in')} onClick={enter}>{tx('Entrar con Face ID o huella', 'Sign in with Face ID or fingerprint')}</Button>
      <Problem>{explain(device, tx('No se pudo entrar así. Pide un enlace por correo.', 'That didn’t work. Ask for a link by email.'))}</Problem>
      <section className="mt-6 border-t border-white/10 pt-5">
        <h2 className="text-title">{tx('¿Es tu primera vez en este equipo?', 'First time on this device?')}</h2>
        {link === 'ok' ? (
          <p role="status" className="mt-2">{tx('Si ese es el correo del negocio, el enlace va en camino. Dura 10 minutos y sirve una sola vez.', 'If that is the business email, the link is on its way. It lasts 10 minutes and works once.')}</p>
        ) : (
          <form className="mt-3 space-y-3" onSubmit={(e) => { e.preventDefault(); void send() }}>
            <Field label={tx('Tu correo', 'Your email')} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button look="secondary" className="w-full" type="submit" busy={busy === 'link'} doing={tx('Enviando', 'Sending')}>{tx('Enviarme un enlace', 'Send me a link')}</Button>
            <Problem>{explain(link, tx('Revisa el correo.', 'Check the email address.'))}</Problem>
          </form>
        )}
      </section>
    </Door>
  )
}

/** The page the emailed link opens. It waits for a tap, because mail scanners open links too. */
export function OpenLink({ token, onDone, onRetry }: { token: string; onDone: () => void; onRetry: () => void }) {
  const { tx } = useLang()
  const explain = useAnswer()
  const [answer, setAnswer] = useState<Answer | null>(null)
  const enter = async () => {
    const result = await openLink(token)
    setAnswer(result)
    if (result === 'ok') onDone()
  }
  return (
    <Door title={tx('Entra a tu agenda', 'Open your schedule')}>
      <Problem>{explain(answer, tx('Este enlace ya se usó o venció.', 'This link was used or has expired.'))}</Problem>
      <div className="mt-5 *:w-full">
        {answer === 'refused' ? <Button onClick={onRetry}>{tx('Pedir otro enlace', 'Ask for another link')}</Button> : <Button doing={tx('Entrando', 'Signing in')} onClick={enter}>{tx('Entrar', 'Sign in')}</Button>}
      </div>
    </Door>
  )
}

/** Offered once, right after signing in with a link. */
export function SaveDevice({ onDone }: { onDone: () => void }) {
  const { tx } = useLang()
  const explain = useAnswer()
  const [answer, setAnswer] = useState<Answer | null>(null)
  const save = async () => {
    const result = await saveDevice()
    setAnswer(result)
    if (result === 'ok') onDone()
  }
  return (
    <Door title={tx('Guarda este equipo', 'Save this device')}>
      <p className="mt-1.5 mb-5 text-frost">{tx('La próxima vez entras con Face ID o huella, sin esperar un correo.', 'Next time you sign in with Face ID or fingerprint, without waiting for an email.')}</p>
      <div className="flex flex-wrap gap-2">
        <Button doing={tx('Guardando', 'Saving')} onClick={save}>{tx('Guardar este equipo', 'Save this device')}</Button>
        <Button look="secondary" onClick={onDone}>{tx('Ahora no', 'Not now')}</Button>
      </div>
      <Problem>{explain(answer, tx('No se guardó. Inténtalo otra vez o déjalo para después en Ajustes.', 'Not saved. Try again, or do it later in Settings.'))}</Problem>
    </Door>
  )
}
