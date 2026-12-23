import { useEffect, useState } from 'react'
import { DEMO } from '../store'

/** Pictures already on this phone, so nobody downloads one twice. */
const here = new Map<string, string>()
export const remember = (id: string, picture: Blob) => { here.set(id, URL.createObjectURL(picture)) }

/** The owner's session opens it. In the example preview, the picture itself is the address. */
export const photoLink = (id: string) => (DEMO ? id : `/api/photo?id=${id}`)

/** A photo on the customer's page. The private code travels in a header, which an image address cannot do. */
export function VisitPhoto({ id, code, alt, className }: { id: string; code: string; alt: string; className: string }) {
  const [src, setSrc] = useState(DEMO ? id : here.get(id))
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (src) return
    let open = true
    fetch(`/api/photo?id=${id}`, { headers: { 'x-visit': code } })
      .then(async (r) => {
        if (!r.ok) return setFailed(true)
        remember(id, await r.blob())
        if (open) setSrc(here.get(id))
      })
      .catch(() => setFailed(true))
    return () => { open = false }
  }, [id, code, src])
  return src ? <img src={src} alt={alt} className={className} /> : <div role="img" aria-label={alt} className={`${failed ? 'bg-line' : 'bone'} ${className}`} />
}
