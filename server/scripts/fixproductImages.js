const db = require('../db');

const updates = [
  {
    slug: 'savile-row-suit',
    image: 'https://louispurple.com/images/products/suit_model2.webp'
  },
  {
    slug: 'silk-blend-blouse',
    image: 'https://mediaslide-europe.storage.googleapis.com/madmodels/pictures/1434/1445/large-1727103175-6f02b5f1d9be44ab2d798e210ab5779f.jpg'
  },
  {
    slug: 'chelsea-wool-coat',
    image: 'https://cdn.shopify.com/s/files/1/0613/6214/3473/products/PolinaKovalova-111_2048x2048.jpg?v=1690537819'
  }
];

const update = db.prepare(
  'UPDATE products SET image_url = ? WHERE slug = ?'
);

const transaction = db.transaction(() => {
  for (const product of updates) {
    update.run(product.image, product.slug);
    console.log('Updated:', product.slug);
  }
});

transaction();
console.log('All three image records updated.');