const fs = require('node:fs');
const path = require('node:path');
const { Client } = require('pg');

function loadEnvFile() {
  for (const file of ['.env.local', '.env']) {
    const fullPath = path.join(process.cwd(), file);
    if (!fs.existsSync(fullPath)) continue;
    for (const line of fs.readFileSync(fullPath, 'utf8').split(/\r?\n/)) {
      const match = line.match(/^\s*([^#=\s]+)\s*=\s*(.*)\s*$/);
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

async function main() {
  loadEnvFile();
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is missing. Add it to .env.local or .env.');
  const client = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();
  try {
    await client.query('BEGIN');
    await client.query(fs.readFileSync(path.join(__dirname, '../db/schema.sql'), 'utf8'));
    const existing = await client.query('SELECT id FROM restaurants WHERE name = $1 AND area = $2', ['Ludhiana Burrito', 'Sector 32']);
    let restaurantId;
    if (existing.rowCount) {
      restaurantId = existing.rows[0].id;
    } else {
      const inserted = await client.query(
        'INSERT INTO restaurants (name, cuisine, area) VALUES ($1, $2, $3) RETURNING id',
        ['Ludhiana Burrito', 'Indian', 'Sector 32']
      );
      restaurantId = inserted.rows[0].id;
    }
    const count = await client.query('SELECT COUNT(*)::int AS count FROM reviews WHERE restaurant_id = $1', [restaurantId]);
    if (count.rows[0].count === 0) {
      await client.query(
        `INSERT INTO reviews (restaurant_id, rating, comment, created_at) VALUES
         ($1, 5, 'Paneer burrito is unreal', NOW() - INTERVAL '8 days'),
         ($1, 4, 'Good, but slow service', NOW() - INTERVAL '6 days'),
         ($1, 4, 'Solid. Would repeat.', NOW() - INTERVAL '2 days')`,
        [restaurantId]
      );
    }
    await client.query('COMMIT');
    const restaurants = await client.query('SELECT id, name, cuisine, area FROM restaurants WHERE id = $1', [restaurantId]);
    const reviews = await client.query(
      'SELECT id, restaurant_id, rating, comment, created_at FROM reviews WHERE restaurant_id = $1 ORDER BY created_at DESC',
      [restaurantId]
    );
    console.log('Restaurant rows:', JSON.stringify(restaurants.rows, null, 2));
    console.log('Review rows:', JSON.stringify(reviews.rows, null, 2));
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error('Database setup failed:', error.message);
  process.exitCode = 1;
});
