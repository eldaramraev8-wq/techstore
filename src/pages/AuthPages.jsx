import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { validateEmail, validatePassword, validatePhone } from '../utils/validation';
export function LoginPage() {
    const { login } = useStore();
    const navigate = useNavigate();
    const location = useLocation();
    const [form, setForm] = useState({ email: '',
        password: '' });
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const change = e => setForm({ ...form,
        [e.target.name]: e.target.value });
    const submit = async (e) => {
        e.preventDefault();
        setError('');
        if (!validateEmail(form.email)) {
            setError('Введите корректный email');
            return;
        }
        if (!form.password) {
            setError('Введите пароль');
            return;
        }
        try {
            setBusy(true);
            await login(form.email, form.password);
            navigate(location.state?.from || '/profile', { replace: true });
        }
        catch (err) {
            setError(err.message);
        }
        finally {
            setBusy(false);
        }
    };
    return <AuthLayout title="С возвращением" subtitle="Войдите в аккаунт TechStore">
        <form className="auth-form" onSubmit={submit}>
            <label className="field-label">Email<input name="email" type="email" value={form.email} onChange={change} placeholder="name@example.com"/>
            </label>
        <label className="field-label">Пароль<input name="password" type="password" value={form.password} onChange={change} placeholder="Введите пароль"/>
        </label>{error && <p className="form-error">{error}</p>}<button className="primary-button full-button" disabled={busy}>{busy ? 'Входим...' : 'Войти'}</button>
    </form>
    <p className="auth-switch">Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
    </p>
    </AuthLayout>;
}
export function RegisterPage() {
    const { register } = useStore();
    const navigate = useNavigate();
    const [form, setForm] = useState({ firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        confirm: '' });
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const change = e => setForm({ ...form,
        [e.target.name]: e.target.value });
    const submit = async (e) => {
        e.preventDefault();
        setError('');
        if (form.firstName.trim().length < 2 || form.lastName.trim().length < 2) {
            setError('Имя и фамилия должны содержать минимум 2 символа');
            return;
        }
        if (!validateEmail(form.email)) {
            setError('Введите корректный email');
            return;
        }
        if (!validatePhone(form.phone)) {
            setError('Введите корректный номер телефона');
            return;
        }
        if (!validatePassword(form.password)) {
            setError('Пароль: минимум 8 символов, буквы и цифры');
            return;
        }
        if (form.password !== form.confirm) {
            setError('Пароли не совпадают');
            return;
        }
        try {
            setBusy(true);
            await register(form);
            navigate('/profile');
        }
        catch (err) {
            setError(err.message);
        }
        finally {
            setBusy(false);
        }
    };
    return <AuthLayout title="Создать аккаунт" subtitle="Зарегистрируйтесь, чтобы оформлять заказы">
        <form className="auth-form" onSubmit={submit}>
            <div className="form-two">
                <label className="field-label">Имя<input name="firstName" value={form.firstName} onChange={change} placeholder="Ваше имя"/>
                </label>
            <label className="field-label">Фамилия<input name="lastName" value={form.lastName} onChange={change} placeholder="Фамилия"/>
            </label>
    </div>
    <label className="field-label">Email<input name="email" type="email" value={form.email} onChange={change} placeholder="name@example.com"/>
    </label>
    <label className="field-label">Телефон<input name="phone" value={form.phone} onChange={change} placeholder="+7 700 000 00 00"/>
    </label>
    <label className="field-label">Пароль<input name="password" type="password" value={form.password} onChange={change} placeholder="Минимум 8 символов"/>
    </label>
    <label className="field-label">Повторите пароль<input name="confirm" type="password" value={form.confirm} onChange={change} placeholder="Повторите пароль"/>
    </label>{error && <p className="form-error">{error}</p>}<button className="primary-button full-button" disabled={busy}>{busy ? 'Создаём аккаунт...' : 'Зарегистрироваться'}</button>
    </form>
    <p className="auth-switch">Уже есть аккаунт? <Link to="/login">Войти</Link>
    </p>
    </AuthLayout>;
}
function AuthLayout({ title, subtitle, children }) {
    return <main className="auth-page">
        <div className="auth-card">
            <Link to="/" className="logo auth-logo">
                <span className="logo-mark">T</span>TechStore</Link>
            <h1>{title}</h1>
            <p>{subtitle}</p>{children}<small>Учебная демонстрационная авторизация без серверной защиты.</small>
        </div>
    </main>;
}
