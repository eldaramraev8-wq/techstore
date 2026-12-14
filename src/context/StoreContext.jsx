import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { readStorage, writeStorage } from '../utils/storage';
import { hashPassword } from '../utils/validation';
import { loadProductImageCatalog } from '../utils/productImages';
const StoreContext = createContext(null);
export function StoreProvider({ children }) {
    const [users, setUsers] = useState(() => readStorage('ts_users', []));
    const [session, setSession] = useState(() => readStorage('ts_session', null));
    const [cart, setCart] = useState(() => readStorage('ts_cart', {}));
    const [favorites, setFavorites] = useState(() => readStorage('ts_favorites', {}));
    const [orders, setOrders] = useState(() => readStorage('ts_orders', {}));
    const [notice, setNotice] = useState('');
    const [productImages, setProductImages] = useState({});
    useEffect(() => writeStorage('ts_users', users), [users]);
    useEffect(() => writeStorage('ts_session', session), [session]);
    useEffect(() => writeStorage('ts_cart', cart), [cart]);
    useEffect(() => writeStorage('ts_favorites', favorites), [favorites]);
    useEffect(() => writeStorage('ts_orders', orders), [orders]);
    useEffect(() => {
        let active = true;
        loadProductImageCatalog()
            .then(catalog => {
                if (active)
                    setProductImages(catalog);
            })
            .catch(error => {
                console.error('Не удалось загрузить фотографии товаров', error);
                if (active)
                    setNotice('Не удалось загрузить фотографии из API. Показаны запасные изображения.');
            });
        return () => {
            active = false;
        };
    }, []);
    useEffect(() => {
        if (!notice)
            return;
        const timer = setTimeout(() => setNotice(''), 2800);
        return () => clearTimeout(timer);
    }, [notice]);
    const user = users.find(item => item.id === session?.userId) || null;
    const userCart = user ? (cart[user.id] || []) : [];
    const userFavorites = user ? (favorites[user.id] || []) : [];
    const userOrders = user ? (orders[user.id] || []) : [];
    const register = async (data) => {
        if (users.some(item => item.email.toLowerCase() === data.email.toLowerCase()))
            throw new Error('Пользователь с таким email уже зарегистрирован');
        const id = crypto.randomUUID();
        const salt = crypto.randomUUID();
        const passwordHash = await hashPassword(data.password, salt);
        const next = { id,
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            phone: data.phone,
            salt,
            passwordHash };
        setUsers(old => [...old,
            next]);
        setSession({ userId: id });
        setNotice('Аккаунт успешно создан');
        return next;
    };
    const login = async (email, password) => {
        const found = users.find(item => item.email.toLowerCase() === email.toLowerCase());
        if (!found)
            throw new Error('Аккаунт с таким email не найден');
        if (await hashPassword(password, found.salt) !== found.passwordHash)
            throw new Error('Неверный пароль');
        setSession({ userId: found.id });
        setNotice('Вы успешно вошли');
    };
    const logout = () => {
        setSession(null);
        setNotice('Вы вышли из аккаунта');
    };
    const updateProfile = data => {
        setUsers(old => old.map(item => item.id === user.id ? { ...item,
            ...data } : item));
        setNotice('Профиль обновлён');
    };
    const addToCart = (product, quantity = 1) => {
        if (!user) {
            setNotice('Войдите в аккаунт, чтобы добавить товар');
            return false;
        }
        setCart(old => {
            const list = old[user.id] || [];
            const existing = list.find(item => item.id === product.id);
            const next = existing ? list.map(item => item.id === product.id ? { ...item,
                quantity: Math.min(product.stock, item.quantity + quantity) } : item) : [...list,
                { id: product.id,
                    quantity: Math.min(product.stock, quantity) }];
            return { ...old,
                [user.id]: next };
        });
        setNotice('Товар добавлен в корзину');
        return true;
    };
    const changeQuantity = (id, delta, stock) => setCart(old => ({ ...old,
        [user.id]: (old[user.id] || []).map(item => item.id === id ? { ...item,
            quantity: Math.max(1, Math.min(stock, item.quantity + delta)) } : item) }));
    const removeFromCart = id => setCart(old => ({ ...old,
        [user.id]: (old[user.id] || []).filter(item => item.id !== id) }));
    const clearCart = () => setCart(old => ({ ...old,
        [user.id]: [] }));
    const toggleFavorite = id => {
        if (!user) {
            setNotice('Войдите в аккаунт, чтобы сохранить избранное');
            return;
        }
        setFavorites(old => {
            const list = old[user.id] || [];
            return { ...old,
                [user.id]: list.includes(id) ? list.filter(item => item !== id) : [...list,
                    id] };
        });
        setNotice('Список избранного обновлён');
    };
    const placeOrder = data => {
        const id = 'TS-' + Date.now().toString().slice(-8);
        const order = { id,
            date: new Date().toISOString(),
            items: userCart.map(item => ({ ...item })),
            total: data.total,
            customer: data };
        setOrders(old => ({ ...old,
            [user.id]: [order,
                ...(old[user.id] || [])] }));
        clearCart();
        return id;
    };
    const value = useMemo(() => ({ users,
        user,
        cart: userCart,
        favorites: userFavorites,
        orders: userOrders,
        notice,
        productImages,
        setNotice,
        register,
        login,
        logout,
        updateProfile,
        addToCart,
        changeQuantity,
        removeFromCart,
        clearCart,
        toggleFavorite,
        placeOrder }), [users,
        user,
        cart,
        favorites,
        orders,
        notice,
        productImages]);
    return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
export const useStore = () => useContext(StoreContext);
