const grid = document.getElementById("productGrid");
const statusEl = document.getElementById("status");
const cart = new Map();
let productsById = new Map();

async function loadProducts() {
  statusEl.textContent = "Chargement des produits depuis DummyJSON...";
  grid.innerHTML = "";
  const category = document.getElementById("categorySelect").value;
  const q = document.getElementById("searchInput").value.trim();
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q) params.set("q", q);
  try {
    const response = await fetch(`/api/products?${params.toString()}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Erreur API");
    productsById = new Map(data.products.map(p => [p.id, p]));
    statusEl.textContent = `${data.products.length} article(s) chargé(s) depuis l'API.`;
    if (!data.products.length) {
      grid.innerHTML = "<p>Aucun produit trouvé. Essaie une autre recherche.</p>";
      return;
    }
    grid.innerHTML = data.products.map(p => `
      <article class="product-card">
        <img class="product-image" src="${escapeHtml(p.thumbnail || (p.images||[])[0] || '')}" alt="${escapeHtml(p.title)}" loading="lazy">
        <div class="product-info">
          <div class="product-category">${escapeHtml((p.category || '').replaceAll('-', ' '))}</div>
          <div class="product-title">${escapeHtml(p.title)}</div>
          <div class="product-price">$${Number(p.price).toFixed(2)}</div>
          <button class="add-button" data-add="${p.id}">AJOUTER AU PANIER</button>
        </div>
      </article>`).join("");
  } catch (error) {
    statusEl.textContent = error.message + " — vérifie ta connexion puis recharge.";
  }
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function addToCart(id) {
  const p = productsById.get(Number(id));
  if (!p) return;
  const current = cart.get(p.id);
  cart.set(p.id, {product:p, quantity:current ? current.quantity + 1 : 1});
  renderCart();
}
function renderCart() {
  const entries = [...cart.values()];
  document.getElementById("cartCount").textContent = entries.reduce((s,x)=>s+x.quantity,0);
  document.getElementById("cartTotal").textContent = "$" + entries.reduce((s,x)=>s+x.product.price*x.quantity,0).toFixed(2);
  document.getElementById("cartItems").innerHTML = entries.length ? entries.map(({product:p,quantity}) => `
    <div class="cart-row">
      <img src="${escapeHtml(p.thumbnail || '')}" alt="">
      <div><strong>${escapeHtml(p.title)}</strong><small>$${Number(p.price).toFixed(2)}</small>
      <div class="qty"><button data-qty="${p.id}" data-delta="-1">−</button><span>${quantity}</span><button data-qty="${p.id}" data-delta="1">+</button></div></div>
      <button class="x-button" data-remove="${p.id}" aria-label="Supprimer">×</button>
    </div>`).join("") : "<p class='muted'>Ton panier est vide.</p>";
}
function openCart(open) {
  document.getElementById("cartPanel").classList.toggle("open",open);
  document.getElementById("overlay").classList.toggle("show",open);
}
grid.addEventListener("click", e => {
  const button = e.target.closest("[data-add]");
  if (button) addToCart(button.dataset.add);
});
document.getElementById("cartItems").addEventListener("click", e => {
  const remove = e.target.closest("[data-remove]");
  const qty = e.target.closest("[data-qty]");
  if (remove) cart.delete(Number(remove.dataset.remove));
  if (qty) {
    const id = Number(qty.dataset.qty), entry = cart.get(id);
    if (entry) { entry.quantity += Number(qty.dataset.delta); if (entry.quantity <= 0) cart.delete(id); }
  }
  renderCart();
});
document.getElementById("cartOpen").onclick = () => openCart(true);
document.getElementById("cartClose").onclick = () => openCart(false);
document.getElementById("overlay").onclick = () => openCart(false);
document.getElementById("searchButton").onclick = loadProducts;
document.getElementById("categorySelect").onchange = loadProducts;
document.getElementById("searchInput").addEventListener("keydown", e => { if(e.key==="Enter") loadProducts(); });
document.getElementById("checkoutOpen").onclick = () => {
  if (!cart.size) { alert("Ton panier est vide."); return; }
  openCart(false);
  document.getElementById("checkoutModal").classList.add("show");
};
document.getElementById("checkoutClose").onclick = () => document.getElementById("checkoutModal").classList.remove("show");
document.getElementById("checkoutForm").addEventListener("submit", async e => {
  e.preventDefault();
  const form = new FormData(e.target);
  const payload = {
    name: form.get("name"), email: form.get("email"),
    payment_method: form.get("payment_method"),
    items: [...cart.values()].map(x => ({id:x.product.id, quantity:x.quantity}))
  };
  const message = document.getElementById("checkoutMessage");
  message.textContent = "Traitement de la commande...";
  try {
    const response = await fetch("/checkout", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Commande impossible");
    message.textContent = `${data.message} Numéro : #${data.order_id} — Total : $${data.total.toFixed(2)} ${data.currency}.`;
    cart.clear(); renderCart(); e.target.reset();
  } catch(err) { message.textContent = err.message; }
});
loadProducts();
