import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const input = body as { restaurantId?: unknown; rating?: unknown; comment?: unknown } | null;
  if (!input || !Number.isInteger(input.rating) || Number(input.rating) < 1 || Number(input.rating) > 5) {
    return NextResponse.json({ error: 'Rating must be a whole number from 1 to 5.' }, { status: 400 });
  }
  if (typeof input.comment !== 'string' || input.comment.trim().length === 0) {
    return NextResponse.json({ error: 'Comment must not be empty.' }, { status: 400 });
  }
  if (!Number.isInteger(input.restaurantId) || Number(input.restaurantId) < 1) {
    return NextResponse.json({ error: 'Restaurant ID must refer to an existing restaurant.' }, { status: 400 });
  }

  const restaurant = await pool.query('SELECT id FROM restaurants WHERE id = $1', [input.restaurantId]);
  if (restaurant.rowCount === 0) {
    return NextResponse.json({ error: 'Restaurant does not exist.' }, { status: 400 });
  }
  const result = await pool.query(
    'INSERT INTO reviews (restaurant_id, rating, comment) VALUES ($1, $2, $3) RETURNING id',
    [input.restaurantId, input.rating, input.comment.trim()]
  );
  return NextResponse.json({ success: true, reviewId: result.rows[0].id }, { status: 201 });
}
