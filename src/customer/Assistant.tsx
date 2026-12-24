import { useId, useRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { ANSWER_MAX, mentioned, QUESTION_MAX, recent, type Turn } from '../domain/assistant'
import { useLang } from '../lang'
import { go } from '../router'
import { useStore, type NoAnswer } from '../store'
import { Button, Sheet } from '../ui/controls'
import { Icon } from '../ui/Icon'
import { usePanel } from '../ui/panel'
import { Contact } from './Shell'

// The assistant answers questions with what the owner published. It cannot book, and the owner confirms every request.

interface Exchange { question: string; answer: string }
/** Stays while the page is open, so closing the panel does not lose the answers. It is never saved. */
let talk: Exchange[] = []

/** The button that opens the assistant. Nothing shows until the owner turns it on. */
export function Assistant({ quiet }: { quiet?: boolean }) {
  const { state } = useStore()
  const { tx } = useLang()
  const { open, show, close } = usePanel()
  if (!state.settings.assistant) return null
  return (
    <>
      {quiet
        ? <p><Button look="quiet" aria-haspopup="dialog" onClick={show}>{tx('¿Tiene una pregunta? Pregunte al asistente', 'Have a question? Ask the assistant')}</Button></p>
        : <Button look="secondary" icon="ask" aria-haspopup="dialog" className="w-full" onClick={show}>{tx('Pregunte al asistente', 'Ask the assistant')}</Button>}
      {open && createPortal(<Panel close={close} />, document.body)}
    </>
  )
}

function Panel({ close }: { close: (then?: () => void) => void }) {
  const { tx, lang, pick } = useLang()
  const { state, ask, setDraft } = useStore()
  const [list, setList] = useState(talk)
  const [text, setText] = useState('')
  /** The question on its way. */
  const [asking, setAsking] = useState<string | null>(null)
  const [failed, setFailed] = useState<NoAnswer | null>(null)
  const field = useRef<HTMLInputElement>(null)
  const id = useId()

  const send = async (question: string) => {
    question = question.trim().slice(0, QUESTION_MAX)
    if (!question || asking) return
    setAsking(question)
    setFailed(null)
    setText('')
    const turns: Turn[] = [...list.flatMap((e): Turn[] => [{ who: 'customer', text: e.question }, { who: 'assistant', text: e.answer.slice(0, ANSWER_MAX) }]), { who: 'customer', text: question }]
    const reply = await ask(recent(turns))
    setAsking(null)
    if ('text' in reply) {
      talk = [...list, { question, answer: reply.text }]
      setList(talk)
    } else {
      // The question goes back into the box, ready to send again.
      setFailed(reply.error)
      setText(question)
    }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    void send(text)
  }
  const choose = (service: string) => {
    setDraft({ service, units: 1, unitType: null, slots: [] })
    close(() => go('inicio'))
  }

  const starters = [
    tx('¿Qué servicio necesito si mi aire gotea?', 'Which service do I need if my AC is leaking?'),
    tx('¿Qué horas hay disponibles?', 'Which times are open?'),
    tx('¿Cómo pido una visita?', 'How do I request a visit?'),
  ]
  const problem = failed && {
    busy: tx('El asistente recibió muchas preguntas. Llámenos o escríbanos.', 'The assistant got many questions. Call or message us.'),
    down: tx('El asistente no pudo contestar. Llámenos o escríbanos.', 'The assistant could not answer. Call or message us.'),
    offline: tx('No hubo respuesta. Revise su señal y pregunte otra vez.', 'No answer came back. Check your signal and ask again.'),
  }[failed]

  return (
    <Sheet rise title={tx('Asistente', 'Assistant')} onClose={() => close()}>
      <form onSubmit={submit} noValidate>
        <label htmlFor={id} className="mb-1.5 block text-label font-medium">{tx('Su pregunta', 'Your question')}</label>
        <input ref={field} id={id} className="field" value={text} onChange={(e) => setText(e.target.value)} maxLength={QUESTION_MAX} enterKeyHint="send" autoComplete="off" aria-describedby={`${id}h`} />
        <p id={`${id}h`} className="mt-1.5 text-label text-soft">{tx('Contesta un programa, no una persona. El dueño confirma el precio y la hora. No escriba aquí su nombre, teléfono ni dirección.', 'A program answers, not a person. The owner confirms the price and the time. Don’t type your name, phone or address here.')}</p>
        <Button type="submit" className="mt-3 w-full" busy={asking !== null} doing={tx('Buscando la respuesta', 'Finding the answer')} disabled={!text.trim() && asking === null}>{tx('Preguntar', 'Ask')}</Button>
      </form>

      <div role="status" className="mt-5">
        {problem && <><p className="mb-3 font-semibold text-bad">{problem}</p>{failed !== 'offline' && <Contact />}</>}
        {asking && <p className="font-semibold break-words">{asking}</p>}
      </div>

      {list.length === 0 && !asking && (
        <section aria-label={tx('Preguntas frecuentes', 'Common questions')}>
          <ul className="divide-y divide-line border-y border-line">
            {starters.map((q) => (
              <li key={q}>
                <button type="button" className="flex min-h-12 w-full items-center justify-between gap-3 py-2.5 text-left transition-colors duration-160 hover:text-blue" onClick={() => void send(q)}>{q}<Icon name="next" className="size-4 text-soft" /></button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {list.length > 0 && (
        <ol aria-label={tx('Respuestas', 'Answers')} aria-live="polite" className={`divide-y divide-line ${asking ? 'mt-5 border-t border-line' : ''}`}>
          {[...list].reverse().map((e, i) => (
            <li key={list.length - i} className="py-4 first:pt-0">
              <p className="font-semibold break-words">{e.question}</p>
              <p className="mt-1.5 break-words whitespace-pre-line">{e.answer}</p>
              {mentioned(e.answer, state.settings.services, lang).map((s) => (
                <p key={s.id} className="mt-1"><Button look="quiet" icon="next" onClick={() => choose(s.id)}>{tx(`Escoger ${pick(s.name)}`, `Choose ${pick(s.name)}`)}</Button></p>
              ))}
            </li>
          ))}
        </ol>
      )}

      {!failed && state.settings.phone && (
        <section className={list.length || asking ? 'mt-6 border-t border-line pt-4' : 'mt-6'}>
          <h3 className="mb-2 text-label font-medium">{tx('¿Prefiere hablar con nosotros?', 'Would you rather talk to us?')}</h3>
          <Contact />
        </section>
      )}
    </Sheet>
  )
}
