import useInView from '../../hooks/useInView'
import useScrollProgress from '../../hooks/useScrollProgress'

// Small building blocks for long-form story pages. Each one reads fine with
// no motion at all: the animation only decides how the words arrive.

const plain = (text) => text.replace(/\*/g, '')

// Text that rises word by word from behind its own baseline once it scrolls
// into view. Wrap a word in *asterisks* to set it in italic gold, and use a
// line break in the string to start a new line.
export function RiseText({
  as: Tag = 'p',
  text,
  className = '',
  emClass = 'italic text-gold',
  delay = 0,
  stagger = 55,
  threshold = 0.3,
}) {
  const [ref, inView] = useInView({ threshold })
  let n = 0
  return (
    <Tag ref={ref} className={`rise ${inView ? 'is-in' : ''} ${className}`}>
      <span className="sr-only">{plain(text)}</span>
      {text.split('\n').map((line, li) => (
        <span key={li} className="block" aria-hidden="true">
          {line.split(' ').map((w, wi) => (
            <span key={wi}>
              <span className="rise-w">
                <span className={w.includes('*') ? emClass : undefined} style={{ transitionDelay: `${delay + n++ * stagger}ms` }}>
                  {plain(w)}
                </span>
              </span>{' '}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  )
}

// A block that slides up (or wipes open, or draws across) when it arrives.
//   fx="up"    fade and rise
//   fx="clip"  the frame wipes open from the top while the photo settles
//   fx="rule"  a line draws in from the left
export function Reveal({ as: Tag = 'div', fx = 'up', delay = 0, threshold = 0.2, className = '', style, children, ...rest }) {
  const [ref, inView] = useInView({ threshold })
  return (
    <Tag
      ref={ref}
      className={`fx-${fx} ${inView ? 'is-in' : ''} ${className}`}
      style={{ '--d': `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

// A paragraph that lights up word by word as it is scrolled through, so the
// reader's own scrolling reads it aloud. `range` is the stretch of the
// element's trip up the screen over which the words light (0 to 1).
export function ScrollLit({ as: Tag = 'p', text, className = '', range = [0.18, 0.55] }) {
  const ref = useScrollProgress()
  const words = text.split(' ')
  return (
    <Tag ref={ref} className={`lit ${className}`} style={{ '--a': range[0], '--b': range[1] }}>
      <span className="sr-only">{plain(text)}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i} className={`lit-w ${w.includes('*') ? 'lit-em' : ''}`} style={{ '--i': (i / words.length).toFixed(3) }}>
            {plain(w)}{' '}
          </span>
        ))}
      </span>
    </Tag>
  )
}

// A photo that drifts a little slower than the page around it. `amount` is
// the total drift as a share of the photo's height.
export function ParallaxImg({ src, alt, className = '', imgClassName = '', amount = 12, loading = 'lazy' }) {
  const ref = useScrollProgress()
  return (
    <div ref={ref} className={`overflow-hidden ${className}`} style={{ '--amt': `${amount}%` }}>
      <img src={src} alt={alt} loading={loading} className={`plx w-full h-full object-cover ${imgClassName}`} />
    </div>
  )
}

// The small uppercase label that opens each chapter, with a gold rule that
// draws in ahead of it.
export function Eyebrow({ children, dark = false, center = false, className = '' }) {
  return (
    <Reveal className={`flex items-center gap-3 mb-6 md:mb-8 ${center ? 'justify-center' : ''} ${className}`}>
      <span className="eyebrow-rule" aria-hidden="true" />
      <span className={`text-[11px] tracking-widest2 uppercase ${dark ? 'text-white/55' : 'text-obsidian-500'}`}>
        {children}
      </span>
    </Reveal>
  )
}
