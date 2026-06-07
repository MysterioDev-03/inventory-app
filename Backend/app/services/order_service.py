from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.product import Product
from app.models.customer import Customer
from app.schemas.order import OrderCreate

def create_order(order_data: OrderCreate, db: Session) -> Order:

    # Step 1: Validate customer
    customer = db.query(Customer).filter(Customer.id == order_data.customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    # Step 2: Validate products and check stock
    total_amount = 0
    order_items_data = []

    for item in order_data.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()

        if not product:
            raise HTTPException(
                status_code=404,
                detail=f"Product with id {item.product_id} not found"
            )

        if product.stock_quantity < item.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for {product.name}"
            )

        line_total = float(product.price) * item.quantity
        total_amount += line_total

        order_items_data.append({
            "product": product,
            "quantity": item.quantity,
            "unit_price": float(product.price)
        })

    # Step 3: Create order
    new_order = Order(
        customer_id=order_data.customer_id,
        total_amount=total_amount
    )
    db.add(new_order)
    db.flush()  # Get the order ID without committing yet

    # Step 4: Create order items and reduce stock
    for item_data in order_items_data:
        order_item = OrderItem(
            order_id=new_order.id,
            product_id=item_data["product"].id,
            quantity=item_data["quantity"],
            unit_price=item_data["unit_price"]
        )
        db.add(order_item)

        # Step 5: Reduce stock
        item_data["product"].stock_quantity -= item_data["quantity"]

    # Step 6: Commit everything in one transaction
    db.commit()
    db.refresh(new_order)

    return new_order