require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../db');

const categories = [
  ['Suits & Tailoring', 'suits-tailoring', 'Structured formalwear and tailored suits.'],
  ['Shirts & Blouses', 'shirts-blouses', 'Formal shirts and refined blouses.'],
  ['Trousers', 'trousers', 'Tailored trousers and formal separates.'],
  ['Outerwear', 'outerwear', 'Overcoats, trench coats and jackets.'],
  ['Accessories', 'accessories', 'Finishing touches for a considered wardrobe.']
];

const insertCategory = db.prepare(
  'INSERT OR IGNORE INTO categories (name, slug, description) VALUES (?, ?, ?)'
);
const insertProduct = db.prepare(`
  INSERT OR IGNORE INTO products
  (category_id, name, slug, description, price_paise, stock, image_url, gender)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const seed = db.transaction(() => {
  for (const category of categories) insertCategory.run(...category);

  const categoryIds = Object.fromEntries(
    db.prepare('SELECT id, slug FROM categories').all().map(row => [row.slug, row.id])
  );

  const products = [
    ['suits-tailoring','The Savile Row Suit','savile-row-suit','A timeless tailored two-piece suit with a clean, structured silhouette.',2499900,12,'https://louispurple.com/images/products/suit_model2.webp','men'],
    ['suits-tailoring','The Kensington Blazer','kensington-blazer','A refined single-breasted blazer for formal occasions.',1299900,18,'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900','women'],
    ['suits-tailoring','The Regent Waistcoat','regent-waistcoat','A classic waistcoat designed for considered layering.',699900,9,'https://images.unsplash.com/photo-1592878904946-b3cd8ae243d0?w=900','men'],
    ['suits-tailoring','The Mayfair Tuxedo','mayfair-tuxedo','A sharp evening tuxedo with understated detailing.',2899900,6,'https://images.unsplash.com/photo-1539025828301-b314ca222fa9?w=900','men'],
    ['suits-tailoring','The Chelsea Trouser Suit','chelsea-trouser-suit','A modern tailored suit with a confident, elegant fit.',1899900,10,'https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=900','women'],
    ['shirts-blouses','The Oxford Shirt','oxford-shirt','A crisp cotton formal shirt for work and occasion dressing.',499900,30,'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=900','men'],
    ['shirts-blouses','The Windsor White Shirt','windsor-white-shirt','A clean white shirt with a refined collar and finish.',549900,25,'https://images.unsplash.com/photo-1603252109303-2751441dd157?w=900','women'],
    ['shirts-blouses','The Regent Blue Shirt','regent-blue-shirt','A versatile pale-blue formal shirt.',529900,20,'','men'],
    ['shirts-blouses','The Silk-Blend Blouse','silk-blend-blouse','A softly structured blouse for polished everyday dressing.',799900,14,'https://mediaslide-europe.storage.googleapis.com/madmodels/pictures/1434/1445/large-1727103175-6f02b5f1d9be44ab2d798e210ab5779f.jpg','women'],
    ['trousers','The Kensington Wool Trouser','kensington-wool-trouser','Tailored wool-blend trousers with a clean drape.',899900,16,'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=900','men'],
    ['trousers','The High-Rise Tailored Pant','high-rise-tailored-pant','A high-rise tailored silhouette for work and formal occasions.',849900,18,'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=900','women'],
    ['trousers','The Mayfair Pleated Trouser','mayfair-pleated-trouser','Classic pleats and a relaxed tailored line.',949900,11,'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900','men'],
    ['outerwear','The Heritage Overcoat','heritage-overcoat','A timeless longline overcoat inspired by British outerwear.',2199900,8,'https://images.unsplash.com/photo-1544923246-77307dd654cb?w=900','men'],
    ['outerwear','The Belgravia Trench','belgravia-trench','A refined trench coat with a clean, structured profile.',1999900,7,'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=900','women'],
    ['outerwear','The Chelsea Wool Coat','chelsea-wool-coat','A versatile wool coat for a polished cold-weather wardrobe.',1799900,9,'https://cdn.shopify.com/s/files/1/0613/6214/3473/products/PolinaKovalova-111_2048x2048.jpg?v=1690537819','women'],
    ['accessories','The Silk Repp Tie','silk-repp-tie','A classic silk tie with a subtle woven texture.',299900,22,'https://images.unsplash.com/photo-1589756823695-278bc923f962?w=900','men'],
    ['accessories','The Leather Dress Belt','leather-dress-belt','A minimal leather belt with a polished buckle.',349900,19,'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900','unisex'],
    ['accessories','The Pocket Square','pocket-square','A considered finishing touch for tailored looks.',199900,24,'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=900','men']
  ];

  for (const p of products) {
    insertProduct.run(categoryIds[p[0]], p[1], p[2], p[3], p[4], p[5], p[6], p[7]);
  }

  const email = (process.env.ADMIN_EMAIL || 'admin@maisonelan.local').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  const name = process.env.ADMIN_NAME || 'Maison Elan Admin';
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);

  if (!existing) {
    const hash = bcrypt.hashSync(password, 12);
    db.prepare(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
    ).run(name, email, hash, 'admin');
  }
});

seed();
console.log('Demo categories and products seeded. Admin account checked/created.');
db.close();
