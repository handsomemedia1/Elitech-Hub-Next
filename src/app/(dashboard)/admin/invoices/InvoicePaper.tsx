import { formatDay, formatMoney, invoiceTotals, type InvoiceInput } from '@/lib/invoice';
import styles from './paper.module.css';

/** The A4 page itself, used for both the preview and the PDF. */
export default function InvoicePaper({ invoice, number, cancelled }: { invoice: InvoiceInput; number: string; cancelled?: boolean }) {
  const { subtotal, total, balance, status } = invoiceTotals(invoice);
  const money = (n: number) => formatMoney(n, invoice.currency);
  const paid = status === 'Paid';

  return (
    <div className={styles.paper}>
      <div className={styles.bar} />
      <div className={styles.top}>
        <div className={styles.brand}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/images/logo.png" alt="Elitech Hub" width={84} height={84} />
          <div>
            <strong>Elitech Hub</strong>
            <span>RC 8693883</span>
            <span>Ibadan, Nigeria</span>
            <span>+234 708 196 8062</span>
            <span>info@elitechub.com</span>
            <span>www.elitechub.com</span>
          </div>
        </div>
        <div className={styles.title}>
          <h1>{paid && !cancelled ? 'Receipt' : 'Invoice'}</h1>
          <p>{number}</p>
          <span className={`${styles.stamp} ${cancelled ? styles.cancelled : paid ? styles.paid : styles.due}`}>
            {cancelled ? 'Cancelled' : status}
          </span>
        </div>
      </div>

      <div className={styles.meta}>
        <div>
          <h2>Billed to</h2>
          <strong>{invoice.customer_name || 'Customer name'}</strong>
          {invoice.customer_address && <span className={styles.lines}>{invoice.customer_address}</span>}
          {invoice.customer_phone && <span>{invoice.customer_phone}</span>}
          {invoice.customer_email && <span>{invoice.customer_email}</span>}
        </div>
        <dl>
          <div><dt>Date</dt><dd>{invoice.issue_date ? formatDay(invoice.issue_date) : ''}</dd></div>
          {invoice.due_date && !paid && <div><dt>Due</dt><dd>{formatDay(invoice.due_date)}</dd></div>}
        </dl>
      </div>

      <table className={styles.items}>
        <thead>
          <tr><th>Description</th><th>Qty</th><th>Price</th><th>Amount</th></tr>
        </thead>
        <tbody>
          {invoice.items.map((item, i) => (
            <tr key={i}>
              <td>{item.description || 'Item'}</td>
              <td>{item.quantity}</td>
              <td>{money(item.price)}</td>
              <td>{money(item.quantity * item.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className={styles.totals}>
        {invoice.discount > 0 && (
          <>
            <div><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
            <div><dt>Discount</dt><dd>-{money(invoice.discount)}</dd></div>
          </>
        )}
        <div className={styles.total}><dt>Total</dt><dd>{money(total)}</dd></div>
        <div><dt>Amount paid</dt><dd>{money(invoice.amount_paid)}</dd></div>
        <div className={styles.balance}><dt>Balance left</dt><dd>{money(balance)}</dd></div>
      </dl>

      <div className={styles.extra}>
        {invoice.payment_details && !paid && (
          <div><h2>How to pay</h2><p className={styles.lines}>{invoice.payment_details}</p></div>
        )}
        {invoice.notes && <div><h2>Notes</h2><p className={styles.lines}>{invoice.notes}</p></div>}
      </div>

      <p className={styles.foot}>Thank you for choosing Elitech Hub.</p>
    </div>
  );
}
