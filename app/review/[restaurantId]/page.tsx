import ReviewForm from './review-form';

export default function ReviewPage({ params }: { params: { restaurantId: string } }) {
  return <main className="shell review-shell"><a href={`/restaurant/${params.restaurantId}`} className="back-link">← Restaurant</a><p className="eyebrow form-kicker">Your experience</p><h1>Write a review</h1><p className="subheading">Ludhiana Burrito <span aria-hidden="true">·</span> Sector 32</p><ReviewForm restaurantId={Number(params.restaurantId)} /></main>;
}
