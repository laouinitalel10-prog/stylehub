from flask import Flask, render_template, request, jsonify
from pathlib import Path
import sqlite3
import requests
import sqlite3
from datetime import datetime
from pathlib import Path

import tempfile

DB_PATH = Path(tempfile.gettempdir()) / "fashion_store.db"
app = Flask(__name__)
API_BASE = "https://dummyjson.com/products"

# DummyJSON fournit des produits fictifs pour les démonstrations.
FASHION_CATEGORIES = [
    "mens-shirts", "mens-shoes", "womens-dresses",
    "womens-shoes", "tops", "sunglasses"
]

def init_db():
    print("Database path:", DB_PATH)
    print("Folder exists:", DB_PATH.parent.exists())

    with sqlite3.connect(str(DB_PATH)) as con:
        con.execute("""
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                customer_name TEXT NOT NULL,
                email TEXT NOT NULL,
                total REAL NOT NULL,
                items_json TEXT NOT NULL,
                payment_method TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)

def fetch_products(category=None, search=None):
    """Récupère les produits depuis l'API; retourne une liste vide si l'API est indisponible."""
    try:
        if search:
            url = f"{API_BASE}/search"
            response = requests.get(url, params={"q": search, "limit": 30}, timeout=8)
        elif category in FASHION_CATEGORIES:
            response = requests.get(f"{API_BASE}/category/{category}", timeout=8)
        else:
            # Charger séparément les catégories mode pour éviter les catégories sans rapport.
            products = []
            for cat in FASHION_CATEGORIES:
                r = requests.get(f"{API_BASE}/category/{cat}", timeout=8)
                r.raise_for_status()
                products.extend(r.json().get("products", []))
            return products
        response.raise_for_status()
        return response.json().get("products", [])
    except requests.RequestException:
        return None

@app.route("/")
def home():
    return render_template("index.html", categories=FASHION_CATEGORIES)

@app.get("/api/products")
def products():
    category = request.args.get("category", "")
    search = request.args.get("q", "").strip()
    result = fetch_products(category=category, search=search)
    if result is None:
        return jsonify({
            "products": [],
            "error": "Impossible de contacter l'API. Vérifiez votre connexion Internet."
        }), 503
    return jsonify({"products": result})

@app.post("/checkout")
def checkout():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()
    items = data.get("items", [])
    payment_method = str(data.get("payment_method", "Simulation")).strip()

    if not name or not email or not isinstance(items, list) or not items:
        return jsonify({"ok": False, "message": "Veuillez remplir les champs et ajouter au moins un article."}), 400

    # Le prix et le total sont recalculés côté serveur à partir des produits API.
    total = 0.0
    verified_items = []
    for item in items:
        try:
            product_id = int(item.get("id"))
            quantity = max(1, min(int(item.get("quantity", 1)), 20))
            response = requests.get(f"{API_BASE}/{product_id}", timeout=8)
            response.raise_for_status()
            product = response.json()
            price = float(product["price"])
            total += price * quantity
            verified_items.append({
                "id": product_id, "title": product["title"],
                "price": price, "quantity": quantity
            })
        except (ValueError, TypeError, KeyError, requests.RequestException):
            return jsonify({"ok": False, "message": "Un produit n'a pas pu être vérifié. Réessayez."}), 400

    import json
    with sqlite3.connect(DB_PATH) as con:
        cursor = con.execute("""
            INSERT INTO orders
            (customer_name, email, total, items_json, payment_method, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (name, email, total, json.dumps(verified_items),
              payment_method, datetime.now().isoformat(timespec="seconds")))
        order_id = cursor.lastrowid

    return jsonify({
        "ok": True,
        "order_id": order_id,
        "total": round(total, 2),
        "currency": "USD",
        "message": "Commande enregistrée. Paiement simulé avec succès."
    })

if __name__ == "__main__":
    init_db()
    app.run(debug=True)
