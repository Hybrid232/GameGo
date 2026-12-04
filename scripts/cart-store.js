// Shared cart code, used by both main.js and cart.js.
//
// The URL remembers WHICH games are in the cart and HOW MANY of each, like:
//   cart.html?cart=3498-2,3328-1   (game id - quantity, split by commas)
// Every link to index.html or cart.html gets the same ?cart= added to it,
// so the cart comes along when you go from page to page.
//
// localStorage only keeps the info about each game (title, picture, price),
// so the cart page can show it without calling the RAWG API again.
const GAMES_KEY = "gamego-games";

// ---------- game info (localStorage) ----------

function getSavedGames() {
  const raw = localStorage.getItem(GAMES_KEY);
  if (raw) {
    return JSON.parse(raw);
  }
  return {};
}

function saveGameInfo(game) {
  const games = getSavedGames();
  games[game.id] = {
    id: game.id,
    title: game.title,
    image: game.image,
    platforms: game.platforms,
    price: game.price,
  };
  localStorage.setItem(GAMES_KEY, JSON.stringify(games));
}

// ---------- which games are in the cart (URL) ----------

// turns "3498-2,3328-1" from the URL into [{ id: 3498, quantity: 2 }, ...]
function readCartFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const cartText = params.get("cart");
  const list = [];

  if (!cartText) {
    return list;
  }

  cartText.split(",").forEach(function (part) {
    const pieces = part.split("-");
    const id = Number(pieces[0]);
    const quantity = Number(pieces[1]) || 1;

    if (id) {
      list.push({ id: id, quantity: Math.max(1, Math.min(10, quantity)) });
    }
  });

  return list;
}

// turns the cart back into "3498-2,3328-1"
function cartToText(cart) {
  return cart.map(function (item) {
    return item.id + "-" + item.quantity;
  }).join(",");
}

// puts ?cart= on a URL, or takes it off when the cart is empty
function setCartParam(url, cartText) {
  if (cartText) {
    url.searchParams.set("cart", cartText);
  } else {
    url.searchParams.delete("cart");
  }
}

// adds the current cart to every link that goes to one of our pages
function updateCartLinks() {
  const cartText = new URLSearchParams(window.location.search).get("cart");

  document.querySelectorAll("a").forEach(function (link) {
    const isOurSite = link.hostname === window.location.hostname;
    const isOurPage = link.pathname.endsWith("index.html") || link.pathname.endsWith("cart.html");

    if (isOurSite && isOurPage) {
      const url = new URL(link.href);
      setCartParam(url, cartText);
      link.href = url;
    }
  });
}

function saveCart(cart) {
  // change the address bar without reloading the page
  const url = new URL(window.location.href);
  setCartParam(url, cartToText(cart));
  history.replaceState(null, "", url);

  updateCartLinks();
  updateCartBadges(cart);
}

// ---------- functions main.js and cart.js use ----------

// the full cart: what the URL says + the saved info for each game
export function getCart() {
  const games = getSavedGames();
  const cart = [];

  readCartFromUrl().forEach(function (item) {
    const info = games[item.id];
    if (info) {
      cart.push({ ...info, quantity: item.quantity });
    }
  });

  return cart;
}

export function cartItemCount(cart = getCart()) {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

// Every ".cart-count" circle (header, floating cart button) shows the same total.
// The circle hides when the cart is empty.
export function updateCartBadges(cart = getCart()) {
  const count = cartItemCount(cart);
  document.querySelectorAll(".cart-count").forEach((el) => {
    el.textContent = count;
    el.hidden = count === 0;
  });
}

export function addToCart(game, quantity = 1) {
  saveGameInfo(game);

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

// when a page first loads, give its links the cart from the URL
updateCartLinks();
