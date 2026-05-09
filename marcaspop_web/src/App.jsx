import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import Navbar from './components/layout/Navbar.jsx';
import CartDrawer from './components/cart/CartDrawer.jsx';
import HomePage from './pages/HomePage.jsx';
import BrandPage from './pages/BrandPage.jsx';
import BrandsPage from './pages/BrandsPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import MyOrdersPage from './pages/MyOrdersPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';

export default function App() {
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Navbar onCartOpen={() => setCartOpen(true)} />
          {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}

          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/marcas" element={<BrandsPage />} />
            <Route path="/marcas/:slug" element={<BrandPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/registro" element={<RegisterPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/mis-pedidos" element={<MyOrdersPage />} />
            <Route path="/productos/:id" element={<ProductDetailPage />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
