from contextlib import asynccontextmanager
from typing import Annotated
from fastapi import Depends, FastAPI, HTTPException, Query, Response
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from .database import Base, engine, get_session
from .models import Product
from .schemas import ProductInput, ProductRead


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)
    yield


app = FastAPI(title="Catalog API", version="1.0.0", lifespan=lifespan)
STATIC = Path(__file__).parent / 'static'
app.mount('/assets', StaticFiles(directory=STATIC), name='assets')
Database = Annotated[Session, Depends(get_session)]

@app.get('/', include_in_schema=False)
def home():
    return FileResponse(STATIC / 'index.html')



def find_product(product_id: int, db: Session) -> Product:
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return product


def save_product(db: Session, product: Product):
    db.add(product)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="El SKU ya existe")
    db.refresh(product)
    return product


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/products", response_model=list[ProductRead])
def list_products(db: Database, category: str | None = None,
                  offset: Annotated[int, Query(ge=0)] = 0,
                  limit: Annotated[int, Query(ge=1, le=100)] = 25):
    query = select(Product).order_by(Product.id).offset(offset).limit(limit)
    if category:
        query = query.where(Product.category == category)
    return db.scalars(query).all()


@app.get("/products/{product_id}", response_model=ProductRead)
def get_product(product_id: int, db: Database):
    return find_product(product_id, db)


@app.post("/products", response_model=ProductRead, status_code=201)
def create_product(data: ProductInput, db: Database):
    return save_product(db, Product(**data.model_dump()))


@app.put("/products/{product_id}", response_model=ProductRead)
def update_product(product_id: int, data: ProductInput, db: Database):
    product = find_product(product_id, db)
    for key, value in data.model_dump().items():
        setattr(product, key, value)
    return save_product(db, product)


@app.delete("/products/{product_id}", status_code=204)
def delete_product(product_id: int, db: Database):
    db.delete(find_product(product_id, db))
    db.commit()
    return Response(status_code=204)
