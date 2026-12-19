const token = localStorage.getItem('token');

const productForm = document.getElementById('product-form');
const productMessage = document.getElementById('product-message');
const productsList = document.getElementById('admin-products-list');
const productsMessage = document.getElementById('products-message');
const categorySelect = document.getElementById('product-category');

let categories = [];

function formatPrice(paise) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(paise / 100);
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {})
    }
  });

  const data = await response.json();

  if (response.status === 401 || response.status === 403) {
    throw new Error(data.message || 'You are not authorised to access this page.');
  }

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong.');
  }

  return data;
}

async function loadCategories() {
  try {
    const data = await apiRequest('/api/categories');

    categories = data.categories;

    categorySelect.innerHTML = '<option value="">Select category</option>';

    categories.forEach(category => {
      const option = document.createElement('option');
      option.value = category.id;
      option.textContent = category.name;
      categorySelect.appendChild(option);
    });

  } catch (error) {
    categorySelect.innerHTML = '<option value="">Unable to load categories</option>';
    productMessage.textContent = error.message;
  }
}

async function loadProducts() {
  productsMessage.textContent = 'Loading products...';
  productsList.innerHTML = '';

  try {
    const firstPage = await apiRequest('/api/products?page=1');

    let allProducts = [...firstPage.products];

    const totalPages = firstPage.pagination.totalPages;

    for (let page = 2; page <= totalPages; page++) {
      const data = await apiRequest(`/api/products?page=${page}`);
      allProducts.push(...data.products);
    }

    productsMessage.textContent = `${allProducts.length} products found`;

    if (allProducts.length === 0) {
      productsMessage.textContent = 'No products found.';
      return;
    }

    allProducts.forEach(product => {
      const card = document.createElement('article');
      card.className = 'admin-product-card';

      const image = document.createElement('img');
      image.src = product.image_url;
      image.alt = product.name;
      image.className = 'admin-product-thumb';

      const details = document.createElement('div');
      details.className = 'admin-product-details';

      const name = document.createElement('h3');
      name.textContent = product.name;

      const category = document.createElement('p');
      category.textContent = product.category_name || 'Uncategorised';

      const price = document.createElement('p');
      price.textContent = formatPrice(product.price_paise);

      const stock = document.createElement('p');
      stock.textContent = `Stock: ${product.stock}`;

      const actions = document.createElement('div');
      actions.className = 'admin-product-actions';

      const editButton = document.createElement('button');
      editButton.textContent = 'EDIT';
      editButton.className = 'secondary-button';
      editButton.addEventListener('click', () => editProduct(product));

      const deleteButton = document.createElement('button');
      deleteButton.textContent = 'DEACTIVATE';
      deleteButton.className = 'danger-button';
      deleteButton.addEventListener('click', () => deactivateProduct(product.id));

      actions.append(editButton, deleteButton);
      details.append(name, category, price, stock, actions);
      card.append(image, details);

      productsList.appendChild(card);
    });

  } catch (error) {
    productsMessage.textContent = error.message;
  }
}

function generateSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

document.getElementById('product-name').addEventListener('input', event => {
  if (!document.getElementById('product-id').value) {
    document.getElementById('product-slug').value = generateSlug(event.target.value);
  }
});

productForm.addEventListener('submit', async event => {
  event.preventDefault();

  const id = document.getElementById('product-id').value;

  const product = {
    categoryId: Number(categorySelect.value),
    name: document.getElementById('product-name').value.trim(),
    slug: document.getElementById('product-slug').value.trim(),
    description: document.getElementById('product-description').value.trim(),
    pricePaise: Math.round(Number(document.getElementById('product-price').value) * 100),
    stock: Number(document.getElementById('product-stock').value),
    imageUrl: document.getElementById('product-image').value.trim(),
    gender: document.getElementById('product-gender').value
  };

  try {
    const url = id ? `/api/products/${id}` : '/api/products';
    const method = id ? 'PUT' : 'POST';

    const result = await apiRequest(url, {
      method,
      body: JSON.stringify(product)
    });

    productMessage.textContent = result.message || 'Product saved successfully.';

    resetForm();
    await loadProducts();

  } catch (error) {
    productMessage.textContent = error.message;
  }
});

function editProduct(product) {
  document.getElementById('product-id').value = product.id;
  document.getElementById('product-name').value = product.name;
  document.getElementById('product-slug').value = product.slug;
  document.getElementById('product-category').value = product.category_id;
  document.getElementById('product-gender').value = product.gender || 'men';
  document.getElementById('product-price').value = (product.price_paise / 100).toFixed(2);
  document.getElementById('product-stock').value = product.stock;
  document.getElementById('product-image').value = product.image_url;
  document.getElementById('product-description').value = product.description || '';

  document.getElementById('form-title').textContent = 'Edit Product';
  document.getElementById('save-product').textContent = 'UPDATE PRODUCT';
  document.getElementById('cancel-edit').hidden = false;

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetForm() {
  productForm.reset();

  document.getElementById('product-id').value = '';
  document.getElementById('form-title').textContent = 'Add New Product';
  document.getElementById('save-product').textContent = 'SAVE PRODUCT';
  document.getElementById('cancel-edit').hidden = true;
}

async function deactivateProduct(id) {
  const confirmed = confirm('Are you sure you want to deactivate this product?');

  if (!confirmed) return;

  try {
    const result = await apiRequest(`/api/products/${id}`, {
      method: 'DELETE'
    });

    productMessage.textContent = result.message || 'Product deactivated.';
    await loadProducts();

  } catch (error) {
    productMessage.textContent = error.message;
  }
}

document.getElementById('cancel-edit').addEventListener('click', resetForm);
document.getElementById('refresh-products').addEventListener('click', loadProducts);

async function initialiseAdminProducts() {
  if (!token) {
    window.location.href = '/login.html';
    return;
  }

  await loadCategories();
  await loadProducts();
}

initialiseAdminProducts();