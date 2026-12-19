from fastapi.testclient import TestClient
from sqlalchemy.orm import sessionmaker
from app.database import Base, create_database, get_session
from app.main import app


def test_product_lifecycle(tmp_path):
    engine, factory = create_database(f"sqlite:///{tmp_path / 'test.sqlite3'}")
    Base.metadata.create_all(engine)

    def session_override():
        with factory() as session:
            yield session

    app.dependency_overrides[get_session] = session_override
    try:
        # The test database is isolated from the application's database.
        client = TestClient(app)
        data = {"sku": "A-100", "name": "Teclado", "category": "Periféricos", "price": "39.90", "stock": 8}
        response = client.post("/products", json=data)
        assert response.status_code == 201
        product_id = response.json()["id"]
        assert client.post("/products", json=data).status_code == 409
        assert client.get("/products", params={"category": "Periféricos"}).status_code == 200
        assert client.put(f"/products/{product_id}", json={**data, "stock": 12}).json()["stock"] == 12
        assert client.delete(f"/products/{product_id}").status_code == 204
        assert client.get(f"/products/{product_id}").status_code == 404
    finally:
        app.dependency_overrides.clear()
        engine.dispose()
