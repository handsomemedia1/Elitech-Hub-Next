'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Edit2, FileText, Plus, Printer, Send, Trash2 } from '@/components/icons';
import { CURRENCIES, PRESETS, formatDay, formatMoney, invoiceTotals, type Invoice, type InvoiceInput, type InvoiceItem } from '@/lib/invoice';
import { fetchInvoicesAction, saveInvoiceAction, voidInvoiceAction, type Contact } from './actions';
import InvoicePaper from './InvoicePaper';
import styles from './invoices.module.css';
import paper from './paper.module.css';

const PRINT_CSS = `@media print { @page { size: A4; margin: 0 } html, body { background: #fff !important; margin: 0 !important; padding: 0 !important } body > *:not(.${paper.printOnly}) { display: none !important } }`;

/** Today in Nigeria, as YYYY-MM-DD. */
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(new Date());

const blank = (paymentDetails = ''): InvoiceInput => ({
  customer_name: '',
  customer_email: '',
  customer_phone: '',
  customer_address: '',
  items: [{ description: '', quantity: 1, price: 0 }],
  currency: 'NGN',
  discount: 0,
  amount_paid: 0,
  issue_date: today(),
  due_date: '',
  payment_details: paymentDetails,
  notes: 'Payments are non-refundable.',
});

/** 08012345678 and +234 801 234 5678 both become 2348012345678, the form WhatsApp links need. */
const whatsappNumber = (phone: string) => {
  const digits = phone.replace(/\D/g, '').replace(/^00/, '');
  return digits.startsWith('0') ? `234${digits.slice(1)}` : digits;
};

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  /** null: showing the list or a saved invoice. */
  const [form, setForm] = useState<InvoiceInput | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    fetchInvoicesAction()
      .then((res) => {
        setInvoices(res.invoices);
        setContacts(res.contacts);
        setError(res.error || '');
      })
      .catch(() => setError('Invoices could not be loaded. Refresh the page.'))
      .finally(() => setLoading(false));
  }, []);

  const open = invoices.find((i) => i.id === openId) || null;

  function startNew() {
    setError('');
    setEditingId(null);
    setOpenId(null);
    // Reuse the last payment details, so the account is only typed once.
    setForm(blank(invoices.find((i) => i.payment_details)?.payment_details));
  }

  function edit(inv: Invoice) {
    setError('');
    setEditingId(inv.id);
    setForm({ ...inv, items: inv.items.map((i) => ({ ...i })) });
  }

  async function save() {
    if (!form) return;
    setSaving(true);
    setError('');
    try {
      const res = await saveInvoiceAction(editingId, form);
      if (res.invoice) {
        const saved = res.invoice;
        setInvoices((all) => (editingId ? all.map((i) => (i.id === saved.id ? saved : i)) : [saved, ...all]));
        setOpenId(saved.id);
        setForm(null);
        window.scrollTo(0, 0);
      } else setError(res.error || 'That did not save. Please try again.');
    } catch {
      setError('That did not save. Please try again.');
    }
    setSaving(false);
  }

  async function cancel(inv: Invoice) {
    if (!window.confirm(`Cancel ${inv.number}? It stays in your list marked "Cancelled", and can't be changed again.`)) return;
    const res = await voidInvoiceAction(inv.id).catch(() => ({ success: false, error: 'That did not work. Please try again.' }));
    if (res.success) setInvoices((all) => all.map((i) => (i.id === inv.id ? { ...i, void: true } : i)));
    else setError(res.error || 'That did not work. Please try again.');
  }

  function print(inv: Invoice) {
    // Browsers use the page title as the PDF's file name.
    const before = document.title;
    const kind = invoiceTotals(inv).status === 'Paid' ? 'Receipt' : 'Invoice';
    document.title = `Elitech Hub ${kind} ${inv.number} - ${inv.customer_name}`;
    window.addEventListener('afterprint', () => { document.title = before; }, { once: true });
    window.print();
  }

  function whatsapp(inv: Invoice) {
    const { total, balance, status } = invoiceTotals(inv);
    const kind = status === 'Paid' ? 'receipt' : 'invoice';
    const message = [
      `Hello ${inv.customer_name}, here is your ${kind} from Elitech Hub (${inv.number}).`,
      `Total: ${formatMoney(total, inv.currency)}`,
      status === 'Paid' ? 'Paid in full. Thank you!' : `Balance left: ${formatMoney(balance, inv.currency)}`,
    ].join('\n');
    return `https://wa.me/${whatsappNumber(inv.customer_phone)}?text=${encodeURIComponent(message)}`;
  }

  const set = (change: Partial<InvoiceInput>) => setForm((f) => f && { ...f, ...change });
  const setItem = (index: number, change: Partial<InvoiceItem>) =>
    setForm((f) => f && { ...f, items: f.items.map((item, i) => (i === index ? { ...item, ...change } : item)) });

  function addPreset(description: string) {
    const preset = PRESETS.find((p) => p.description === description);
    if (!preset || !form) return;
    // Listed prices are in naira, so other currencies start at 0 for you to fill in.
    const item = { description: preset.description, quantity: 1, price: form.currency === 'NGN' ? preset.price : 0 };
    set({ items: [...form.items.filter((i) => i.description || i.price), item] });
  }

  function fillFrom(index: string) {
    const c = contacts[Number(index)];
    if (index && c) set({ customer_name: c.name, customer_email: c.email, customer_phone: c.phone });
  }

  /* ── Making or changing an invoice ── */
  if (form) {
    const totals = invoiceTotals(form);
    return (
      <div className={styles.page}>
        <h1>{editingId ? `Change ${invoices.find((i) => i.id === editingId)?.number}` : 'New invoice'}</h1>
        <form onSubmit={(e) => { e.preventDefault(); save(); }}>
          <fieldset className={styles.box}>
            <legend>Customer</legend>
            {contacts.length > 0 && !editingId && (
              <label className={styles.wide}>Fill in from an application
                <select defaultValue="" onChange={(e) => fillFrom(e.target.value)}>
                  <option value="">Choose a person, or type below</option>
                  {contacts.map((c, i) => <option key={i} value={i}>{c.name}{c.program ? ` (${c.program})` : ''}</option>)}
                </select>
              </label>
            )}
            <label>Name<input required value={form.customer_name} onChange={(e) => set({ customer_name: e.target.value })} /></label>
            <label>WhatsApp number<input type="tel" value={form.customer_phone} onChange={(e) => set({ customer_phone: e.target.value })} /></label>
            <label>Email<input type="email" value={form.customer_email} onChange={(e) => set({ customer_email: e.target.value })} /></label>
            <label>Address (optional)<input value={form.customer_address} onChange={(e) => set({ customer_address: e.target.value })} /></label>
          </fieldset>

          <fieldset className={styles.box}>
            <legend>What they are paying for</legend>
            <label>Add a course or service
              <select value="" onChange={(e) => addPreset(e.target.value)}>
                <option value="">Choose one, or type your own below</option>
                {PRESETS.map((p) => <option key={p.description} value={p.description}>{p.description}{p.price ? ` (${formatMoney(p.price, 'NGN')})` : ''}</option>)}
              </select>
            </label>
            <label>Currency
              <select value={form.currency} onChange={(e) => set({ currency: e.target.value })}>
                {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            {form.items.map((item, i) => (
              <div key={i} className={styles.item}>
                <label>Description<input value={item.description} onChange={(e) => setItem(i, { description: e.target.value })} /></label>
                <label>Quantity<input type="number" min="0" step="any" value={item.quantity || ''} onChange={(e) => setItem(i, { quantity: Number(e.target.value) })} /></label>
                <label>Price each<input type="number" min="0" step="any" value={item.price || ''} onChange={(e) => setItem(i, { price: Number(e.target.value) })} /></label>
                <button type="button" aria-label={`Remove ${item.description || 'this item'}`} disabled={form.items.length === 1} onClick={() => set({ items: form.items.filter((_, n) => n !== i) })}>
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              </div>
            ))}
            <div className={`${styles.buttons} ${styles.wide}`}>
              <button type="button" onClick={() => set({ items: [...form.items, { description: '', quantity: 1, price: 0 }] })}><Plus size={16} aria-hidden="true" /> Add a line</button>
            </div>
          </fieldset>

          <fieldset className={styles.box}>
            <legend>Payment</legend>
            <label>Discount<input type="number" min="0" step="any" value={form.discount || ''} onChange={(e) => set({ discount: Number(e.target.value) })} /></label>
            <label>Amount paid so far
              <input type="number" min="0" step="any" value={form.amount_paid || ''} onChange={(e) => set({ amount_paid: Number(e.target.value) })} />
            </label>
            <div className={`${styles.buttons} ${styles.wide}`}>
              <button type="button" onClick={() => set({ amount_paid: totals.total })}>They paid everything</button>
              <button type="button" onClick={() => set({ amount_paid: Math.round(totals.total * 50) / 100 })}>They paid half</button>
            </div>
            <label>Invoice date<input type="date" required value={form.issue_date} onChange={(e) => set({ issue_date: e.target.value })} /></label>
            <label>Balance due by (optional)<input type="date" value={form.due_date} onChange={(e) => set({ due_date: e.target.value })} /></label>
            <label className={styles.wide}>How to pay (your bank details; remembered for the next invoice)
              <textarea rows={3} value={form.payment_details} onChange={(e) => set({ payment_details: e.target.value })} />
            </label>
            <label className={styles.wide}>Notes<textarea rows={2} value={form.notes} onChange={(e) => set({ notes: e.target.value })} /></label>
          </fieldset>

          <div className={styles.summary}>
            <p aria-live="polite">
              Total <strong>{formatMoney(totals.total, form.currency)}</strong>
              {' '}Balance <strong>{formatMoney(totals.balance, form.currency)}</strong>
              {' '}{totals.status}
            </p>
            <div className={styles.buttons}>
              <button type="button" onClick={() => { setForm(null); setError(''); }}>Close without saving</button>
              <button type="submit" className={styles.main} disabled={saving}>{saving ? 'Saving...' : 'Save invoice'}</button>
            </div>
          </div>
          {error && <p className={styles.error} role="alert">{error}</p>}
        </form>
      </div>
    );
  }

  /* ── One saved invoice ── */
  if (open) {
    return (
      <div className={styles.page}>
        <div className={styles.buttons}>
          <button type="button" onClick={() => { setOpenId(null); setError(''); }}><ArrowLeft size={16} aria-hidden="true" /> All invoices</button>
          <button type="button" className={styles.main} onClick={() => print(open)}><Printer size={16} aria-hidden="true" /> Save as PDF or print</button>
          {!open.void && (
            <>
              {whatsappNumber(open.customer_phone).length >= 10 && (
                <a href={whatsapp(open)} target="_blank" rel="noopener noreferrer"><Send size={16} aria-hidden="true" /> Message on WhatsApp</a>
              )}
              <button type="button" onClick={() => edit(open)}><Edit2 size={16} aria-hidden="true" /> Change, or add a payment</button>
              <button type="button" onClick={() => cancel(open)}>Cancel invoice</button>
            </>
          )}
        </div>
        <p className={styles.hint}>In the print window, choose &quot;Save as PDF&quot;. Then attach the file in your WhatsApp chat or email.</p>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.preview}><InvoicePaper invoice={open} number={open.number} cancelled={open.void} /></div>
        {createPortal(
          <div className={paper.printOnly}>
            <style>{PRINT_CSS}</style>
            <InvoicePaper invoice={open} number={open.number} cancelled={open.void} />
          </div>,
          document.body,
        )}
      </div>
    );
  }

  /* ── The list ── */
  const q = search.trim().toLowerCase();
  const shown = invoices.filter((i) => !q || `${i.number} ${i.customer_name} ${i.customer_email}`.toLowerCase().includes(q));
  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <h1><FileText aria-hidden="true" /> Invoices</h1>
        <div className={styles.buttons}>
          <button type="button" className={styles.main} disabled={loading} onClick={startNew}><Plus size={16} aria-hidden="true" /> New invoice</button>
        </div>
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {loading && <p className={styles.hint}>Loading invoices...</p>}
      {!loading && !error && invoices.length === 0 && <p className={styles.hint}>No invoices yet. Make the first one when someone pays you.</p>}
      {invoices.length > 0 && (
        <>
          <label className={styles.search}>Find an invoice<input type="search" placeholder="Name, email or number" value={search} onChange={(e) => setSearch(e.target.value)} /></label>
          {shown.length === 0 && <p className={styles.hint}>Nothing matches that search.</p>}
          <ul className={styles.list}>
            {shown.map((inv) => {
              const t = invoiceTotals(inv);
              return (
                <li key={inv.id}>
                  <button type="button" onClick={() => setOpenId(inv.id)}>
                    <span><strong>{inv.customer_name}</strong><small>{inv.number}, {formatDay(inv.issue_date)}</small></span>
                    <span className={styles.amount}>
                      <strong>{formatMoney(t.total, inv.currency)}</strong>
                      <small>{inv.void ? 'Cancelled' : t.status === 'Part paid' ? `${formatMoney(t.balance, inv.currency)} left` : t.status}</small>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
