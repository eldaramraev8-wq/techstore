from functools import wraps
from flask import Flask, render_template, request, redirect, url_for, session, flash, jsonify, abort
from werkzeug.security import generate_password_hash, check_password_hash
from database import get_db, init_db

app = Flask(__name__)
app.config["SECRET_KEY"] = "change-this-secret-key-before-deployment"
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"

def current_user():
    user_id = session.get("user_id")
    if not user_id:
        return None
    with get_db() as db:
        row = db.execute("SELECT id,name,email,is_admin FROM users WHERE id=?", (user_id,)).fetchone()
        return dict(row) if row else None

@app.context_processor
def inject_globals():
    user = current_user()
    cart_count = 0
    if user:
        with get_db() as db:
            cart_count = db.execute("SELECT COALESCE(SUM(quantity),0) FROM cart_items WHERE user_id=?", (user["id"],)).fetchone()[0]
    return {"current_user": user, "cart_count": cart_count}

def login_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        if not current_user():
            flash("Войдите в аккаунт, чтобы продолжить.", "warning")
            return redirect(url_for("login", next=request.path))
        return view(*args, **kwargs)
    return wrapped

def admin_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        user = current_user()
        if not user or not user["is_admin"]:
            abort(403)
        return view(*args, **kwargs)
    return wrapped

def get_categories():
    with get_db() as db:
        return db.execute("SELECT * FROM categories ORDER BY name").fetchall()

@app.route("/")
def index():
    with get_db() as db:
        featured = db.execute("""
            SELECT p.*, c.name AS category_name FROM products p
            JOIN categories c ON c.id=p.category_id
            WHERE p.is_featured=1 ORDER BY p.id LIMIT 8
        """).fetchall()
        categories = db.execute("SELECT c.*, COUNT(p.id) AS product_count FROM categories c LEFT JOIN products p ON p.category_id=c.id GROUP BY c.id ORDER BY c.name").fetchall()
        latest = db.execute("SELECT p.*, c.name AS category_name FROM products p JOIN categories c ON c.id=p.category_id ORDER BY p.id DESC LIMIT 8").fetchall()
    return render_template("index.html", featured=featured, categories=categories, latest=latest)

@app.route("/catalog")
def catalog():
    q = request.args.get("q", "").strip()
    category = request.args.get("category", "").strip()
    sort = request.args.get("sort", "popular")
    page = max(1, request.args.get("page", 1, type=int))
    per_page = 24
    where, params = [], []
    if q:
        where.append("(p.name LIKE ? OR p.description LIKE ?)")
        params.extend([f"%{q}%", f"%{q}%"])
    if category:
        where.append("c.slug=?")
        params.append(category)
    where_sql = ("WHERE " + " AND ".join(where)) if where else ""
    order = {
        "price_asc": "p.price ASC", "price_desc": "p.price DESC",
        "newest": "p.id DESC", "popular": "p.is_featured DESC, p.id ASC"
    }.get(sort, "p.is_featured DESC, p.id ASC")
    with get_db() as db:
        total = db.execute(f"SELECT COUNT(*) FROM products p JOIN categories c ON c.id=p.category_id {where_sql}", params).fetchone()[0]
        products = db.execute(f"""
            SELECT p.*, c.name AS category_name FROM products p
            JOIN categories c ON c.id=p.category_id {where_sql}
            ORDER BY {order} LIMIT ? OFFSET ?
        """, params + [per_page, (page-1)*per_page]).fetchall()
    return render_template("catalog.html", products=products, categories=get_categories(),
                           q=q, category=category, sort=sort, page=page,
                           pages=max(1, (total+per_page-1)//per_page), total=total)

@app.route("/product/<int:product_id>")
def product(product_id):
    with get_db() as db:
        item = db.execute("SELECT p.*, c.name AS category_name FROM products p JOIN categories c ON c.id=p.category_id WHERE p.id=?", (product_id,)).fetchone()
        if not item:
            abort(404)
        related = db.execute("SELECT * FROM products WHERE category_id=? AND id!=? LIMIT 4", (item["category_id"], product_id)).fetchall()
    return render_template("product.html", product=item, related=related)

@app.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        if len(name) < 2 or len(password) < 8 or "@" not in email:
            flash("Проверьте данные. Пароль должен содержать минимум 8 символов.", "error")
            return render_template("auth.html", mode="register")
        try:
            with get_db() as db:
                cur = db.execute("INSERT INTO users(name,email,password_hash) VALUES(?,?,?)",
                                 (name, email, generate_password_hash(password)))
                session.clear()
                session["user_id"] = cur.lastrowid
            flash("Аккаунт успешно создан!", "success")
            return redirect(url_for("index"))
        except Exception:
            flash("Пользователь с такой почтой уже существует.", "error")
    return render_template("auth.html", mode="register")

@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        with get_db() as db:
            user = db.execute("SELECT * FROM users WHERE email=?", (email,)).fetchone()
        if user and check_password_hash(user["password_hash"], password):
            session.clear()
            session["user_id"] = user["id"]
            flash("С возвращением!", "success")
            target = request.args.get("next")
            return redirect(target if target and target.startswith("/") and not target.startswith("//") else url_for("index"))
        flash("Неверная почта или пароль.", "error")
    return render_template("auth.html", mode="login")

@app.route("/logout")
def logout():
    session.clear()
    flash("Вы вышли из аккаунта.", "success")
    return redirect(url_for("index"))

@app.route("/cart")
@login_required
def cart():
    with get_db() as db:
        items = db.execute("""
            SELECT p.*, ci.quantity, (p.price*ci.quantity) AS line_total
            FROM cart_items ci JOIN products p ON p.id=ci.product_id
            WHERE ci.user_id=? ORDER BY ci.id DESC
        """, (current_user()["id"],)).fetchall()
    total = sum(item["line_total"] for item in items)
    return render_template("cart.html", items=items, total=total)

@app.post("/api/cart/add/<int:product_id>")
@login_required
def cart_add(product_id):
    user = current_user()
    quantity = max(1, min(99, request.json.get("quantity", 1) if request.is_json else 1))
    with get_db() as db:
        product = db.execute("SELECT id,stock FROM products WHERE id=?", (product_id,)).fetchone()
        if not product:
            return jsonify(ok=False, message="Товар не найден."), 404
        row = db.execute("SELECT quantity FROM cart_items WHERE user_id=? AND product_id=?", (user["id"], product_id)).fetchone()
        new_qty = min(product["stock"], (row["quantity"] if row else 0) + quantity)
        if row:
            db.execute("UPDATE cart_items SET quantity=? WHERE user_id=? AND product_id=?", (new_qty,user["id"],product_id))
        else:
            db.execute("INSERT INTO cart_items(user_id,product_id,quantity) VALUES(?,?,?)", (user["id"],product_id,new_qty))
    return jsonify(ok=True, message="Товар добавлен в корзину.", count=new_qty)

@app.post("/api/cart/update/<int:product_id>")
@login_required
def cart_update(product_id):
    quantity = request.json.get("quantity", 1) if request.is_json else 1
    try:
        quantity = int(quantity)
    except (TypeError, ValueError):
        return jsonify(ok=False), 400
    with get_db() as db:
        product = db.execute("SELECT stock FROM products WHERE id=?", (product_id,)).fetchone()
        if not product:
            return jsonify(ok=False), 404
        if quantity <= 0:
            db.execute("DELETE FROM cart_items WHERE user_id=? AND product_id=?", (current_user()["id"],product_id))
        else:
            db.execute("UPDATE cart_items SET quantity=? WHERE user_id=? AND product_id=?", (min(quantity,product["stock"]),current_user()["id"],product_id))
    return jsonify(ok=True)

@app.post("/api/favorite/toggle/<int:product_id>")
@login_required
def favorite_toggle(product_id):
    user_id = current_user()["id"]
    with get_db() as db:
        exists = db.execute("SELECT 1 FROM favorites WHERE user_id=? AND product_id=?", (user_id,product_id)).fetchone()
        if exists:
            db.execute("DELETE FROM favorites WHERE user_id=? AND product_id=?", (user_id,product_id))
            active = False
        else:
            if not db.execute("SELECT 1 FROM products WHERE id=?", (product_id,)).fetchone():
                return jsonify(ok=False), 404
            db.execute("INSERT INTO favorites(user_id,product_id) VALUES(?,?)", (user_id,product_id))
            active = True
    return jsonify(ok=True, active=active)

@app.route("/favorites")
@login_required
def favorites():
    with get_db() as db:
        products = db.execute("""
            SELECT p.*, c.name AS category_name FROM favorites f
            JOIN products p ON p.id=f.product_id JOIN categories c ON c.id=p.category_id
            WHERE f.user_id=? ORDER BY p.name
        """, (current_user()["id"],)).fetchall()
    return render_template("favorites.html", products=products)

@app.route("/checkout", methods=["GET", "POST"])
@login_required
def checkout():
    user = current_user()
    with get_db() as db:
        items = db.execute("SELECT p.*,ci.quantity FROM cart_items ci JOIN products p ON p.id=ci.product_id WHERE ci.user_id=?", (user["id"],)).fetchall()
    if not items:
        flash("Корзина пуста.", "warning")
        return redirect(url_for("catalog"))
    total = sum(i["price"]*i["quantity"] for i in items)
    if request.method == "POST":
        name = request.form.get("name","").strip()
        phone = request.form.get("phone","").strip()
        address = request.form.get("address","").strip()
        if not all([name, phone, address]):
            flash("Заполните все поля.", "error")
            return render_template("checkout.html", items=items, total=total)
        with get_db() as db:
            for item in items:
                fresh = db.execute("SELECT stock FROM products WHERE id=?", (item["id"],)).fetchone()
                if not fresh or fresh["stock"] < item["quantity"]:
                    flash(f"Недостаточно товара на складе: {item['name']}", "error")
                    return redirect(url_for("cart"))
            cur = db.execute("INSERT INTO orders(user_id,customer_name,phone,address,total) VALUES(?,?,?,?,?)",
                             (user["id"],name,phone,address,total))
            order_id = cur.lastrowid
            for item in items:
                db.execute("INSERT INTO order_items(order_id,product_id,product_name,price,quantity) VALUES(?,?,?,?,?)",
                           (order_id,item["id"],item["name"],item["price"],item["quantity"]))
                db.execute("UPDATE products SET stock=stock-? WHERE id=?", (item["quantity"],item["id"]))
            db.execute("DELETE FROM cart_items WHERE user_id=?", (user["id"],))
        flash(f"Заказ №{order_id} успешно оформлен! Это демонстрационный заказ, оплата не списывается.", "success")
        return redirect(url_for("profile"))
    return render_template("checkout.html", items=items, total=total)

@app.route("/profile")
@login_required
def profile():
    user = current_user()
    with get_db() as db:
        orders = db.execute("SELECT * FROM orders WHERE user_id=? ORDER BY id DESC", (user["id"],)).fetchall()
    return render_template("profile.html", orders=orders)

@app.route("/admin")
@admin_required
def admin():
    with get_db() as db:
        products = db.execute("SELECT p.*,c.name AS category_name FROM products p JOIN categories c ON c.id=p.category_id ORDER BY p.id DESC LIMIT 100").fetchall()
        orders = db.execute("SELECT o.*,u.email FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.id DESC LIMIT 50").fetchall()
        categories = db.execute("SELECT * FROM categories ORDER BY name").fetchall()
        stats = {
            "products": db.execute("SELECT COUNT(*) FROM products").fetchone()[0],
            "users": db.execute("SELECT COUNT(*) FROM users").fetchone()[0],
            "orders": db.execute("SELECT COUNT(*) FROM orders").fetchone()[0],
            "revenue": db.execute("SELECT COALESCE(SUM(total),0) FROM orders").fetchone()[0]
        }
    return render_template("admin.html", products=products, orders=orders, categories=categories, stats=stats)

@app.post("/admin/product/add")
@admin_required
def admin_product_add():
    name = request.form.get("name","").strip()
    description = request.form.get("description","").strip()
    image = request.form.get("image","").strip()
    category_id = request.form.get("category_id", type=int)
    price = request.form.get("price", type=int)
    stock = request.form.get("stock", type=int, default=0)
    if not name or not description or not image or not category_id or price is None or price < 0:
        flash("Проверьте данные товара.", "error")
        return redirect(url_for("admin"))
    with get_db() as db:
        db.execute("INSERT INTO products(name,category_id,description,price,image,stock) VALUES(?,?,?,?,?,?)",
                   (name,category_id,description,price,image,stock))
    flash("Товар добавлен.", "success")
    return redirect(url_for("admin"))

@app.post("/admin/product/delete/<int:product_id>")
@admin_required
def admin_product_delete(product_id):
    with get_db() as db:
        db.execute("DELETE FROM products WHERE id=?", (product_id,))
    flash("Товар удалён.", "success")
    return redirect(url_for("admin"))

@app.post("/admin/order/status/<int:order_id>")
@admin_required
def admin_order_status(order_id):
    status = request.form.get("status")
    if status not in ["Новый","Подтверждён","В пути","Выполнен","Отменён"]:
        abort(400)
    with get_db() as db:
        db.execute("UPDATE orders SET status=? WHERE id=?", (status,order_id))
    flash("Статус заказа обновлён.", "success")
    return redirect(url_for("admin"))

@app.errorhandler(403)
def forbidden(_):
    return render_template("error.html", code=403, message="Доступ запрещён."), 403

@app.errorhandler(404)
def not_found(_):
    return render_template("error.html", code=404, message="Страница не найдена."), 404

if __name__ == "__main__":
    init_db()
    app.run(debug=True)
