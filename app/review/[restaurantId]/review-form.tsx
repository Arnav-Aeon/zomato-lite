'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ReviewForm({ restaurantId }: { restaurantId: number }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const canSubmit = rating > 0 && comment.trim().length > 0 && !submitting;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError('');
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ restaurantId, rating, comment }),
      });
      const result = await response.json();
      if (!response.ok) { setError(result.error); setSubmitting(false); return; }
      router.push(`/restaurant/${restaurantId}`);
      router.refresh();
    } catch {
      setError('Could not reach the server. Please try again.');
      setSubmitting(false);
    }
  }

  return <form className="review-form" onSubmit={submit}>
    <fieldset className="star-field"><legend>Your rating</legend><div className="star-picker" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((value) => <button key={value} type="button" role="radio" aria-checked={rating === value} aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`} className={value <= rating ? 'star-button selected' : 'star-button'} onClick={() => setRating(value)}>★</button>)}
    </div></fieldset>
    <label className="comment-label" htmlFor="comment">Your review</label><textarea id="comment" name="comment" rows={5} maxLength={1000} placeholder="What did you think?" value={comment} onChange={(event) => setComment(event.target.value)} />
    {error && <p role="alert" className="form-error">{error}</p>}
    <button className="submit-button" type="submit" disabled={!canSubmit}>{submitting ? 'Sending…' : 'Submit review'}</button>
  </form>;
}
