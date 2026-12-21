import MoneyPage, { moneyMetadata } from '@/components/money/MoneyPage';
import { MONEY_PAGES } from '@/data/moneyPages';

export const metadata = moneyMetadata(MONEY_PAGES.websiteMaintenance);
// Refresh hourly, so scheduled articles and new start dates show up.
export const revalidate = 3600;

export default function Page() {
  return <MoneyPage page={MONEY_PAGES.websiteMaintenance} />;
}
