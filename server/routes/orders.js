const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// PLACE AN ORDER
router.post('/', requireAuth, (req, res) => {
  const {
    shippingName,
    shippingPhone,
    shippingAddress,
    shippingCity,
    shippingPin
  } = req.body;

  // Validate checkout details
  if (
    !shippingName?.trim() ||
    !shippingPhone?.trim() ||
    !shippingAddress?.trim() ||
    !shippingCity?.trim() ||
    !shippingPin?.trim()
  ) {
    return res.status(400).json({
      message: 'All shipping details are required.'
    });
  }

  if (!/^\d{6}$/.test(shippingPin.trim())) {
    return res.status(400).json({
      message: 'Please enter a valid 6-digit PIN code.'
    });
  }

  if (!/^[0-9+\-\s]{10,15}$/.test(shippingPhone.trim())) {
    return res.status(400).json({
      message: 'Please enter a valid phone number.'
    });
  }

  const cartItems = db.prepare(`
    SELECT
      ci.product_id,
      ci.quantity,
      p.name,
      p.price_paise,
      p.stock
    FROM cart_items ci
    JOIN products p ON ci.product_id = p.id
    WHERE ci.user_id = ? AND p.is_active = 1
  `).all(req.user.id);

  if (cartItems.length === 0) {
    return res.status(400).json({
      message: 'Your cart is empty.'
    });
  }

  // Check stock and calculate total
  for (const item of cartItems) {
    if (item.quantity > item.stock) {
      return res.status(400).json({
        message: `${item.name} does not have enough stock.`
      });
    }
  }

  const totalPaise = cartItems.reduce(
    (total, item) => total + item.price_paise * item.quantity,
    0
  );

  // Create order using a database transaction
  const placeOrder = db.transaction(() => {
    const orderResult = db.prepare(`
      INSERT INTO orders (
        user_id,
        total_paise,
        shipping_name,
        shipping_phone,
        shipping_address,
        shipping_city,
        shipping_pin,
        payment_method
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, 'COD')
    `).run(
      req.user.id,
      totalPaise,
      shippingName.trim(),
      shippingPhone.trim(),
      shippingAddress.trim(),
      shippingCity.trim(),
      shippingPin.trim()
    );

    const orderId = Number(orderResult.lastInsertRowid);

    const insertOrderItem = db.prepare(`
      INSERT INTO order_items (
        order_id,
        product_id,
        product_name,
        quantity,
        unit_price_paise
      )
      VALUES (?, ?, ?, ?, ?)
    `);

    const reduceStock = db.prepare(`
      UPDATE products
      SET stock = stock - ?
      WHERE id = ? AND stock >= ?
    `);

    for (const item of cartItems) {
      insertOrderItem.run(
        orderId,
        item.product_id,
        item.name,
        item.quantity,
        item.price_paise
      );

      const result = reduceStock.run(
        item.quantity,
        item.product_id,
        item.quantity
      );

      if (result.changes !== 1) {
        throw new Error('Stock changed during checkout. Please try again.');
      }
    }

    db.prepare(`
      DELETE FROM cart_items
      WHERE user_id = ?
    `).run(req.user.id);

    return orderId;
  });

  try {
    const orderId = placeOrder();

    res.status(201).json({
      message: 'Order placed successfully.',
      orderId,
      totalPaise,
      paymentMethod: 'COD',
      status: 'Placed'
    });
  } catch (error) {
    console.error('Order placement failed:', error);

    res.status(500).json({
      message: 'Unable to place order. Please try again.'
    });
  }
});


// GET CUSTOMER ORDER HISTORY
router.get('/', requireAuth, (req, res) => {
  const orders = db.prepare(`
    SELECT
      o.id,
      o.total_paise,
      o.status,
      o.payment_method,
      o.created_at,
      COUNT(oi.id) AS item_count
    FROM orders o
    LEFT JOIN order_items oi ON o.id = oi.order_id
    WHERE o.user_id = ?
    GROUP BY o.id
    ORDER BY o.created_at DESC
  `).all(req.user.id);

  res.json({ orders });
});


// GET INDIVIDUAL ORDER DETAILS
router.get('/:id', requireAuth, (req, res) => {
  const orderId = Number(req.params.id);

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({
      message: 'Invalid order ID.'
    });
  }

  const order = db.prepare(`
    SELECT *
    FROM orders
    WHERE id = ?
  `).get(orderId);

  if (!order) {
    return res.status(404).json({
      message: 'Order not found.'
    });
  }

  if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
    return res.status(403).json({
      message: 'You cannot access this order.'
    });
  }

  const items = db.prepare(`
    SELECT
      product_id,
      product_name,
      quantity,
      unit_price_paise,
      (quantity * unit_price_paise) AS line_total_paise
    FROM order_items
    WHERE order_id = ?
  `).all(orderId);

  res.json({
    order,
    items
  });
});

module.exports = router;