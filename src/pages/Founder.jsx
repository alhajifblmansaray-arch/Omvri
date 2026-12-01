import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { products } from '../data/products'
import useInView from '../hooks/useInView'
import useMediaQuery from '../hooks/useMediaQuery'
import useScrollProgress from '../hooks/useScrollProgress'
import { RiseText, Reveal, ScrollLit, ParallaxImg, Eyebrow } from '../components/story/StoryKit'

// The founder's story, told as the reader scrolls. Seven short chapters, each
// with its own way of arriving: a tape that measures him to 6'3", a paragraph
// that lights as it is read, a room that turns on its lights, a word that
// changes with every few steps down the page, and a name that turns one letter
// over. The photos are the founder in the house's own suits; the closing
// staircase is The Meridian.

const img = (path) => `/images/looks/${path}.jpg`
const suit = (id) => products.find((p) => p.id === id)

const chapters = [
  ['fit', 'I', 'The Fit'],
  ['issue', 'II', 'The Larger Issue'],
  ['answer', 'III', 'The Answer'],
  ['meaning', 'IV', 'The Meaning'],
  ['instinct', 'V', 'The Instinct'],
  ['name', 'VI', 'The Name'],
  ['today', 'VII', 'Today'],
]

export default function Founder() {
  const pageRef = useScrollProgress({ mode: 'sticky' })

  useEffect(() => {
    const prev = document.title
    document.title = 'Founder Story · OMVRI'
    return () => {
      document.title = prev
    }
  }, [])

  return (
    <article ref={pageRef} className="founder">
      <div className="story-progress" aria-hidden="true" />
      <ChapterRail />
      <Hero />
      <Fit />
      <Issue />
      <BuiltAround />
      <Beginning />
      <Meaning />
      <Instinct />
      <Name />
      <Today />
    </article>
  )
}

/* -------------------------------------------------------------------------- */
/* chapter rail: large screens only, tracks where the reader is              */
/* -------------------------------------------------------------------------- */

function ChapterRail() {
  const [active, setActive] = useState(null)

  useEffect(() => {
    const els = chapters.map(([id]) => document.getElementById(id)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id)
          // scrolled back up into the opening: hide the rail again
          else if (e.target.id === chapters[0][0] && e.boundingClientRect.top > 0) setActive(null)
        })
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const go = (e, id) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <nav aria-label="Chapters" className={`story-rail hidden xl:flex ${active ? 'is-on' : ''}`}>
      {chapters.map(([id, num, label]) => (
        <a key={id} href={`#${id}`} onClick={(e) => go(e, id)} className={active === id ? 'is-active' : ''}>
          <span className="rail-label">{label}</span>
          <span className="rail-num">{num}</span>
        </a>
      ))}
    </nav>
  )
}

/* -------------------------------------------------------------------------- */
/* opening                                                                    */
/* -------------------------------------------------------------------------- */

function Hero() {
  return (
    <section className="pt-16 md:pt-20">
      <div className="max-w-[1500px] mx-auto px-6 md:px-10 pt-10 sm:pt-14 md:pt-16 pb-16 md:pb-28 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-end">
        <div className="lg:col-span-7 lg:pb-12">
          <div className="flex items-center gap-4 mb-7 md:mb-10">
            <span className="hero-rule" aria-hidden="true" />
            <span className="reveal text-[11px] tracking-widest2 uppercase text-obsidian-500" style={{ animationDelay: '150ms' }}>
              Founder Story
            </span>
          </div>
          <RiseText
            as="h1"
            className="font-display text-obsidian-900 text-[2.7rem] leading-[1.05] min-[400px]:text-[3.05rem] sm:text-6xl md:text-7xl xl:text-[5.4rem] xl:leading-[1.03]"
            text="OMVRI was born from *frustration* — and refined through *vision.*"
            delay={250}
            stagger={70}
            threshold={0.1}
          />
          <div className="reveal mt-10 md:mt-14 flex items-center gap-4 text-[11px] tracking-[0.2em] uppercase text-obsidian-500" style={{ animationDelay: '1400ms' }}>
            <span className="scroll-cue" aria-hidden="true" />
            Scroll to read
          </div>
        </div>

        <figure className="lg:col-span-5">
          <div className="hero-frame relative aspect-[4/5] max-h-[78svh] lg:max-h-none mx-auto rounded-2xl overflow-hidden panel-raise bg-ivory">
            <img src={img('lario/portrait-1')} alt="The founder of OMVRI at Lake Como, in The Lario" className="w-full h-full object-cover" />
          </div>
          <figcaption className="reveal mt-4 flex justify-between gap-4 text-[10px] sm:text-[11px] tracking-[0.16em] uppercase text-obsidian-500" style={{ animationDelay: '1200ms' }}>
            <span>The Founder</span>
            <span>The Lario · Lake Como</span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* I. the fit: a tape measures him to 6'3" while the story plays beside it    */
/* -------------------------------------------------------------------------- */

const FULL_HEIGHT = 75 // inches, 6'3"
const GROWN_AT = 0.4 // share of the chapter's scroll spent measuring

const notes = [
  ['Sleeve', 'Sleeves were too short.'],
  ['Inseam', 'Pants lacked the proper length.'],
  ['Jacket', 'Jackets that fit correctly in one area felt too tight or oversized in another.'],
]

function heightLabel(inches) {
  return `${Math.floor(inches / 12)}′${inches % 12}″`
}

function Fit() {
  const [stage, setStage] = useState(0)
  const countRef = useRef(null)
  const ref = useScrollProgress({
    mode: 'sticky',
    onChange: (p) => {
      const inches = Math.round(Math.min(1, p / GROWN_AT) * FULL_HEIGHT)
      if (countRef.current) countRef.current.textContent = heightLabel(inches)
      // 0 measuring · 1 measured · 2 to 4 the fitting notes · 5 something missing
      setStage(p < GROWN_AT ? 0 : p < 0.48 ? 1 : p < 0.58 ? 2 : p < 0.68 ? 3 : p < 0.8 ? 4 : 5)
    },
  })

  const step = (on, past) => `fit-step [grid-area:1/1] ${on ? 'is-on' : past ? 'is-past' : ''}`

  return (
    <section id="fit" ref={ref} className="fit relative h-[330svh] md:h-[350vh]">
      <div className="sticky top-0 h-[100svh] pt-16 md:pt-20 overflow-hidden">
        <div className="h-full max-w-[1300px] mx-auto px-6 md:px-10 py-5 md:py-10 grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] lg:grid-rows-1 lg:grid-cols-2 gap-6 lg:gap-20 items-center">
          {/* the measure. The photo keeps 3:4 when it can, and narrows rather
              than push past the edge of a slim phone */}
          <div className="h-full min-h-0 min-w-0 flex items-stretch justify-center gap-3 sm:gap-5 lg:justify-end">
            <Ruler />
            <div className="relative h-full aspect-[3/4] min-w-0 max-w-[calc(100%-3rem)] rounded-2xl overflow-hidden bg-ivory panel-raise">
              <img src={img('lario/lawn-1')} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover grayscale opacity-30" />
              <img src={img('lario/lawn-1')} alt="The founder, standing full length in The Lario" className="fit-color absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 px-4 pb-3 pt-16 sm:px-5 sm:pb-4 bg-gradient-to-t from-obsidian-900/70 to-transparent">
                <span ref={countRef} className="block font-display text-white leading-none tabular-nums text-[3.25rem] sm:text-7xl lg:text-8xl">
                  0′0″
                </span>
              </div>
            </div>
          </div>

          {/* the story, one beat at a time */}
          <div className="grid items-center lg:max-w-[520px]">
            <div className={step(stage <= 1, stage > 1)}>
              <Eyebrow className="!mb-4 md:!mb-7">Chapter I · The Fit</Eyebrow>
              <p className="font-display text-obsidian-900 text-[1.7rem] leading-[1.18] sm:text-4xl lg:text-5xl lg:leading-[1.12]">
                For years, finding the right suit always felt like compromise.
              </p>
              <p className={`mt-4 md:mt-6 text-base md:text-lg leading-relaxed transition-colors duration-700 ${stage >= 1 ? 'text-obsidian-900' : 'text-obsidian-400'}`}>
                Standing at <span className={`transition-colors duration-700 ${stage >= 1 ? 'text-gold-600 font-medium' : ''}`}>6′3″</span>, nothing ever fit the way it should.
              </p>
            </div>

            <div className={step(stage >= 2 && stage <= 4, stage === 5)}>
              <span className="block text-[11px] tracking-widest2 uppercase text-obsidian-500 mb-4 md:mb-7">Every fitting, the same notes</span>
              <ul className="space-y-3 md:space-y-6">
                {notes.map(([label, line], k) => (
                  <li key={label} className={`fit-note ${stage >= 2 + k ? 'is-on' : ''}`}>
                    <div className="flex items-baseline gap-3 md:gap-5">
                      <span className="w-12 md:w-16 shrink-0 text-[10px] tracking-[0.2em] uppercase text-gold-600">{label}</span>
                      <p className="font-display text-obsidian-900 text-[1.2rem] leading-[1.3] sm:text-2xl lg:text-[1.75rem]">{line}</p>
                    </div>
                    <span className="fit-note-rule" aria-hidden="true" />
                  </li>
                ))}
              </ul>
            </div>

            <div className={step(stage === 5, false)}>
              <p className="font-display text-obsidian-900 text-[2rem] leading-[1.15] sm:text-5xl lg:text-6xl lg:leading-[1.08]">
                No matter the brand or price point, something was always{' '}
                <em className="missing italic text-gold" aria-label="missing.">
                  <span aria-hidden="true">m</span>
                  <span aria-hidden="true" className="missing-gap">i</span>
                  <span aria-hidden="true">ssing.</span>
                </em>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// A tailor's tape, standing upright beside the photo: a tick every three
// inches, a longer one at every foot, and gold climbing from the floor.
function Ruler() {
  const feet = [1, 2, 3, 4, 5, 6]
  return (
    <div className="ruler relative w-9 sm:w-11 shrink-0 my-1" aria-hidden="true">
      <div className="ruler-ticks absolute inset-y-0 right-0 w-3 sm:w-4" />
      <div className="absolute inset-y-0 right-0 w-px bg-obsidian-900/15" />
      <div className="ruler-fill absolute inset-y-0 right-0 w-[3px] -mr-px rounded-full bg-gold-500" />
      {feet.map((f) => (
        <span
          key={f}
          className="absolute right-5 sm:right-6 translate-y-1/2 font-display text-[11px] sm:text-xs text-obsidian-400"
          style={{ bottom: `${((f * 12) / FULL_HEIGHT) * 100}%` }}
        >
          {f}′
        </span>
      ))}
      <span className="ruler-mark absolute right-0 translate-y-1/2 flex items-center gap-1">
        <span className="block w-2 h-2 rotate-45 bg-gold-500" />
      </span>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* II. the larger issue, and III. the answer: one dark room that turns on its */
/* lights                                                                     */
/* -------------------------------------------------------------------------- */

const issues = [
  ['01', 'Luxury had become *disconnected.*'],
  ['02', 'Tailoring felt *inaccessible.*'],
  ['03', 'Too many garments were mass-produced, impersonal, and designed without true consideration for *individuality,* *proportion,* or *presence.*'],
]

function Issue() {
  return (
    <section className="mx-2 sm:mx-3 md:mx-5 rounded-[1.25rem] sm:rounded-3xl bg-obsidian-900 text-white overflow-clip">
      <div id="issue" className="max-w-[1100px] mx-auto px-6 md:px-10 pt-24 md:pt-40 pb-16 md:pb-28">
        <Eyebrow dark>Chapter II · The Larger Issue</Eyebrow>
        <ScrollLit
          className="font-display text-[2rem] leading-[1.15] sm:text-5xl md:text-6xl md:leading-[1.1]"
          text="Over time, that frustration revealed a larger issue within fashion itself."
          range={[0.2, 0.5]}
        />
        <div className="mt-16 md:mt-28 space-y-10 md:space-y-16">
          {issues.map(([num, line]) => (
            <div key={num} className="grid grid-cols-[2.25rem_1fr] md:grid-cols-[5rem_1fr] gap-x-3">
              <Reveal className="font-display text-gold-400 text-base md:text-2xl pt-1.5 md:pt-2">{num}</Reveal>
              <ScrollLit className="font-display text-[1.55rem] leading-[1.25] sm:text-3xl md:text-[2.6rem] md:leading-[1.2]" text={line} range={[0.22, 0.52]} />
            </div>
          ))}
        </div>
      </div>
      <Sameness />
      <Answer />
    </section>
  )
}

// Seven identical prints of the same man: the rack. As the row passes, the
// copies fade back and the one in the middle steps forward in colour.
function Sameness() {
  const ref = useScrollProgress()
  return (
    <div ref={ref} className="same max-w-[1300px] mx-auto px-4 md:px-10 pb-24 md:pb-36" aria-hidden="true">
      <div className="flex justify-center items-center gap-2 sm:gap-3 md:gap-4">
        {Array.from({ length: 7 }, (_, i) => (
          <div
            key={i}
            className={`same-tile w-[17%] sm:w-[12%] aspect-[3/4] rounded-md md:rounded-lg overflow-hidden ${i === 3 ? 'is-one' : ''} ${i === 0 || i === 6 ? 'hidden sm:block' : ''}`}
            style={{ '--k': Math.abs(i - 3) }}
          >
            <img src={img('harlow/cover')} alt="" loading="lazy" className="w-full h-full object-cover object-top" />
          </div>
        ))}
      </div>
    </div>
  )
}

function Answer() {
  const ref = useScrollProgress({ mode: 'sticky' })
  return (
    <div id="answer" ref={ref} className="answer relative h-[230svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <span className="answer-seed" aria-hidden="true" />
        <div className="answer-light absolute inset-0 bg-white flex items-center justify-center px-6 pt-16 md:pt-20">
          <div className="answer-copy text-center max-w-[1000px]">
            <span className="block text-[11px] tracking-widest2 uppercase text-obsidian-500 mb-6 md:mb-9">Chapter III · The Answer</span>
            <h2 className="font-display text-obsidian-900 text-[2.6rem] leading-[1.05] sm:text-6xl md:text-7xl lg:text-[5.5rem] lg:leading-[1.02]">
              OMVRI was created to <em className="italic text-gold">challenge</em> that experience.
            </h2>
          </div>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* III, continued: what the house is built around                            */
/* -------------------------------------------------------------------------- */

const pillars = [
  ['I', 'Precision fit', img('harlow/lapel-1'), 'Satin peak lapel on The Harlow', 12],
  ['II', 'Intentional craftsmanship', img('grey/detail-1'), 'The OMVRI tab, embroidered on the cuff of The Solstice', 20],
  ['III', 'Timeless confidence', img('ashford/cover'), 'The founder in The Ashford', 12],
]

function BuiltAround() {
  return (
    <section className="max-w-[1400px] mx-auto px-6 md:px-10 pt-4 md:pt-10 pb-20 md:pb-32">
      <RiseText
        className="font-display text-obsidian-900 text-[1.7rem] leading-[1.25] sm:text-4xl md:text-[2.75rem] md:leading-[1.2] max-w-[1050px] mx-auto text-center"
        text="Founded on the belief that clothing should elevate the person wearing it, OMVRI is built around *precision* *fit,* *intentional* *craftsmanship,* and *timeless* *confidence.*"
        stagger={26}
      />
      <div className="mt-14 md:mt-24 snap-row gap-4 -mx-6 px-6 pb-4 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:gap-6 lg:gap-10 md:overflow-visible md:items-start">
        {pillars.map(([num, title, src, alt, amount], i) => (
          <Reveal key={num} delay={i * 140} className={`w-[78%] sm:w-[46%] md:w-auto ${i === 1 ? 'md:mt-28' : i === 2 ? 'md:mt-12' : ''}`}>
            <ParallaxImg src={src} alt={alt} amount={amount} className="aspect-[3/4] rounded-2xl card-raise bg-ivory" />
            <div className="mt-5 flex items-baseline gap-3">
              <span className="font-display text-gold-600 text-lg">{num}</span>
              <h3 className="font-display text-2xl md:text-3xl text-obsidian-900">{title}</h3>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* only the beginning: the suits slide past sideways                          */
/* -------------------------------------------------------------------------- */

const looks = [
  ['meridian-charcoal', img('meridian/full-1'), 'object-bottom'],
  ['solstice-navy', img('grey/full-1'), 'object-center'],
  ['faro-tan', img('brown/cover'), 'object-center'],
  ['ashford-stone', img('ashford/seated-2'), 'object-center'],
  ['lario-black', img('lario/walk-1'), 'object-center'],
  ['harlow-forest', img('harlow/seated-1'), 'object-center'],
]

const beginningText =
  'What began with tailored suiting is only the beginning — the vision for OMVRI extends into a full expression of elevated two-piece fashion for individuals who want to feel *powerful,* *composed,* and *unforgettable.*'

function LookCard({ id, src, focus, frameClass, className = '' }) {
  const p = suit(id)
  if (!p) return null
  return (
    <Link to={`/suits/${p.slug}`} className={`group block shrink-0 ${className}`}>
      <div className={`relative overflow-hidden rounded-2xl card-raise bg-ivory ${frameClass}`}>
        <img
          src={src}
          alt={p.name}
          loading="lazy"
          className={`w-full h-full object-cover ${focus} transition-transform duration-[900ms] ease-signature group-hover:scale-[1.04]`}
        />
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <span className="font-display text-xl md:text-2xl text-obsidian-900">{p.name}</span>
        <span className="text-[10px] tracking-[0.16em] uppercase text-obsidian-500 group-hover:text-obsidian-900 transition-colors duration-450">
          View suit →
        </span>
      </div>
    </Link>
  )
}

function Beginning() {
  const wide = useMediaQuery('(min-width: 1024px)')
  return wide ? <BeginningWide /> : <BeginningNarrow />
}

// Large screens: the page pins and the row of suits travels sideways as the
// reader keeps scrolling down.
function BeginningWide() {
  const trackRef = useRef(null)
  const ref = useScrollProgress({ mode: 'sticky' })

  useEffect(() => {
    const measure = () => {
      const track = trackRef.current
      const section = ref.current
      if (!track || !section) return
      section.style.setProperty('--dist', `${Math.max(0, track.scrollWidth - window.innerWidth)}px`)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [ref])

  return (
    <section ref={ref} className="begin relative h-[320vh]">
      <div className="sticky top-0 h-screen pt-20 overflow-hidden flex items-center">
        <div ref={trackRef} className="begin-track shrink-0 flex items-center gap-8 xl:gap-10 pl-10 xl:pl-[max(2.5rem,calc((100vw-1400px)/2))] pr-[12vw]">
          <div className="w-[36vw] max-w-[560px] shrink-0 pr-10">
            <Eyebrow>Only the beginning</Eyebrow>
            <RiseText className="font-display text-obsidian-900 text-4xl leading-[1.18] xl:text-[2.85rem]" text={beginningText} stagger={22} />
          </div>
          {looks.map(([id, src, focus], i) => (
            <LookCard key={id} id={id} src={src} focus={focus} frameClass="h-[58vh] aspect-[3/4]" className={i % 2 ? 'translate-y-[5vh]' : '-translate-y-[3vh]'} />
          ))}
        </div>
      </div>
    </section>
  )
}

// Phones and tablets: a sideways swipe, like the rest of the shop.
function BeginningNarrow() {
  return (
    <section className="pb-20 md:pb-28">
      <div className="px-6 md:px-10 max-w-[760px]">
        <Eyebrow>Only the beginning</Eyebrow>
        <RiseText className="font-display text-obsidian-900 text-[1.65rem] leading-[1.25] sm:text-4xl" text={beginningText} stagger={22} />
      </div>
      <div className="snap-row gap-4 px-6 md:px-10 mt-10 md:mt-14 pb-4">
        {looks.map(([id, src, focus]) => (
          <LookCard key={id} id={id} src={src} focus={focus} frameClass="w-full aspect-[3/4]" className="w-[70%] sm:w-[42%]" />
        ))}
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* IV. what a suit means: one word for every stretch of scrolling             */
/* -------------------------------------------------------------------------- */

const meanings = [
  ['Ambition.', img('brown/full-2'), 'The founder mid stride in The Faro', 'object-center'],
  ['Discipline.', img('grey/stool-1'), 'The founder standing tall in The Solstice', 'object-center'],
  ['Self-respect.', img('harlow/portrait-1'), 'The founder in The Harlow', 'object-top'],
  ['Presence before introduction.', img('lario/cover'), 'The founder at Lake Como in The Lario', 'object-center'],
]

function Meaning() {
  const [active, setActive] = useState(0)
  const ref = useScrollProgress({
    mode: 'sticky',
    onChange: (p) => setActive(Math.min(meanings.length - 1, Math.floor(p * meanings.length))),
  })

  return (
    <section id="meaning" ref={ref} className="relative h-[420svh] md:h-[440vh]">
      <div className="sticky top-0 h-[100svh] pt-16 md:pt-20 overflow-hidden">
        <div className="relative h-full max-w-[1500px] mx-auto lg:px-10 lg:py-10 grid lg:grid-cols-2 lg:gap-16 items-center">
          {/* photos: the whole screen on phones, a framed column on large screens */}
          <div className="absolute inset-0 lg:relative lg:h-full lg:order-2 lg:rounded-2xl overflow-hidden bg-obsidian-900 panel-raise">
            {meanings.map(([word, src, alt, focus], i) => (
              <img
                key={word}
                src={src}
                alt={alt}
                loading="lazy"
                className={`meaning-img absolute inset-0 w-full h-full object-cover ${focus} ${i <= active ? 'is-on' : ''}`}
                style={{ zIndex: i }}
              />
            ))}
            <div className="absolute inset-0 z-10 bg-gradient-to-t from-obsidian-900/90 via-obsidian-900/35 to-obsidian-900/10 lg:hidden" />
          </div>

          {/* words */}
          <div className="relative z-20 self-end lg:self-center px-6 pb-10 sm:px-10 sm:pb-14 lg:p-0 lg:order-1 text-white lg:text-obsidian-900">
            <span className="block text-[11px] tracking-widest2 uppercase text-white/60 lg:text-obsidian-500 mb-5 md:mb-8">Chapter IV · The Meaning</span>
            <p className="text-base sm:text-lg leading-relaxed max-w-[440px] text-white/85 lg:text-obsidian-500">
              To us, wearing a suit is never simply about appearance.
            </p>
            <p className="mt-6 lg:mt-12 font-display text-2xl md:text-3xl text-white/75 lg:text-obsidian-400">It represents</p>
            <div className="grid mt-1 md:mt-2">
              {meanings.map(([word], i) => (
                <span
                  key={word}
                  className={`meaning-word [grid-area:1/1] font-display text-[2.9rem] leading-[1.02] sm:text-7xl lg:text-[5.25rem] xl:text-[6.25rem] ${
                    i === meanings.length - 1 ? 'italic text-gold-300 lg:text-gold-600' : ''
                  } ${i === active ? 'is-on' : i < active ? 'is-past' : ''}`}
                >
                  {word}
                </span>
              ))}
            </div>
            <div className="mt-8 md:mt-12 flex items-center gap-4" aria-hidden="true">
              <span className="font-display text-sm tabular-nums text-white/70 lg:text-obsidian-500">
                0{active + 1} <span className="opacity-50">/ 0{meanings.length}</span>
              </span>
              <span className="flex gap-1.5">
                {meanings.map(([word], i) => (
                  <span
                    key={word}
                    className={`h-[3px] rounded-full transition-all duration-500 ${
                      i === active ? 'w-8 bg-gold-400 lg:bg-gold-600' : 'w-3 bg-white/35 lg:bg-obsidian-900/20'
                    }`}
                  />
                ))}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* V. the instinct: early years and Los Angeles, on a line that draws itself  */
/* -------------------------------------------------------------------------- */

function Instinct() {
  const lineRef = useScrollProgress()
  return (
    <section id="instinct" className="max-w-[1400px] mx-auto px-6 md:px-10 py-24 md:py-36 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
      <div className="lg:col-span-5 lg:sticky lg:top-28 order-2 lg:order-1">
        <Reveal fx="clip" className="aspect-[4/5] rounded-2xl overflow-hidden">
          <img src={img('brown/portrait-1')} alt="The founder in The Faro" loading="lazy" className="w-full h-full object-cover" />
        </Reveal>
      </div>

      <div className="lg:col-span-7 order-1 lg:order-2">
        <Eyebrow>Chapter V · The Instinct</Eyebrow>
        <RiseText
          as="h2"
          className="font-display text-obsidian-900 text-[2.2rem] leading-[1.1] sm:text-5xl md:text-6xl md:leading-[1.08]"
          text="Fashion has always been *instinctive* to the founder of OMVRI."
        />

        <div ref={lineRef} className="instinct relative mt-14 md:mt-20 pl-9 md:pl-14 space-y-14 md:space-y-20">
          <span className="instinct-track" aria-hidden="true" />
          <span className="instinct-fill" aria-hidden="true" />

          <Reveal className="instinct-node relative">
            <span className="instinct-dot" aria-hidden="true" />
            <span className="block text-[11px] tracking-widest2 uppercase text-obsidian-500 mb-3">From an early age</span>
            <p className="font-display text-obsidian-900 text-2xl leading-[1.3] md:text-[2rem]">
              Style, garments, and silhouette came naturally.
            </p>
          </Reveal>

          <Reveal className="instinct-node relative">
            <span className="instinct-dot" aria-hidden="true" />
            <span className="block text-[11px] tracking-widest2 uppercase text-obsidian-500 mb-3">Los Angeles</span>
            <div className="font-display text-obsidian-900 leading-none text-[3.4rem] sm:text-7xl md:text-8xl tabular-nums">
              2018<span className="text-gold mx-2 md:mx-4">—</span>2020
            </div>
            <p className="mt-6 text-base md:text-lg leading-relaxed text-obsidian-500 max-w-[560px]">
              A passion later sharpened through mentorship and hands-on experience in Los Angeles between 2018 and 2020 under
              renowned creative director and stylist <span className="text-obsidian-900 font-medium">Ugo Mozie</span>.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* VI. the name: Omari, with one letter turned over                           */
/* -------------------------------------------------------------------------- */

const influences = ['Creativity', 'Ambition', 'Cultural impact', 'Fearless self-expression']

function Name() {
  const [ref, inView] = useInView({ threshold: 0.6 })
  const letters = ['O', 'M', 'flip', 'R', 'I']
  return (
    <section className="mx-2 sm:mx-3 md:mx-5 rounded-[1.25rem] sm:rounded-3xl bg-ivory overflow-clip">
      <div id="name" className="max-w-[1400px] mx-auto px-6 md:px-10 py-20 md:py-32 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        <div className="lg:col-span-7">
          <Eyebrow>Chapter VI · The Name</Eyebrow>

          <div ref={ref} className={`name-word ${inView ? 'is-in' : ''}`}>
            <span className="sr-only">OMVRI</span>
            <span aria-hidden="true" className="flex font-display text-obsidian-900 leading-none text-[4.6rem] min-[400px]:text-[5.5rem] sm:text-[8rem] lg:text-[9.5rem] xl:text-[11rem]">
              {letters.map((l, i) => (
                <span key={i} className="name-l" style={{ '--n': i }}>
                  {l === 'flip' ? (
                    <span className="flip">
                      <span className="flip-inner">
                        <span className="flip-face">A</span>
                        <span className="flip-face flip-back text-gold-600">V</span>
                      </span>
                    </span>
                  ) : (
                    l
                  )}
                </span>
              ))}
            </span>
            <span aria-hidden="true" className="name-from block mt-4 text-[11px] tracking-widest2 uppercase text-obsidian-500">
              From Omari
            </span>
          </div>

          <RiseText
            className="mt-10 md:mt-14 font-display text-obsidian-900 text-[1.6rem] leading-[1.3] sm:text-3xl md:text-[2.4rem] md:leading-[1.25] max-w-[760px]"
            text="The name OMVRI itself draws inspiration from one of the founder’s greatest creative influences: the middle name of *Kanye* *West.*"
            stagger={28}
          />

          <div className="mt-8 md:mt-10">
            <span className="block text-[11px] tracking-widest2 uppercase text-obsidian-500 mb-4">Representing</span>
            <div className="flex flex-wrap gap-2.5">
              {influences.map((t, i) => (
                <Reveal key={t} delay={i * 110} className="px-4 py-2.5 rounded-full bg-white text-sm text-obsidian-900 card-raise">
                  {t}
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <ParallaxImg src={img('craft/artistry-1')} alt="The OMVRI tab, embroidered by hand on the cuff" amount={16} className="aspect-[4/5] rounded-2xl panel-raise bg-white" />
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* VII. today: the staircase, and the line the house signs off with           */
/* -------------------------------------------------------------------------- */

function Signature({ text }) {
  const [ref, inView] = useInView({ threshold: 0.6 })
  let n = 0
  return (
    <p ref={ref} className={`sig ${inView ? 'is-in' : ''} font-display italic text-gold-300 text-[2.1rem] leading-[1.1] sm:text-5xl xl:text-6xl`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((word, wi) => (
          <span key={wi} className="inline-block whitespace-nowrap mr-[0.25em]">
            {[...word].map((ch, ci) => (
              <span key={ci} className="sig-l" style={{ transitionDelay: `${n++ * 38}ms` }}>
                {ch}
              </span>
            ))}
          </span>
        ))}
      </span>
    </p>
  )
}

function Today() {
  const meridian = suit('meridian-charcoal')
  return (
    <section className="mx-2 sm:mx-3 md:mx-5 mt-16 md:mt-24 rounded-[1.25rem] sm:rounded-3xl bg-obsidian-900 text-white overflow-clip">
      <div id="today" className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 relative min-h-[68svh] sm:min-h-[80svh] lg:min-h-[94vh]">
          <ParallaxImg
            src={img('meridian/stairs-1')}
            alt="The Meridian, on the steps below the Château Laurier in Ottawa"
            amount={16}
            className="absolute inset-0"
            imgClassName="object-[center_65%]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent from-55% to-obsidian-900 lg:bg-gradient-to-r lg:from-70%" />
          <Link
            to={`/suits/${meridian?.slug}`}
            className="absolute left-5 top-5 sm:left-6 sm:top-6 px-3.5 py-2 rounded-full bg-white/85 backdrop-blur text-[10px] tracking-[0.16em] uppercase text-obsidian-900 hover:bg-white transition-colors duration-450"
          >
            The Meridian · Ottawa
          </Link>
        </div>

        <div className="lg:col-span-7 px-6 sm:px-10 md:px-16 xl:px-24 pt-4 pb-16 sm:pb-20 lg:py-28 flex flex-col justify-center">
          <Eyebrow dark>Chapter VII · Today</Eyebrow>
          <RiseText className="text-lg md:text-xl text-white/75" text="Today, OMVRI stands for more than tailoring." stagger={40} />
          <RiseText
            as="h2"
            className="mt-5 md:mt-7 font-display text-white text-[2.4rem] leading-[1.08] sm:text-6xl xl:text-7xl"
            emClass="italic text-gold-300"
            text="It stands for becoming the most *elevated* version of yourself."
            delay={300}
          />
          <Reveal fx="rule" className="mt-12 md:mt-16 mb-8 md:mb-10 h-px bg-gold-500/60" />
          <Signature text="Designed Without Compromise." />
          <Reveal delay={600} className="mt-10 md:mt-12 flex flex-col sm:flex-row gap-3 sm:gap-4">
            <Link to="/collections" className="btn btn-invert">
              Shop the Collection
            </Link>
            <Link to="/contact?topic=Book%20a%20fitting" className="btn btn-ghost">
              Book a Fitting
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
