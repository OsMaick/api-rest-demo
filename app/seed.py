from sqlalchemy import select
from .database import Base, engine, SessionLocal
from .models import Product


def seed():
    Base.metadata.create_all(engine)
    examples = [
        ("CAT-101", "Teclado inalámbrico", "Periféricos", "39.90", 18),
        ("CAT-102", "Monitor 24 pulgadas", "Pantallas", "185.00", 9),
        ("CAT-103", "Cable USB-C", "Accesorios", "9.50", 42),
        ("CAT-104", "Mouse ergonómico", "Periféricos", "24.90", 12),
    ]
    with SessionLocal.begin() as session:
        for sku, name, category, price, stock in examples:
            if session.scalar(select(Product).where(Product.sku == sku)) is None:
                session.add(Product(sku=sku, name=name, category=category, price=price, stock=stock))


if __name__ == "__main__":
    seed()
    print("Catálogo de demostración preparado.")
