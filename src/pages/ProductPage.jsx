import { useParams, Link, useNavigate } from 'react-router-dom';
import { products } from '../data/products';
import { formatPrice } from '../utils/formatPrice';
import { useStore } from '../context/StoreContext';
import ProductGrid from '../components/ProductGrid';
import { resolveProductImage } from '../utils/productImages';
import { useState } from 'react';
export default function ProductPage() {
    const { id } = useParams();
    const product = products.find(p => p.id === Number(id));
    const { addToCart, toggleFavorite, favorites, user, productImages } = useStore();
    const navigate = useNavigate();
    const [qty, setQty] = useState(1);
    if (!product)
        return <main className="container page-content">
        <div className="empty-state">
            <h2>Товар не найден</h2>
            <Link to="/catalog" className="primary-button">В каталог</Link>
        </div>
    </main>;
    return <main className="container page-content">
        <div className="breadcrumbs">
            <Link to="/">Главная</Link> / <Link to="/catalog">Каталог</Link> / {product.name}</div>
        <div className="product-detail">
            <div className="detail-image">
                <img src={resolveProductImage(product, productImages)} data-fallback={product.image} alt={product.name} onError={e => {
            if (e.currentTarget.src !== e.currentTarget.dataset.fallback) {
                e.currentTarget.src = e.currentTarget.dataset.fallback;
                return;
            }
            e.currentTarget.style.display = 'none';
            e.currentTarget.nextSibling.style.display = 'grid';
        }}/>
                    <span className="image-fallback">Изображение недоступно</span>
                </div>
            <div className="detail-info">
                <span className="eyebrow">{product.category.toUpperCase()}</span>
                <h1>{product.name}</h1>
                <div className="rating detail-rating">★ {product.rating.toFixed(1)} <span>· Код товара TS-{String(product.id).padStart(4, '0')}</span>
                </div>
            <p className="detail-description">{product.description}</p>
            <div className="detail-price">{formatPrice(product.price)} {product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</div>
            <p className="stock-status">{product.stock > 0 ? `В наличии: ${product.stock} шт.` : 'Нет в наличии'}</p>
            <div className="detail-actions">
                <div className="quantity-control">
                    <button onClick={() => setQty(v => Math.max(1, v - 1))}>−</button>
                    <span>{qty}</span>
                    <button onClick={() => setQty(v => Math.min(product.stock, v + 1))}>+</button>
                </div>
            <button className="primary-button" disabled={!product.stock} onClick={() => {
            if (!addToCart(product, qty))
                navigate('/login', { state: { from: '/cart' } });
        }}>Добавить в корзину</button>
            <button className="detail-favorite" onClick={() => {
            if (!user)
                navigate('/login', { state: { from: '/favorites' } });
            else
                toggleFavorite(product.id);
        }}>{favorites.includes(product.id) ? '♥' : '♡'}</button>
        </div>
    <div className="spec-box">
        <h3>Характеристики</h3>{Object.entries(product.specs).map(([key, value]) => <div className="spec-row" key={key}>
            <span>{key}</span>
            <b>{value}</b>
        </div>)}</div>
    </div>
    </div>
    <section className="section">
        <div className="section-heading">
            <h2>Похожие товары</h2>
        </div>
    <ProductGrid items={products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4)}/>
    </section>
    </main>;
}
