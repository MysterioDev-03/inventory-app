from pydantic import BaseModel
from decimal import Decimal
from typing import List, Optional
class OrderItemRequest(BaseModel):
    product_id: int
    quantity: int

class OrderCreate(BaseModel):
    customer_id: int
    items: List[OrderItemRequest]

class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    unit_price:float | Decimal

    class Config:
        from_attributes = True

class OrderResponse(BaseModel):
    id: int
    customer_id: int
    total_amount:float | Decimal
    items: List[OrderItemResponse]

    class Config:
        from_attributes = True