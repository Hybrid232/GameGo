// Cart page script.
import { getCart, removeFromCart, setQuantity, clearCart, updateCartBadges, cartItemCount } from "./cart-store.js";

const cartItemsEl = document.getElementById("cart-items");
const cartEmptyEl = document.getElementById("cart-empty");
const cartPromptEl = document.getElementById("cart-prompt");
const itemTemplate = document.getElementById("cart-item-template");
const summaryCountEl = document.getElementById("summary-count");
const summarySubtotalEl = document.getElementById("summary-subtotal");
const summaryTaxEl = document.getElementById("summary-tax");
const summaryTotalEl = document.getElementById("summary-total");
const checkoutBtn = document.getElementById("checkout-btn");
const clearCartBtn = document.getElementById("clear-cart-btn");

const TAX_RATE = 0.0825; // flat estimated sales tax, since this isn't a real storefront

function formatPrice(value) {
  return `$${value.toFixed(2)}`;
}

function renderCart() {
  const cart = getCart();
  cartItemsEl.innerHTML = "";

  if (!cart.length) {
    cartEmptyEl.hidden = false;
    cartPromptEl.textContent = "Your cart is empty.";
  } else {
    cartEmptyEl.hidden = true;
    const count = cartItemCount(cart);
    cartPromptEl.textContent = `You have ${count} game${count === 1 ? "" : "s"} in your cart.`;
  }

  let subtotal = 0;

  for (const item of cart) {
    const node = itemTemplate.content.cloneNode(true);
    const li = node.querySelector(".cart-item");
    li.dataset.gameId = item.id;

    const image = node.querySelector('[data-field="image"]');
    image.src = item.image || "";
    image.alt = item.title;

    node.querySelector('[data-field="title"]').textContent = item.title;
    node.querySelector('[data-field="platforms"]').textContent = (item.platforms || []).join(", ") || "—";
    node.querySelector('[data-field="price"]').textContent = formatPrice(item.price);

    const qtyInput = node.querySelector('[data-field="quantity"]');
    qtyInput.value = item.quantity;
    qtyInput.addEventListener("change", () => {
      const value = parseInt(qtyInput.value, 10) || 1;
      setQuantity(item.id, value);
      renderCart();
    });

    const itemSubtotal = item.price * item.quantity;
    subtotal += itemSubtotal;
    node.querySelector('[data-field="subtotal"]').textContent = formatPrice(itemSubtotal);

    node.querySelector('[data-action="remove"]').addEventListener("click", () => {
      removeFromCart(item.id);
      renderCart();
    });

    cartItemsEl.appendChild(node);
  }

  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  summaryCountEl.textContent = cartItemCount(cart);
  summarySubtotalEl.textContent = formatPrice(subtotal);
  summaryTaxEl.textContent = formatPrice(tax);
  summaryTotalEl.textContent = formatPrice(total);

  checkoutBtn.disabled = cart.length === 0;
}

clearCartBtn.addEventListener("click", () => {
  clearCart();
  renderCart();
});

checkoutBtn.addEventListener("click", () => {
  if (!getCart().length) return;
  clearCart();
  renderCart(); // also resets the prompt to "Your cart is empty.", so override it after
  cartPromptEl.textContent = "Thanks for your order! Your cart has been cleared.";
});

updateCartBadges();
renderCart();
