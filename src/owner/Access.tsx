import { useCallback, useEffect, useState } from 'react'
import { dateOf, shortDate } from '../domain/time'
import { useLang } from '../lang'
import { useOwnerStore } from '../store'
import { Button, Sheet } from '../ui/controls'
import { canSaveDevice, devices, removeDevice, saveDevice, signOut, type Answer, type Device } from './auth'
import { useAnswer } from './SignIn'

/** The devices that can sign in. For adding a new phone or closing a lost one. */
export function Access() {
  const { tx, lang } = useLang()
  const { notify } = useOwnerStore()
  const explain = useAnswer()
  const [list, setList] = useState<Device[] | null>(null)
  const [canSave, setCanSave] = useState(false)
  const [removing, setRemoving] = useState<Device | null>(null)
  const load = useCallback(async () => setList(await devices()), [])
  useEffect(() => { void load(); void canSaveDevice().then(setCanSave) }, [load])

  const report = async (answer: Answer, done: string) => {
    notify(answer === 'ok' ? done : explain(answer, tx('No se guardó ningún cambio.', 'Nothing was changed.')))
    await load()
  }
  const name = (d: Device) => d.name || tx('Equipo guardado', 'Saved device')
  return (
    <section>
      <h2 className="mb-3 text-2xl">{tx('Tu acceso', 'Your access')}</h2>
      <ul className="border-t-2 border-ink">
        {list?.map((d) => (
          <li key={d.id} className="flex flex-wrap items-center justify-between gap-x-6 border-b border-line py-2">
            <span><span className="font-semibold">{name(d)}</span> <span className="text-soft">{tx('Guardado', 'Saved')}: {shortDate(dateOf(new Date(d.createdAt).getTime()), lang)}</span></span>
            <Button look="quiet" aria-label={`${tx('Quitar', 'Remove')} ${name(d)}`} onClick={() => setRemoving(d)}>{tx('Quitar', 'Remove')}</Button>
          </li>
        ))}
        {list?.length === 0 && <li className="border-b border-line py-4 text-soft">{tx('Entras con un enlace por correo. Guarda este equipo para usar Face ID o huella.', 'You sign in with a link by email. Save this device to use Face ID or fingerprint.')}</li>}
        {list === null && <li className="border-b border-line py-4 text-soft">{tx('Buscando tus equipos', 'Looking for your devices')}</li>}
      </ul>
      <div className="mt-4 flex flex-wrap gap-x-7">
        {canSave && <Button look="secondary" onClick={async () => report(await saveDevice(), tx('Equipo guardado.', 'Device saved.'))}>{tx('Guardar este equipo', 'Save this device')}</Button>}
        <Button look="secondary" onClick={async () => { const answer = await signOut(); if (answer === 'ok') location.href = '/'; else await report(answer, '') }}>{tx('Cerrar sesión', 'Sign out')}</Button>
      </div>
      {removing && (
        <Sheet
          title={tx('¿Quitar este equipo?', 'Remove this device?')}
          onClose={() => setRemoving(null)}
          footer={<><Button look="secondary" onClick={() => setRemoving(null)}>{tx('Volver', 'Go back')}</Button><Button look="danger" onClick={async () => { await report(await removeDevice(removing.id), tx('Equipo quitado.', 'Device removed.')); setRemoving(null) }}>{tx('Quitar equipo', 'Remove device')}</Button></>}
        >
          <p>{tx(`${name(removing)} no podrá entrar con Face ID o huella. También se cierra la sesión en todos los demás equipos, menos este.`, `${name(removing)} won’t be able to sign in with Face ID or fingerprint. Every other device is also signed out, except this one.`)}</p>
        </Sheet>
      )}
    </section>
  )
}
