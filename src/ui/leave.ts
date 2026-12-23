// A sheet disappears with the screen that opened it. This leaves a picture of it behind for a moment, so it goes out softly.

let picture: HTMLElement | null = null
/** True until the browser has drawn, so a sheet that opens in the same step knows it replaces another. */
let justNow = false

const clear = () => { picture?.remove(); picture = null }

export function leave(dialog: HTMLDialogElement) {
  clear()
  justNow = true
  setTimeout(() => { justNow = false })
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const { width, height } = dialog.getBoundingClientRect()
    const copy = document.createElement('div')
    copy.className = `${dialog.className} leaving`
    copy.style.cssText = `width: ${width}px; height: ${height}px`
    copy.append(...dialog.cloneNode(true).childNodes)
    // A copy has the marks of the page, not what was typed, chosen or scrolled.
    const was = dialog.querySelectorAll<HTMLElement>('*')
    copy.querySelectorAll<HTMLElement>('*').forEach((el, i) => {
      const from = was[i]
      if ('checked' in el) el.removeAttribute('name')
      if ('value' in el && 'value' in from && (el as HTMLInputElement).type !== 'file') el.value = from.value
      if ('checked' in el && 'checked' in from) el.checked = from.checked
      el.removeAttribute('id')
    })
    // Nobody can reach it, by finger, keyboard or screen reader.
    copy.inert = true
    copy.setAttribute('aria-hidden', 'true')
    copy.popover = 'manual'
    document.body.append(copy)
    copy.showPopover()
    was.forEach((from, i) => { if (from.scrollTop) copy.querySelectorAll('*')[i].scrollTop = from.scrollTop })
    picture = copy
    setTimeout(() => { copy.remove(); if (picture === copy) picture = null }, dialog.classList.contains('rise') ? 200 : 160)
  }
  // Gives the focus back to the button that opened it.
  dialog.close()
}

/** Called as a sheet opens. When it takes the place of another, there is nothing to fade. */
export function settleIn(dialog: HTMLDialogElement) {
  if (justNow) dialog.dataset.swap = ''
  clear()
}
