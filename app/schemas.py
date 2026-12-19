from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field


class ProductInput(BaseModel):
    sku: str = Field(min_length=1, max_length=40)
    name: str = Field(min_length=1, max_length=120)
    category: str = Field(min_length=1, max_length=80)
    price: Decimal = Field(ge=0, max_digits=12, decimal_places=2)
    stock: int = Field(ge=0)


class ProductRead(ProductInput):
    model_config = ConfigDict(from_attributes=True)
    id: int
