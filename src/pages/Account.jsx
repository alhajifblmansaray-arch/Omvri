import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllOrders } from '../lib/orders'
import { formatMoney } from '../lib/currency'
import { useWishlist } from '../context/WishlistContext'
import { useMeasurements, JACKET_FIELDS, PANT_FIELDS } from '../context/MeasurementsContext'
import { products } from '../data/products'
import { orderStages } from '../data/content'
import OrderTimeline, { stageIndexFor } from '../components/OrderTimeline'
import WishlistButton from '../components/WishlistButton'

// [key, label, shorter label for phones]
const tabs = [
  ['orders', 'Orders', 'Orders'],
  ['measurements', 'My Measurements', 'Measurements'],
  ['wishlist', 'Wishlist', 'Wishlist'],
]

export default function Account() {
  const [tab, setTab] = useState('orders')

  return (
    <div className="pt-16 md:pt-20">
      <section className="max-w-[900px] mx-auto px-6 pt-12 md:pt-20 pb-10 md:pb-12 text-center">
        <span className="reveal text-[11px] tracking-widest2 uppercase text-obsidian-500 mb-5 block">
          My Wardrobe
        </span>
        <h1 className="reveal font-display text-5xl md:text-6xl text-obsidian-900" style={{ animationDelay: '100ms' }}>
          Your account
        </h1>
        <p className="reveal text-obsidian-400 text-sm max-w-[460px] mx-auto mt-6 leading-relaxed" style={{ animationDelay: '180ms' }}>
          Every suit you have ordered, the measurements it was cut to, and the pieces you are
          still deciding on, all in one place and saved on this device.
        </p>
      </section>

      <section className="max-w-[900px] mx-auto px-4 sm:px-6 pb-20 md:pb-28">
        {/* tabs: full width and evenly split on phones so all three fit */}
        <div className="flex justify-center mb-8 md:mb-12">
          <div className="flex w-full sm:w-auto sm:inline-flex surface-soft p-1 rounded-full" role="tablist">
            {tabs.map(([k, label, short]) => (
              <button
                key={k}
                role="tab"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className={`flex-1 sm:flex-none px-2 sm:px-8 py-3 sm:py-2.5 rounded-full text-[10px] sm:text-[11px] tracking-[0.1em] sm:tracking-[0.14em] uppercase whitespace-nowrap transition-all duration-300 ${
                  tab === k
                    ? 'bg-obsidian-900 text-white shadow-md'
                    : 'text-obsidian-500 hover:text-obsidian-900'
                }`}
              >
                <span className="sm:hidden">{short}</span>
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {tab === 'orders' && <Orders />}
        {tab === 'measurements' && <Measurements />}
        {tab === 'wishlist' && <Wishlist />}
      </section>
    </div>
  )
}

function Empty({ title, body, cta, to }) {
  return (
    <div className="surface text-center py-16 px-6">
      <h2 className="font-display text-2xl text-obsidian-900 mb-3">{title}</h2>
      <p className="text-sm text-obsidian-400 mb-8 max-w-[380px] mx-auto leading-relaxed">{body}</p>
      <Link
        to={to}
        className="btn btn-primary"
      >
        {cta}
      </Link>
    </div>
  )
}

function Orders() {
  const orders = getAllOrders()
  const [openId, setOpenId] = useState(orders[0]?.id ?? null)

  if (orders.length === 0) {
    return (
      <Empty
        title="No orders yet."
        body="When you place your first order it will appear here, with its production status and full specification."
        cta="Shop Collections"
        to="/collections"
      />
    )
  }

  return (
    <div className="space-y-4">
      {orders.map((o) => {
        const open = openId === o.id
        const stage = orderStages[stageIndexFor(o)]
        return (
          <div key={o.id} className="surface overflow-hidden">
            <button
              onClick={() => setOpenId(open ? null : o.id)}
              aria-expanded={open}
              className="w-full flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-2 px-5 sm:px-6 py-5 text-left"
            >
              <span className="text-obsidian-900 font-medium">{o.id}</span>
              <span className="text-xs text-obsidian-400">
                {new Date(o.placedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
              <span className="text-[10px] tracking-[0.14em] uppercase text-obsidian-600 bg-obsidian-900/5 rounded-full px-2.5 py-1">
                {stage.label}
              </span>
              <span className="ml-auto text-obsidian-900">{formatMoney(o.totals.total, 2)}</span>
              <span className={`text-obsidian-400 transition-transform duration-300 ${open ? 'rotate-45' : ''}`}>+</span>
            </button>

            {open && (
              <div className="px-5 sm:px-6 pb-8 border-t border-obsidian-900/10 pt-6 grid grid-cols-1 md:grid-cols-2 gap-10">
                <div>
                  <div className="text-[11px] tracking-[0.12em] uppercase text-obsidian-500 mb-4">Production</div>
                  <OrderTimeline order={o} />
                </div>
                <div>
                  <div className="text-[11px] tracking-[0.12em] uppercase text-obsidian-500 mb-4">Pieces</div>
                  <div className="space-y-4">
                    {o.items.map((item) => (
                      <div key={item.lineId} className="flex gap-4">
                        <div className="w-14 h-[72px] bg-ivory shrink-0 overflow-hidden rounded-lg">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover object-top" />
                        </div>
                        <div className="text-sm">
                          <div className="text-obsidian-900">{item.name}</div>
                          <div className="text-xs text-obsidian-400 mt-0.5">
                            Qty {item.qty || 1}
                            {item.custom ? ' · Custom sized' : item.size ? ` · Size ${item.size}` : ''}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Link
                    to={`/order/${o.id}`}
                    className="inline-block mt-6 text-[11px] tracking-[0.14em] uppercase text-obsidian-500 hover:underline"
                  >
                    View full order →
                  </Link>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function Measurements() {
  const { unit, values, savedAt } = useMeasurements()
  const filled = Object.values(values).filter(Boolean).length

  if (filled === 0) {
    return (
      <Empty
        title="No measurements on file."
        body="Save your twelve numbers once and every suit after that is cut to them. No measuring again, ever."
        cta="How to Measure"
        to="/measurement-guide"
      />
    )
  }

  return (
    <div className="surface p-5 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-6 sm:mb-8">
        <h2 className="font-display text-2xl text-obsidian-900">On file</h2>
        <span className="text-xs text-obsidian-400">
          {filled} of {JACKET_FIELDS.length + PANT_FIELDS.length} saved
          {savedAt ? ` · updated ${new Date(savedAt).toLocaleDateString()}` : ''}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-1">
        {[
          { title: 'Jacket', fields: JACKET_FIELDS },
          { title: 'Pants', fields: PANT_FIELDS },
        ].map((g) => (
          <div key={g.title}>
            <div className="text-[11px] tracking-[0.12em] uppercase text-obsidian-500 mb-3">{g.title}</div>
            {g.fields.map((f) => (
              <div key={f.key} className="flex justify-between text-sm py-2">
                <span className="text-obsidian-400">{f.label}</span>
                <span className="text-obsidian-900">{values[f.key] ? `${values[f.key]} ${unit}` : '·'}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-col-reverse sm:flex-row gap-3 sm:gap-4">
        <Link
          to="/measurement-guide"
          className="btn btn-outline"
        >
          Review the Guide
        </Link>
        <Link
          to="/collections"
          className="btn btn-primary"
        >
          Order With These
        </Link>
      </div>
    </div>
  )
}

function Wishlist() {
  const { ids } = useWishlist()
  const saved = products.filter((p) => ids.includes(p.id))

  if (saved.length === 0) {
    return (
      <Empty
        title="Nothing saved yet."
        body="Tap the heart on any suit to keep it here while you decide."
        cta="Browse Suits"
        to="/collections"
      />
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 sm:gap-x-6 gap-y-8 sm:gap-y-12">
      {saved.map((p) => (
        <Link key={p.id} to={`/suits/${p.slug}`} className="group">
          <div className="relative aspect-[3/4] bg-ivory overflow-hidden rounded-xl card-raise mb-3 sm:mb-4">
            <img
              src={p.hero}
              alt={p.name}
              className={`w-full h-full object-cover ${p.heroFocus || 'object-top'} transition-transform duration-700 ease-signature group-hover:scale-[1.03]`}
            />
            <WishlistButton productId={p.id} className="absolute top-2 right-2 sm:top-3 sm:right-3 !w-10 !h-10 bg-white/85" />
          </div>
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5">
            <h3 className="font-display text-lg sm:text-xl text-obsidian-900 group-hover:text-obsidian-500 transition-colors duration-450">
              {p.name}
            </h3>
            <span className="text-xs text-obsidian-400">{formatMoney(p.price)}</span>
          </div>
        </Link>
      ))}
    </div>
  )
}
