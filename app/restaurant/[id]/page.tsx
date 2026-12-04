import Link from 'next/link';
import { headers } from 'next/headers';

type Review = { id: number; rating: number; comment: string; createdAt: string };
type Restaurant = {
  name: string; cuisine: string; area: string; averageRating: number | null;
  totalReviews: number; latestReview: Review | null; reviews: Review[];
};

function ReviewCard({ review, latest = false }: { review: Review; latest?: boolean }) {
  return <article className={latest ? 'review-card latest-review' : 'review-card'}>
    {latest && <p className="eyebrow">Latest review</p>}
    <div className="review-meta"><span className="review-stars" aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}<span className="dim-stars">{'★'.repeat(5 - review.rating)}</span></span><time dateTime={review.createdAt}>{new Date(review.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</time></div>
    <p className="review-comment">{review.comment}</p>
  </article>;
}

export default async function RestaurantPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const requestHeaders = await headers();
  const host = requestHeaders.get('x-forwarded-host') || requestHeaders.get('host') || 'localhost:3000';
  const protocol = requestHeaders.get('x-forwarded-proto') || (host.startsWith('localhost') ? 'http' : 'https');
  const origin = `${protocol}://${host}`;
  const response = await fetch(`${origin}/api/restaurants/${encodeURIComponent(id)}`, { cache: 'no-store' });
  if (!response.ok) return <main className="shell"><p className="eyebrow">Zomato Lite</p><h1>Restaurant not found</h1><Link href="/restaurant/1" className="text-link">Back to Ludhiana Burrito</Link></main>;
  const restaurant: Restaurant = await response.json();
  return <main className="shell">
    <header className="restaurant-heading"><p className="eyebrow">Zomato Lite <span className="eyebrow-dot">/</span> Restaurant</p><h1>{restaurant.name}</h1><p className="subheading">{restaurant.cuisine} <span aria-hidden="true">·</span> {restaurant.area}</p></header>
    <section className="rating-summary" aria-label="Restaurant rating">
      {/* The frontend prints the average supplied by the API; it does no calculation. */}
      <span className="average-rating">{restaurant.averageRating === null ? '—' : restaurant.averageRating.toFixed(1)}</span>
      <span className="rating-caption">{restaurant.totalReviews} {restaurant.totalReviews === 1 ? 'review' : 'reviews'}</span>
    </section>
    {restaurant.latestReview ? <section aria-label="Latest review"><ReviewCard review={restaurant.latestReview} latest /></section> : <section className="empty-state"><p className="eyebrow">A first for this table</p><p>No reviews yet. Your experience can help someone choose what to order.</p></section>}
    {restaurant.reviews.length > 0 && <section className="older-reviews"><h2>Earlier reviews</h2><div className="review-list">{restaurant.reviews.map((review) => <ReviewCard key={review.id} review={review} />)}</div></section>}
    <footer className="page-footer"><Link href={`/review/${id}`} className="button-link">Write a review <span aria-hidden="true">→</span></Link></footer>
  </main>;
}
