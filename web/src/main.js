import './style.css';

const statusEl = document.querySelector('#status');
const tbody = document.querySelector('#products');

async function loadProducts() {
  try {
    const res = await fetch('/products');
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const products = await res.json();
    tbody.replaceChildren();
    for (const product of products) {
      const tr = document.createElement('tr');
      for (const value of [product.id, product.name, product.price, product.category]) {
        const td = document.createElement('td');
        td.textContent = value;
        tr.append(td);
      }
      tbody.append(tr);
    }
    statusEl.textContent = `Товаров: ${products.length}`;
  } catch (err) {
    statusEl.textContent = `Ошибка загрузки: ${err.message}`;
  }
}

loadProducts();
