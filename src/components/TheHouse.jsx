import { useEffect, useRef, useState } from 'react'
import { craft } from '../data/content'
import useInView from '../hooks/useInView'
import { Eyebrow, Reveal, ScrollLit } from './story/StoryKit'

// The House, folded into the home page: the statement, the numbers that back
// it up, and what the house believes, told as a deck of cards that stack on
// top of one another as the reader scrolls.

const numbers = [
  [[12], 'measurements taken for every cut'],
  [[3, 5], 'weeks from cloth to doorstep'],
  [[6], 'mills across Italy and England'],
  [[1], 'pair of hands on your pattern'],
]

const beliefs = [
  {
    title: 'One cutter, one suit',
    body: 'Your pattern is drafted by the same hands that cut it. Nothing is graded from a block, and no two patterns in the house are the same.',
    image: craft.lapelGrey,
    alt: 'A grey peak lapel with a silk pocket square',
  },
  {
    title: 'Cloth before everything',
    body: 'We buy from mills we can name: Loro Piana, VBC, Fox Brothers, Dormeuil, Solbiati and Zegna. We will tell you exactly what your suit is made of.',
    image: craft.cuffBrown,
    alt: 'Brown cloth at the cuff, with the OMVRI tab',
  },
  {
    title: 'Fit is a relationship',
    body: 'Your measurements live in the house and sharpen with every order. The third suit fits better than the first, because we remember.',
    image: '/images/looks/grey/chest-1.jpg',
    alt: 'A double breasted front, cut to close clean',
  },
  {
    title: 'Repair for life',
    body: 'Buttons, seams, linings, edges. If we made it, we mend it, for as long as the garment lives.',
    image: craft.cuffBlack,
    alt: 'A black satin cuff with working buttons and the OMVRI tab',
  },
]

export default function TheHouse() {
  return (
    <section id="about" className="scroll-mt-20">
      {/* the statement, lit word by word as it is read */}
      <div className="max-w-[1000px] mx-auto px-6 pb-12 md:pb-16 text-center">
        <Eyebrow center>The House</Eyebrow>
        <ScrollLit
          as="h2"
          className="font-display text-obsidian-900 text-[2.6rem] leading-[1.05] sm:text-6xl md:text-7xl md:leading-[1.02]"
          text="Suits are not made here. *They* *are* *cut.*"
          range={[0.12, 0.45]}
        />
        <Reveal as="p" delay={150} className="text-obsidian-600 text-base leading-relaxed max-w-[560px] mx-auto mt-8 md:mt-10">
          Every stitch placed by hand, every measurement taken in person. Omvri works with a small
          circle of mills across Italy and England, cutting each garment to the individual, not the
          size chart. The result is a suit that fits the way a bespoke suit should: like it was never
          made for anyone else.
        </Reveal>
      </div>

      {/* the numbers count up as they arrive */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 md:px-10 pb-16 md:pb-28">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 text-center">
          {numbers.map(([n, label], i) => (
            <Reveal key={label} delay={i * 110} className="surface-soft px-3 py-7 md:px-4 md:py-10">
              <div className="font-display text-obsidian-900 leading-none text-[2.75rem] sm:text-5xl lg:text-6xl">
                <CountUp values={n} delay={i * 110} />
              </div>
              <div className="mt-3 text-xs text-obsidian-500 leading-relaxed max-w-[160px] mx-auto">{label}</div>
            </Reveal>
          ))}
        </div>
      </div>

      <Beliefs />
    </section>
  )
}

// Counts from zero to the figure once it is on screen. A range like 3 to 5
// counts both ends together.
function CountUp({ values, delay = 0, duration = 1400 }) {
  const [ref, inView] = useInView({ threshold: 0.6 })
  const [t, setT] = useState(0)

  useEffect(() => {
    if (!inView) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setT(1)
      return
    }
    let raf = 0
    let start = null
    const step = (now) => {
      if (start === null) start = now + delay
      const k = Math.min(1, Math.max(0, (now - start) / duration))
      setT(1 - Math.pow(1 - k, 3))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [inView, delay, duration])

  const shown = values.map((v) => Math.round(v * t))
  return (
    <span ref={ref}>
      <span className="sr-only">{values.join(' to ')}</span>
      <span aria-hidden="true">
        {shown.map((v, i) => (
          <span key={i}>
            {i > 0 && <span className="font-display italic text-[0.45em] text-obsidian-400 mx-[0.3em] align-middle">to</span>}
            {v}
          </span>
        ))}
      </span>
    </span>
  )
}

// Each card pins a little lower than the one before, so they pile up like a
// deck. As the next card slides over, the one beneath settles back slightly.
function Beliefs() {
  const listRef = useRef(null)

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const slots = [...list.children]
    let stuckAt = []
    let frame = 0

    const readStuck = () => {
      stuckAt = slots.map((s) => parseFloat(getComputedStyle(s).top) || 0)
    }
    const update = () => {
      frame = 0
      const vh = window.innerHeight
      const tops = slots.map((s) => s.getBoundingClientRect().top)
      slots.forEach((slot, i) => {
        if (i === slots.length - 1) return
        const travel = vh - stuckAt[i + 1]
        const t = travel > 0 ? Math.min(1, Math.max(0, (vh - tops[i + 1]) / travel)) : 0
        slot.style.setProperty('--t', t.toFixed(3))
      })
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const onResize = () => {
      readStuck()
      onScroll()
    }

    readStuck()
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 md:px-10 pb-20 md:pb-32">
      <Reveal className="text-center mb-10 md:mb-16">
        <h3 className="font-display text-3xl md:text-5xl text-obsidian-900">What the house believes</h3>
      </Reveal>

      <div ref={listRef}>
        {beliefs.map((b, i) => (
          <div key={b.title} className="belief-slot" style={{ '--i': i }}>
            <article className="belief-card grid md:grid-cols-[1.1fr_0.9fr] bg-white rounded-2xl overflow-hidden panel-raise">
              <div className="order-2 md:order-1 p-6 sm:p-9 md:p-12 lg:p-14 flex flex-col justify-between gap-6 md:gap-10 md:min-h-[380px]">
                <span className="font-display text-lg text-gold-600 tabular-nums">
                  0{i + 1} <span className="text-obsidian-300">/ 0{beliefs.length}</span>
                </span>
                <div>
                  <h4 className="font-display text-obsidian-900 text-[1.9rem] leading-[1.1] md:text-4xl lg:text-5xl mb-3 md:mb-5">{b.title}</h4>
                  <p className="text-sm md:text-base text-obsidian-500 leading-relaxed max-w-[440px]">{b.body}</p>
                </div>
              </div>
              <div className="order-1 md:order-2 relative h-44 sm:h-56 md:h-auto overflow-hidden bg-ivory">
                <img src={b.image} alt={b.alt} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
              </div>
            </article>
          </div>
        ))}
      </div>
    </div>
  )
}
