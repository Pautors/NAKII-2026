"use strict";

const products = [
  {
    id: "audifonos-nube",
    name: "Audífonos Nube",
    category: "Tecnología",
    price: 129900,
    oldPrice: 159900,
    image: "imagenes/audifonos.svg",
    badge: "MÁS VENDIDO",
    rating: "4.9",
    reviews: 28,
    description: "Tu música, tus podcasts y tus momentos favoritos con sonido envolvente y conexión inalámbrica. Ligeros, cómodos y listos para acompañarte todo el día."
  },
  {
    id: "camiseta-esencial",
    name: "Camiseta Esencial",
    category: "Moda",
    price: 74900,
    image: "imagenes/camiseta.svg",
    badge: "NUEVO",
    rating: "4.8",
    reviews: 16,
    description: "Una camiseta suave y versátil que combina con todo. Su corte relajado y su tono atemporal la hacen perfecta para cualquier plan."
  },
  {
    id: "lampara-atardecer",
    name: "Lámpara Atardecer",
    category: "Hogar",
    price: 114900,
    image: "imagenes/lampara.svg",
    badge: "FAVORITO",
    rating: "4.9",
    reviews: 21,
    description: "Luz cálida y diseño sencillo para crear ese rincón acogedor que tanto te gusta. Un pequeño detalle que transforma cualquier espacio."
  },
  {
    id: "bolso-paseo",
    name: "Bolso de Paseo",
    category: "Accesorios",
    price: 89900,
    image: "imagenes/bolso.svg",
    badge: "",
    rating: "4.7",
    reviews: 12,
    description: "Práctico, liviano y con espacio para tus esenciales. Un compañero fácil de llevar desde la mañana hasta el final del día."
  },
  {
    id: "termo-pausa",
    name: "Termo Pausa",
    category: "Bienestar",
    price: 59900,
    image: "imagenes/termo.svg",
    badge: "IDEAL PARA TI",
    rating: "4.8",
    reviews: 19,
    description: "Mantén tu bebida favorita a mano en casa, en la oficina o de camino a tu próxima aventura. Bonito por fuera y práctico por dentro."
  },
  {
    id: "reloj-momento",
    name: "Reloj Momento",
    category: "Accesorios",
    price: 139900,
    oldPrice: 169900,
    image: "imagenes/reloj.svg",
    badge: "−18%",
    rating: "4.9",
    reviews: 14,
    description: "Un diseño limpio con detalles delicados para acompañarte todos los días. Un accesorio clásico que siempre encuentra su momento."
  },
  {
    id: "audifonos-ritmo",
    name: "Audífonos Ritmo",
    category: "Tecnología",
    price: 94900,
    image: "imagenes/audifonos.svg",
    badge: "",
    rating: "4.7",
    reviews: 9,
    description: "Disfruta tus canciones favoritas con libertad inalámbrica y un ajuste cómodo. El toque de color que alegra cualquier lista de reproducción."
  },
  {
    id: "bolso-mini-dia",
    name: "Bolso Mini Día",
    category: "Moda",
    price: 79900,
    image: "imagenes/bolso.svg",
    badge: "",
    rating: "4.8",
    reviews: 11,
    description: "Un bolso compacto para esos días en los que solo quieres llevar lo esencial. Su estilo minimalista va contigo a todas partes."
  }
];

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0
});
const productGrid = document.querySelector("#productGrid");
const emptyState = document.querySelector("#emptyState");
const cartDrawer = document.querySelector("#cartDrawer");
const drawerBackdrop = document.querySelector("#drawerBackdrop");
const toast = document.querySelector("#toast");
const menuToggle = document.querySelector("#menuToggle");
const mainNav = document.querySelector("#mainNav");
const productDialog = document.querySelector("#productDialog");
const checkoutSection = document.querySelector("#checkoutSection");
const checkoutForm = document.querySelector("#checkoutForm");
const demoCardFields = document.querySelector("#demoCardFields");

let activeCategory = "Todos";
let toastTimeout;
let cart = loadCart();
const accounts = new Map();
const favorites = new Set();

function formatPrice(value) {
  return currency.format(value);
}

function getCartTotal(items = cart) {
  return items.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[character]);
}

function loadCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem("nakii-cart") || "[]");
    if (!Array.isArray(savedCart)) return [];
    return savedCart.reduce((items, item) => {
      const product = products.find((entry) => entry.id === item.id);
      const quantity = Number(item.quantity);
      if (product && Number.isInteger(quantity) && quantity > 0) {
        items.push({ id: product.id, quantity: Math.min(quantity, 99) });
      }
      return items;
    }, []);
  } catch (error) {
    console.error("No se pudo recuperar el carrito guardado.", error);
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem("nakii-cart", JSON.stringify(cart));
  } catch (error) {
    console.error("No se pudo guardar el carrito.", error);
    showToast("No pudimos guardar tu carrito en este navegador.");
  }
}

function renderProducts() {
  const searchTerm = document.querySelector("#productSearch").value.trim().toLocaleLowerCase("es");
  const visibleProducts = products.filter((product) => {
    const matchesCategory = activeCategory === "Todos" || product.category === activeCategory;
    const searchableText = `${product.name} ${product.category}`.toLocaleLowerCase("es");
    return matchesCategory && searchableText.includes(searchTerm);
  });

  productGrid.innerHTML = visibleProducts.map((product) => `
    <article class="product-card">
      <div class="product-image">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
        <button class="favorite-button${favorites.has(product.id) ? " is-favorite" : ""}" data-favorite="${product.id}" aria-label="${favorites.has(product.id) ? "Quitar de" : "Agregar a"} favoritos" aria-pressed="${favorites.has(product.id)}">♡</button>
        <img src="${product.image}" alt="${product.name}" loading="lazy">
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <div class="product-rating"><span aria-label="${product.rating} de 5 estrellas">★ ${product.rating}</span><small>(${product.reviews} reseñas)</small></div>
        <div class="product-bottom">
          <div class="product-price">${formatPrice(product.price)}${product.oldPrice ? `<span class="product-price-old">${formatPrice(product.oldPrice)}</span>` : ""}</div>
          <button class="product-add" data-add="${product.id}" aria-label="Agregar ${product.name} al carrito">+</button>
        </div>
        <a class="product-details-link" href="#productos" data-details="${product.id}">Ver detalles del producto ↗</a>
      </div>
    </article>
  `).join("");
  emptyState.hidden = visibleProducts.length > 0;
  productGrid.hidden = visibleProducts.length === 0;
}

function renderCart() {
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const itemTotal = getCartTotal();

  document.querySelector("#cartCount").textContent = String(itemCount);
  document.querySelector("#drawerCount").textContent = `(${itemCount})`;
  document.querySelector("#cartSubtotal").textContent = formatPrice(itemTotal);
  document.querySelector("#cartItems").innerHTML = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    if (!product) return "";
    return `
      <article class="cart-item">
        <div class="cart-item-image"><img src="${product.image}" alt=""></div>
        <div class="cart-item-info">
          <strong>${product.name}</strong><small>${product.category}</small>
          <div class="cart-item-price">${formatPrice(product.price * item.quantity)}</div>
          <div class="quantity-control" aria-label="Cantidad de ${product.name}">
            <button data-quantity="${product.id}" data-change="-1" aria-label="Reducir cantidad">−</button>
            <span>${item.quantity}</span>
            <button data-quantity="${product.id}" data-change="1" aria-label="Aumentar cantidad">+</button>
          </div>
        </div>
        <button class="cart-item-remove" data-remove="${product.id}" aria-label="Eliminar ${product.name} del carrito">×</button>
      </article>
    `;
  }).join("");

  const empty = cart.length === 0;
  document.querySelector("#cartEmpty").classList.toggle("visible", empty);
  document.querySelector("#cartSummary").classList.toggle("hidden", empty);
}

function renderCheckoutSummary() {
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  document.querySelector("#checkoutItemCount").textContent = `${itemCount} ${itemCount === 1 ? "producto" : "productos"}`;
  document.querySelector("#checkoutTotal").textContent = formatPrice(getCartTotal());
  document.querySelector("#checkoutItems").innerHTML = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    if (!product) return "";
    return `
      <article class="checkout-item">
        <div class="checkout-item-image"><img src="${product.image}" alt=""></div>
        <div class="checkout-item-copy"><strong>${product.name}</strong><small>${formatPrice(product.price)} · Cantidad: ${item.quantity}</small></div>
        <strong class="checkout-item-total">${formatPrice(product.price * item.quantity)}</strong>
      </article>
    `;
  }).join("");
}

function openCheckout() {
  if (!cart.length) return;
  renderCheckoutSummary();
  checkoutSection.hidden = false;
  document.body.classList.add("checkout-active");
  closeCart();
  document.querySelector("#checkoutTitle").focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function closeCheckout() {
  checkoutSection.hidden = true;
  document.body.classList.remove("checkout-active");
  openCart();
}

function updatePaymentFields() {
  const isCardPayment = checkoutForm.elements.metodoPago.value === "tarjeta";
  demoCardFields.hidden = !isCardPayment;
  demoCardFields.querySelectorAll("input").forEach((input) => {
    input.disabled = !isCardPayment;
    input.required = isCardPayment;
    input.setCustomValidity("");
  });
}

function completeOrder(event) {
  event.preventDefault();
  checkoutForm.querySelectorAll("input[required]:not([type=radio])").forEach((input) => {
    input.setCustomValidity(input.value.trim() ? "" : "Completa este campo.");
  });
  if (!checkoutForm.checkValidity()) {
    checkoutForm.reportValidity();
    return;
  }

  const formData = new FormData(checkoutForm);
  const customer = Object.fromEntries(
    ["nombres", "apellidos", "correo", "telefono", "ciudad", "barrio", "direccion"]
      .map((field) => [field, String(formData.get(field)).trim()])
  );
  const paymentLabels = {
    "contra-entrega": "Pago contra entrega",
    transferencia: "Transferencia bancaria (simulación)",
    tarjeta: "Tarjeta de prueba (simulación)"
  };
  const order = {
    number: `NK-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
    items: cart.map((item) => ({ ...item })),
    total: getCartTotal(),
    customer,
    payment: paymentLabels[formData.get("metodoPago")]
  };
  renderOrderConfirmation(order);
  cart = [];
  saveCart();
  renderCart();
  checkoutForm.reset();
  updatePaymentFields();
  document.querySelector("#checkoutLayout").hidden = true;
  document.querySelector("#checkoutBack").hidden = true;
  document.querySelector("#orderConfirmation").hidden = false;
  document.querySelector("#confirmationTitle").focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderOrderConfirmation(order) {
  const fullName = `${order.customer.nombres} ${order.customer.apellidos}`.trim();
  document.querySelector("#confirmationMessage").textContent = `Gracias, ${fullName}. Preparamos el resumen de tu pedido de demostración.`;
  document.querySelector("#confirmationOrderNumber").textContent = order.number;
  document.querySelector("#confirmationItems").innerHTML = order.items.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    if (!product) return "";
    return `<p class="confirmation-item"><span>${escapeHtml(product.name)} × ${item.quantity}</span><strong>${formatPrice(product.price * item.quantity)}</strong></p>`;
  }).join("");
  document.querySelector("#confirmationTotal").textContent = formatPrice(order.total);
  document.querySelector("#confirmationDelivery").textContent = `${fullName}\n${order.customer.direccion}, ${order.customer.barrio}, ${order.customer.ciudad}`;
  document.querySelector("#confirmationContact").textContent = `${order.customer.correo} · ${order.customer.telefono}`;
  document.querySelector("#confirmationPayment").textContent = `Método elegido: ${order.payment}`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 2800);
}

function addToCart(productId) {
  const product = products.find((entry) => entry.id === productId);
  if (!product) return;
  const cartItem = cart.find((entry) => entry.id === productId);
  if (cartItem) {
    cartItem.quantity = Math.min(cartItem.quantity + 1, 99);
  } else {
    cart.push({ id: productId, quantity: 1 });
  }
  saveCart();
  renderCart();
  showToast(`${product.name} se agregó a tu carrito.`);
}

function changeQuantity(productId, change) {
  const cartItem = cart.find((item) => item.id === productId);
  if (!cartItem) return;
  cartItem.quantity += change;
  if (cartItem.quantity <= 0) {
    cart = cart.filter((item) => item.id !== productId);
  }
  saveCart();
  renderCart();
}

function openCart() {
  cartDrawer.classList.add("open");
  drawerBackdrop.classList.add("visible");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("drawer-open");
  document.querySelector("#cartClose").focus();
}

function closeCart() {
  cartDrawer.classList.remove("open");
  drawerBackdrop.classList.remove("visible");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("drawer-open");
  document.querySelector("#cartOpen").focus();
}

function openProductDetails(productId) {
  const product = products.find((entry) => entry.id === productId);
  if (!product) return;
  document.querySelector("#dialogContent").innerHTML = `
    <div class="dialog-product">
      <div class="dialog-product-image"><img src="${product.image}" alt="${product.name}"></div>
      <div class="dialog-product-copy">
        <span class="product-category">${product.category}</span>
        <h2>${product.name}</h2>
        <div class="product-rating"><span>★ ${product.rating}</span><small>(${product.reviews} reseñas)</small></div>
        <p>${product.description}</p>
        <div class="product-price">${formatPrice(product.price)}${product.oldPrice ? `<span class="product-price-old">${formatPrice(product.oldPrice)}</span>` : ""}</div>
        <button class="button button-dark" data-add="${product.id}">Agregar al carrito <span>↗</span></button>
      </div>
    </div>
  `;
  productDialog.showModal();
}

productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    addToCart(addButton.dataset.add);
    return;
  }

  const detailsLink = event.target.closest("[data-details]");
  if (detailsLink) {
    event.preventDefault();
    openProductDetails(detailsLink.dataset.details);
    return;
  }

  const favoriteButton = event.target.closest("[data-favorite]");
  if (favoriteButton) {
    const productId = favoriteButton.dataset.favorite;
    if (favorites.has(productId)) favorites.delete(productId);
    else favorites.add(productId);
    renderProducts();
    showToast(favorites.has(productId) ? "Guardado entre tus favoritos." : "Quitado de tus favoritos.");
  }
});

document.querySelector("#cartItems").addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  if (quantityButton) {
    changeQuantity(quantityButton.dataset.quantity, Number(quantityButton.dataset.change));
    return;
  }
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    const product = products.find((entry) => entry.id === removeButton.dataset.remove);
    cart = cart.filter((item) => item.id !== removeButton.dataset.remove);
    saveCart();
    renderCart();
    if (product) showToast(`${product.name} se quitó del carrito.`);
  }
});

document.querySelectorAll(".filter-chip").forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.filter;
    document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("active", chip === button));
    renderProducts();
  });
});

document.querySelectorAll(".category-card").forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("active", chip.dataset.filter === activeCategory));
    renderProducts();
    document.querySelector("#productos").scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelector("#productSearch").addEventListener("input", renderProducts);
document.querySelector("#clearSearch").addEventListener("click", () => {
  document.querySelector("#productSearch").value = "";
  activeCategory = "Todos";
  document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("active", chip.dataset.filter === "Todos"));
  renderProducts();
  document.querySelector("#productSearch").focus();
});

document.querySelector("#cartOpen").addEventListener("click", openCart);
document.querySelector("#cartClose").addEventListener("click", closeCart);
drawerBackdrop.addEventListener("click", closeCart);
document.querySelector("#continueShopping").addEventListener("click", () => {
  closeCart();
  document.querySelector("#productos").scrollIntoView({ behavior: "smooth" });
});
document.querySelector("#checkoutButton").addEventListener("click", openCheckout);
document.querySelector("#checkoutBack").addEventListener("click", closeCheckout);
checkoutForm.addEventListener("change", (event) => {
  if (event.target.name === "metodoPago") updatePaymentFields();
});
checkoutForm.addEventListener("input", (event) => {
  if (event.target.matches("input[required]")) {
    event.target.setCustomValidity(event.target.value.trim() ? "" : "Completa este campo.");
  }
});
checkoutForm.addEventListener("submit", completeOrder);
document.querySelector("#continueAfterOrder").addEventListener("click", () => {
  document.body.classList.remove("checkout-active");
  checkoutSection.hidden = true;
  document.querySelector("#orderConfirmation").hidden = true;
  document.querySelector("#checkoutLayout").hidden = false;
  document.querySelector("#checkoutBack").hidden = false;
  document.querySelector("#productos").scrollIntoView({ behavior: "smooth" });
});

document.querySelector("#dialogClose").addEventListener("click", () => productDialog.close());
productDialog.addEventListener("click", (event) => {
  if (event.target === productDialog) productDialog.close();
});
document.querySelector("#dialogContent").addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    addToCart(addButton.dataset.add);
    productDialog.close();
  }
});

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  mainNav.classList.toggle("open", !isExpanded);
  menuToggle.setAttribute("aria-label", isExpanded ? "Abrir menú de navegación" : "Cerrar menú de navegación");
});
mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú de navegación");
  }
});

document.querySelector("#registerForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const feedback = document.querySelector("#registerFeedback");
  const formData = new FormData(form);
  const email = String(formData.get("correo")).trim().toLocaleLowerCase("es");
  if (accounts.has(email)) {
    feedback.textContent = "Este correo ya está registrado en esta sesión. Puedes iniciar sesión.";
    feedback.classList.add("error");
    return;
  }
  accounts.set(email, {
    password: String(formData.get("contrasena")),
    name: String(formData.get("nombres")).trim()
  });
  feedback.textContent = `¡Listo, ${String(formData.get("nombres")).trim()}! Tu cuenta de demostración ya está creada.`;
  feedback.classList.remove("error");
  form.reset();
  showToast("¡Bienvenido a la comunidad NAKII!");
});

document.querySelector("#loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const email = String(formData.get("correo")).trim().toLocaleLowerCase("es");
  const password = String(formData.get("contrasena"));
  const feedback = document.querySelector("#loginFeedback");
  const account = accounts.get(email);

  if (!account || account.password !== password) {
    feedback.textContent = "No encontramos una cuenta activa con esos datos. Regístrate para probar la demo.";
    feedback.classList.add("error");
    return;
  }

  feedback.textContent = `¡Hola, ${account.name}! Iniciaste sesión correctamente.`;
  feedback.classList.remove("error");
  event.currentTarget.reset();
  showToast("¡Qué bueno verte de nuevo!");
});

document.querySelector("#newsletterForm").addEventListener("submit", (event) => {
  event.preventDefault();
  document.querySelector("#newsletterFeedback").textContent = "¡Gracias por sumarte! (Suscripción de demostración)";
  event.currentTarget.reset();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("open")) closeCart();
});

renderProducts();
renderCart();
