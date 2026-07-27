const STORAGE_KEYS = {
  cart: "packlux-cart",
  products: "packlux-products",
  orders: "packlux-orders",
  customers: "packlux-customers",
  draft: "packlux-order-draft",
};

const baseProducts = [
  {
    id: 1,
    name: "Caixa Premium Delivery 100un",
    price: 180,
    category: "Caixas",
    stock: 48,
    description: "Caixa termoformada para combos, lanches e refeições premium.",
    image:
      "https://images.unsplash.com/photo-1607344645866-009c320c5ab8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 2,
    name: "Copo Personalizado 300ml 200un",
    price: 220,
    category: "Copos",
    stock: 31,
    description:
      "Copo com impressão de alta definição para cafeterias e redes food service.",
    image:
      "https://images.unsplash.com/photo-1514228742587-6b1558fcf93a?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 3,
    name: "Saco Delivery Kraft 500un",
    price: 95,
    category: "Delivery",
    stock: 74,
    description:
      "Saco reforçado para delivery com ótima performance para gordura e calor.",
    image:
      "https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 4,
    name: "Papel Bandeja Personalizado 1.000un",
    price: 130,
    category: "Papéis",
    stock: 18,
    description:
      "Papel de bandeja com impressão sob medida para reforço de branding.",
    image:
      "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=900&q=80",
  },
];

let products = loadState(STORAGE_KEYS.products, baseProducts);
let cart = loadState(STORAGE_KEYS.cart, []);
let orders = loadState(STORAGE_KEYS.orders, []);
let customers = loadState(STORAGE_KEYS.customers, []);

function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveState(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function money(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function showToast(message, tone = "default") {
  let toast = document.getElementById("toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);
  }

  toast.className = `toast ${tone}`;
  toast.textContent = message;
  toast.classList.add("visible");

  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => {
    toast.classList.remove("visible");
  }, 2400);
}

function saveAll() {
  saveState(STORAGE_KEYS.products, products);
  saveState(STORAGE_KEYS.cart, cart);
  saveState(STORAGE_KEYS.orders, orders);
  saveState(STORAGE_KEYS.customers, customers);
}

function getProductById(productId) {
  return products.find((product) => product.id === productId);
}

function getCartItemCount() {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.quantity * item.price, 0);
}

function getOrderStats() {
  const revenue = orders.reduce((sum, order) => sum + order.total, 0);
  const openOrders = orders.filter(
    (order) => order.status !== "Entregue",
  ).length;
  const averageTicket = orders.length ? revenue / orders.length : 0;
  const lowStock = products.filter((product) => product.stock <= 10).length;

  return {
    revenue,
    openOrders,
    averageTicket,
    lowStock,
  };
}

function renderProducts(list = products) {
  const grid = document.getElementById("product-grid");

  if (!grid) return;

  grid.innerHTML = list
    .map((product) => {
      const isOutOfStock = product.stock <= 0;
      const stockTone = product.stock <= 10 ? "low" : "ok";

      return `
        <article class="product-card ${isOutOfStock ? "sold-out" : ""}">
          <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">
          <div class="product-info">
            <div class="product-topline">
              <small>${escapeHtml(product.category)}</small>
              <span class="stock-badge ${stockTone}">${product.stock} em estoque</span>
            </div>
            <h3>${escapeHtml(product.name)}</h3>
            <p>${escapeHtml(product.description)}</p>
            <div class="price-row">
              <strong class="price">${money(product.price)}</strong>
            </div>
            <button class="add-to-cart" onclick="addToCart(${product.id})" ${isOutOfStock ? "disabled" : ""}>
              <i class="fas fa-cart-plus"></i>
              ${isOutOfStock ? "Sem estoque" : "Adicionar ao Carrinho"}
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  updateCatalogSummary();
}

function updateCatalogSummary() {
  const inventorySummary = document.getElementById("inventory-summary");
  const lowStockSummary = document.getElementById("low-stock-summary");

  if (inventorySummary) {
    inventorySummary.textContent = `${products.length} SKUs ativos`;
  }

  if (lowStockSummary) {
    const lowStockCount = products.filter(
      (product) => product.stock <= 10,
    ).length;
    lowStockSummary.textContent = `${lowStockCount} com estoque baixo`;
  }
}

function searchProducts() {
  const input = document.getElementById("search");
  if (!input) return;

  const term = input.value.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    return [product.name, product.category, product.description]
      .join(" ")
      .toLowerCase()
      .includes(term);
  });

  renderProducts(filteredProducts);
}

function toggleCart() {
  const modal = document.getElementById("cart-modal");
  if (!modal) return;

  modal.classList.toggle("active");
  modal.setAttribute(
    "aria-hidden",
    String(!modal.classList.contains("active")),
  );
}

function syncCartWithInventory() {
  cart = cart.filter((item) => {
    const product = getProductById(item.id);
    if (!product || product.stock <= 0) {
      return false;
    }

    item.price = product.price;
    item.name = product.name;
    item.stock = product.stock;
    item.quantity = Math.min(item.quantity, product.stock);
    return item.quantity > 0;
  });
}

function addToCart(productId) {
  const product = getProductById(productId);
  if (!product) return;

  const existingItem = cart.find((item) => item.id === productId);
  const currentQuantity = existingItem ? existingItem.quantity : 0;

  if (currentQuantity >= product.stock) {
    showToast("Estoque insuficiente para aumentar esse item.", "warning");
    return;
  }

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
    });
  }

  saveState(STORAGE_KEYS.cart, cart);
  updateCartUI();
  showToast("Produto adicionado ao carrinho.", "success");
}

function increase(productId) {
  const product = getProductById(productId);
  const item = cart.find((cartItem) => cartItem.id === productId);
  if (!product || !item) return;

  if (item.quantity >= product.stock) {
    showToast("Limite do estoque atingido.", "warning");
    return;
  }

  item.quantity += 1;
  saveState(STORAGE_KEYS.cart, cart);
  updateCartUI();
}

function decrease(productId) {
  const item = cart.find((cartItem) => cartItem.id === productId);
  if (!item) return;

  item.quantity -= 1;
  if (item.quantity <= 0) {
    cart = cart.filter((cartItem) => cartItem.id !== productId);
  }

  saveState(STORAGE_KEYS.cart, cart);
  updateCartUI();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveState(STORAGE_KEYS.cart, cart);
  updateCartUI();
}

function clearCart() {
  cart = [];
  saveState(STORAGE_KEYS.cart, cart);
  updateCartUI();
  showToast("Carrinho limpo.");
}

function updateCartUI() {
  syncCartWithInventory();

  const cartItems = document.getElementById("cart-items");
  const totalPrice = document.getElementById("cart-total-price");
  const totalItems = document.getElementById("cart-total-items");
  const cartCount = document.getElementById("cart-count");

  if (cartItems) {
    if (!cart.length) {
      cartItems.innerHTML =
        '<p class="empty-state">Seu carrinho está vazio.</p>';
    } else {
      cartItems.innerHTML = cart
        .map((item) => {
          const product = getProductById(item.id);
          const subtotal = item.quantity * item.price;
          const stock = product ? product.stock : 0;

          return `
            <div class="cart-item">
              <div>
                <strong>${escapeHtml(item.name)}</strong>
                <p>${money(item.price)} por unidade</p>
                <small>${stock} disponíveis</small>
              </div>
              <div class="cart-item-actions">
                <button type="button" onclick="decrease(${item.id})">-</button>
                <strong>${item.quantity}</strong>
                <button type="button" onclick="increase(${item.id})">+</button>
                <span>${money(subtotal)}</span>
                <button type="button" class="delete-btn" onclick="removeFromCart(${item.id})"><i class="fas fa-trash"></i></button>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  if (totalPrice) {
    totalPrice.textContent = money(getCartTotal());
  }

  if (totalItems) {
    totalItems.textContent = String(getCartItemCount());
  }

  if (cartCount) {
    cartCount.textContent = String(getCartItemCount());
  }

  saveState(STORAGE_KEYS.cart, cart);
}

function getFormData(form) {
  const formData = new FormData(form);
  return Object.fromEntries(formData.entries());
}

function setFeedback(id, message, tone = "default") {
  const target = document.getElementById(id);
  if (!target) return;

  target.textContent = message;
  target.className = `form-feedback ${tone}`;
}

function populateCheckoutFromDraft() {
  const draft = loadState(STORAGE_KEYS.draft, {});
  const quickForm = document.getElementById("quick-order-form");
  const checkoutForm = document.getElementById("checkout-form");

  [quickForm, checkoutForm].forEach((form) => {
    if (!form) return;
    Object.entries(draft).forEach(([key, value]) => {
      const field = form.elements.namedItem(key);
      if (field) {
        field.value = value;
      }
    });
  });
}

function saveOrderDraft(event) {
  event.preventDefault();
  const data = getFormData(event.currentTarget);
  saveState(STORAGE_KEYS.draft, data);
  populateCheckoutFromDraft();
  setFeedback(
    "quick-order-feedback",
    "Dados do pedido salvos para finalizar no carrinho.",
    "success",
  );
  showToast("Dados comerciais salvos.", "success");
}

function ensureCartCanCheckout() {
  if (!cart.length) {
    setFeedback(
      "checkout-feedback",
      "Adicione produtos ao carrinho antes de gerar o pedido.",
      "warning",
    );
    return false;
  }

  for (const item of cart) {
    const product = getProductById(item.id);
    if (!product || item.quantity > product.stock) {
      setFeedback(
        "checkout-feedback",
        `O item ${item.name} está sem saldo suficiente no estoque.`,
        "error",
      );
      return false;
    }
  }

  return true;
}

function createOrder(event) {
  event.preventDefault();

  if (!ensureCartCanCheckout()) {
    return;
  }

  const draft = loadState(STORAGE_KEYS.draft, {});
  const data = {
    ...draft,
    ...getFormData(event.currentTarget),
  };
  const orderItems = cart.map((item) => ({
    ...item,
    subtotal: item.quantity * item.price,
  }));
  const total = getCartTotal();
  const timestamp = new Date();
  const order = {
    id: `PKL-${timestamp.getTime()}`,
    createdAt: timestamp.toISOString(),
    status: "Novo",
    total,
    company: data.company,
    customer: data.customer,
    email: data.email,
    phone: data.phone,
    address: data.address,
    document: data.document || "",
    deadline: data.deadline || "",
    notes: data.notes || "",
    items: orderItems,
  };

  orderItems.forEach((item) => {
    const product = getProductById(item.id);
    if (product) {
      product.stock -= item.quantity;
    }
  });

  orders.unshift(order);
  upsertCustomer(order);
  cart = [];
  saveState(STORAGE_KEYS.draft, data);
  saveAll();

  event.currentTarget.reset();
  populateCheckoutFromDraft();
  renderAll();
  setFeedback(
    "checkout-feedback",
    `Pedido ${order.id} criado com sucesso.`,
    "success",
  );
  showToast(`Pedido ${order.id} registrado.`, "success");
}

function upsertCustomer(order) {
  const existingCustomer = customers.find(
    (customer) => customer.email === order.email,
  );

  if (existingCustomer) {
    existingCustomer.name = order.customer;
    existingCustomer.company = order.company;
    existingCustomer.phone = order.phone;
    existingCustomer.address = order.address;
    existingCustomer.document = order.document;
    existingCustomer.lastOrderId = order.id;
    existingCustomer.lastOrderAt = order.createdAt;
    existingCustomer.totalSpent =
      (existingCustomer.totalSpent || 0) + order.total;
    existingCustomer.orderCount = (existingCustomer.orderCount || 0) + 1;
    existingCustomer.status = order.status;
  } else {
    customers.unshift({
      id: `CRM-${Date.now()}`,
      name: order.customer,
      company: order.company,
      email: order.email,
      phone: order.phone,
      address: order.address,
      document: order.document,
      lastOrderId: order.id,
      lastOrderAt: order.createdAt,
      totalSpent: order.total,
      orderCount: 1,
      status: order.status,
      source: "Pedido do site",
    });
  }
}

function formatDate(value) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

function renderStats() {
  const statsGrid = document.getElementById("stats-grid");
  if (!statsGrid) return;

  const stats = getOrderStats();

  const cards = [
    { label: "Faturamento total", value: money(stats.revenue) },
    { label: "Pedidos em aberto", value: String(stats.openOrders) },
    { label: "Ticket médio", value: money(stats.averageTicket) },
    { label: "Clientes ativos", value: String(customers.length) },
    { label: "SKUs com estoque baixo", value: String(stats.lowStock) },
    { label: "Itens no carrinho", value: String(getCartItemCount()) },
  ];

  statsGrid.innerHTML = cards
    .map(
      (card) => `
        <div class="stat-card">
          <span>${card.label}</span>
          <strong>${card.value}</strong>
        </div>
      `,
    )
    .join("");

  const heroOrders = document.getElementById("hero-orders");
  const heroRevenue = document.getElementById("hero-revenue");
  const heroCustomers = document.getElementById("hero-customers");

  if (heroOrders) heroOrders.textContent = String(orders.length);
  if (heroRevenue) heroRevenue.textContent = money(stats.revenue);
  if (heroCustomers) heroCustomers.textContent = String(customers.length);
}

function renderInventoryTable() {
  const target = document.getElementById("inventory-table");
  if (!target) return;

  target.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>SKU</th>
          <th>Categoria</th>
          <th>Preço</th>
          <th>Estoque</th>
          <th>Ação</th>
        </tr>
      </thead>
      <tbody>
        ${products
          .map(
            (product) => `
              <tr>
                <td>
                  <strong>${escapeHtml(product.name)}</strong>
                  <small>${escapeHtml(product.description)}</small>
                </td>
                <td>${escapeHtml(product.category)}</td>
                <td>${money(product.price)}</td>
                <td>
                  <input type="number" min="0" value="${product.stock}" data-stock-id="${product.id}">
                </td>
                <td>
                  <button type="button" class="ghost-btn solid" onclick="updateStock(${product.id})">Salvar</button>
                </td>
              </tr>
            `,
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function updateStock(productId) {
  const input = document.querySelector(`[data-stock-id="${productId}"]`);
  const product = getProductById(productId);
  if (!input || !product) return;

  product.stock = Math.max(0, Number(input.value) || 0);
  saveState(STORAGE_KEYS.products, products);
  renderAll();
  showToast(`Estoque de ${product.name} atualizado.`, "success");
}

function renderOrdersTable() {
  const target = document.getElementById("orders-table");
  if (!target) return;

  if (!orders.length) {
    target.innerHTML = '<p class="empty-state">Nenhum pedido registrado.</p>';
    return;
  }

  const statusOptions = [
    "Novo",
    "Em produção",
    "Faturado",
    "Enviado",
    "Entregue",
  ];

  target.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Pedido</th>
          <th>Cliente</th>
          <th>Total</th>
          <th>Status</th>
          <th>Itens</th>
        </tr>
      </thead>
      <tbody>
        ${orders
          .map(
            (order) => `
              <tr>
                <td>
                  <strong>${order.id}</strong>
                  <small>${formatDate(order.createdAt)}</small>
                  <small>${escapeHtml(order.deadline || "Prazo não informado")}</small>
                </td>
                <td>
                  <strong>${escapeHtml(order.company)}</strong>
                  <small>${escapeHtml(order.customer)}</small>
                  <small>${escapeHtml(order.document || "Sem CNPJ")}</small>
                </td>
                <td>${money(order.total)}</td>
                <td>
                  <select data-order-status="${order.id}" onchange="updateOrderStatus('${order.id}')">
                    ${statusOptions
                      .map(
                        (status) =>
                          `<option value="${status}" ${order.status === status ? "selected" : ""}>${status}</option>`,
                      )
                      .join("")}
                  </select>
                </td>
                <td>
                  <small>${order.items.map((item) => `${item.quantity}x ${escapeHtml(item.name)}`).join(" | ")}</small>
                </td>
              </tr>
            `,
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function updateOrderStatus(orderId) {
  const select = document.querySelector(`[data-order-status="${orderId}"]`);
  const order = orders.find((entry) => entry.id === orderId);
  if (!select || !order) return;

  order.status = select.value;
  const customer = customers.find((entry) => entry.lastOrderId === orderId);
  if (customer) {
    customer.status = order.status;
  }

  saveAll();
  renderStats();
  renderCustomersTable();
  showToast(`Pedido ${orderId} atualizado para ${order.status}.`, "success");
}

function renderCustomersTable() {
  const target = document.getElementById("customers-table");
  if (!target) return;

  if (!customers.length) {
    target.innerHTML =
      '<p class="empty-state">Nenhum cliente ou lead cadastrado.</p>';
    return;
  }

  target.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Cliente</th>
          <th>Contato</th>
          <th>Relacionamento</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        ${customers
          .map(
            (customer) => `
              <tr>
                <td>
                  <strong>${escapeHtml(customer.company || customer.name)}</strong>
                  <small>${escapeHtml(customer.name)}</small>
                  <small>${escapeHtml(customer.document || "Sem CNPJ")}</small>
                </td>
                <td>
                  <small>${escapeHtml(customer.email)}</small>
                  <small>${escapeHtml(customer.phone || "Sem telefone")}</small>
                </td>
                <td>
                  <strong>${escapeHtml(customer.status || "Lead")}</strong>
                  <small>${customer.lastOrderAt ? formatDate(customer.lastOrderAt) : "Sem pedido"}</small>
                </td>
                <td>
                  <strong>${money(customer.totalSpent || 0)}</strong>
                  <small>${customer.orderCount || 0} pedidos</small>
                </td>
              </tr>
            `,
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function addProduct(event) {
  event.preventDefault();
  const data = getFormData(event.currentTarget);
  const nextId =
    products.reduce((maxId, product) => Math.max(maxId, product.id), 0) + 1;

  products.unshift({
    id: nextId,
    name: data.name,
    category: data.category,
    price: Number(data.price),
    stock: Number(data.stock),
    image:
      data.image ||
      "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=900&q=80",
    description: data.description,
  });

  saveState(STORAGE_KEYS.products, products);
  event.currentTarget.reset();
  renderAll();
  setFeedback(
    "admin-product-feedback",
    "Novo SKU cadastrado com sucesso.",
    "success",
  );
  showToast("SKU cadastrado no estoque.", "success");
}

function addLead(event) {
  event.preventDefault();
  const data = getFormData(event.currentTarget);

  const existingLead = customers.find(
    (customer) => customer.email === data.email,
  );

  if (existingLead) {
    existingLead.name = data.name;
    existingLead.company = existingLead.company || data.name;
    existingLead.source = "Newsletter / CRM";
  } else {
    customers.unshift({
      id: `CRM-${Date.now()}`,
      name: data.name,
      company: data.name,
      email: data.email,
      phone: "",
      address: "",
      lastOrderId: "",
      lastOrderAt: "",
      totalSpent: 0,
      orderCount: 0,
      status: "Lead",
      source: "Newsletter / CRM",
    });
  }

  saveState(STORAGE_KEYS.customers, customers);
  event.currentTarget.reset();
  renderCustomersTable();
  renderStats();
  setFeedback("newsletter-feedback", "Lead adicionado ao CRM.", "success");
  showToast("Lead salvo no CRM.", "success");
}

function checkoutWhatsApp() {
  if (!cart.length) {
    showToast("O carrinho está vazio.", "warning");
    return;
  }

  const form = document.getElementById("checkout-form");
  const data = form ? getFormData(form) : {};
  const lines = [
    "NOVO PEDIDO - PACKLUX",
    `Empresa: ${data.company || "Não informada"}`,
    `Responsável: ${data.customer || "Não informado"}`,
    `WhatsApp: ${data.phone || "Não informado"}`,
    "Itens:",
    ...cart.map(
      (item) =>
        `- ${item.quantity}x ${item.name} (${money(item.quantity * item.price)})`,
    ),
    `Total: ${money(getCartTotal())}`,
    `Observações: ${data.notes || "Sem observações"}`,
  ];

  const url = `https://wa.me/5541995473614?text=${encodeURIComponent(lines.join("\n"))}`;
  window.open(url, "_blank", "noopener");
}

function exportOrdersToWhatsApp() {
  if (!orders.length) {
    showToast("Nenhum pedido para exportar.", "warning");
    return;
  }

  const summary = orders
    .slice(0, 10)
    .map(
      (order) =>
        `${order.id} | ${order.company} | ${order.status} | ${money(order.total)}`,
    )
    .join("\n");

  const url = `https://wa.me/5541995473614?text=${encodeURIComponent(`Resumo ERP PackLux\n${summary}`)}`;
  window.open(url, "_blank", "noopener");
}

function restockAllProducts() {
  products = products.map((product) => ({
    ...product,
    stock: Math.max(product.stock, 25),
  }));
  saveState(STORAGE_KEYS.products, products);
  renderAll();
  showToast("Estoque base reposto.", "success");
}

function clearLeadBoard() {
  customers = customers.filter((customer) => customer.orderCount > 0);
  saveState(STORAGE_KEYS.customers, customers);
  renderCustomersTable();
  renderStats();
  showToast("Leads sem pedidos foram removidos.");
}

function renderAll() {
  renderProducts();
  updateCartUI();
  renderStats();
  renderInventoryTable();
  renderOrdersTable();
  renderCustomersTable();
}

document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("search");
  const quickOrderForm = document.getElementById("quick-order-form");
  const checkoutForm = document.getElementById("checkout-form");
  const adminProductForm = document.getElementById("admin-product-form");
  const newsletterForm = document.getElementById("newsletter-form");

  if (searchInput) {
    searchInput.addEventListener("input", searchProducts);
  }

  if (quickOrderForm) {
    quickOrderForm.addEventListener("submit", saveOrderDraft);
  }

  if (checkoutForm) {
    checkoutForm.addEventListener("submit", createOrder);
  }

  if (adminProductForm) {
    adminProductForm.addEventListener("submit", addProduct);
  }

  if (newsletterForm) {
    newsletterForm.addEventListener("submit", addLead);
  }

  populateCheckoutFromDraft();
  renderAll();
});
