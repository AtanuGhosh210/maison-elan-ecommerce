const express = require('express');
const db = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// ADMIN DASHBOARD STATISTICS
router.get('/stats', requireAuth, requireAdmin, (req, res) => {
  try {
    const totalProducts = db.prepare(`
      SELECT COUNT(*) AS count
      FROM products
      WHERE is_active = 1
    `).get();

    const totalOrders = db.prepare(`
      SELECT COUNT(*) AS count
      FROM orders
    `).get();

    const totalCustomers = db.prepare(`
      SELECT COUNT(*) AS count
      FROM users
      WHERE role = 'customer'
    `).get();

    const totalSales = db.prepare(`
      SELECT COALESCE(SUM(total_paise), 0) AS amount
      FROM orders
      WHERE status != 'Cancelled'
    `).get();

    res.json({
      totalProducts: totalProducts.count,
      totalOrders: totalOrders.count,
      totalCustomers: totalCustomers.count,
      totalSalesPaise: totalSales.amount
    });

  } catch (error) {
    console.error('Admin statistics error:', error);

    res.status(500).json({
      message: 'Unable to load dashboard statistics.'
    });
  }
});
// GET ALL ORDERS (ADMIN)
router.get('/orders', requireAuth, requireAdmin, (req, res) => {
  try {
    const orders = db.prepare(`
      SELECT
        orders.id,
        orders.total_paise,
        orders.status,
        orders.payment_method,
        orders.created_at,
        orders.shipping_name,
        orders.shipping_phone,
        orders.shipping_address,
        orders.shipping_city,
        orders.shipping_pin,
        users.name AS customer_name,
        users.email AS customer_email,
        COUNT(order_items.id) AS item_count
      FROM orders
      JOIN users ON orders.user_id = users.id
      LEFT JOIN order_items ON orders.id = order_items.order_id
      GROUP BY orders.id
      ORDER BY orders.created_at DESC
    `).all();

    res.json({ orders });

  } catch (error) {
    console.error('Admin orders error:', error);
    res.status(500).json({ message: 'Unable to load orders.' });
  }
});


// UPDATE ORDER STATUS (ADMIN)
router.patch('/orders/:id/status', requireAuth, requireAdmin, (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    const allowedTransitions = {
      Placed: ['Shipped'],
      Shipped: ['Delivered'],
      Delivered: [],
      Cancelled: []
    };

    const order = db.prepare(`
      SELECT id, status FROM orders WHERE id = ?
    `).get(orderId);

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (!allowedTransitions[order.status]?.includes(status)) {
      return res.status(400).json({
        message: 'Invalid order status transition.'
      });
    }

    db.prepare(`
      UPDATE orders SET status = ? WHERE id = ?
    `).run(status, orderId);

    res.json({ message: 'Order status updated successfully.' });

  } catch (error) {
    console.error('Order status update error:', error);
    res.status(500).json({ message: 'Unable to update order status.' });
  }
});
module.exports = router;