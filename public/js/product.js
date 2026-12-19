const productContainer = document.getElementById('product-detail');
const cartCount = document.getElementById('cart-count');

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}

function formatPrice(pricePaise) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(pricePaise / 100);
}

async function updateCartCount() {
  const token = localStorage.getItem('token');

  if (!token) {
    cartCount.textContent = '0';
    return;
  }

  try {
    const response = await fetch('/api/cart', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!response.ok) return;

    const data = await response.json();

    cartCount.textContent = data.items.reduce(
      (total, item) => total + item.quantity,
      0
    );
  } catch (error) {
    console.error('Cart counter error:', error);
  }
}

async function addToCart(productId, quantity, button) {
  const token = localStorage.getItem('token');

  if (!token) {
    showToast('Please log in before adding products to your bag.');
    return;
  }

  button.disabled = true;

  try {
    const response = await fetch('/api/cart', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        productId,
        quantity
      })
    });

    const data = await response.json();

    if (response.status === 401) {
      localStorage.removeItem('token');
      showToast('Your session expired. Please log in again.');
      return;
    }

    if (!response.ok) {
      throw new Error(data.message || 'Unable to add product.');
    }

    showToast('Added to your shopping bag.');
    await updateCartCount();

  } catch (error) {
    showToast(error.message);
  } finally {
    button.disabled = false;
  }
}

function displayProduct(product) {
  productContainer.replaceChildren();

  const imageSection = document.createElement('div');
  imageSection.className = 'product-detail-image';

  const image = document.createElement('img');
  image.src = product.image_url;
  image.alt = product.name;

  image.addEventListener('error', () => {
    image.src = 'https://placehold.co/800x1000/eae2d4/24231f?text=MAISON+ELAN';
  }, { once: true });

  imageSection.appendChild(image);

  const info = document.createElement('div');
  info.className = 'product-detail-info';

  const category = document.createElement('p');
  category.className = 'eyebrow';
  category.textContent = product.category_name || 'MAISON ÉLAN COLLECTION';

  const name = document.createElement('h1');
  name.textContent = product.name;

  const price = document.createElement('p');
  price.className = 'detail-price';
  price.textContent = formatPrice(product.price_paise);

  const description = document.createElement('p');
  description.className = 'detail-description';
  description.textContent = product.description;

  const stock = document.createElement('p');
  stock.className = 'detail-stock';

  const available = product.stock > 0;
  stock.textContent = available
    ? `${product.stock} UNITS AVAILABLE`
    : 'CURRENTLY OUT OF STOCK';

  const quantityLabel = document.createElement('label');
  quantityLabel.textContent = 'QUANTITY';
  quantityLabel.htmlFor = 'product-quantity';

  const quantity = document.createElement('input');
  quantity.type = 'number';
  quantity.id = 'product-quantity';
  quantity.min = '1';
  quantity.max = String(product.stock);
  quantity.value = '1';
  quantity.className = 'quantity-input';
  quantity.disabled = !available;

  const button = document.createElement('button');
  button.className = 'detail-add-button';
  button.textContent = 'ADD TO BAG';
  button.disabled = !available;

  button.addEventListener('click', () => {
    const selectedQuantity = Number(quantity.value);

    if (
      !Number.isInteger(selectedQuantity) ||
      selectedQuantity < 1 ||
      selectedQuantity > product.stock
    ) {
      showToast('Please enter a valid quantity.');
      return;
    }

    addToCart(product.id, selectedQuantity, button);
  });

  info.append(
    category,
    name,
    price,
    description,
    stock,
    quantityLabel,
    quantity,
    button
  );

  productContainer.append(imageSection, info);
}

async function loadProduct() {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');

  if (!productId || !/^\d+$/.test(productId)) {
    productContainer.textContent = 'Invalid product selection.';
    return;
  }

  try {
    const response = await fetch(`/api/products/${productId}`);

    if (!response.ok) {
      throw new Error(
        response.status === 404
          ? 'This product could not be found.'
          : 'Unable to load product details.'
      );
    }

    const data = await response.json();
    const product = data.product || data;

    displayProduct(product);

  } catch (error) {
    productContainer.textContent = error.message;
  }
}

updateCartCount();
loadProduct();