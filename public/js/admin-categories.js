const token = localStorage.getItem('token');

const categoryForm = document.getElementById('category-form');
const categoryMessage = document.getElementById('category-message');
const categoriesList = document.getElementById('categories-list');
const categoriesMessage = document.getElementById('categories-message');

let categories = [];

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

function generateSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

document.getElementById('category-name').addEventListener('input', event => {
  if (!document.getElementById('category-id').value) {
    document.getElementById('category-slug').value =
      generateSlug(event.target.value);
  }
});

async function loadCategories() {
  categoriesMessage.textContent = 'Loading categories...';
  categoriesList.innerHTML = '';

  try {
    const data = await apiRequest('/api/categories');
    categories = data.categories;

    categoriesMessage.textContent = `${categories.length} categories found`;

    categories.forEach(category => {
      const card = document.createElement('article');
      card.className = 'admin-category-card';

      const details = document.createElement('div');

      const name = document.createElement('h3');
      name.textContent = category.name;

      const slug = document.createElement('p');
      slug.textContent = `Slug: ${category.slug}`;

      const count = document.createElement('p');
      count.textContent = `Products: ${category.product_count}`;

      details.append(name, slug, count);

      const actions = document.createElement('div');
      actions.className = 'admin-product-actions';

      const editButton = document.createElement('button');
      editButton.textContent = 'EDIT';
      editButton.className = 'secondary-button';
      editButton.addEventListener('click', () => editCategory(category));

      const deleteButton = document.createElement('button');
      deleteButton.textContent = 'DELETE';
      deleteButton.className = 'danger-button';
      deleteButton.addEventListener('click', () => deleteCategory(category.id));

      actions.append(editButton, deleteButton);
      card.append(details, actions);

      categoriesList.appendChild(card);
    });

  } catch (error) {
    categoriesMessage.textContent = error.message;
  }
}

categoryForm.addEventListener('submit', async event => {
  event.preventDefault();

  const id = document.getElementById('category-id').value;

  const category = {
    name: document.getElementById('category-name').value.trim(),
    slug: document.getElementById('category-slug').value.trim()
  };

  try {
    const url = id ? `/api/categories/${id}` : '/api/categories';
    const method = id ? 'PUT' : 'POST';

    const result = await apiRequest(url, {
      method,
      body: JSON.stringify(category)
    });

    categoryMessage.textContent = result.message;

    resetCategoryForm();
    await loadCategories();

  } catch (error) {
    categoryMessage.textContent = error.message;
  }
});

function editCategory(category) {
  document.getElementById('category-id').value = category.id;
  document.getElementById('category-name').value = category.name;
  document.getElementById('category-slug').value = category.slug;

  document.getElementById('category-form-title').textContent = 'Edit Category';
  document.getElementById('save-category').textContent = 'UPDATE CATEGORY';
  document.getElementById('cancel-category-edit').hidden = false;

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetCategoryForm() {
  categoryForm.reset();

  document.getElementById('category-id').value = '';
  document.getElementById('category-form-title').textContent = 'Add New Category';
  document.getElementById('save-category').textContent = 'SAVE CATEGORY';
  document.getElementById('cancel-category-edit').hidden = true;
}

async function deleteCategory(id) {
  const confirmed = confirm(
    'Delete this category? Categories containing products cannot be deleted.'
  );

  if (!confirmed) return;

  try {
    const result = await apiRequest(`/api/categories/${id}`, {
      method: 'DELETE'
    });

    categoryMessage.textContent = result.message;
    await loadCategories();

  } catch (error) {
    categoryMessage.textContent = error.message;
  }
}

document.getElementById('cancel-category-edit')
  .addEventListener('click', resetCategoryForm);

document.getElementById('refresh-categories')
  .addEventListener('click', loadCategories);

if (!token) {
  window.location.href = '/login.html';
} else {
  loadCategories();
}