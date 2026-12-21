'use client';

import { useState } from 'react';
import { CheckCircle, Star } from '@/components/icons';
import { REVIEW_SERVICES } from '@/lib/reviews';
import { submitReview } from './actions';
import styles from './review.module.css';

const QUESTIONS = {
  student: { before: 'Before you joined, what was hard for you?', after: 'What can you do now that you could not do before?' },
  client: { before: 'What did you need help with?', after: 'What did we do, and what changed for you?' },
};

export default function ReviewForm({ initialService }: { initialService: string }) {
  const [service, setService] = useState(initialService);
  const [rating, setRating] = useState(0);
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');

  const isStudent = REVIEW_SERVICES.find((s) => s.id === service)?.type === 'Student';
  const q = isStudent ? QUESTIONS.student : QUESTIONS.client;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState('sending');
    setError('');
    try {
      const res = await submitReview(form);
      if (res.error) {
        setError(res.error);
        setState('idle');
      } else {
        setState('done');
        window.scrollTo({ top: 0 });
      }
    } catch {
      setError('We could not send it. Please check your network and try again.');
      setState('idle');
    }
  }

  if (state === 'done') {
    return (
      <div className={styles.done} role="status">
        <CheckCircle size={52} aria-hidden="true" />
        <h2>Thank you. We have received it.</h2>
        <p>We read every review before it goes on the website.</p>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <label>
        What did we do for you?
        <select name="service" required value={service} onChange={(e) => setService(e.target.value)}>
          <option value="" disabled>Choose one</option>
          {REVIEW_SERVICES.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
      </label>

      <label>
        {q.before}
        <textarea name="before" required minLength={15} maxLength={600} rows={3} />
      </label>

      <label>
        {q.after}
        <textarea name="after" required minLength={30} maxLength={1000} rows={5} />
        <span className={styles.hint}>One real example is worth more than &ldquo;it was great&rdquo;.</span>
      </label>

      <fieldset>
        <legend>How would you rate us?</legend>
        <div className={styles.stars}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} title={`${n} out of 5`}>
              <input type="radio" name="rating" value={n} required checked={rating === n} onChange={() => setRating(n)} />
              <Star size={34} aria-hidden="true" fill={n <= rating ? 'currentColor' : 'none'} style={{ color: n <= rating ? '#f59e0b' : '#64748b' }} />
              <span className={styles.srOnly}>{n} out of 5</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label>
        Your name
        <input name="name" required maxLength={100} autoComplete="name" />
      </label>

      <label>
        What do you do, and where?
        <input name="role" required maxLength={120} placeholder="Student, University of Ibadan" />
        <span className={styles.hint}>Or, for example: Owner of Ade Stores, Lagos</span>
      </label>

      <label>
        WhatsApp number or email
        <input name="contact" required maxLength={150} />
        <span className={styles.hint}>Only we see this. We use it to confirm the review is really yours.</span>
      </label>

      <label>
        Your LinkedIn or website (optional)
        <input name="link" type="text" inputMode="url" maxLength={300} placeholder="linkedin.com/in/yourname" />
        <span className={styles.hint}>People can click your name on the website to see it.</span>
      </label>

      <div className={styles.checks}>
        <label>
          <input type="checkbox" name="consent" required />
          Elitech Hub can publish this review with my name and what I do.
        </label>
        <label>
          <input type="checkbox" name="firstNameOnly" />
          Show only my first name.
        </label>
      </div>

      <input name="company_fax" tabIndex={-1} autoComplete="off" aria-hidden="true" className={styles.trap} />

      {error && <p className={styles.error} role="alert">{error}</p>}
      <button type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending...' : 'Send my review'}</button>
    </form>
  );
}
