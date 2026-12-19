const message = document.getElementById('admin-message');

function formatPrice(paise) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(paise / 100);
}

async function loadDashboard() {
  const token = localStorage.getItem('token');

  if (!token) {
    message.textContent = 'Please log in as an administrator.';
    return;
  }

  try {
    const response = await fetch('/api/admin/stats', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to load dashboard.');
    }

    document.getElementById('total-products').textContent =
      data.totalProducts;

    document.getElementById('total-orders').textContent =
      data.totalOrders;

    document.getElementById('total-customers').textContent =
      data.totalCustomers;

    document.getElementById('total-sales').textContent =
      formatPrice(data.totalSalesPaise);

  } catch (error) {
    message.textContent = error.message;
  }
}

loadDashboard();