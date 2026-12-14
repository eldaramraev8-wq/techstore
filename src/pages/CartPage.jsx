import { Link, useNavigate } from 'react-router-dom';
import { products } from '../data/products';
import { formatPrice } from '../utils/formatPrice';
import { useStore } from '../context/StoreContext';
import { resolveProductImage } from '../utils/productImages';
export default function CartPage() {
    const { cart, changeQuantity, removeFromCart, clearCart, user, productImages } = useStore();
    const navigate = useNavigate();
    const items = cart.map(item => ({ ...item,
        product: products.find(p => p.id === item.id) })).filter(i => i.product);
    const total = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    return <main className="container page-content">
        <div className="breadcrumbs">
            <Link to="/">Главная</Link> / Корзина</div>
        <div className="page-title-row">
            <div>
                <span className="eyebrow">ВАШ ВЫБОР</span>
                <h1>Корзина</h1>
            </div>
    </div>{!items.length ? <div className="empty-state">
        <div className="empty-icon">▢</div>
        <h2>Корзина пока пуста</h2>
        <p>Добавьте товары из каталога, чтобы оформить заказ.</p>
        <Link to="/catalog" className="primary-button">Перейти в каталог</Link>
    </div> : <div className="cart-layout">
        <div className="cart-list">{items.map(({ product, quantity }) => <div className="cart-item" key={product.id}>
                <Link to={`/product/${product.id}`} className="cart-thumb">
                    <img src={resolveProductImage(product, productImages)} data-fallback={product.image} alt={product.name} onError={e => {
                        if (e.currentTarget.src !== e.currentTarget.dataset.fallback) {
                            e.currentTarget.src = e.currentTarget.dataset.fallback;
                            return;
                        }
                        e.currentTarget.style.display = 'none';
                    }}/>
                </Link>
            <div className="cart-item-info">
                <Link to={`/product/${product.id}`}>
                    <b>{product.name}</b>
                </Link>
            <span>{formatPrice(product.price)}</span>
            <div className="quantity-control">
                <button onClick={() => changeQuantity(product.id, -1, product.stock)}>−</button>
                <span>{quantity}</span>
                <button onClick={() => changeQuantity(product.id, 1, product.stock)}>+</button>
            </div>
    </div>
    <div className="cart-item-end">
        <b>{formatPrice(product.price * quantity)}</b>
        <button onClick={() => removeFromCart(product.id)}>Удалить</button>
    </div>
    </div>)}<button className="clear-cart" onClick={() => {
                if (window.confirm('Очистить корзину?'))
                    clearCart();
            }}>Очистить корзину</button>
    </div>
    <aside className="order-summary">
        <h3>Ваш заказ</h3>
        <div>
            <span>Товары ({items.reduce((s, i) => s + i.quantity, 0)})</span>
            <b>{formatPrice(total)}</b>
        </div>
    <div>
        <span>Доставка</span>
        <b>Рассчитывается отдельно</b>
    </div>
    <div className="summary-total">
        <span>Итого</span>
        <strong>{formatPrice(total)}</strong>
    </div>
    <button className="primary-button full-button" onClick={() => navigate(user ? '/checkout' : '/login', { state: { from: '/checkout' } })}>Перейти к оформлению</button>
    <p>Оплата на сайте не производится. Это учебный проект.</p>
    </aside>
    </div>}</main>;
}
