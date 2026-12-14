import { readStorage, writeStorage } from './storage';

const API_URL = '/unsplash-api/search/photos';
const CACHE_KEY = 'ts_unsplash_image_api';
const CACHE_TTL = 24 * 60 * 60 * 1000;

const categoryQueries = {
    'Смартфоны': { query: 'smartphone', keywords: ['phone', 'smartphone', 'mobile'] },
    'Ноутбуки': { query: 'laptop', keywords: ['laptop', 'notebook', 'macbook'] },
    'Наушники': { query: 'headphones', keywords: ['headphone', 'earphone', 'audio'] },
    'Клавиатуры': { query: 'keyboard', keywords: ['keyboard'] },
    'Мыши': { query: 'computer mouse', keywords: ['mouse'] },
    'Мониторы': { query: 'computer monitor', keywords: ['monitor', 'display', 'screen'] },
    'Консоли': { query: 'gaming console', keywords: ['console', 'playstation', 'xbox'] },
    'Смарт-часы': { query: 'smart watch', keywords: ['watch', 'wearable'] },
    'Колонки': { query: 'bluetooth speaker', keywords: ['speaker', 'audio'] },
    'Аксессуары': { query: 'phone charger', keywords: ['charger', 'charging', 'accessory'] }
};

const fetchCategory = async ({ query, keywords }) => {
    const params = new URLSearchParams({
        query,
        per_page: '30',
        page: '1',
        order_by: 'latest',
        content_filter: 'high'
    });
    const response = await fetch(`${API_URL}?${params}`, {
        headers: { Accept: 'application/json' }
    });
    if (!response.ok)
        throw new Error(`API изображений ответил с кодом ${response.status}`);

    const data = await response.json();
    if (!Array.isArray(data.results))
        throw new Error('API изображений вернул неверный формат');

    const newestDate = Date.now() - 365 * 24 * 60 * 60 * 1000;
    return data.results
        .filter(item => {
            const text = `${item.alt_description || ''} ${item.description || ''}`.toLowerCase();
            const createdAt = new Date(item.created_at).getTime();
            return createdAt >= newestDate && keywords.some(keyword => text.includes(keyword));
        })
        .map(item => item.urls?.regular || item.urls?.small)
        .filter(Boolean);
};

export async function loadProductImageCatalog() {
    const cached = readStorage(CACHE_KEY, null);
    if (cached?.expiresAt > Date.now() && cached.catalog)
        return cached.catalog;

    const entries = await Promise.all(Object.entries(categoryQueries).map(async ([category, options]) => [
        category,
        await fetchCategory(options)
    ]));
    const catalog = Object.fromEntries(entries.filter(([, urls]) => urls.length));
    if (Object.keys(catalog).length < 8)
        throw new Error('API изображений не содержит подходящих товаров');

    writeStorage(CACHE_KEY, { expiresAt: Date.now() + CACHE_TTL, catalog });
    return catalog;
}

export function resolveProductImage(product, catalog) {
    const images = catalog?.[product.category];
    if (!images?.length)
        return product.image;
    return images[product.id % images.length];
}
