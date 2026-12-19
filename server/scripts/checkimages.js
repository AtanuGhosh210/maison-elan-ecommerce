const db = require('../db');

async function checkImages() {
  const products = db.prepare(
    'SELECT id, name, image_url FROM products ORDER BY id'
  ).all();

  console.log('\nCHECKING ALL PRODUCT IMAGES...\n');

  for (const product of products) {
    try {
      const response = await fetch(product.image_url, {
        method: 'HEAD',
        signal: AbortSignal.timeout(10000)
      });

      const type = response.headers.get('content-type') || 'unknown';

      console.log(
        response.ok && type.includes('image/')
          ? 'WORKING'
          : 'BROKEN',
        '| ID:', product.id,
        '|', product.name,
        '| Status:', response.status,
        '| Type:', type
      );
    } catch (error) {
      console.log(
        'BROKEN',
        '| ID:', product.id,
        '|', product.name,
        '| Error:', error.message
      );
    }
  }
}

checkImages();