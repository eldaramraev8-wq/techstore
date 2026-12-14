import { Link } from 'react-router-dom';
export default function Footer() {
    return <footer className="footer">
        <div className="container footer-grid">
            <div>
                <Link to="/" className="logo footer-logo">
                    <span className="logo-mark">T</span>TechStore</Link>
                <p>Технологии, которые делают жизнь удобнее.</p>
            </div>
        <div>
            <b>Покупателям</b>
            <Link to="/catalog">Каталог</Link>
            <Link to="/favorites">Избранное</Link>
            <Link to="/profile">Личный кабинет</Link>
        </div>
    <div>
        <b>Информация</b>
        <a href="#about">О магазине</a>
        <a href="mailto:hello@techstore.kz">hello@techstore.kz</a>
        <span>Алматы, Казахстан</span>
    </div>
    </div>
    <div className="container copyright">© 2026 TechStore. Учебный проект.</div>
    </footer>;
}
