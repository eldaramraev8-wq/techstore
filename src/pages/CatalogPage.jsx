import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { products, categories } from '../data/products';
import ProductGrid from '../components/ProductGrid';
export default function CatalogPage() {
    const [params] = useSearchParams();
    const [category, setCategory] = useState(params.get('category') || 'Все товары');
    const [query, setQuery] = useState(params.get('q') || '');
    const [min, setMin] = useState('');
    const [max, setMax] = useState('');
    const [sort, setSort] = useState(params.get('sort') === 'new' ? 'new' : 'popular');
    const [page, setPage] = useState(1);
    const [inStockOnly, setInStockOnly] = useState(false);
    const [discountOnly, setDiscountOnly] = useState(false);
    const pageSize = 24;
    const filtered = useMemo(() => {
        let list = products.filter(p => (category === 'Все товары' || p.category === category) && p.name.toLowerCase().includes(query.toLowerCase()) && (!min || p.price >= Number(min)) && (!max || p.price <= Number(max)) && (!inStockOnly || p.stock > 0) && (!discountOnly || p.oldPrice > p.price));
        if (sort === 'cheap')
            list.sort((a, b) => a.price - b.price);
        if (sort === 'expensive')
            list.sort((a, b) => b.price - a.price);
        if (sort === 'rating')
            list.sort((a, b) => b.rating - a.rating);
        if (sort === 'popular')
            list.sort((a, b) => b.popularity - a.popularity);
        if (sort === 'new')
            list.sort((a, b) => Number(b.isNew) - Number(a.isNew));
        return list;
    }, [category,
        query,
        min,
        max,
        inStockOnly,
        discountOnly,
        sort]);
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    const visibleProducts = filtered.slice((page - 1) * pageSize, page * pageSize);
    const reset = () => {
        setCategory('Все товары');
        setQuery('');
        setMin('');
        setMax('');
        setSort('popular');
        setInStockOnly(false);
        setDiscountOnly(false);
        setPage(1);
    };
    return <main className="container page-content">
        <div className="breadcrumbs">
            <a href="/">Главная</a> / Каталог</div>
        <div className="page-title-row">
            <div>
                <span className="eyebrow">TECHSTORE / КАТАЛОГ</span>
                <h1>Каталог электроники</h1>
                <p>Подберите устройство под свои задачи</p>
            </div>
        <span className="result-count"><span aria-hidden="true">▦</span> Найдено товаров: <b>{filtered.length}</b>
        </span>
    </div>
    <div className="catalog-layout">
        <aside className="filters">
            <div className="filter-head">
        <h3><span aria-hidden="true">☷</span> Фильтры</h3>
                <button onClick={reset}>Сбросить</button>
            </div>
        <label className="field-label"><span><span aria-hidden="true">⌕</span> Поиск</span><input value={query} onChange={e => {setQuery(e.target.value); setPage(1);}} placeholder="Название товара"/>
            </label>
        <label className="field-label"><span><span aria-hidden="true">▦</span> Категория</span><select value={category} onChange={e => {setCategory(e.target.value); setPage(1);}}>{categories.map(c => <option key={c}>{c}</option>)}</select>
        </label>
    <div className="field-label">Цена, ₸<div className="price-inputs">
            <input type="number" min="0" value={min} onChange={e => {setMin(e.target.value); setPage(1);}} placeholder="От"/>
                <input type="number" min="0" value={max} onChange={e => {setMax(e.target.value); setPage(1);}} placeholder="До"/>
                </div>
        </div>
        <label className="check-filter"><input type="checkbox" checked={inStockOnly} onChange={e => {setInStockOnly(e.target.checked); setPage(1);}}/><span className="checkmark"/><span>✓ Только в наличии</span></label>
        <label className="check-filter"><input type="checkbox" checked={discountOnly} onChange={e => {setDiscountOnly(e.target.checked); setPage(1);}}/><span className="checkmark"/><span>٪ Только со скидкой</span></label>
    </aside>
    <div className="catalog-results">
        <div className="sort-row">
            <span>Товары</span>
            <select value={sort} onChange={e => {setSort(e.target.value); setPage(1);}}>
                <option value="popular">По популярности</option>
                <option value="cheap">Сначала дешевле</option>
                <option value="expensive">Сначала дороже</option>
                <option value="rating">По рейтингу</option>
                <option value="new">Сначала новинки</option>
            </select>
    </div>{filtered.length ? <><ProductGrid items={visibleProducts}/><div className="pagination" aria-label="Страницы каталога"><span>Показано {Math.min((page - 1) * pageSize + 1, filtered.length)}–{Math.min(page * pageSize, filtered.length)} из {filtered.length}</span><div><button disabled={page === 1} onClick={() => {setPage(page - 1); window.scrollTo({top: 0, behavior: 'smooth'});}} aria-label="Предыдущая страница">←</button><b>{page} / {pageCount}</b><button disabled={page === pageCount} onClick={() => {setPage(page + 1); window.scrollTo({top: 0, behavior: 'smooth'});}} aria-label="Следующая страница">→</button></div></div></> : <div className="empty-state">
        <h3>Товары не найдены</h3>
        <p>Измените параметры поиска или сбросьте фильтры.</p>
        <button className="primary-button" onClick={reset}>Сбросить фильтры</button>
    </div>}</div>
    </div>
    </main>;
}
