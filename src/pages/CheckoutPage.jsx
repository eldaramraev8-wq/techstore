import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { products } from '../data/products';
import { formatPrice } from '../utils/formatPrice';
import { validateEmail, validatePhone } from '../utils/validation';
export default function CheckoutPage() {
    const { user, cart, placeOrder } = useStore();
    const navigate = useNavigate();
    const items = cart.map(i => ({ ...i,
        product: products.find(p => p.id === i.id) })).filter(i => i.product);
    const total = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
    const [form, setForm] = useState({ firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        city: 'Алматы',
        address: '',
        comment: '' });
    const [error, setError] = useState('');
    const change = e => setForm({ ...form,
        [e.target.name]: e.target.value });
    const submit = e => {
        e.preventDefault();
        setError('');
        if (form.firstName.trim().length < 2 || form.lastName.trim().length < 2) {
            setError('Имя и фамилия должны содержать минимум 2 символа');
            return;
        }
        if (!validateEmail(form.email)) {
            setError('Проверьте email');
            return;
        }
        if (!validatePhone(form.phone)) {
            setError('Проверьте номер телефона');
            return;
        }
        if (!form.city.trim() || !form.address.trim()) {
            setError('Укажите город и адрес доставки');
            return;
        }
        if (!items.length) {
            setError('Корзина пуста');
            return;
        }
        const id = placeOrder({ ...form,
            total });
        navigate('/success/' + id);
    };
    if (!items.length)
        return <main className="container page-content">
        <div className="empty-state">
            <h2>Корзина пуста</h2>
            <Link to="/catalog" className="primary-button">В каталог</Link>
        </div>
    </main>;
    return <main className="container page-content">
        <div className="breadcrumbs">
            <Link to="/">Главная</Link> / <Link to="/cart">Корзина</Link> / Оформление</div>
        <h1>Оформление заказа</h1>
        <div className="checkout-layout">
            <form className="checkout-form" onSubmit={submit}>
                <h2>Данные покупателя</h2>
                <div className="form-two">
                    <label className="field-label">Имя<input name="firstName" value={form.firstName} onChange={change}/>
                    </label>
                <label className="field-label">Фамилия<input name="lastName" value={form.lastName} onChange={change}/>
                </label>
        </div>
    <div className="form-two">
        <label className="field-label">Email<input name="email" value={form.email} onChange={change}/>
        </label>
    <label className="field-label">Телефон<input name="phone" value={form.phone} onChange={change}/>
    </label>
    </div>
    <h2>Доставка</h2>
    <label className="field-label">Город<input name="city" value={form.city} onChange={change}/>
    </label>
    <label className="field-label">Адрес<input name="address" value={form.address} onChange={change} placeholder="Улица, дом, квартира"/>
    </label>
    <label className="field-label">Комментарий<textarea name="comment" value={form.comment} onChange={change} rows="3" placeholder="Дополнительная информация (необязательно)"/>
    </label>{error && <p className="form-error">{error}</p>}<button className="primary-button">Подтвердить заказ</button>
    <p className="form-hint">Это учебный заказ. Банковская оплата не подключена.</p>
    </form>
    <aside className="order-summary">
        <h3>Ваш заказ</h3>{items.map(i => <div className="checkout-line" key={i.id}>
            <span>{i.product.name} × {i.quantity}</span>
            <b>{formatPrice(i.product.price * i.quantity)}</b>
        </div>)}<div className="summary-total">
        <span>Итого</span>
        <strong>{formatPrice(total)}</strong>
    </div>
    </aside>
    </div>
    </main>;
}
