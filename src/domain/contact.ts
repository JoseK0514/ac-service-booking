/** Returns +1 and ten digits, or null when the number cannot be real. */
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/\D/g, '')
  if (digits.length === 11 && digits[0] === '1') digits = digits.slice(1)
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(digits)) return null
  return /^(\d)\1{9}$/.test(digits) ? null : `+1${digits}`
}

export const showPhone = (phone: string) => phone.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, '$1-$2-$3')

const MAP_HOSTS = ['maps.google.com', 'www.google.com', 'google.com', 'maps.app.goo.gl', 'maps.apple.com', 'waze.com', 'www.waze.com', 'ul.waze.com']

/** Accepts "18.23,-66.03" or a link from a known map app. Anything else is refused. */
export function normalizePin(input: string): string | null {
  const text = input.trim()
  const pair = text.match(/^(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/)
  if (pair && Math.abs(+pair[1]) <= 90 && Math.abs(+pair[2]) <= 180) return `https://www.google.com/maps/search/?api=1&query=${pair[1]},${pair[2]}`
  try {
    const url = new URL(text)
    const google = url.hostname.endsWith('google.com')
    if (url.protocol === 'https:' && MAP_HOSTS.includes(url.hostname) && (!google || url.hostname.startsWith('maps') || url.pathname.startsWith('/maps'))) return url.href
  } catch {
    /* not a link */
  }
  return null
}

export const directions = (job: { pin: string; address: string; area: string }, town: string) =>
  job.pin || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([job.address, job.area, town, 'Puerto Rico'].filter(Boolean).join(', '))}`

export const whatsapp = (phone: string, text = '') => `https://wa.me/${phone.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`
