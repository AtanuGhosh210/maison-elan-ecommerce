const token = localStorage.getItem('token');

const ordersList = document.getElementById('admin-orders-list');
const ordersMessage = document.getElementById('orders-message');

function formatPrice(paise) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  }).format(paise / 100);
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong.');
  }

  return data;
}

async function loadOrders() {
  ordersMessage.textContent = 'Loading orders...';
  ordersList.innerHTML = '';

  try {
    const data = await apiRequest('/api/admin/orders');

    ordersMessage.textContent = `${data.orders.length} orders found`;

    if (data.orders.length === 0) {
      ordersMessage.textContent = 'No orders have been placed yet.';
      return;
    }

    data.orders.forEach(order => {
      const card = document.createElement('article');
      card.className = 'admin-order-card';

      const heading = document.createElement('h3');
      heading.textContent = `Order #${order.id}`;

      const customer = document.createElement('p');
      customer.textContent = `Customer: ${order.customer_name} (${order.customer_email})`;

      const date = document.createElement('p');
      date.textContent = `Date: ${new Date(order.created_at).toLocaleString('en-IN')}`;

      const items = document.createElement('p');
      items.textContent = `Items: ${order.item_count}`;

      const total = document.createElement('p');
      total.textContent = `Total: ${formatPrice(order.total_paise)}`;

      const payment = document.createElement('p');
      payment.textContent = `Payment: ${order.payment_method}`;

      const address = document.createElement('p');
      address.textContent =
        `Shipping: ${order.shipping_name}, ${order.shipping_address}, ${order.shipping_city}, ${order.shipping_pin}`;

      const status = document.createElement('p');
      status.textContent = `Current Status: ${order.status}`;

      const controls = document.createElement('div');
      controls.className = 'admin-order-controls';

      const select = document.createElement('select');
      select.className = 'admin-status-select';

      const statusOptions = {
        Placed: ['Shipped'],
        Shipped: ['Delivered'],
        Delivered: [],
        Cancelled: []
      };

      const nextStatuses = statusOptions[order.status] || [];

      if (nextStatuses.length === 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = 'No further updates';
        select.appendChild(option);
        select.disabled = true;
      } else {
        nextStatuses.forEach(nextStatus => {
          const option = document.createElement('option');
          option.value = nextStatus;
          option.textContent = nextStatus;
          select.appendChild(option);
        });
      }

      const updateButton = document.createElement('button');
      updateButton.textContent = 'UPDATE STATUS';
      updateButton.className = 'primary-button';
      updateButton.disabled = select.disabled;

      updateButton.addEventListener('click', async () => {
        try {
          await apiRequest(`/api/admin/orders/${order.id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status: select.value })
          });

          await loadOrders();

        } catch (error) {
          alert(error.message);
        }
      });

      controls.append(select, updateButton);

      card.append(
        heading,
        customer,
        date,
        items,
        total,
        payment,
        address,
        status,
        controls
      );

      ordersList.appendChild(card);
    });

  } catch (error) {
    ordersMessage.textContent = error.message;

    if (error.message.toLowerCase().includes('authorised') ||
        error.message.toLowerCase().includes('authentication')) {
      ordersMessage.textContent += ' Please log in with your admin account.';
    }
  }
}

document.getElementById('refresh-orders').addEventListener('click', loadOrders);

if (!token) {
  window.location.href = '/login.html';
} else {
  loadOrders();
}