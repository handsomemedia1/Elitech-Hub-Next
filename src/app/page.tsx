import HomePage from './HomePage';
import { Metadata } from 'next';
import ReviewStrip from '@/components/ReviewStrip';
import { getNextCohort } from '@/lib/cohort';

export const metadata: Metadata = {
  alternates: { canonical: 'https://www.elitechub.com' }
};

export const revalidate = 3600;

export default async function Page() {
  return <HomePage cohort={await getNextCohort()} reviews={<ReviewStrip title="What our students and clients say" />} />;
}
