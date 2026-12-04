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
  if (!response.ok) return <main className="shell"><p className="eyebrow">Restaurant page</p><h1>Restaurant not found</h1><Link href="/restaurant/1" className="text-link">Back to Ludhiana Burrito</Link></main>;
  const restaurant: Restaurant = await response.json();
  return <main className="shell">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/restaurant/1">Home</Link><span>/</span><span>India</span><span>/</span><span>Punjab</span><span>/</span><span>Ludhiana</span><span>/</span><span>{restaurant.area}</span></nav>
    <header className="restaurant-heading">
      <div className="restaurant-copy"><p className="eyebrow">RESTAURANT REVIEWS</p><h1>{restaurant.name}</h1><p className="subheading">{restaurant.cuisine} cuisine <span aria-hidden="true">·</span> {restaurant.area}, Ludhiana</p></div>
      <section className="rating-summary" aria-label="Restaurant rating">
      {/* The frontend prints the average supplied by the API; it does no calculation. */}
        <span className="average-rating">{restaurant.averageRating === null ? '—' : restaurant.averageRating.toFixed(1)}</span>
        <span className="rating-detail"><span className="rating-star" aria-hidden="true">★</span><span className="rating-caption">{restaurant.totalReviews} {restaurant.totalReviews === 1 ? 'review' : 'reviews'}</span></span>
      </section>
    </header>
    <nav className="section-nav" aria-label="Restaurant sections"><a className="section-tab active" href="#overview">Overview</a><a className="section-tab" href="#reviews">Reviews <span className="tab-count">{restaurant.totalReviews}</span></a></nav>
    <section className="review-toolbar" id="overview"><div><p className="toolbar-title">Reviews that help you choose</p><p className="toolbar-caption">Recent experiences at {restaurant.name}</p></div><Link href={`/review/${id}`} className="button-link"><span className="button-plus" aria-hidden="true">＋</span> Write a review</Link></section>
    <div className="content-rule" />
    {restaurant.latestReview ? <section className="reviews-section" id="reviews" aria-label="Reviews"><div className="section-heading"><div><p className="eyebrow">WHAT PEOPLE ARE SAYING</p><h2>Latest review</h2></div><span className="sort-label">Newest first <span aria-hidden="true">⌄</span></span></div><ReviewCard review={restaurant.latestReview} latest />
      {restaurant.reviews.length > 0 && <div className="older-reviews"><h3>More reviews</h3><div className="review-list">{restaurant.reviews.map((review) => <ReviewCard key={review.id} review={review} />)}</div></div>}
    </section> : <section className="empty-state" id="reviews"><span className="empty-mark" aria-hidden="true">✦</span><p className="eyebrow">BE THE FIRST TO REVIEW</p><h2>No reviews yet</h2><p>Share how it was at {restaurant.name} and help someone decide what to order.</p><Link href={`/review/${id}`} className="button-link">Write the first review <span aria-hidden="true">→</span></Link></section>}
  </main>;
}
