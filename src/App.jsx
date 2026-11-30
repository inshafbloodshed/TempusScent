import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import Admin from './pages/Admin'
import Cart from './pages/Cart'
import Favorites from './pages/Favorites'
import PerfumeGift from './pages/PerfumeGift'
import Categories from './pages/Categories'
import OrderDetails from './pages/OrderDetails' // <-- Import added
import { StoreProvider } from './contexts/StoreContext'

function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/perfumes" element={<PerfumeGift />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/order/:id" element={<OrderDetails />} /> {/* <-- Route added */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  )
}

export default App