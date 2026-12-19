const rows = document.querySelector('#rows');
const editor = document.querySelector('#editor');
const form = document.querySelector('#product-form');
const message = document.querySelector('#message');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const size = 25;
let offset = 0;
let editing = null;
let products = [];
function notify(text, error = false) {
  message.textContent = text;
  message.className = error ? 'error' : '';
}
async function request(path, options) {
  const response = await fetch(path, options);
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(typeof data.detail === 'string' ? data.detail : 'Revisa los datos e inténtalo de nuevo.');
  }
  return response.status === 204 ? null : response.json();
}
function openEditor(product = null) {
  editing = product?.id ?? null;
  form.reset();
  for (const key of ['name', 'sku', 'category', 'price', 'stock']) {
    if (product) form.elements[key].value = product[key];
  }
  document.querySelector('#form-title').textContent = product ? 'Editar producto' : 'Nuevo producto';
  editor.hidden = false;
  editor.scrollIntoView({ behavior: 'smooth' });
  form.elements.name.focus({ preventScroll: true });
}
function action(label, handler) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'row-action';
  button.textContent = label;
  button.addEventListener('click', handler);
  return button;
}
async function load() {
  try {
    products = await request('/products?offset=' + offset + '&limit=' + size);
    rows.replaceChildren();
    for (const product of products) {
      const tr = document.createElement('tr');
      for (const value of [product.name, product.sku, product.category, new Intl.NumberFormat('es', {style:'currency',currency:'USD'}).format(Number(product.price)), product.stock]) {
        const td = document.createElement('td'); td.textContent = value; tr.append(td);
      }
      const actions = document.createElement('td');
      actions.append(action('Editar', () => openEditor(product)), action('Eliminar', async () => {
        if (!confirm('¿Eliminar este producto?')) return;
        try { await request('/products/' + product.id, {method:'DELETE'}); notify('Producto eliminado.'); await load(); }
        catch (error) { notify(error.message, true); }
      }));
      tr.append(actions); rows.append(tr);
    }
    if (!products.length) {
      const tr = document.createElement('tr'); const td = document.createElement('td');
      td.colSpan = 6; td.textContent = 'No hay productos en esta página.'; tr.append(td); rows.append(tr);
    }
    previous.disabled = offset === 0;
    next.disabled = products.length < size;
    document.querySelector('#page').textContent = 'Página ' + (offset / size + 1);
  } catch (error) { notify(error.message, true); }
}
document.querySelector('#new-product').addEventListener('click', () => openEditor());
document.querySelector('#cancel').addEventListener('click', () => { editor.hidden = true; editing = null; });
previous.addEventListener('click', () => { offset = Math.max(0, offset - size); load(); });
next.addEventListener('click', () => { offset += size; load(); });
form.addEventListener('submit', async event => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  values.stock = Number(values.stock);
  try {
    await request(editing ? '/products/' + editing : '/products', {method:editing ? 'PUT' : 'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(values)});
    editor.hidden = true; editing = null; offset = 0; notify('Producto guardado.'); await load();
  } catch (error) { notify(error.message, true); }
});
load();
