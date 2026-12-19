# Catalog API

Catálogo de productos con Python, FastAPI y SQLAlchemy. Incluye una interfaz adaptable con la identidad visual de OsMaick Solutions y una API REST documentada. SQLite permite iniciar localmente y PostgreSQL está disponible mediante Compose.

## Inicio rápido

Instala Python 3.12+ y uv. Desde esta carpeta ejecuta:

```bash
uv sync
uv run python -m app.seed
uv run uvicorn app.main:app --reload
```

Abre http://127.0.0.1:8000 para usar el catálogo o http://127.0.0.1:8000/docs para consultar la documentación interactiva. El paso de datos de ejemplo es opcional y conserva productos existentes.

## PostgreSQL

Con Docker disponible, ejecuta `docker compose up -d`. Define la variable de entorno `DATABASE_URL` con el valor `postgresql+psycopg://catalog:catalog_demo@localhost:5432/catalog` antes de ejecutar el seeder y la aplicación. Compose utiliza datos de demostración locales.

## Operaciones

- `GET /products` acepta `category`, `offset` y `limit`.
- `GET /products/{id}`, `POST /products`, `PUT /products/{id}` y `DELETE /products/{id}`.
- `GET /health` muestra el estado de la aplicación.

Ejemplo de producto: `{"sku":"A-100","name":"Teclado","category":"Periféricos","price":39.90,"stock":8}`.

## Pruebas

```bash
uv run pytest
```

## Demo en GitHub Pages

https://osmaick.github.io/api-rest-demo/

La demo se ejecuta en el navegador. Los cambios se guardan localmente en ese navegador. El código del servidor se ejecuta siguiendo las instrucciones anteriores.
