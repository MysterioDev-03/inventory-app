from sqlalchemy import Column, String, Integer, Numeric, DateTime
from sqlalchemy.sql import func
from .base import Base

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    sku = Column(String, unique=True, nullable=False)
    description = Column(String)
    price = Column(Numeric, nullable=False)
    stock_quantity = Column(Integer, default=0)
    created_at = Column(DateTime, server_default=func.now())