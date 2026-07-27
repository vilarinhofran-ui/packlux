/* ===========================================================
   PACKLUX STORE v2.0
   Carrinho Premium + LocalStorage + Busca + Toast + WhatsApp
   =========================================================== */

//========================
// PRODUTOS
//========================

const products = [
  {
    id: 1,
    name: "Caixas Termoformadas Premium (100un)",
    price: 180,
    category: "Caixas",
    description: "Excelente acabamento premium para delivery e food service.",
    image:
      "https://images.unsplash.com/photo-1607344645866-009c320c5ab8?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    name: "Papel Fundo de Bandeja Personalizado",
    price: 95,
    category: "Papéis",
    description: "Impressão de alta qualidade para fortalecer sua marca.",
    image:
      "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 3,
    name: "Sacos para Batatas e Porções",
    price: 65,
    category: "Delivery",
    description: "Ideal para frituras e porções.",
    image:
      "https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=800&q=80",
  },
];

//========================
// VARIÁVEIS
//========================

let cart = JSON.parse(localStorage.getItem("packlux-cart")) || [];

const money = (value) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);

//========================
// SALVAR CARRINHO
//========================

function saveCart() {
  localStorage.setItem("packlux-cart", JSON.stringify(cart));
}

//========================
// RENDERIZAR PRODUTOS
//========================

function renderProducts(list = products) {
  const grid = document.getElementById("product-grid");

  if (!grid) return;

  grid.innerHTML = list
    .map(
      (product) => `

    <div class="product-card">

        <img src="${product.image}" alt="${product.name}">

        <div class="product-info">

            <small>${product.category}</small>

            <h3>${product.name}</h3>

            <p>${product.description}</p>

            <div class="price">
                ${money(product.price)}
            </div>

            <button class="add-to-cart"
                onclick="addToCart(${product.id})">

                <i class="fas fa-cart-plus"></i>

                Adicionar ao Carrinho

            </button>

        </div>

    </div>

    `,
    )
    .join("");
}

//========================
// BUSCA
//========================

function searchProducts() {
  const input = document.getElementById("search");

  if (!input) return;

  const value = input.value.toLowerCase();

  const filtered = products.filter(
    (product) =>
      product.name.toLowerCase().includes(value) ||
      product.description.toLowerCase().includes(value) ||
      product.category.toLowerCase().includes(value),
  );

  renderProducts(filtered);
}

//========================
// TOAST
//========================

function showToast(message) {
  let toast = document.getElementById("toast");

  if (!toast) {
    toast = document.createElement("div");

    toast.id = "toast";

    toast.style.cssText = `
        position:fixed;
        bottom:30px;
        right:30px;
        background:#0B2545;
        color:white;
        padding:15px 25px;
        border-radius:10px;
        box-shadow:0 10px 30px rgba(0,0,0,.25);
        opacity:0;
        transform:translateY(30px);
        transition:.35s;
        z-index:9999;
        font-weight:600;
        `;

    document.body.appendChild(toast);
  }

  toast.innerHTML = message;

  toast.style.opacity = "1";

  toast.style.transform = "translateY(0)";

  setTimeout(() => {
    toast.style.opacity = "0";

    toast.style.transform = "translateY(30px)";
  }, 2500);
}

//========================
// ABRIR CARRINHO
//========================

function toggleCart() {
  const modal = document.getElementById("cart-modal");
  if (modal) {
    modal.classList.toggle("active");
  }
}

//========================
// ADICIONAR
//========================

function addToCart(id) {
  const product = products.find((p) => p.id === id);
  if (!product) return;

  const existing = cart.find((item) => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      ...product,
      quantity: 1,
    });
  }

  saveCart();

  updateCartUI();

  showToast("✅ Produto adicionado ao carrinho");
}

//========================
// AUMENTAR
//========================

function increase(id) {
  const item = cart.find((i) => i.id === id);

  if (!item) return;

  item.quantity++;

  saveCart();

  updateCartUI();
}

//========================
// DIMINUIR
//========================

function decrease(id) {
  const item = cart.find((i) => i.id === id);

  if (!item) return;

  item.quantity--;

  if (item.quantity <= 0) {
    cart = cart.filter((p) => p.id !== id);
  }

  saveCart();

  updateCartUI();
}

//========================
// REMOVER
//========================

function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);

  saveCart();

  updateCartUI();
}

//========================
// LIMPAR
//========================

function clearCart() {
  if (!confirm("Deseja limpar o carrinho?")) return;

  cart = [];

  saveCart();

  updateCartUI();
}

//========================
// ATUALIZAR UI
//========================

function updateCartUI() {
  const container = document.getElementById("cart-items");

  const totalPrice = document.getElementById("cart-total-price");

  const cartCount = document.getElementById("cart-count");

  if (!container) return;

  let total = 0;

  let quantity = 0;

  if (cart.length === 0) {
    container.innerHTML = `
        <p style="text-align:center;padding:40px;color:#777">
        Seu carrinho está vazio.
        </p>`;
  } else {
    container.innerHTML = cart
      .map((item) => {
        const subtotal = item.quantity * item.price;

        total += subtotal;

        quantity += item.quantity;

        return `

            <div class="cart-item">

                <div style="flex:1">

                    <strong>${item.name}</strong>

                    <div style="margin-top:8px">

                        ${money(item.price)}

                    </div>

                    <div style="display:flex;gap:10px;align-items:center;margin-top:10px;">

                        <button onclick="decrease(${item.id})">−</button>

                        <strong>${item.quantity}</strong>

                        <button onclick="increase(${item.id})">+</button>

                    </div>

                </div>

                <div style="text-align:right">

                    <strong>${money(subtotal)}</strong>

                    <br><br>

                    <button
                        onclick="removeFromCart(${item.id})"
                        style="border:none;background:none;color:red;cursor:pointer">

                        <i class="fas fa-trash"></i>

                    </button>

                </div>

            </div>

            `;
      })
      .join("");
  }

  if (totalPrice) {
    totalPrice.innerHTML = money(total);
  }

  if (cartCount) {
    cartCount.innerHTML = quantity;

    if (typeof cartCount.animate === "function") {
      cartCount.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.3)" },
          { transform: "scale(1)" },
        ],
        {
          duration: 300,
        },
      );
    }
  }
}

//========================
// WHATSAPP
//========================

function checkoutWhatsApp() {
  if (cart.length === 0) {
    alert("Seu carrinho está vazio.");

    return;
  }

  let total = 0;

  let text = "📦 *NOVO PEDIDO - PACKLUX*%0A";

  text += "========================%0A";

  cart.forEach((item) => {
    const subtotal = item.quantity * item.price;

    total += subtotal;

    text += `%0A• ${item.name}`;

    text += `%0AQuantidade: ${item.quantity}`;

    text += `%0AValor: ${money(subtotal)}`;

    text += "%0A";
  });

  text += "========================%0A";

  text += `%0A💰 *TOTAL:* ${money(total)}`;

  text += `%0A%0AGostaria de solicitar um orçamento.`;

  window.open(
    `https://wa.me/5541995473614?text=${encodeURIComponent(text)}`,
    "_blank",
  );
}

//========================
// INICIALIZAÇÃO
//========================

document.addEventListener("DOMContentLoaded", () => {
  renderProducts();

  updateCartUI();

  const search = document.getElementById("search");

  if (search) {
    search.addEventListener("keyup", searchProducts);
  }
});
