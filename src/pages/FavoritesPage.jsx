import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { products } from '../data/products';
import ProductGrid from '../components/ProductGrid';
export default function FavoritesPage() {
    const { favorites } = useStore();
    const items = products.filter(p => favorites.includes(p.id));
    return <main className="container page-content">
        <div className="breadcrumbs">
            <Link to="/">Главная</Link> / Избранное</div>
        <div className="page-title-row">
            <div>
                <span className="eyebrow">СОХРАНЁННОЕ</span>
                <h1>Избранное</h1>
            </div>
    </div>{items.length ? <ProductGrid items={items}/> : <div className="empty-state">
        <div className="empty-icon">♡</div>
        <h2>Здесь пока ничего нет</h2>
        <p>Добавляйте понравившиеся товары, чтобы вернуться к ним позже.</p>
        <Link to="/catalog" className="primary-button">Открыть каталог</Link>
    </div>}</main>;
}
