import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/formatPrice';
import { resolveProductImage } from '../utils/productImages';
import Icon from './Icon';
const categoryIcons = { Смартфоны: 'phone', Ноутбуки: 'laptop', Наушники: 'headphones', Мониторы: 'monitor', Консоли: 'gamepad', Клавиатуры: 'keyboard', Мыши: 'mouse', 'Смарт-часы': 'watch', Колонки: 'speaker', Аксессуары: 'bag' };
export default function ProductCard({ product }) {
    const { addToCart, toggleFavorite, favorites, user, productImages } = useStore();
    const navigate = useNavigate();
    const liked = favorites.includes(product.id);
    return <article className="product-card">
        <div className="product-image-wrap">
            <Link to={`/product/${product.id}`}>
                <img src={resolveProductImage(product, productImages)} data-fallback={product.image} alt={product.name} loading="lazy" onError={e => {
            if (e.currentTarget.src !== e.currentTarget.dataset.fallback) {
                e.currentTarget.src = e.currentTarget.dataset.fallback;
                return;
            }
            e.currentTarget.style.display = 'none';
            e.currentTarget.nextSibling.style.display = 'grid';
        }}/>
                <span className="image-fallback"><Icon name={categoryIcons[product.category] || 'bag'} size={44}/><b>{product.category}</b><small>{product.name}</small></span>
                </Link>{product.oldPrice && <span className="product-badge">Скидка</span>}<button className={liked ? 'favorite-button active' : 'favorite-button'} onClick={() => {
            if (!user)
                navigate('/login', { state: { from: '/favorites' } });
            else
                toggleFavorite(product.id);
        }} aria-label="Добавить в избранное">{liked ? '♥' : '♡'}</button>
        </div>
    <div className="product-info">
        <span className="product-category"><Icon name={categoryIcons[product.category] || 'bag'} size={14}/> {product.category}</span>
        <Link to={`/product/${product.id}`} className="product-name">{product.name}</Link>
        <div className="rating"><span aria-label="Рейтинг">★★★★★</span> {product.rating.toFixed(1)} <span className="stock-indicator"><span aria-hidden="true">✓</span> В наличии: {product.stock}</span>
        </div>
    <div className="product-bottom">
        <div>
            <strong>{formatPrice(product.price)}</strong>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</div>
        <button className="add-button" onClick={() => {
            if (!addToCart(product))
                navigate('/login', { state: { from: '/cart' } });
        }}><span aria-hidden="true">＋</span> В корзину</button>
    </div>
    </div>
    </article>;
}
