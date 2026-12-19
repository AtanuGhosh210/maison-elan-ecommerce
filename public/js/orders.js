const ordersContent = document.getElementById('orders-content');

function formatPrice(paise) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(paise / 100);
}

async function loadOrders() {
  const token = localStorage.getItem('token');

  if (!token) {
    ordersContent.textContent = 'Please log in to view your orders.';
    return;
  }

  try {
    const response = await fetch('/api/orders', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to load orders.');
    }

    displayOrders(data.orders);

  } catch (error) {
    ordersContent.textContent = error.message;
  }
}

function displayOrders(orders) {
  ordersContent.replaceChildren();

  if (!orders || orders.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'You have not placed any orders yet.';
    ordersContent.appendChild(empty);
    return;
  }

  orders.forEach(order => {
    const card = document.createElement('article');
    card.className = 'order-card';

    const heading = document.createElement('div');
    heading.className = 'order-card-heading';

    const orderNumber = document.createElement('h2');
    orderNumber.textContent = `ORDER #${order.id}`;

    const status = document.createElement('span');
    status.className = `order-status ${String(order.status).toLowerCase()}`;
    status.textContent = order.status;

    heading.append(orderNumber, status);

    const date = document.createElement('p');
    date.textContent = `Placed: ${new Date(order.created_at).toLocaleDateString('en-IN')}`;

    const total = document.createElement('p');
    total.textContent = `Total: ${formatPrice(order.total_paise)}`;

    const payment = document.createElement('p');
    payment.textContent = `Payment: ${order.payment_method || 'Cash on Delivery'}`;

    const details = document.createElement('a');
    details.href = `/order-detail.html?id=${order.id}`;
    details.textContent = 'VIEW ORDER DETAILS';

    card.append(heading, date, total, payment, details);
    ordersContent.appendChild(card);
  });
}

loadOrders();