'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, MessageSquare, Star, X } from '@/components/icons';
import { fetchReviewsAction, updateReviewAction, type AdminReview } from './actions';
import styles from './testimonials.module.css';

const LINK = 'https://www.elitechub.com/review';

const MESSAGES = [
  {
    id: 'student',
    label: 'Copy message for a student',
    text: `Hello! I hope you are doing well. Please can you help me with a short review of your class with Elitech Hub? It takes about 2 minutes: ${LINK}\n\nJust say what was hard for you before, and one thing you can do now. Thank you!`,
  },
  {
    id: 'client',
    label: 'Copy message for a client',
    text: `Hello! It was good working with you. Please can you help me with a short review of the work we did? It takes about 2 minutes: ${LINK}?for=website\n\nJust say what you needed, and what changed for your business. Thank you!`,
  },
  { id: 'link', label: 'Copy the link only', text: LINK },
];

const TABS = ['pending', 'approved', 'rejected'] as const;
type Tab = (typeof TABS)[number];

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [tab, setTab] = useState<Tab>('pending');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const [busy, setBusy] = useState('');

  useEffect(() => {
    fetchReviewsAction()
      .then((res) => {
        setReviews(res.reviews);
        setError(res.error || '');
        if (!res.reviews.some((r) => r.status === 'pending')) setTab('approved');
      })
      .catch(() => setError('Reviews could not be loaded. Refresh the page.'))
      .finally(() => setLoading(false));
  }, []);

  async function change(id: string, update: { status?: AdminReview['status']; featured?: boolean }) {
    setBusy(id);
    setError('');
    try {
      const res = await updateReviewAction(id, update);
      if (res.success) setReviews((all) => all.map((r) => (r.id === id ? { ...r, ...update } : r)));
      else setError(res.error || 'That did not save. Please try again.');
    } catch {
      setError('That did not save. Please try again.');
    }
    setBusy('');
  }

  async function copy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(''), 2000);
    } catch {
      setError(`Copying is blocked in this browser. The link is ${LINK}`);
    }
  }

  // Archived reviews sit with the rejected ones: neither is on the website.
  const group = (r: AdminReview): Tab => (r.status === 'archived' ? 'rejected' : r.status);
  const shown = reviews.filter((r) => group(r) === tab);

  return (
    <div className={styles.page}>
      <h1><MessageSquare aria-hidden="true" /> Reviews</h1>

      <div className={styles.share}>
        <h2>Ask for a review</h2>
        <p>One link for everybody, and it never expires: <a href={LINK} target="_blank" rel="noopener noreferrer">{LINK.replace('https://www.', '')}</a></p>
        <div className={styles.buttons}>
          {MESSAGES.map((m) => (
            <button key={m.id} type="button" onClick={() => copy(m.id, m.text)}>
              {copied === m.id ? <><Check size={16} aria-hidden="true" /> Copied</> : <><Copy size={16} aria-hidden="true" /> {m.label}</>}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t === 'pending' ? 'Waiting' : t === 'approved' ? 'On the website' : 'Not used'} ({reviews.filter((r) => group(r) === t).length})
          </button>
        ))}
      </div>

      {error && <p className={styles.error} role="alert">{error}</p>}
      {loading && <p className={styles.empty}>Loading reviews...</p>}
      {!loading && shown.length === 0 && (
        <p className={styles.empty}>{tab === 'pending' ? 'No review is waiting. Send the link to ask for one.' : 'Nothing here yet.'}</p>
      )}

      {shown.map((r) => (
        <article key={r.id} className={styles.review}>
          <header>
            <div>
              <strong>{r.author_name}</strong>
              <span>{[r.author_role, r.organization].filter(Boolean).join(', ')}</span>
            </div>
            <span>{r.rating ? `${r.rating} of 5 stars` : 'No rating'} · {new Date(r.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          </header>
          <p className={styles.quote}>{r.quote}</p>
          <dl>
            {r.relationship_context && <div><dt>About</dt><dd>{r.relationship_context}</dd></div>}
            {r.full_name && r.full_name !== r.author_name && <div><dt>Full name (private)</dt><dd>{r.full_name}</dd></div>}
            {r.contact && <div><dt>Contact (private)</dt><dd>{r.contact}</dd></div>}
            {r.external_url && <div><dt>Link</dt><dd><a href={r.external_url} target="_blank" rel="noopener noreferrer">{r.external_url}</a></dd></div>}
          </dl>
          <div className={styles.buttons}>
            {r.status !== 'approved' && (
              <button type="button" className={styles.approve} disabled={busy === r.id} onClick={() => change(r.id, { status: 'approved' })}>
                <Check size={16} aria-hidden="true" /> Approve
              </button>
            )}
            {r.status === 'approved' && (
              <button type="button" disabled={busy === r.id} aria-pressed={r.featured} onClick={() => change(r.id, { featured: !r.featured })}>
                <Star size={16} aria-hidden="true" fill={r.featured ? 'currentColor' : 'none'} /> {r.featured ? 'On the homepage' : 'Show on homepage'}
              </button>
            )}
            {(r.status === 'pending' || r.status === 'approved') && (
              <button type="button" disabled={busy === r.id} onClick={() => change(r.id, { status: 'rejected' })}>
                <X size={16} aria-hidden="true" /> {r.status === 'approved' ? 'Remove from website' : 'Do not use'}
              </button>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
