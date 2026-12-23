import Link from 'next/link';
import { Star } from '@/components/icons';
import { getReviews, type Review, type ReviewServiceId } from '@/lib/reviews';
import styles from './ReviewStrip.module.css';

export function ReviewCard({ review: r, short = false }: { review: Review; short?: boolean }) {
  return (
    <figure className={short ? `${styles.card} ${styles.short}` : styles.card}>
      {r.rating ? (
        <div className={styles.stars} role="img" aria-label={`${r.rating} out of 5 stars`}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Star key={n} size={15} aria-hidden="true" fill={n <= r.rating! ? 'currentColor' : 'none'} style={{ color: n <= r.rating! ? '#f59e0b' : '#475569' }} />
          ))}
        </div>
      ) : null}
      <blockquote>{r.quote}</blockquote>
      <figcaption>
        <strong>
          {r.external_url ? (
            <a href={r.external_url} target="_blank" rel="noopener noreferrer nofollow">{r.author_name}</a>
          ) : (
            r.author_name
          )}
        </strong>
        {(r.author_role || r.organization) && <span>{[r.author_role, r.organization].filter(Boolean).join(', ')}</span>}
        {r.relationship_context && <span className={styles.service}>{r.relationship_context}</span>}
      </figcaption>
    </figure>
  );
}

/**
 * Up to three approved reviews about the given services. Shows nothing until
 * there is at least one, so pages never carry an empty review section.
 */
export default async function ReviewStrip({ services, title }: { services?: readonly ReviewServiceId[]; title: string }) {
  const reviews = await getReviews(services);
  if (reviews.length === 0) return null;
  return (
    <section className={styles.section}>
      <h2>{title}</h2>
      <div className={styles.grid}>
        {reviews.map((r) => (
          <ReviewCard key={r.id} review={r} short />
        ))}
      </div>
      <p className={styles.more}>
        <Link href="/testimonials">Read all our reviews in full</Link>
      </p>
    </section>
  );
}
