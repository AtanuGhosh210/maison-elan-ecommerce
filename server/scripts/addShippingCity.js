const db = require('../db');

const columns = db.prepare(`
  PRAGMA table_info(orders)
`).all();

const cityExists = columns.some(
  column => column.name === 'shipping_city'
);

if (!cityExists) {
  db.exec(`
    ALTER TABLE orders
    ADD COLUMN shipping_city TEXT NOT NULL DEFAULT '';
  `);

  console.log('Shipping city column added successfully.');
} else {
  console.log('Shipping city column already exists.');
}

db.close();