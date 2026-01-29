const products = [
  {
    id: 1,
    name: "T-shirt Basic",
    description: "T-shirt en coton bio, coupe regular, confortable au quotidien.",
    price: 19.99,
    stock: 12,
    category: "tshirt",
    image: "https://picsum.photos/seed/tshirt/600/400",
    slug: "t-shirt-basic"
  },
  {
    id: 2,
    name: "Hoodie Oversize",
    description: "Hoodie épais, coupe oversize, style street et confortable.",
    price: 49.99,
    stock: 7,
    category: "hoodie",
    image: "https://picsum.photos/seed/hoodie/600/400",
    slug: "hoodie-oversize"
  },
  {
    id: 3,
    name: "Jeans Regular",
    description: "Jean coupe droite, denim robuste et intemporel.",
    price: 59.99,
    stock: 4,
    category: "jeans",
    image: "https://picsum.photos/seed/jeans/600/400",
    slug: "jeans-regular"
  },
  {
    id: 4,
    name: "Veste légère",
    description: "Veste mi-saison, légère et élégante.",
    price: 79.99,
    stock: 9,
    category: "veste",
    image: "https://picsum.photos/seed/veste/600/400",
    slug: "veste-legere"
  },
  {
    id: 5,
    name: "Casquette Minimal",
    description: "Casquette sobre, logo discret, ajustable.",
    price: 14.99,
    stock: 20,
    category: "accessoire",
    image: "https://picsum.photos/seed/casquette/600/400",
    slug: "casquette-minimal"
  },
  {
    id: 6,
    name: "Sweat Zip",
    description: "Sweat zippé, intérieur molletonné, parfait en layering.",
    price: 54.99,
    stock: 6,
    category: "sweat",
    image: "https://picsum.photos/seed/sweat/600/400",
    slug: "sweat-zip"
  }
];


const container = document.querySelector(".grid");

products.forEach((product, index) => {
  container.innerHTML += `
    <article class="card" data-id="${product.id}">
          <div class="card__media">
            <img src="${product.image}" alt="${product.name}" />
            <span class="tag">New</span>
          </div>
          <div class="card__body">
            <h3 class="card__title">${product.name}</h3>
            <p class="card__desc">${product.description}</p>

            <div class="card__meta">
              <span class="price">${product.price.toFixed(2)} €</span>
              <span class="muted">Stock: ${product.stock}</span>
            </div>

            <div class="card__actions">
              <button class="btn btn--primary btn-add" data-id="${product.id}" type="button">Ajouter</button>
              <button class="btn btn--ghost btn-details" data-id="${product.id}" type="button">Détails</button>
            </div>
          </div>
        </article>
    `
});

// --- État du panier et utilitaires
const cart = [];
const cartEl = document.querySelector('.cart');
const cartItemsEl = document.querySelector('.cart__items');
const cartCountEl = document.querySelector('.pill');
const cartBadgeEl = document.querySelector('.cart-badge');
const subtotalEl = document.querySelector('.cart__row strong');

const fmt = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });

function getProduct(id) { return products.find(p => p.id === id); }

function addToCart(id, qty = 1) {
  const existing = cart.find(i => i.id === id);
  if (existing) existing.qty += qty; else cart.push({ id, qty });
  renderCart();
}

function updateQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  renderCart();
}

function removeFromCart(id) {
  const idx = cart.findIndex(i => i.id === id);
  if (idx > -1) cart.splice(idx, 1);
  renderCart();
}

function clearCart() {
  cart.splice(0, cart.length);
  renderCart();
}

function renderCart() {
  const lines = cart.map(({ id, qty }) => {
    const p = getProduct(id);
    if (!p) return '';
    return `
      <div class="cart-item" data-id="${id}">
        <img class="cart-item__img" src="${p.image}" alt="" />
        <div class="cart-item__info">
          <div class="cart-item__top">
            <strong>${p.name}</strong>
            <span class="muted">${fmt.format(p.price)}</span>
          </div>
          <div class="cart-item__bottom">
            <div class="qty">
              <button class="qty__btn" data-action="dec" data-id="${id}" type="button">-</button>
              <span class="qty__value">${qty}</span>
              <button class="qty__btn" data-action="inc" data-id="${id}" type="button">+</button>
            </div>
            <button class="link-btn" data-action="remove" data-id="${id}" type="button">Supprimer</button>
          </div>
        </div>
      </div>`;
  });

  cartItemsEl.innerHTML = lines.length ? lines.join('') : '<p class="muted">Votre panier est vide.</p>';

  const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cart.reduce((sum, i) => {
    const p = getProduct(i.id); return sum + (p ? p.price * i.qty : 0);
  }, 0);

  if (cartCountEl) cartCountEl.textContent = `${totalItems} articles`;
  if (cartBadgeEl) cartBadgeEl.textContent = String(totalItems);
  if (subtotalEl) subtotalEl.textContent = fmt.format(subtotal);
}

// Initialiser l'interface utilisateur du panier vide
renderCart();

// Persister le produit sélectionné pour la page de détails
function goToDetails(product) {
  try {
    localStorage.setItem('selectedProduct', JSON.stringify(product));
  } catch { }
  const url = new URL(window.location.origin + '/index2.html');
  url.searchParams.set('id', String(product.id));
  url.searchParams.set('slug', product.slug || '');
  window.location.href = url.pathname + url.search;
}

// Délégation d'événements : Ajouter au panier et redirection vers les détails (ou clic sur la carte)
container.addEventListener('click', (e) => {
  const addBtn = e.target.closest('.btn-add');
  if (addBtn) {
    const id = parseInt(addBtn.dataset.id, 10);
    if (!isNaN(id)) addToCart(id, 1);
    return;
  }
  const detailsBtn = e.target.closest('.btn-details');
  if (detailsBtn) {
    const id = parseInt(detailsBtn.dataset.id, 10);
    const product = products.find(p => p.id === id);
    if (product) goToDetails(product);
    return;
  }

  // Clic n'importe où sur la carte (à l'exclusion des boutons déjà gérés)
  const card = e.target.closest('.card');
  if (card && container.contains(card)) {
    const id = parseInt(card.dataset.id, 10);
    const product = products.find(p => p.id === id);
    if (product) goToDetails(product);
  }
});

// Délégation d'événements dans le panier
cartEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === 'clear-cart') { clearCart(); return; }
  const id = parseInt(btn.dataset.id, 10);
  if (isNaN(id)) return;
  if (action === 'inc') updateQty(id, 1);
  else if (action === 'dec') updateQty(id, -1);
  else if (action === 'remove') removeFromCart(id);
});