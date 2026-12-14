import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import Icon from './Icon';
export default function Header() {
    const { user, cart, favorites } = useStore();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const navigate = useNavigate();
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const search = e => {
        e.preventDefault();
        navigate(`/catalog?q=${encodeURIComponent(query)}`);
        setOpen(false);
    };
    return <header className="header">
        <div className="container header-inner">
            <Link to="/" className="logo">
                <span className="logo-mark" aria-hidden="true">T</span>TechStore</Link>
            <nav id="primary-navigation" className={open ? 'nav nav-open' : 'nav'}>
                <NavLink to="/catalog" onClick={() => setOpen(false)}>Каталог</NavLink>
                <a href="/#offers" onClick={() => setOpen(false)}><span aria-hidden="true">✦</span> Акции</a>
                <a href="/#about" onClick={() => setOpen(false)}><span aria-hidden="true">ⓘ</span> О магазине</a>
            </nav>
        <form className="header-search" onSubmit={search}>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Поиск товаров..." aria-label="Поиск товаров"/>
                <button aria-label="Найти"><Icon name="search" size={19}/></button>
            </form>
        <div className="header-actions">
            <Link className="icon-link" to="/favorites" aria-label="Избранное"><Icon name="heart" size={22}/><span className="counter">{favorites.length}</span>
            </Link>
        <Link className="icon-link" to="/cart" aria-label="Корзина"><Icon name="bag" size={22}/><span className="counter">{count}</span>
        </Link>
    <Link className="account-link" to={user ? '/profile' : '/login'}><Icon name="user" size={17}/> {user ? user.firstName : 'Войти'}</Link>
    </div>
    <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={open} aria-controls="primary-navigation">{open ? '×' : '☰'}</button>
    </div>
    </header>;
}
