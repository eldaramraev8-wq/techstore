import { Link, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { products } from '../data/products';
import { formatPrice } from '../utils/formatPrice';
export default function SuccessPage() {
    const { id } = useParams();
    const { orders, user } = useStore();
    const order = orders.find(o => o.id === id);
    if (!order)
        return <main className="container page-content">
        <div className="empty-state">
            <h2>Заказ не найден</h2>
            <Link to="/profile" className="primary-button">В личный кабинет</Link>
        </div>
    </main>;
    return <main className="container page-content">
        <div className="success-card">
            <div className="success-check">✓</div>
            <span className="eyebrow">ЗАКАЗ СОЗДАН</span>
            <h1>Спасибо за заказ!</h1>
            <p>Ваш заказ успешно сохранён в личном кабинете.</p>
            <div className="success-details">
                <div>
                    <span>Номер заказа</span>
                    <b>{order.id}</b>
                </div>
            <div>
                <span>Дата</span>
                <b>{new Date(order.date).toLocaleString('ru-RU')}</b>
            </div>
        <div>
            <span>Покупатель</span>
            <b>{order.customer.firstName} {order.customer.lastName}</b>
        </div>
    <div>
        <span>Адрес</span>
        <b>{order.customer.city}, {order.customer.address}</b>
    </div>
    </div>
    <h3>Состав заказа</h3>{order.items.map(item => {
            const p = products.find(x => x.id === item.id);
            return <div className="success-item" key={item.id}>
        <span>{p?.name || 'Товар'} × {item.quantity}</span>
        <b>{formatPrice((p?.price || 0) * item.quantity)}</b>
    </div>;
        })}<div className="success-total">
        <span>Итого</span>
        <strong>{formatPrice(order.total)}</strong>
    </div>
    <Link to="/catalog" className="primary-button">Вернуться в каталог</Link>
    <p className="form-hint">Демонстрационный проект: реальная доставка и оплата не оформляются.</p>
    </div>
    </main>;
}
