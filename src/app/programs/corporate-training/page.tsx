import MoneyPage, { moneyMetadata } from '@/components/money/MoneyPage';
import { STAFF_TRAINING } from '@/data/moneyPages';

export const metadata = moneyMetadata(STAFF_TRAINING);
// Refresh hourly, so new reviews and scheduled articles show up.
export const revalidate = 3600;

export default function Page() {
  return <MoneyPage page={STAFF_TRAINING} />;
}
