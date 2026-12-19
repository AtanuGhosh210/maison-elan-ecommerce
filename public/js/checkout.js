const checkoutForm = document.getElementById('checkout-form');
const checkoutTotal = document.getElementById('checkout-total');
const checkoutMessage = document.getElementById('checkout-message');

const token = localStorage.getItem('token');

function formatPrice(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value / 100);
}

async function loadCheckoutTotal() {
  if (!token) {
    window.location.href = '/login.html';
    return;
  }

  try {
    const response = await fetch('/api/cart', {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await response.json();

    if (!response.ok) throw new Error(data.message || 'Unable to load cart.');

    if (!data.items || data.items.length === 0) {
      checkoutForm.textContent = 'Your shopping bag is empty.';
      return;
    }

    const total = data.grand_total_paise ??
      data.grandTotalPaise ??
      data.total_paise ??
      data.totalPaise;

    checkoutTotal.textContent = `ORDER TOTAL: ${formatPrice(total)}`;

  } catch (error) {
    checkoutMessage.textContent = error.message;
  }
}

checkoutForm.addEventListener('submit', async event => {
  event.preventDefault();

  const form = new FormData(checkoutForm);

  const order = {
    shippingName: form.get('shippingName'),
    shippingPhone: form.get('shippingPhone'),
    shippingAddress: form.get('shippingAddress'),
    shippingCity: form.get('shippingCity'),
    shippingPin: form.get('shippingPin'),
    paymentMethod: 'COD'
  };

  const button = checkoutForm.querySelector('button[type="submit"]');
  button.disabled = true;
  checkoutMessage.textContent = 'Processing your order...';

  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(order)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to place order.');
    }

    window.location.href = `/success.html?id=${data.orderId}`;

  } catch (error) {
    checkoutMessage.textContent = error.message;
    button.disabled = false;
  }
});

loadCheckoutTotal();