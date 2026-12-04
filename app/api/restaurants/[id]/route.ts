import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: 'Restaurant not found.' }, { status: 404 });
  const restaurantResult = await pool.query('SELECT id, name, cuisine, area FROM restaurants WHERE id = $1', [id]);
  if (restaurantResult.rowCount === 0) return NextResponse.json({ error: 'Restaurant not found.' }, { status: 404 });

  const statsResult = await pool.query(
    'SELECT ROUND(AVG(rating)::numeric, 1) AS "averageRating", COUNT(*)::int AS "totalReviews" FROM reviews WHERE restaurant_id = $1',
    [id]
  );
  const reviewsResult = await pool.query(
    'SELECT id, rating, comment, created_at AS "createdAt" FROM reviews WHERE restaurant_id = $1 ORDER BY created_at DESC, id DESC',
    [id]
  );
  const rows = reviewsResult.rows;
  const latestReview = rows[0] ?? null;
  const rest = restaurantResult.rows[0];
  const stats = statsResult.rows[0];
  return NextResponse.json({
    name: rest.name,
    cuisine: rest.cuisine,
    area: rest.area,
    averageRating: stats.averageRating === null ? null : Number(stats.averageRating),
    totalReviews: stats.totalReviews,
    latestReview,
    reviews: latestReview ? rows.slice(1) : [],
  });
}
