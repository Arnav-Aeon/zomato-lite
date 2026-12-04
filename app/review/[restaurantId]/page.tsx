import ReviewForm from './review-form';

export default async function ReviewPage({ params }: { params: Promise<{ restaurantId: string }> }) {
  const { restaurantId } = await params;
  return <main className="shell review-shell"><a href={`/restaurant/${restaurantId}`} className="back-link">← Restaurant</a><p className="eyebrow form-kicker">Your experience</p><h1>Write a review</h1><p className="subheading">Ludhiana Burrito <span aria-hidden="true">·</span> Sector 32</p><ReviewForm restaurantId={Number(restaurantId)} /></main>;
}
