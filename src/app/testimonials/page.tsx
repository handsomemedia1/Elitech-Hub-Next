import React from 'react';
import PageLayout from '@/components/PageLayout';
import AnimateOnScroll from '@/components/AnimateOnScroll';
import { MessageCircle, Heart } from '@/components/icons';
import { getSupabaseServerClient } from '@/lib/supabase';
import { REVIEW_COLUMNS, type Review } from '@/lib/reviews';
import { ReviewCard } from '@/components/ReviewStrip';
import styles from '../about/about.module.css';
import Link from 'next/link';

export const metadata = {
  title: 'Testimonials & Student Reviews',
  description: 'See what our students, partners, and clients are saying about Elitech Hub. Read our verified testimonials.',
  keywords: [
    'Elitech Hub reviews',
    'Elitech Hub testimonials',
    'Cybersecurity training reviews Nigeria',
    'Web development agency reviews'
  ],
  openGraph: {
    title: 'Testimonials | Elitech Hub',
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

  const testimonials = data as Review[] | null;
  const featuredTestimonials = testimonials?.filter(t => t.featured) || [];
  const standardTestimonials = testimonials?.filter(t => !t.featured) || [];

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
            What Our <span className="text-gradient-primary">Students and Clients</span> Say
          </h1>
          <p className={styles.subtitle} style={{ maxWidth: '700px', margin: '0 auto' }}>
            Don't just take our word for it. Read reviews from the interns, volunteers, students and businesses we've worked with.
          </p>
        </AnimateOnScroll>
      </section>

      {/* Featured Testimonials */}
      {featuredTestimonials.length > 0 && (
        <section style={{ padding: '6rem 5%', background: 'var(--color-bg-base)' }}>
          <div className="container" style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
              <h2 style={{ fontSize: 'clamp(2rem, 4vw, 2.5rem)', fontWeight: 800, color: 'var(--color-text-primary)' }}>Featured Stories</h2>
              <div style={{ width: '60px', height: '4px', background: 'var(--color-primary)', margin: '1.5rem auto' }}></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '2rem' }}>
              {featuredTestimonials.map((t) => <ReviewCard key={t.id} review={t} />)}
            </div>
          </div>
        </section>
      )}

      {/* Standard Testimonials Grid */}
      <section style={{ padding: '6rem 5%', background: 'var(--color-bg-alt)' }}>
        <div className="container" style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <MessageCircle size={48} style={{ color: 'var(--color-primary)', margin: '0 auto 1rem' }} />
            <h2 style={{ fontSize: 'clamp(2rem, 4vw, 2.5rem)', fontWeight: 800, marginBottom: '1rem', color: 'var(--color-text-primary)' }}>
              Community Feedback
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
              Direct feedback collected from our diverse community.
            </p>
          </div>
          
          <div style={{ padding: '2rem 0' }}>
            {standardTestimonials.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: '1.5rem' }}>
                {standardTestimonials.map((t) => <ReviewCard key={t.id} review={t} />)}
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>More testimonials coming soon.</p>
            )}
          </div>
        </div>
      </section>
      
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
