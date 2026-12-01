import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import BrandMark from './components/BrandMark'
import AddedToBagBar from './components/AddedToBagBar'
import NewsletterPopup from './components/NewsletterPopup'
import { CartProvider } from './context/CartContext'
import { MeasurementsProvider } from './context/MeasurementsContext'
import { WishlistProvider } from './context/WishlistContext'
import Home from './pages/Home'
import Collections from './pages/Collections'
import Featured from './pages/Featured'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderConfirmation from './pages/OrderConfirmation'
import MeasurementGuide from './pages/MeasurementGuide'
import Founder from './pages/Founder'
import Lookbook from './pages/Lookbook'
import Contact from './pages/Contact'
import FAQ from './pages/FAQ'
import ShippingReturns from './pages/ShippingReturns'
import Legal from './pages/Legal'
import Account from './pages/Account'
import TrackOrder from './pages/TrackOrder'
import NotFound from './pages/NotFound'

// New page: start at the top. A link with a #section (the old /house address
// now lands on /#about) goes straight to that section instead.
function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

function App() {
  return (
    <CartProvider>
      <MeasurementsProvider>
        <WishlistProvider>
          <ScrollToTop />
          <div className="grain-overlay" />
          <Header />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/collections" element={<Collections />} />
              <Route path="/featured" element={<Featured />} />
              <Route path="/suits/:slug" element={<ProductDetail />} />
              <Route path="/measurement-guide" element={<MeasurementGuide />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/order/:id" element={<OrderConfirmation />} />
              <Route path="/house" element={<Navigate to="/#about" replace />} />
              <Route path="/founder" element={<Founder />} />
              <Route path="/lookbook" element={<Lookbook />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/shipping-returns" element={<ShippingReturns />} />
              <Route path="/terms" element={<Legal kind="terms" />} />
              <Route path="/privacy" element={<Legal kind="privacy" />} />
              <Route path="/account" element={<Account />} />
              <Route path="/track" element={<TrackOrder />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
          <BrandMark />
          <AddedToBagBar />
          <NewsletterPopup />
        </WishlistProvider>
      </MeasurementsProvider>
    </CartProvider>
  )
}

export default App
