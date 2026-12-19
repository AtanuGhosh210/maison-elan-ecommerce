const confirmation = document.getElementById('order-confirmation');

async function loadConfirmation() {
  const token = localStorage.getItem('token');
  const orderId = new URLSearchParams(location.search).get('id');

  if (!token || !orderId || !/^\d+$/.test(orderId)) {
    confirmation.textContent = 'Order details unavailable.';
    return;
  }

  try {
    const response = await fetch(`/api/orders/${orderId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to retrieve order details.');
    }

    const order = data.order;
    const items = data.items;

    confirmation.replaceChildren();

    // Order heading
    const heading = document.createElement('h2');
    heading.textContent = `ORDER #${order.id}`;

    const success = document.createElement('p');
    success.textContent = 'Your order has been placed successfully.';

    const status = document.createElement('p');
    status.textContent = `Status: ${order.status}`;

    const payment = document.createElement('p');
    payment.textContent = `Payment: ${order.payment_method || 'Cash on Delivery'}`;

    // Purchased items
    const itemsHeading = document.createElement('h3');
    itemsHeading.textContent = 'ORDER SUMMARY';

    const itemsContainer = document.createElement('div');

    items.forEach(item => {
      const row = document.createElement('div');

      const name = document.createElement('p');
      name.textContent = item.product_name;

      const quantity = document.createElement('span');
      quantity.textContent = `Quantity: ${item.quantity}`;

      const price = document.createElement('p');
      price.textContent = `₹${(item.line_total_paise / 100).toLocaleString('en-IN')}`;

      row.append(name, quantity, price);
      itemsContainer.appendChild(row);
    });

    // Total
    const total = document.createElement('h3');
    total.textContent = `TOTAL: ₹${(order.total_paise / 100).toLocaleString('en-IN')}`;

    // Shipping details
    const shippingHeading = document.createElement('h3');
    shippingHeading.textContent = 'DELIVERY DETAILS';

    const shipping = document.createElement('p');
    shipping.textContent =
      `${order.shipping_name} | ${order.shipping_phone} | ` +
      `${order.shipping_address}, ${order.shipping_city} - ${order.shipping_pin}`;

    confirmation.append(
      heading,
      success,
      status,
      payment,
      itemsHeading,
      itemsContainer,
      total,
      shippingHeading,
      shipping
    );

  } catch (error) {
    confirmation.textContent = error.message;
  }
}

loadConfirmation();