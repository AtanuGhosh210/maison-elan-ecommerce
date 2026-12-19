const express = require('express');
const db = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET all categories
router.get('/', (req, res) => {
  const categories = db.prepare(`
    SELECT c.*, COUNT(p.id) AS product_count
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id
    ORDER BY c.name
  `).all();

  res.json({ categories });
});

// ADMIN: Add category
router.post('/', requireAuth, requireAdmin, (req, res) => {
  const name = String(req.body.name || '').trim();
  const slug = String(req.body.slug || '').trim().toLowerCase();

  if (!name || !/^[a-z0-9-]+$/.test(slug)) {
    return res.status(400).json({ message: 'Valid name and slug required.' });
  }

  try {
    const result = db.prepare(`
      INSERT INTO categories (name, slug)
      VALUES (?, ?)
    `).run(name, slug);

    res.status(201).json({
      message: 'Category created successfully.',
      id: result.lastInsertRowid
    });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ message: 'Category already exists.' });
    }
    throw error;
  }
});

// ADMIN: Edit category
router.put('/:id', requireAuth, requireAdmin, (req, res) => {
  const name = String(req.body.name || '').trim();
  const slug = String(req.body.slug || '').trim().toLowerCase();

  if (!name || !/^[a-z0-9-]+$/.test(slug)) {
    return res.status(400).json({ message: 'Valid name and slug required.' });
  }

  try {
    const result = db.prepare(`
      UPDATE categories SET name = ?, slug = ?
      WHERE id = ?
    `).run(name, slug, req.params.id);

    if (!result.changes) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    res.json({ message: 'Category updated successfully.' });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ message: 'Category name or slug already exists.' });
    }
    throw error;
  }
});

// ADMIN: Delete category
router.delete('/:id', requireAuth, requireAdmin, (req, res) => {
  const product = db.prepare(`
    SELECT id FROM products WHERE category_id = ? LIMIT 1
  `).get(req.params.id);

  if (product) {
    return res.status(409).json({
      message: 'Move or remove this category’s products before deleting it.'
    });
  }

  const result = db.prepare(
    'DELETE FROM categories WHERE id = ?'
  ).run(req.params.id);

  if (!result.changes) {
    return res.status(404).json({ message: 'Category not found.' });
  }

  res.json({ message: 'Category deleted successfully.' });
});

module.exports = router;