import ReviewForm from './review-form';

export default async function ReviewPage({ params }: { params: Promise<{ restaurantId: string }> }) {
  const { restaurantId } = await params;
  return <main className="shell review-shell"><nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/restaurant/1">Home</a><span>/</span><span>Ludhiana</span><span>/</span><a href={`/restaurant/${restaurantId}`}>Restaurant</a><span>/</span><span>Write a review</span></nav><a href={`/restaurant/${restaurantId}`} className="back-link">← Back to restaurant</a><section className="review-form-panel"><p className="eyebrow form-kicker">YOUR EXPERIENCE MATTERS</p><h1>Write a review</h1><p className="subheading">Ludhiana Burrito <span aria-hidden="true">·</span> Sector 32</p><ReviewForm restaurantId={Number(restaurantId)} /></section></main>;
}
