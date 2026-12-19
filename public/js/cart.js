const cartContent = document.getElementById('cart-content');

function price(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value / 100);
}

function getToken() {
  return localStorage.getItem('token');
}

async function loadCart() {
  const token = getToken();

  if (!token) {
    cartContent.textContent = 'Please log in to view your shopping bag.';
    return;
  }

  try {
    const response = await fetch('/api/cart', {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to load cart.');
    }

    displayCart(data);

  } catch (error) {
    cartContent.textContent = error.message;
  }
}

function displayCart(data) {
  cartContent.replaceChildren();

  if (!data.items || data.items.length === 0) {
    const message = document.createElement('p');
    message.textContent = 'Your shopping bag is currently empty.';
    cartContent.appendChild(message);
    return;
  }

  const list = document.createElement('div');
  list.className = 'cart-list';

  data.items.forEach(item => {
    const row = document.createElement('article');
    row.className = 'cart-item';

    // Product image
    const image = document.createElement('img');
    image.src = item.image_url;
    image.alt = item.name;
    image.className = 'cart-product-image';

    // Product name
    const name = document.createElement('h3');
    name.textContent = item.name;

    // Unit price
    const itemPrice = document.createElement('p');
    itemPrice.textContent = `Unit price: ${price(item.price_paise)}`;

    // Quantity
    const quantity = document.createElement('input');
    quantity.type = 'number';
    quantity.min = '1';
    quantity.max = item.stock;
    quantity.value = item.quantity;
    quantity.className = 'cart-quantity';

    // Update button
    const update = document.createElement('button');
    update.textContent = 'UPDATE';
    update.addEventListener('click', () => {
      updateQuantity(item.cart_item_id, quantity.value);
    });

    // Remove button
    const remove = document.createElement('button');
    remove.textContent = 'REMOVE';
    remove.addEventListener('click', () => {
      removeItem(item.cart_item_id);
    });

    // Subtotal
    const total = document.createElement('p');
    total.textContent = `Subtotal: ${price(item.line_total_paise)}`;

    row.append(image, name, itemPrice, quantity, update, remove, total);
    list.appendChild(row);
  });

  // Cart summary
  const summary = document.createElement('div');
  summary.className = 'cart-summary';

  const grandTotal = document.createElement('h2');
  grandTotal.textContent = `TOTAL: ${price(data.totalPaise)}`;

  const checkout = document.createElement('a');
  checkout.href = '/checkout.html';
  checkout.className = 'checkout-button';
  checkout.textContent = 'PROCEED TO CHECKOUT';

  summary.append(grandTotal, checkout);

  cartContent.append(list, summary);
}

// Update quantity
async function updateQuantity(itemId, quantity) {
  try {
    const response = await fetch(`/api/cart/${itemId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({ quantity: Number(quantity) })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Update failed.');
    }

    await loadCart();

  } catch (error) {
    alert(error.message);
  }
}

// Remove item
async function removeItem(itemId) {
  if (!confirm('Remove this item from your bag?')) return;

  try {
    const response = await fetch(`/api/cart/${itemId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${getToken()}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Removal failed.');
    }

    await loadCart();

  } catch (error) {
    alert(error.message);
  }
}

loadCart();