export type InvoiceItem = { description: string; quantity: number; price: number };

export type InvoiceInput = {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_address: string;
  items: InvoiceItem[];
  currency: string;
  discount: number;
  amount_paid: number;
  issue_date: string;
  due_date: string;
  payment_details: string;
  notes: string;
};

export type Invoice = InvoiceInput & { id: string; number: string; void: boolean };

export const CURRENCIES = ['NGN', 'USD', 'GBP', 'EUR', 'CAD', 'AUD', 'GHS'];

/** Starting points for a new line. Every description and price can be edited on the invoice. */
export const PRESETS: { description: string; price: number }[] = [
  { description: '6-week AI-Powered Cybersecurity course', price: 100000 },
  { description: '8-week AI Security course', price: 200000 },
  { description: '16-week Professional Cybersecurity programme', price: 350000 },
  { description: 'Consultation, 15 minutes', price: 15000 },
  { description: 'Consultation, 120 minutes', price: 100000 },
  { description: 'One-page website', price: 250000 },
  { description: 'Business website, up to 3 pages', price: 400000 },
  { description: 'Full-stack website', price: 700000 },
  { description: 'Custom school portal', price: 800000 },
  { description: 'Online store', price: 1200000 },
  { description: 'Website maintenance, 1 month', price: 50000 },
  { description: 'Penetration test', price: 0 },
];

const round = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function invoiceTotals(inv: Pick<InvoiceInput, 'items' | 'discount' | 'amount_paid'>) {
  const subtotal = round(inv.items.reduce((sum, i) => sum + round(i.quantity * i.price), 0));
  const total = round(Math.max(0, subtotal - inv.discount));
  const balance = round(Math.max(0, total - inv.amount_paid));
  const status: 'Paid' | 'Part paid' | 'Not paid' =
    total > 0 && balance === 0 ? 'Paid' : inv.amount_paid > 0 ? 'Part paid' : 'Not paid';
  return { subtotal, total, balance, status };
}

export function formatMoney(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    currencyDisplay: 'symbol',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** "2026-12-25" → "25 December 2026", without shifting the day by time zone. */
export function formatDay(day: string): string {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const validDay = (d: string) => DAY.test(d) && !Number.isNaN(Date.parse(`${d}T12:00:00Z`));
const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Checks everything the browser sent before it is saved. */
export function checkInvoice(raw: InvoiceInput): { data?: InvoiceInput; error?: string } {
  const customer_name = text(raw?.customer_name, 200);
  if (!customer_name) return { error: "Add the customer's name." };

  const items = (Array.isArray(raw.items) ? raw.items : [])
    .slice(0, 50)
    .map((i) => ({ description: text(i?.description, 300), quantity: Number(i?.quantity), price: Number(i?.price) }))
    .filter((i) => i.description || i.price);
  if (!items.length) return { error: 'Add at least one item.' };
  for (const i of items) {
    if (!i.description) return { error: 'Every item needs a description.' };
    if (!Number.isFinite(i.quantity) || i.quantity <= 0 || i.quantity > 10000) return { error: `Check the quantity for "${i.description}".` };
    if (!Number.isFinite(i.price) || i.price < 0 || i.price > 1e9) return { error: `Check the price for "${i.description}".` };
  }

  const currency = text(raw.currency, 3);
  if (!CURRENCIES.includes(currency)) return { error: 'Choose a currency.' };

  const discount = Number(raw.discount || 0);
  const amount_paid = Number(raw.amount_paid || 0);
  const { subtotal, total } = invoiceTotals({ items, discount: Math.max(0, discount || 0), amount_paid: 0 });
  if (!Number.isFinite(discount) || discount < 0 || discount > subtotal) return { error: "The discount can't be more than the items add up to." };
  if (!Number.isFinite(amount_paid) || amount_paid < 0 || amount_paid > total) return { error: "The amount paid can't be more than the total." };

  const issue_date = text(raw.issue_date, 10);
  const due_date = text(raw.due_date, 10);
  if (!validDay(issue_date)) return { error: 'Choose the invoice date.' };
  if (due_date && !validDay(due_date)) return { error: 'Check the due date.' };
  if (due_date && due_date < issue_date) return { error: "The due date can't be before the invoice date." };

  return {
    data: {
      customer_name,
      customer_email: text(raw.customer_email, 200),
      customer_phone: text(raw.customer_phone, 40),
      customer_address: text(raw.customer_address, 400),
      items,
      currency,
      discount,
      amount_paid,
      issue_date,
      due_date,
      payment_details: text(raw.payment_details, 600),
      notes: text(raw.notes, 1000),
    },
  };
}
