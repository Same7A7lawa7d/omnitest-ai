"""
Demo E-Commerce API — Target for OmniTest AI testing.
Run with: uvicorn main:app --reload --port 8001
"""
from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

app = FastAPI(title="Demo E-Commerce API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-memory database ────────────────────────────────────────────────────────
ADMIN_TOKEN = "admin-secret-token"

products_db: dict[int, dict] = {
    1: {"id": 1, "name": "Laptop Pro", "price": 1299.99, "category": "electronics", "stock": 50, "created_at": "2026-01-01"},
    2: {"id": 2, "name": "Wireless Mouse", "price": 29.99, "category": "electronics", "stock": 200, "created_at": "2026-01-02"},
    3: {"id": 3, "name": "Office Chair", "price": 349.99, "category": "furniture", "stock": 30, "created_at": "2026-01-03"},
}
next_id = 4

users_db: dict[int, dict] = {
    1: {"id": 1, "email": "admin@store.com", "name": "Admin User", "role": "admin"},
    2: {"id": 2, "email": "user@store.com", "name": "Regular User", "role": "user"},
}

orders_db: dict[int, dict] = {
    1: {"id": 1, "user_id": 2, "product_id": 1, "quantity": 1, "total": 1299.99, "status": "completed"},
    2: {"id": 2, "user_id": 2, "product_id": 2, "quantity": 2, "total": 59.98, "status": "pending"},
}
next_order_id = 3


# ── Schemas ───────────────────────────────────────────────────────────────────
class ProductCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    price: float = Field(..., gt=0)
    category: str = Field(..., min_length=1)
    stock: int = Field(..., ge=0)

class ProductUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    price: Optional[float] = Field(None, gt=0)
    category: Optional[str] = None
    stock: Optional[int] = Field(None, ge=0)

class LoginRequest(BaseModel):
    email: str
    password: str

class OrderCreate(BaseModel):
    product_id: int
    quantity: int = Field(..., gt=0)


# ── Auth helper ───────────────────────────────────────────────────────────────
def require_admin(authorization: Optional[str] = Header(None)):
    if not authorization or authorization != f"Bearer {ADMIN_TOKEN}":
        raise HTTPException(status_code=401, detail="Unauthorized — admin token required")


# ── Health ────────────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok", "service": "Demo E-Commerce API", "version": "1.0.0"}


# ── Auth ──────────────────────────────────────────────────────────────────────
@app.post("/login")
def login(body: LoginRequest):
    if not body.email or not body.password:
        raise HTTPException(status_code=422, detail="Email and password are required")
    if body.email == "admin@store.com" and body.password == "admin123":
        return {"success": True, "token": ADMIN_TOKEN, "role": "admin", "user_id": 1}
    if body.email == "user@store.com" and body.password == "user123":
        return {"success": True, "token": "user-token-456", "role": "user", "user_id": 2}
    raise HTTPException(status_code=401, detail="Invalid email or password")

@app.post("/logout")
def logout(authorization: Optional[str] = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail="No token provided")
    return {"success": True, "message": "Logged out successfully"}


# ── Products ──────────────────────────────────────────────────────────────────
@app.get("/products")
def get_products(category: Optional[str] = None, limit: int = 20):
    items = list(products_db.values())
    if category:
        items = [p for p in items if p["category"] == category]
    return {"products": items[:limit], "total": len(items)}

@app.get("/products/{product_id}")
def get_product(product_id: int):
    product = products_db.get(product_id)
    if not product:
        raise HTTPException(status_code=404, detail=f"Product {product_id} not found")
    return product

@app.post("/products", status_code=201)
def create_product(body: ProductCreate, authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    global next_id
    product = {
        "id": next_id,
        "name": body.name,
        "price": body.price,
        "category": body.category,
        "stock": body.stock,
        "created_at": datetime.utcnow().date().isoformat(),
    }
    products_db[next_id] = product
    next_id += 1
    return product

@app.put("/products/{product_id}")
def update_product(product_id: int, body: ProductUpdate, authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    product = products_db.get(product_id)
    if not product:
        raise HTTPException(status_code=404, detail=f"Product {product_id} not found")
    if body.name is not None:
        product["name"] = body.name
    if body.price is not None:
        product["price"] = body.price
    if body.category is not None:
        product["category"] = body.category
    if body.stock is not None:
        product["stock"] = body.stock
    return product

@app.delete("/products/{product_id}")
def delete_product(product_id: int, authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    if product_id not in products_db:
        raise HTTPException(status_code=404, detail=f"Product {product_id} not found")
    del products_db[product_id]
    return {"success": True, "message": f"Product {product_id} deleted"}


# ── Users ─────────────────────────────────────────────────────────────────────
@app.get("/users")
def get_users(authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    return {"users": list(users_db.values()), "total": len(users_db)}

@app.get("/users/{user_id}")
def get_user(user_id: int, authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    user = users_db.get(user_id)
    if not user:
        raise HTTPException(status_code=404, detail=f"User {user_id} not found")
    return user


# ── Orders ────────────────────────────────────────────────────────────────────
@app.get("/orders")
def get_orders(authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    return {"orders": list(orders_db.values()), "total": len(orders_db)}

@app.post("/orders", status_code=201)
def create_order(body: OrderCreate, authorization: Optional[str] = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail="Authentication required")
    global next_order_id
    product = products_db.get(body.product_id)
    if not product:
        raise HTTPException(status_code=404, detail=f"Product {body.product_id} not found")
    if product["stock"] < body.quantity:
        raise HTTPException(status_code=400, detail="Insufficient stock")
    order = {
        "id": next_order_id,
        "product_id": body.product_id,
        "quantity": body.quantity,
        "total": round(product["price"] * body.quantity, 2),
        "status": "pending",
    }
    orders_db[next_order_id] = order
    product["stock"] -= body.quantity
    next_order_id += 1
    return order

@app.get("/orders/{order_id}")
def get_order(order_id: int, authorization: Optional[str] = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail="Authentication required")
    order = orders_db.get(order_id)
    if not order:
        raise HTTPException(status_code=404, detail=f"Order {order_id} not found")
    return order
