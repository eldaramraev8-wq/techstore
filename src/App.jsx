import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Notification from './components/Notification';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import ProfilePage from './pages/ProfilePage';
import FavoritesPage from './pages/FavoritesPage';
import CheckoutPage from './pages/CheckoutPage';
import SuccessPage from './pages/SuccessPage';
import NotFoundPage from './pages/NotFoundPage';
import './styles/global.css';
import './styles/animations.css';
function Layout() {
    return <>
        <Header />
        <Routes>
            <Route path="/" element={<HomePage />}/>
            <Route path="/catalog" element={<CatalogPage />}/>
            <Route path="/product/:id" element={<ProductPage />}/>
            <Route path="/cart" element={<CartPage />}/>
            <Route path="/login" element={<LoginPage />}/>
            <Route path="/register" element={<RegisterPage />}/>
            <Route path="/favorites" element={<ProtectedRoute>
                <FavoritesPage />
            </ProtectedRoute>}/>
        <Route path="/profile" element={<ProtectedRoute>
            <ProfilePage />
        </ProtectedRoute>}/>
    <Route path="/checkout" element={<ProtectedRoute>
        <CheckoutPage />
    </ProtectedRoute>}/>
    <Route path="/success/:id" element={<ProtectedRoute>
        <SuccessPage />
    </ProtectedRoute>}/>
    <Route path="*" element={<NotFoundPage />}/>
    </Routes>
    <Footer />
    <Notification />
    <button className="to-top" onClick={() => window.scrollTo({ top: 0,
            behavior: 'smooth' })} aria-label="Наверх">↑</button>
    </>;
}
export default function App() {
    return <StoreProvider>
        <BrowserRouter>
            <Layout />
        </BrowserRouter>
    </StoreProvider>;
}
