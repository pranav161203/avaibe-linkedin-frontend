/**
 * Bring an item into view inside its own scrolling list or panel, without moving the page. (The browser's
 * scrollIntoView also scrolls every scrollable parent, the page included, which makes the page jump.)
 * where: "center" puts the item in the middle (a chosen value in a list), "end" at the bottom (the latest message).
 * Works for lists that scroll down and for lists that scroll sideways.
 */
export function scrollWithin(container: HTMLElement | null, item: HTMLElement | null, where: 'center' | 'end' = 'center', smooth = false) {
  if (!container || !item) return
  const box = container.getBoundingClientRect()
  const it = item.getBoundingClientRect()
  const behavior: ScrollBehavior = smooth ? 'smooth' : 'auto'
  if (container.scrollHeight > container.clientHeight) {
    const offset = it.top - box.top + container.scrollTop
    const top = where === 'center' ? offset - container.clientHeight / 2 + it.height / 2 : offset - container.clientHeight + it.height
    container.scrollTo({ top: Math.max(0, top), behavior })
  }
  if (container.scrollWidth > container.clientWidth) {
    const offset = it.left - box.left + container.scrollLeft
    const left = where === 'center' ? offset - container.clientWidth / 2 + it.width / 2 : offset - container.clientWidth + it.width
    container.scrollTo({ left: Math.max(0, left), behavior })
  }
}
