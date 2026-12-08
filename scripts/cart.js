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

// ---------- Payment info (demo only, saved to localStorage) ----------
// NOTE: GameGo is not a real store. This is plain-text storage for a school
// project, so the page tells users never to enter real card details.
const PAYMENT_KEY = "gamego-payment";
const paymentForm = document.getElementById("payment-form");
const paymentStatusEl = document.getElementById("payment-status");
const clearPaymentBtn = document.getElementById("clear-payment-btn");
const cardNumberInput = document.getElementById("card-number");
const cardExpiryInput = document.getElementById("card-expiry");

function setPaymentStatus(message, isError = false) {
  paymentStatusEl.textContent = message;
  paymentStatusEl.classList.toggle("error", isError);
}

function loadPayment() {
  const saved = JSON.parse(localStorage.getItem(PAYMENT_KEY) || "{}");
  for (const [name, value] of Object.entries(saved)) {
    const field = paymentForm.elements[name];
    if (field) field.value = value;
  }
  if (Object.keys(saved).length) setPaymentStatus("Saved payment info loaded.");
}

function savePayment() {
  const data = Object.fromEntries(new FormData(paymentForm));
  localStorage.setItem(PAYMENT_KEY, JSON.stringify(data));
  setPaymentStatus("Payment info saved to this browser.");
}

// "4242424242424242" -> "4242 4242 4242 4242"
cardNumberInput.addEventListener("input", () => {
  const digits = cardNumberInput.value.replace(/\D/g, "").slice(0, 16);
  cardNumberInput.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
});

// "1229" -> "12/29"
cardExpiryInput.addEventListener("input", (event) => {
  const digits = cardExpiryInput.value.replace(/\D/g, "").slice(0, 4);
  const deleting = event.inputType && event.inputType.startsWith("delete");
  cardExpiryInput.value = digits.length > 2 || (digits.length === 2 && !deleting)
    ? `${digits.slice(0, 2)}/${digits.slice(2)}`
    : digits;
});

// runs after the formatters above, so the formatted value is what gets saved
paymentForm.addEventListener("input", savePayment);
paymentForm.addEventListener("submit", (event) => event.preventDefault());

clearPaymentBtn.addEventListener("click", () => {
  paymentForm.reset();
  localStorage.removeItem(PAYMENT_KEY);
  setPaymentStatus("Payment info cleared.");
});

loadPayment();

clearCartBtn.addEventListener("click", () => {
  clearCart();
  renderCart();
});

checkoutBtn.addEventListener("click", () => {
  if (!getCart().length) return;
  if (!paymentForm.checkValidity()) {
    paymentForm.reportValidity();
    setPaymentStatus("Please fill in all payment fields before checking out.", true);
    return;
  }
  clearCart();
  renderCart(); // also resets the prompt to "Your cart is empty.", so override it after
  cartPromptEl.textContent = "Thanks for your order! Your cart has been cleared.";
});

updateCartBadges();
renderCart();
