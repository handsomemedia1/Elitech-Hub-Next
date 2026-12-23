import React from 'react';
import PageLayout from '@/components/PageLayout';
import AnimateOnScroll from '@/components/AnimateOnScroll';
import { Heart } from '@/components/icons';
import { getSupabaseServerClient } from '@/lib/supabase';
import { MIN_LENGTH, REVIEW_COLUMNS, REVIEW_SERVICES, type Review, type ReviewServiceId } from '@/lib/reviews';
import { ReviewCard } from '@/components/ReviewStrip';
import styles from '../about/about.module.css';
import Link from 'next/link';

type Group = { id: string; title: string; services: ReviewServiceId[]; link: { href: string; label: string } | null };

const GROUPS: Group[] = [
  { id: 'courses', title: 'Cybersecurity courses', services: ['6-week', '8-week', '16-week', 'past-class'], link: { href: '/programs', label: 'See our cybersecurity courses' } },
  { id: 'mentoring', title: 'Mentoring and coaching', services: ['mentoring'], link: { href: '/coaching', label: 'See how coaching works' } },
  { id: 'websites', title: 'Websites and online stores', services: ['website'], link: { href: '/portfolio', label: 'See websites we have built' } },
  { id: 'security', title: 'Security checks and consultations', services: ['security'], link: { href: '/consultation', label: 'Book a consultation' } },
  { id: 'training', title: 'Staff training and workshops', services: ['corporate'], link: { href: '/programs/corporate-training', label: 'See staff training' } },
  { id: 'projects', title: 'Research and projects', services: ['project'], link: null },
];

export const metadata = {
  title: 'Elitech Hub Reviews: Students and Clients',
  description: 'Read Elitech Hub reviews from cybersecurity students, website clients and people we have mentored, grouped by what we did for them.',
  keywords: [
    'Elitech Hub reviews',
    'Elitech Hub testimonials',
    'Cybersecurity training reviews Nigeria',
    'Web development agency reviews'
  ],
  openGraph: {
    title: 'Elitech Hub Reviews: Students and Clients',
    description: 'Real feedback from our students and clients.',
    url: 'https://www.elitechub.com/testimonials',
    siteName: 'Elitech Hub',
    locale: 'en_NG',
    images: [{ url: 'https://www.elitechub.com/images/og-default.jpg', width: 1200, height: 630 }],
    type: 'website',
  },
  alternates: {
    canonical: 'https://www.elitechub.com/testimonials'
  }
};

export const revalidate = 3600;

export default async function TestimonialsPage() {
  const supabase = getSupabaseServerClient();
  
  const { data } = await supabase
    .from('testimonials')
    .select(REVIEW_COLUMNS)
    .eq('status', 'approved')
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false });

  // Featured first, one-line reviews last, newest first within each.
  const place = (r: Review) => (r.featured ? 0 : r.quote.length >= MIN_LENGTH ? 1 : 2);
  const reviews = ((data as Review[] | null) || []).sort((a, b) => place(a) - place(b));
  const groups = GROUPS.map((g) => {
    const labels: string[] = REVIEW_SERVICES.filter((s) => (g.services as readonly string[]).includes(s.id)).map((s) => s.label);
    return { ...g, reviews: reviews.filter((r) => labels.includes(r.relationship_context || '')) };
  });
  const placed = new Set(groups.flatMap((g) => g.reviews.map((r) => r.id)));
  const others = reviews.filter((r) => !placed.has(r.id));
  if (others.length) groups.push({ id: 'more', title: 'More reviews', services: [], link: null, reviews: others });
  const shown = groups.filter((g) => g.reviews.length > 0);

  return (
    <PageLayout>
      {/* Hero Section */}
      <section className={styles.hero} style={{ backgroundImage: "linear-gradient(135deg, rgba(15, 23, 42, 0.72) 0%, rgba(15, 23, 42, 0.88) 100%), url('/assets/images/programs-hero.webp')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <AnimateOnScroll direction="fade" delay={200}>
          <div className={styles.badge}>
            <Heart size={16} style={{ color: '#ef4444' }} />
            <span style={{ marginLeft: '8px' }}>Wall of Love</span>
          </div>
          <h1 className={styles.title}>
            Elitech Hub <span className="text-gradient-primary">Reviews</span>
          </h1>
          <p className={styles.subtitle} style={{ maxWidth: '700px', margin: '0 auto' }}>
            What our students and clients say, in their own words. To see the work itself, look at <Link href="/portfolio" style={{ textDecoration: 'underline' }}>our work</Link>.
          </p>
        </AnimateOnScroll>
      </section>

      {shown.length > 1 && (
        <nav aria-label="Jump to reviews" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center', padding: '2.5rem 5% 0' }}>
          {shown.map((g) => (
            <a key={g.id} href={`#${g.id}`} className="premium-button-outline">{g.title}</a>
          ))}
        </nav>
      )}

      {shown.length === 0 && (
        <p style={{ textAlign: 'center', padding: '4rem 5%', color: 'var(--color-text-secondary)' }}>Reviews are coming soon.</p>
      )}

      {shown.map((g) => (
        <section key={g.id} id={g.id} style={{ maxWidth: '1200px', margin: '0 auto', padding: '4rem 5% 1rem', scrollMarginTop: '80px' }}>
          <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.1rem)', fontWeight: 800, marginBottom: '1.5rem', color: 'var(--color-text-primary)' }}>{g.title}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: '1.5rem' }}>
            {g.reviews.map((r) => <ReviewCard key={r.id} review={r} />)}
          </div>
          {g.link && (
            <p style={{ marginTop: '1.25rem' }}>
              <Link href={g.link.href} style={{ color: 'var(--color-text-primary)', textDecoration: 'underline' }}>{g.link.label}</Link>
            </p>
          )}
        </section>
      ))}

      {/* CTA Section */}
      <section style={{ padding: '4rem 5%', background: 'var(--color-bg-base)', textAlign: 'center' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto', background: '#111317', border: '1px solid var(--color-border)', borderRadius: '1rem', padding: '3rem' }}>
          <h3 style={{ fontSize: '2rem', fontWeight: 800, color: 'white', marginBottom: '1rem' }}>Ready to start your journey?</h3>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>
            See the programmes, or ask us which one fits you.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link href="/programs" className="premium-button">
              Explore Programs
            </Link>
            <Link href="/services" className="premium-button-outline">
              Our Services
            </Link>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
