const express = require('express');
const db = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET all active products with search, category, pagination and sorting
router.get('/', (req, res) => {
  const search = String(req.query.search || '').trim();
  const category = String(req.query.category || '').trim();
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = 8;
  const offset = (page - 1) * limit;

  const sort = req.query.sort === 'price_asc'
    ? 'ASC'
    : req.query.sort === 'price_desc'
      ? 'DESC'
      : null;

  let where = 'WHERE p.is_active = 1';
  const params = [];

  if (search) {
    where += ' AND p.name LIKE ?';
    params.push(`%${search}%`);
  }

  if (category) {
    where += ' AND c.slug = ?';
    params.push(category);
  }

  const total = db.prepare(`
    SELECT COUNT(*) AS count
    FROM products p
    JOIN categories c ON p.category_id = c.id
    ${where}
  `).get(...params).count;

  let query = `
    SELECT p.*, c.name AS category_name, c.slug AS category_slug
    FROM products p
    JOIN categories c ON p.category_id = c.id
    ${where}
    ORDER BY p.created_at DESC
  `;

  if (sort) {
    query = query.replace(
      'ORDER BY p.created_at DESC',
      `ORDER BY p.price_paise ${sort}`
    );
  }

  query += ' LIMIT ? OFFSET ?';

  const products = db.prepare(query).all(...params, limit, offset);

  res.json({
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
});

// GET individual product
router.get('/:id', (req, res) => {
  const product = db.prepare(`
    SELECT p.*, c.name AS category_name, c.slug AS category_slug
    FROM products p
    JOIN categories c ON p.category_id = c.id
    WHERE p.id = ? AND p.is_active = 1
  `).get(req.params.id);

  if (!product) {
    return res.status(404).json({ message: 'Product not found.' });
  }

  res.json({ product });
});

// ADMIN: Add product
router.post('/', requireAuth, requireAdmin, (req, res) => {
  const {
    categoryId, name, slug, description,
    pricePaise, stock, imageUrl, gender
  } = req.body;

  if (!categoryId || !name || !slug ||
      !Number.isInteger(pricePaise) || pricePaise < 0 ||
      !Number.isInteger(stock) || stock < 0) {
    return res.status(400).json({ message: 'Invalid product details.' });
  }

  const category = db.prepare(
    'SELECT id FROM categories WHERE id = ?'
  ).get(categoryId);

  if (!category) {
    return res.status(400).json({ message: 'Invalid category.' });
  }

  try {
    const result = db.prepare(`
      INSERT INTO products
      (category_id, name, slug, description, price_paise,
       stock, image_url, gender)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      categoryId,
      name.trim(),
      slug.trim(),
      description || '',
      pricePaise,
      stock,
      imageUrl || null,
      gender || 'unisex'
    );

    res.status(201).json({
      message: 'Product created successfully.',
      productId: result.lastInsertRowid
    });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ message: 'Product slug already exists.' });
    }
    throw error;
  }
});

// ADMIN: Edit product
router.put('/:id', requireAuth, requireAdmin, (req, res) => {
  const {
    categoryId, name, slug, description,
    pricePaise, stock, imageUrl, gender
  } = req.body;

  if (!categoryId || !name || !slug ||
      !Number.isInteger(pricePaise) || pricePaise < 0 ||
      !Number.isInteger(stock) || stock < 0) {
    return res.status(400).json({ message: 'Invalid product details.' });
  }

  const result = db.prepare(`
    UPDATE products SET
      category_id = ?,
      name = ?,
      slug = ?,
      description = ?,
      price_paise = ?,
      stock = ?,
      image_url = ?,
      gender = ?
    WHERE id = ?
  `).run(
    categoryId,
    name.trim(),
    slug.trim(),
    description || '',
    pricePaise,
    stock,
    imageUrl || null,
    gender || 'unisex',
    req.params.id
  );

  if (result.changes === 0) {
    return res.status(404).json({ message: 'Product not found.' });
  }

  res.json({ message: 'Product updated successfully.' });
});

// ADMIN: Deactivate product instead of permanently deleting it
router.delete('/:id', requireAuth, requireAdmin, (req, res) => {
  const result = db.prepare(`
    UPDATE products SET is_active = 0 WHERE id = ?
  `).run(req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ message: 'Product not found.' });
  }

  res.json({ message: 'Product deactivated successfully.' });
});

module.exports = router;