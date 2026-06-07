from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

from app.database.db import engine
from app.models.base import Base
from app.models import product, customer, order, order_item
from app.api import products, customers, orders

# Create all tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Inventory Management API",
    description="Backend for managing products, customers, and orders",
    version="1.0.0"
)

# ── CORS ─────────────────────────────────────────────────────────────────────
# In production set ALLOWED_ORIGINS env var to your Vercel frontend URL
# e.g. ALLOWED_ORIGINS=https://your-app.vercel.app
allowed_origins_env = os.getenv("ALLOWED_ORIGINS", "")
allowed_origins = (
    [o.strip() for o in allowed_origins_env.split(",") if o.strip()]
    if allowed_origins_env
    else [
        "http://localhost:3000",   # Docker frontend
        "http://localhost:5173",   # Vite dev server
    ]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(products.router)
app.include_router(customers.router)
app.include_router(orders.router)


@app.get("/")
def root():
    return {"message": "Inventory API is running", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok"}