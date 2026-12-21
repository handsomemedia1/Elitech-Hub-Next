import type { Metadata } from 'next';
import PageLayout from '@/components/PageLayout';
import { REVIEW_SERVICES } from '@/lib/reviews';
import ReviewForm from './ReviewForm';
import styles from './review.module.css';

export const metadata: Metadata = {
  title: 'Share Your Experience',
  description: 'Tell us how your class, website or project with Elitech Hub went. It takes about two minutes.',
  alternates: { canonical: 'https://www.elitechub.com/review' },
  // A form for people we send it to, not a page to find in search.
  robots: { index: false, follow: true },
};

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ for?: string | string[] }> }) {
  const asked = (await searchParams).for;
  const service = REVIEW_SERVICES.find((s) => s.id === asked)?.id ?? '';
  return (
    <PageLayout>
      <section className={styles.page}>
        <h1>How was your experience with Elitech Hub?</h1>
        <p className={styles.lead}>It takes about two minutes. Write it the way you would tell a friend. Short and honest is best.</p>
        <ReviewForm initialService={service} />
      </section>
    </PageLayout>
  );
}
