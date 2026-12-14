import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/formatPrice';
import { products } from '../data/products';
export default function ProfilePage() {
    const { user, updateProfile, logout, orders, favorites } = useStore();
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({ firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone });
    const navigate = useNavigate();
    const save = e => {
        e.preventDefault();
        if (form.firstName.trim().length < 2 || form.lastName.trim().length < 2) {
            alert('Имя и фамилия должны содержать минимум 2 символа');
            return;
        }
        updateProfile(form);
        setEditing(false);
    };
    return <main className="container page-content">
        <div className="breadcrumbs">
            <Link to="/">Главная</Link> / Личный кабинет</div>
        <div className="page-title-row">
            <div>
                <span className="eyebrow">ВАШ ПРОФИЛЬ</span>
                <h1>Личный кабинет</h1>
            </div>
        <button className="outline-button" onClick={() => {
            logout();
            navigate('/');
        }}>Выйти</button>
    </div>
    <div className="profile-layout">
        <section className="profile-card">
            <div className="profile-avatar">{user.firstName[0]}{user.lastName[0]}</div>
            <div>
                <h2>{user.firstName} {user.lastName}</h2>
                <p>{user.email}</p>
            </div>
        <button className="text-link" onClick={() => setEditing(!editing)}>{editing ? 'Отмена' : 'Редактировать профиль'}</button>{editing ? <form className="profile-form" onSubmit={save}>
            <label className="field-label">Имя<input value={form.firstName} onChange={e => setForm({ ...form,
                firstName: e.target.value })}/>
                </label>
            <label className="field-label">Фамилия<input value={form.lastName} onChange={e => setForm({ ...form,
                lastName: e.target.value })}/>
                </label>
            <label className="field-label">Телефон<input value={form.phone} onChange={e => setForm({ ...form,
                phone: e.target.value })}/>
                </label>
            <button className="primary-button">Сохранить</button>
        </form> : <div className="profile-details">
        <span>Телефон</span>
        <b>{user.phone}</b>
        <span>Email</span>
        <b>{user.email}</b>
    </div>}<Link to="/favorites" className="profile-shortcut">Избранные товары <b>{favorites.length}</b>
    </Link>
    </section>
    <section className="orders-card">
        <h2>История заказов</h2>{orders.length ? orders.map(order => <div className="order-history" key={order.id}>
            <div>
                <b>{order.id}</b>
                <span>{new Date(order.date).toLocaleDateString('ru-RU')}</span>
            </div>
        <strong>{formatPrice(order.total)}</strong>
        <span>{order.items.reduce((s, i) => s + i.quantity, 0)} шт.</span>
    </div>) : <div className="empty-inline">
        <p>Вы ещё не оформляли заказы.</p>
        <Link to="/catalog">Перейти к покупкам →</Link>
    </div>}</section>
    </div>
    </main>;
}
