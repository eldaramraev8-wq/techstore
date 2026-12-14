import { Link } from 'react-router-dom';
export default function NotFoundPage() {
    return <main className="container page-content">
        <div className="empty-state">
            <span className="error-code">404</span>
            <h1>Страница не найдена</h1>
            <p>Возможно, адрес был введён неправильно или страница перемещена.</p>
            <Link to="/" className="primary-button">На главную</Link>
        </div>
    </main>;
}
