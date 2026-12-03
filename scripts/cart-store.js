// Shared cart storage (localStorage), used by both main.js and cart.js.
const CART_KEY = "gamego-cart";

export function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadges(cart);
}

export function cartItemCount(cart = getCart()) {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

// Every ".cart-count" badge (header, floating cart button) shows the same total.
export function updateCartBadges(cart = getCart()) {
  const count = cartItemCount(cart);
  document.querySelectorAll(".cart-count").forEach((el) => {
    el.textContent = count;
  });
}

export function addToCart(game, quantity = 1) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === game.id);

  if (existing) {
    existing.quantity = Math.min(10, existing.quantity + quantity);
  } else {
    cart.push({
      id: game.id,
      title: game.title,
      image: game.image,
      platforms: game.platforms,
      price: game.price,
      quantity: Math.min(10, quantity),
    });
  }

  saveCart(cart);
}

export function removeFromCart(gameId) {
  saveCart(getCart().filter((item) => item.id !== gameId));
}

export function setQuantity(gameId, quantity) {
  const cart = getCart();
  const item = cart.find((item) => item.id === gameId);
  if (!item) return;
  item.quantity = Math.max(1, Math.min(10, quantity));
  saveCart(cart);
}

export function clearCart() {
  saveCart([]);
}
