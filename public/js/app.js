const API = '';

// Storefront state
let currentPage = 1;
let currentSearch = '';
let currentCategory = '';
let currentSort = '';
let totalPages = 1;

const productContainer = document.getElementById('product-preview');
const cartCount = document.getElementById('cart-count');


// Display notification
function showToast(message) {
  const toast = document.getElementById('toast');

  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}


// Create an HTML element safely
function createElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;

  return element;
}


// Create search and filter controls
function createCatalogueControls() {
  const controls = document.createElement('div');
  controls.className = 'catalogue-controls';

  controls.innerHTML = `
    <input
      type="search"
      id="product-search"
      placeholder="Search the collection..."
      aria-label="Search products"
    >

    <select id="category-filter" aria-label="Filter by category">
      <option value="">All Categories</option>
    </select>

    <select id="price-sort" aria-label="Sort products by price">
      <option value="">Featured</option>
      <option value="price_asc">Price: Low to High</option>
      <option value="price_desc">Price: High to Low</option>
    </select>
  `;

  productContainer.parentElement.insertBefore(
    controls,
    productContainer
  );

  const searchInput = document.getElementById('product-search');
  const categoryFilter = document.getElementById('category-filter');
  const priceSort = document.getElementById('price-sort');

  let searchTimer;

  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);

    searchTimer = setTimeout(() => {
      currentSearch = searchInput.value.trim();
      currentPage = 1;
      loadProducts();
    }, 350);
  });

  categoryFilter.addEventListener('change', () => {
    currentCategory = categoryFilter.value;
    currentPage = 1;
    loadProducts();
  });

  priceSort.addEventListener('change', () => {
    currentSort = priceSort.value;
    currentPage = 1;
    loadProducts();
  });
}


// Load categories from the database
async function loadCategories() {
  try {
    const response = await fetch(`${API}/api/categories`);

    if (!response.ok) {
      throw new Error('Unable to load categories');
    }

    const data = await response.json();

    const categories = Array.isArray(data)
      ? data
      : data.categories || [];

    const select = document.getElementById('category-filter');

    categories.forEach(category => {
      const option = document.createElement('option');

      option.value = category.slug;
      option.textContent = category.name;

      select.appendChild(option);
    });

  } catch (error) {
    console.error('Category error:', error);
  }
}


// Format price from paise into Indian rupees
function formatPrice(pricePaise) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(pricePaise / 100);
}


// Create an individual product card
function createProductCard(product) {
  const card = createElement('article', 'product-card');

  const link = createElement('a', 'product-image-link');
  link.href = `/product.html?id=${encodeURIComponent(product.id)}`;

  const image = document.createElement('img');

  image.src = product.image_url || '';
  image.alt = product.name;
  image.loading = 'lazy';

  image.addEventListener('error', () => {
    image.src = 'https://placehold.co/600x800/eae2d4/24231f?text=MAISON+ELAN';
  }, { once: true });

  link.appendChild(image);

  const details = createElement('div', 'product-info');

  const name = createElement('h3', '', product.name);
  const price = createElement('p', 'product-price', formatPrice(product.price_paise));

  const stock = createElement(
    'p',
    'product-stock',
    product.stock > 0 ? 'AVAILABLE' : 'OUT OF STOCK'
  );

  details.appendChild(name);
  details.appendChild(price);
  details.appendChild(stock);

  const button = createElement(
    'button',
    'add-to-cart',
    'ADD TO BAG'
  );

  button.type = 'button';
  button.disabled = product.stock <= 0;

  button.addEventListener('click', () => {
    addToCart(product.id, button);
  });

  details.appendChild(button);

  card.appendChild(link);
  card.appendChild(details);

  return card;
}


// Fetch and display products
async function loadProducts() {
  productContainer.innerHTML = '<p class="muted">Loading collection...</p>';

  const params = new URLSearchParams({
    page: currentPage
  });

  if (currentSearch) params.set('search', currentSearch);
  if (currentCategory) params.set('category', currentCategory);
  if (currentSort) params.set('sort', currentSort);

  try {
    const response = await fetch(
      `${API}/api/products?${params.toString()}`
    );

    if (!response.ok) {
      throw new Error('Unable to load products');
    }

    const data = await response.json();

    const products = data.products || [];

    totalPages = data.pagination?.totalPages || 1;

    productContainer.replaceChildren();

    if (products.length === 0) {
      productContainer.appendChild(
        createElement('p', 'muted', 'No products found in this collection.')
      );
    } else {
      products.forEach(product => {
        productContainer.appendChild(
          createProductCard(product)
        );
      });
    }

    updatePagination();

  } catch (error) {
    console.error(error);

    productContainer.replaceChildren(
      createElement(
        'p',
        'muted',
        'Unable to load the collection. Please try again.'
      )
    );
  }
}


// Pagination controls
function updatePagination() {
  let pagination = document.getElementById('pagination');

  if (!pagination) {
    pagination = createElement('div', 'pagination');
    pagination.id = 'pagination';

    productContainer.after(pagination);
  }

  pagination.replaceChildren();

  if (totalPages <= 1) return;

  const previous = createElement('button', '', 'PREVIOUS');
  previous.disabled = currentPage <= 1;

  previous.addEventListener('click', () => {
    currentPage--;
    loadProducts();
  });

  const pageInfo = createElement(
    'span',
    '',
    `PAGE ${currentPage} OF ${totalPages}`
  );

  const next = createElement('button', '', 'NEXT');
  next.disabled = currentPage >= totalPages;

  next.addEventListener('click', () => {
    currentPage++;
    loadProducts();
  });

  pagination.append(previous, pageInfo, next);
}


// Add product to customer cart
async function addToCart(productId, button) {
  const token = localStorage.getItem('token');

  if (!token) {
    showToast('Please log in to add products to your bag.');
    return;
  }

  button.disabled = true;

  try {
    const response = await fetch(`${API}/api/cart`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },

      body: JSON.stringify({
        productId,
        quantity: 1
      })
    });

    const data = await response.json();

    if (response.status === 401) {
      localStorage.removeItem('token');
      showToast('Your session expired. Please log in again.');
      return;
    }

    if (!response.ok) {
      throw new Error(data.message || 'Unable to add product');
    }

    showToast('Added to your shopping bag.');

    await updateCartCount();

  } catch (error) {
    showToast(error.message);
  } finally {
    button.disabled = false;
  }
}


// Update shopping bag counter
async function updateCartCount() {
  const token = localStorage.getItem('token');

  if (!token) {
    cartCount.textContent = '0';
    return;
  }

  try {
    const response = await fetch(`${API}/api/cart`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!response.ok) return;

    const data = await response.json();

    const count = data.items.reduce(
      (total, item) => total + item.quantity,
      0
    );

    cartCount.textContent = count;

  } catch (error) {
    console.error('Cart counter error:', error);
  }
}


// Initialise storefront
async function initialiseStore() {
  createCatalogueControls();

  await Promise.all([
    loadCategories(),
    updateCartCount()
  ]);

  await loadProducts();
}

initialiseStore();