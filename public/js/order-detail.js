const content = document.getElementById('order-detail-content');
const orderNumber = document.getElementById('order-number');

function formatPrice(paise) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(paise / 100);
}

async function loadOrder() {
  const token = localStorage.getItem('token');
  const params = new URLSearchParams(window.location.search);
  const orderId = params.get('id');

  if (!token) {
    content.textContent = 'Please log in to view this order.';
    return;
  }

  if (!orderId) {
    content.textContent = 'Invalid order ID.';
    return;
  }

  try {
    const response = await fetch(`/api/orders/${orderId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to load order.');
    }

    displayOrder(data.order, data.items);

  } catch (error) {
    content.textContent = error.message;
  }
}

function displayOrder(order, items) {
  content.replaceChildren();

  orderNumber.textContent = `ORDER #${order.id}`;

  const status = document.createElement('p');
  status.textContent = `Status: ${order.status}`;

  const productsHeading = document.createElement('h2');
  productsHeading.textContent = 'Items Ordered';

  const productList = document.createElement('div');

  items.forEach(item => {
    const product = document.createElement('div');
    product.className = 'order-detail-item';

    const name = document.createElement('h3');
    name.textContent = item.product_name;

    const quantity = document.createElement('p');
    quantity.textContent = `Quantity: ${item.quantity}`;

    const unitPrice = document.createElement('p');
    unitPrice.textContent = `Unit price: ${formatPrice(item.unit_price_paise)}`;

    const subtotal = document.createElement('p');
    subtotal.textContent = `Subtotal: ${formatPrice(item.line_total_paise)}`;

    product.append(name, quantity, unitPrice, subtotal);
    productList.appendChild(product);
  });

  const total = document.createElement('h2');
  total.textContent = `Order Total: ${formatPrice(order.total_paise)}`;

  const shippingHeading = document.createElement('h2');
  shippingHeading.textContent = 'Shipping Details';

  const shipping = document.createElement('div');

  [
    `Name: ${order.shipping_name}`,
    `Phone: ${order.shipping_phone}`,
    `Address: ${order.shipping_address}`,
    `City: ${order.shipping_city}`,
    `PIN: ${order.shipping_pin}`
  ].forEach(text => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    shipping.appendChild(paragraph);
  });

  const payment = document.createElement('p');
  payment.textContent = `Payment: ${order.payment_method}`;

  content.append(
    status,
    productsHeading,
    productList,
    total,
    shippingHeading,
    shipping,
    payment
  );
}

loadOrder();