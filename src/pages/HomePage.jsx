import { Link } from 'react-router-dom';
import { products } from '../data/products';
import ProductGrid from '../components/ProductGrid';
import Icon from '../components/Icon';
const cats = [['Смартфоны', 'phone'], ['Ноутбуки', 'laptop'], ['Наушники', 'headphones'], ['Мониторы', 'monitor'], ['Консоли', 'gamepad'], ['Аксессуары', 'bag'], ['Клавиатуры', 'keyboard'], ['Мыши', 'mouse'], ['Смарт-часы', 'watch'], ['Колонки', 'speaker'], ['Все товары', 'arrow']];
export default function HomePage() {
    return <>
        <section className="hero">
            <div className="container hero-content">
                <div className="hero-copy">
                    <span className="eyebrow">НЕОБЫЧНЫЙ МАГАЗИН ЭЛЕКТРОНИКИ</span>
                    <h1>Техника,<br />
                        <span>которую просто выбрать.</span>
                    </h1>
                <p>Мы собрали понятный каталог для работы, учёбы и отдыха. Никаких длинных списков без смысла — только то, что стоит рассмотреть.</p>
                <Link to="/catalog" className="primary-button">Открыть каталог <span>→</span>
                </Link>
            <div className="hero-note">
                <span>
                </span> Каталог обновлен в декабре 2026</div>
    </div>
    <div className="hero-visual">
        <div className="hero-glow">
        </div>
    <img src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1100&q=90" alt="Современные устройства и рабочее пространство"/>
    <div className="floating-card">
        <span>НАША ПОЗИЦИЯ</span>
        <b>Хорошая техника не обязана быть сложной.</b>
    </div>
    </div>
    </div>
    </section>
    <section className="section container">
        <div className="section-heading">
            <div>
                <span className="eyebrow">РАЗБЕРИТЕСЬ ПО КАТЕГОРИЯМ</span>
                <h2>С чего начать?</h2>
            </div>
        <Link to="/catalog" className="text-link">Все категории →</Link>
    </div>
    <div className="category-grid">{cats.map(([name, icon]) => <Link key={name} to={name === 'Все товары' ? '/catalog' : `/catalog?category=${encodeURIComponent(name)}`} className="category-card">
            <span className="category-icon"><Icon name={icon} size={24}/></span>
            <b>{name}</b>
            <i aria-hidden="true">↗</i>
        </Link>)}</div>
    </section>
    <section className="section section-muted">
        <div className="container">
            <div className="section-heading">
                <div>
                    <span className="eyebrow">ТО, ЧТО ЧАЩЕ ВСЕГО ВЫБИРАЮТ</span>
                    <h2>Рабочие лошадки</h2>
                </div>
            <Link to="/catalog" className="text-link">Смотреть всё →</Link>
        </div>
    <ProductGrid items={products.slice(0, 4)}/>
    </div>
    </section>
    <section className="section container" id="offers">
        <div className="section-heading">
            <div>
                <span className="eyebrow">НЕДАВНО ПОЯВИЛИСЬ</span>
                <h2>Новое в каталоге</h2>
            </div>
        <Link to="/catalog?sort=new" className="text-link">Все новинки →</Link>
    </div>
    <ProductGrid items={products.filter(p => p.isNew).concat(products.slice(8, 10)).slice(0, 4)}/>
    </section>
    <section className="benefits" id="about">
        <div className="container benefits-grid">
            <div>
                <span className="benefit-number">01</span>
                <h3>Отбираем сами</h3>
                <p>Не добавляем всё подряд: в каталоге остаётся то, что действительно можно рекомендовать.</p>
            </div>
        <div>
            <span className="benefit-number">02</span>
            <h3>Без мелкого шрифта</h3>
            <p>Цены и важные характеристики находятся там, где их легко найти.</p>
        </div>
    <div>
        <span className="benefit-number">03</span>
        <h3>Заказ без телодвижений</h3>
        <p>Корзина, избранное и история покупок всегда под рукой в личном кабинете.</p>
    </div>
    </div>
    </section>
    </>;
}
