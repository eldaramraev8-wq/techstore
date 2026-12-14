import sqlite3
from pathlib import Path
from werkzeug.security import generate_password_hash

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "database" / "techstore.db"

class ClosingConnection(sqlite3.Connection):
    def __exit__(self, exc_type, exc_value, traceback):
        try:
            return super().__exit__(exc_type, exc_value, traceback)
        finally:
            self.close()

def get_db():
    DB_PATH.parent.mkdir(exist_ok=True)
    conn = sqlite3.connect(DB_PATH, factory=ClosingConnection)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn

def init_db():
    with get_db() as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE COLLATE NOCASE,
            password_hash TEXT NOT NULL,
            is_admin INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            slug TEXT NOT NULL UNIQUE
        );
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            category_id INTEGER NOT NULL,
            description TEXT NOT NULL,
            price INTEGER NOT NULL CHECK(price >= 0),
            old_price INTEGER,
            image TEXT NOT NULL,
            stock INTEGER NOT NULL DEFAULT 10,
            is_featured INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(category_id) REFERENCES categories(id)
        );
        CREATE TABLE IF NOT EXISTS cart_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL DEFAULT 1 CHECK(quantity > 0),
            UNIQUE(user_id, product_id),
            FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS favorites (
            user_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            PRIMARY KEY(user_id, product_id),
            FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            customer_name TEXT NOT NULL,
            phone TEXT NOT NULL,
            address TEXT NOT NULL,
            total INTEGER NOT NULL,
            status TEXT NOT NULL DEFAULT 'Новый',
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        );
        CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            product_id INTEGER,
            product_name TEXT NOT NULL,
            price INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,
            FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE SET NULL
        );
        """)
        admin = db.execute("SELECT id FROM users WHERE email = ?", ("admin@techstore.kz",)).fetchone()
        if not admin:
            db.execute(
                "INSERT INTO users(name,email,password_hash,is_admin) VALUES(?,?,?,1)",
                ("Администратор", "admin@techstore.kz", generate_password_hash("Admin12345"))
            )
        if db.execute("SELECT COUNT(*) FROM categories").fetchone()[0] == 0:
            categories = [
                ("Смартфоны", "smartphones"), ("Ноутбуки", "laptops"),
                ("Компьютеры", "computers"), ("Планшеты", "tablets"),
                ("Наушники", "headphones"), ("Мониторы", "monitors"),
                ("Комплектующие", "components"), ("Аксессуары", "accessories")
            ]
            db.executemany("INSERT INTO categories(name,slug) VALUES(?,?)", categories)
        if db.execute("SELECT COUNT(*) FROM products").fetchone()[0] == 0:
            seed_products(db)

def seed_products(db):
    categories = db.execute("SELECT id,name,slug FROM categories ORDER BY id").fetchall()
    catalog = {
        "smartphones": ["Смартфон Nova X", "Смартфон Pulse Pro", "Смартфон Orbit"],
        "laptops": ["Ноутбук WorkBook", "Ноутбук AirNote", "Ноутбук GameForce"],
        "computers": ["Игровой ПК Titan", "Компьютер Creator", "Мини-ПК Compact"],
        "tablets": ["Планшет Tab Plus", "Планшет Note", "Планшет Vision"],
        "headphones": ["Наушники Sound Pro", "Гарнитура Studio", "Наушники AirBeat"],
        "monitors": ["Монитор UltraView", "Монитор Vision 4K", "Монитор Gaming"],
        "components": ["Видеокарта RTX Series", "SSD FastDrive", "Оперативная память DDR"],
        "accessories": ["Клавиатура Mechanical", "Мышь Precision", "Зарядное устройство Fast"]
    }
    image_ids = [
        "photo-1511707171634-5f897ff02aa9", "photo-151 laptops", "photo-1496181133206-80ce9b88a853",
        "photo-1523275335684-37898b6baf30", "photo-1505740420928-5e560c06d30e",
        "photo-1527443224154-c4a3942d3acf", "photo-1591488320449-011701bb6704",
        "photo-1546868871-7041f2a55e12"
    ]
    image_ids = [
        "photo-1511707171634-5f897ff02aa9", "photo-1496181133206-80ce9b88a853",
        "photo-1593642632823-8f785ba67e45", "photo-1544244015-0df4b3ffc6b0",
        "photo-1505740420928-5e560c06d30e", "photo-1527443224154-c4a3942d3acf",
        "photo-1591488320449-011701bb6704", "photo-1523275335684-37898b6baf30"
    ]
    rows = []
    for i in range(1000):
        cat = categories[i % len(categories)]
        base = catalog[cat["slug"]]
        name = f"{base[(i // 8) % len(base)]} {128 + (i * 7) % 896} {['Black','Silver','Graphite','Blue'][i % 4]}"
        price = 18000 + ((i * 7919) % 850000)
        old_price = int(price * 1.12) if i % 5 == 0 else None
        image = f"https://images.unsplash.com/{image_ids[i % len(image_ids)]}?auto=format&fit=crop&w=900&q=85"
        description = (
            f"{name} — современное устройство для работы, учёбы и развлечений. "
            "Продуманная конструкция, качественные материалы и надёжная производительность "
            "для повседневных задач. Перед покупкой уточняйте наличие и характеристики."
        )
        rows.append((name, cat["id"], description, price, old_price, image, 5 + (i % 35), 1 if i < 12 else 0))
    db.executemany("""
        INSERT INTO products(name,category_id,description,price,old_price,image,stock,is_featured)
        VALUES(?,?,?,?,?,?,?,?)
    """, rows)
