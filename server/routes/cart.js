const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET user's cart
router.get('/', requireAuth, (req, res) => {
  const items = db.prepare(`
    SELECT
      ci.id AS cart_item_id,
      ci.quantity,
      p.id AS product_id,
      p.name,
      p.price_paise,
      p.stock,
      p.image_url,
      (ci.quantity * p.price_paise) AS line_total_paise
    FROM cart_items ci
    JOIN products p ON ci.product_id = p.id
    WHERE ci.user_id = ? AND p.is_active = 1
  `).all(req.user.id);

  const totalPaise = items.reduce(
    (sum, item) => sum + item.line_total_paise, 0
  );

  res.json({
    items,
    totalPaise
  });
});

// ADD product to cart
router.post('/', requireAuth, (req, res) => {
  const productId = Number(req.body.productId);
  const quantity = Number(req.body.quantity || 1);

  if (!Number.isInteger(productId) || productId <= 0 ||
      !Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({ message: 'Invalid product or quantity.' });
  }

  const product = db.prepare(`
    SELECT id, stock FROM products
    WHERE id = ? AND is_active = 1
  `).get(productId);

  if (!product) {
    return res.status(404).json({ message: 'Product not found.' });
  }

  const existing = db.prepare(`
    SELECT quantity FROM cart_items
    WHERE user_id = ? AND product_id = ?
  `).get(req.user.id, productId);

  const newQuantity = (existing?.quantity || 0) + quantity;

  if (newQuantity > product.stock) {
    return res.status(400).json({ message: 'Requested quantity exceeds available stock.' });
  }

  db.prepare(`
    INSERT INTO cart_items (user_id, product_id, quantity)
    VALUES (?, ?, ?)
    ON CONFLICT(user_id, product_id)
    DO UPDATE SET quantity = excluded.quantity
  `).run(req.user.id, productId, newQuantity);

  res.status(201).json({ message: 'Product added to cart.' });
});

// UPDATE cart quantity
router.put('/:itemId', requireAuth, (req, res) => {
  const quantity = Number(req.body.quantity);
  const itemId = Number(req.params.itemId);

  if (!Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({ message: 'Invalid quantity.' });
  }

  const item = db.prepare(`
    SELECT ci.id, p.stock
    FROM cart_items ci
    JOIN products p ON ci.product_id = p.id
    WHERE ci.id = ? AND ci.user_id = ? AND p.is_active = 1
  `).get(itemId, req.user.id);

  if (!item) {
    return res.status(404).json({ message: 'Cart item not found.' });
  }

  if (quantity > item.stock) {
    return res.status(400).json({ message: 'Quantity exceeds available stock.' });
  }

  db.prepare(`
    UPDATE cart_items SET quantity = ?
    WHERE id = ? AND user_id = ?
  `).run(quantity, itemId, req.user.id);

  res.json({ message: 'Cart updated successfully.' });
});

// REMOVE item from cart
router.delete('/:itemId', requireAuth, (req, res) => {
  const result = db.prepare(`
    DELETE FROM cart_items
    WHERE id = ? AND user_id = ?
  `).run(req.params.itemId, req.user.id);

  if (!result.changes) {
    return res.status(404).json({ message: 'Cart item not found.' });
  }

  res.json({ message: 'Product removed from cart.' });
});

module.exports = router;