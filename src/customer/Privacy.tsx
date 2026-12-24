import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { longDate } from '../domain/time'
import { useLang } from '../lang'
import { useStore } from '../store'
import { Sheet } from '../ui/controls'
import { usePanel } from '../ui/panel'
import { TopBar } from '../ui/TopBar'
import { Contact } from './Shell'

/**
 * The first day of this approved text. When the text changes, get it approved again and change the date.
 * Puerto Rico's Ley 39-2012 fines a notice that does not match what the site does. Change both together.
 */
const SINCE = '2026-12-23'

const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h3 className="mb-1.5">{title}</h3>
    <div className="space-y-3">{children}</div>
  </section>
)

function PrivacyText() {
  const { tx } = useLang()
  const { state } = useStore()
  const { keepMonths, phone, assistant } = state.settings
  const time = keepMonths && (keepMonths < 12 ? tx(`${keepMonths} meses`, `${keepMonths} months`) : keepMonths === 12 ? tx('un año', 'one year') : tx(`${keepMonths / 12} años`, `${keepMonths / 12} years`))
  return (
    <div className="space-y-7">
      <p className="text-soft">{tx(`JR Climate Solutions. Vigente desde el ${longDate(SINCE, 'es')} de ${SINCE.slice(0, 4)}.`, `JR Climate Solutions. In effect since ${longDate(SINCE, 'en')}, ${SINCE.slice(0, 4)}.`)}</p>
      <Part title={tx('Qué guardamos', 'What we keep')}>
        <p>{tx('Lo que usted escribe: nombre, teléfono, dirección, cómo llegar y el servicio que pide.', 'What you type: name, phone, address, how to get there and the service you ask for.')}</p>
        <p>{tx('Si usted los añade, las fotos de la unidad y el punto en el mapa. Su teléfono quita la ubicación de cada foto antes de enviarla.', 'If you add them, photos of the unit and the point on the map. Your phone removes the location from each photo before sending it.')}</p>
        <p>{tx('También las notas del dueño sobre el trabajo. Si le hacemos una factura, guardamos su nombre y dirección en ella, el trabajo, las cantidades y los pagos.', 'Also the owner’s notes about the job. If we make you an invoice, we keep your name and address on it, the work, the amounts and the payments.')}</p>
      </Part>
      <Part title={tx('Para qué', 'What it is for')}>
        <p>{tx('Para confirmar su visita, llegar a su casa y hacer el trabajo o la cotización. No vendemos sus datos ni los usamos para anuncios.', 'To confirm your visit, get to your home and do the job or the quote. We do not sell your information or use it for ads.')}</p>
      </Part>
      <Part title={tx('Quién los ve', 'Who sees it')}>
        <p>{tx('El dueño de JR Climate Solutions. Quien tenga el enlace privado de su visita también puede verla, así que compártalo con cuidado.', 'The owner of JR Climate Solutions. Anyone with the private link to your visit can see it too, so share it with care.')}</p>
        <p>{tx('Vercel opera la página y ve la dirección de su conexión. Neon guarda la base de datos. Los avisos por correo al dueño dicen el servicio, el pueblo y la hora, sin su nombre, teléfono ni dirección.', 'Vercel runs the site and sees your connection’s address. Neon stores the database. Email alerts to the owner give the service, town and time, without your name, phone or address.')}</p>
        <p>{tx('Cuando el dueño le escribe por WhatsApp o busca la ruta en un mapa, esa compañía recibe su teléfono o su dirección.', 'When the owner writes to you on WhatsApp or looks up the route on a map, that company receives your phone or your address.')}</p>
      </Part>
      {assistant && (
        <Part title={tx('El asistente', 'The assistant')}>
          <p>{tx('Un programa contesta las preguntas del asistente. Lo que usted escribe ahí va a Neon y a las compañías que operan el programa para Neon, Databricks y Anthropic, para preparar la respuesta. Ellas pueden conservarlo por un tiempo, según sus propias políticas.', 'A program answers the assistant’s questions. What you type there goes to Neon and to the companies that run the program for Neon, Databricks and Anthropic, to prepare the answer. They may keep it for a time, under their own policies.')}</p>
          <p>{tx('Nosotros no guardamos sus preguntas ni las respuestas. El asistente no ve su solicitud ni sus datos. No escriba ahí su nombre, teléfono ni dirección.', 'We do not keep your questions or the answers. The assistant cannot see your request or your information. Do not type your name, phone or address there.')}</p>
        </Part>
      )}
      <Part title={tx('Por cuánto tiempo', 'For how long')}>
        <p>{time
          ? tx(`Borramos su nombre, teléfono, dirección, notas y fotos cuando pasa ${time} sin actividad en su visita. Se quedan el servicio, el pueblo, la fecha y el precio, sin su nombre.`, `We erase your name, phone, address, notes and photos after ${time} without activity on your visit. The service, town, date and price stay, without your name.`)
          : tx('Hasta que usted nos pida borrarlos. Al borrarlos se quedan el servicio, el pueblo, la fecha y el precio, sin su nombre.', 'Until you ask us to erase it. After that, the service, town, date and price stay, without your name.')}</p>
        <p>{tx('Las facturas y los pagos se quedan sin su nombre ni dirección. Si tiene una factura sin pagar, guardamos sus datos hasta que se pague o la anulemos.', 'Invoices and payments stay without your name or address. If you have an unpaid invoice, we keep your information until it is paid or we void it.')}</p>
        <p>{tx('Una copia de seguridad puede tenerlos unos días más.', 'A backup may hold it for a few more days.')}</p>
      </Part>
      <Part title={tx('Ver, corregir o borrar sus datos', 'See, correct or erase your information')}>
        <p>{phone ? tx('Llámenos o escríbanos por WhatsApp. Si tiene una visita pendiente, primero hay que cancelarla. Si debe una factura, primero hay que pagarla.', 'Call us or write on WhatsApp. If you have a visit pending, we need to cancel it first. If you owe an invoice, it needs to be paid first.') : tx('Pídaselo al dueño. Si tiene una visita pendiente, primero hay que cancelarla. Si debe una factura, primero hay que pagarla.', 'Ask the owner. If you have a visit pending, we need to cancel it first. If you owe an invoice, it needs to be paid first.')}</p>
        <Contact />
      </Part>
      <Part title={tx('En su teléfono', 'On your phone')}>
        <p>{tx('Su navegador guarda el idioma y lo que va escribiendo hasta que cierra la pestaña. No les ponemos cookies a los clientes. El filtro de seguridad de Vercel puede usar una para comprobar que usted no es un programa.', 'Your browser keeps the language and what you are typing until you close the tab. We set no cookies for customers. Vercel’s security filter may use one to check that you are not a program.')}</p>
        <p>{tx('No seguimos lo que hace en otras páginas ni dejamos que otros lo sigan aquí. Por eso la página funciona igual si su navegador envía la señal Do Not Track.', 'We do not follow what you do on other sites, and we let no one else follow you here. So the site works the same if your browser sends a Do Not Track signal.')}</p>
        <p>{assistant
          ? tx('Cuando usted envía una solicitud o le pregunta al asistente, guardamos cerca de un día un código que sale de la dirección de su conexión. Sirve para frenar programas que envían solicitudes o preguntas falsas.', 'When you send a request or ask the assistant, we keep a code made from your connection’s address for about a day. It helps us stop programs that send fake requests or questions.')
          : tx('Cuando usted envía una solicitud, guardamos cerca de un día un código que sale de la dirección de su conexión. Sirve para frenar programas que envían solicitudes falsas.', 'When you send a request, we keep a code made from your connection’s address for about a day. It helps us stop programs that send fake requests.')}</p>
      </Part>
      <Part title={tx('Si esto cambia', 'If this changes')}>
        <p>{tx('Ponemos la versión nueva en esta página, con la fecha en que empieza, antes de aplicarla.', 'We put the new version on this page, with the date it starts, before we apply it.')}</p>
      </Part>
    </div>
  )
}

/** The small link. The text rises from the bottom over the page the customer is on, and the phone's Back button closes it. */
export function PrivacyLink() {
  const { tx } = useLang()
  const { open, show, close } = usePanel()
  const title = tx('Política de privacidad', 'Privacy policy')
  return (
    <>
      <a href="#privacidad" aria-haspopup="dialog" className="inline-flex min-h-11 items-center text-meta text-soft underline underline-offset-4 hover:text-ink in-[.on-dark]:hover:text-white" onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return
        e.preventDefault()
        show()
      }}>{title}</a>
      {/* Outside the page's own markup, so a dark footer does not color it. */}
      {open && createPortal(<Sheet rise title={title} onClose={() => close()}><PrivacyText /></Sheet>, document.body)}
    </>
  )
}

/** The small line that closes a page. */
export function Legal() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 text-meta text-soft">
      <p>© {new Date().getFullYear()} JR Climate Solutions</p>
      <PrivacyLink />
    </div>
  )
}

/** The same text at its own address, for a link in a message. */
export function Privacy() {
  const { tx } = useLang()
  const { draft } = useStore()
  return (
    <>
      <TopBar back={draft.service && draft.slots.length ? 'datos' : 'inicio'} />
      <main className="enter mx-auto max-w-[60ch] px-4 pt-6 pb-16 sm:pt-10">
        <h1 tabIndex={-1} className="mb-2">{tx('Política de privacidad', 'Privacy policy')}</h1>
        <PrivacyText />
        <p className="mt-7 border-t border-line pt-4"><a href="#inicio" className="inline-flex min-h-11 items-center font-medium text-blue underline-offset-4 hover:underline">{tx('Ir al inicio', 'Go to the start')}</a></p>
      </main>
    </>
  )
}
