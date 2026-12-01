import { useEffect, useRef } from 'react'

// How far an element has travelled through the screen, written to a CSS
// variable (--p, from 0 to 1) on the element itself so styles can follow the
// scroll without React re-rendering every frame.
//
//   'pass'    0 as the element's top enters at the bottom of the screen,
//             1 as its bottom leaves at the top. For parallax and reveals.
//   'sticky'  0 when the element's top reaches the top of the screen,
//             1 when its bottom reaches the bottom. For tall sections whose
//             child is position: sticky, so the story plays while it is pinned.
//
// Every element shares one scroll listener. Each frame measures all of them
// first and writes after, so the browser never alternates between measuring
// and painting, which is what makes scroll effects stutter on phones.

const subscribers = new Set()
let frame = 0

function tick() {
  frame = 0
  const vh = window.innerHeight
  const list = [...subscribers]
  const rects = list.map((s) => s.el.getBoundingClientRect())
  list.forEach((s, i) => s.update(rects[i], vh))
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(tick)
}

function subscribe(sub) {
  if (subscribers.size === 0) {
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
  }
  subscribers.add(sub)
  schedule()
  return () => {
    subscribers.delete(sub)
    if (subscribers.size === 0) {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
      frame = 0
    }
  }
}

export default function useScrollProgress({ mode = 'pass', onChange } = {}) {
  const ref = useRef(null)
  const callback = useRef(onChange)

  useEffect(() => {
    callback.current = onChange
  })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let last = -1
    return subscribe({
      el,
      update(rect, vh) {
        let p
        if (mode === 'sticky') {
          const run = rect.height - vh
          p = run > 0 ? -rect.top / run : rect.top <= 0 ? 1 : 0
        } else {
          p = (vh - rect.top) / (vh + rect.height)
        }
        p = Math.min(1, Math.max(0, p))
        if (Math.abs(p - last) < 0.0005) return
        last = p
        el.style.setProperty('--p', p.toFixed(4))
        callback.current?.(p)
      },
    })
  }, [mode])

  return ref
}
