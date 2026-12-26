import React, { Suspense } from 'react';
import PageLayout from '@/components/PageLayout';
import ApplyForm from './ApplyForm';
import styles from './apply.module.css';
import AnimateOnScroll from '@/components/AnimateOnScroll';
import PriceDisplay from '@/components/PriceDisplay';
import { getNextCohort } from '@/lib/cohort';
import { 
  Rocket, 
  Users, 
  CreditCard, 
  Check, 
  Briefcase 
} from '@/components/icons';

export const metadata = {
  title: { absolute: 'Apply for Cybersecurity Training in Nigeria | Elitech Hub' },
  description:
    'Apply in 3 short steps for a 6, 8 or 16-week live online cybersecurity course, from ₦100,000. Applying is free, and you can ask questions before you pay.',
  keywords: [
    'apply cybersecurity bootcamp Nigeria',
    'enroll cybersecurity training Lagos',
    'cybersecurity program application Nigeria',
    'start cybersecurity career Nigeria',
    'Elitech Hub apply',
    'cybersecurity course enrollment Nigeria',
    'cybersecurity bootcamp registration Nigeria',
    'IT training application Nigeria',
  ],
  openGraph: {
    title: 'Apply to Elitech Hub | Start Your Cybersecurity Career',
    description: 'Live online cybersecurity courses from ₦100,000. Applying is free, and you can ask questions before you pay.',
    url: 'https://www.elitechub.com/apply',
    siteName: 'Elitech Hub',
    locale: 'en_NG',
    images: [{ url: 'https://www.elitechub.com/images/og-default.jpg', width: 1200, height: 630 }],
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'Apply to Elitech Hub Nigeria', site: '@ElitechHub' },
  alternates: { canonical: 'https://www.elitechub.com/apply' },
};


// Refresh hourly, so a new start date saved in Admin > Settings shows up here.
export const revalidate = 3600;

export default async function ApplyPage() {
  const cohort = await getNextCohort();
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.elitechub.com' },
        { '@type': 'ListItem', position: 2, name: 'Apply', item: 'https://www.elitechub.com/apply' },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'EducationalOrganization',
      name: 'Elitech Hub',
      url: 'https://www.elitechub.com',
      potentialAction: [
        { '@type': 'ApplyAction', target: 'https://www.elitechub.com/apply?program=ai6', name: 'Apply for the 6-Week AI-Powered Cybersecurity Programme' },
        { '@type': 'ApplyAction', target: 'https://www.elitechub.com/apply?program=prof16', name: 'Apply for 16-Week Professional Program' },
        { '@type': 'ApplyAction', target: 'https://www.elitechub.com/apply?program=ai_security', name: 'Apply for the 8-Week AI Security and Reverse Engineering Course' },
      ],
    },
  ];


  return (
    <PageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <div className={styles.container}>
        {/* Program selector banner */}
        <section style={{ padding: '2rem 5% 0', maxWidth: '900px', margin: '0 auto' }}>
          <AnimateOnScroll direction="fade">
            <p style={{ textAlign: 'center', color: 'var(--color-accent-bright)', fontWeight: 800, letterSpacing: '0.12em', fontSize: '0.78rem', marginBottom: '0.75rem' }}>CHOOSE YOUR PROGRAM</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(190px, 100%), 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
              {[
                { href: '/ai-training', label: '6-Week Beginner Course', price: <PriceDisplay courseId="ai_training" fallback="₦100,000" />, color: '#ef4444' },
                { href: '/programs/ai-security', label: '8-Week AI Security', price: <PriceDisplay courseId="ai_security" fallback="₦200,000" />, color: '#8b5cf6' },
                { href: '/programs/professional', label: '16-Week Professional', price: <><PriceDisplay courseId="professional" fallback="₦350,000" /> · Internship</>, color: '#a855f7' },
                { href: '/programs/corporate-training', label: 'Corporate Training', price: 'Custom quote', color: '#06b6d4' },
              ].map((p) => (
                <a key={p.href} href={p.href} style={{ display: 'block', background: 'var(--color-bg-panel)', border: `1px solid ${p.color}33`, borderRadius: '12px', padding: '1.25rem', textDecoration: 'none', textAlign: 'center', transition: 'border-color 0.2s' }}>
                  <div style={{ color: 'white', fontWeight: 800, fontSize: '0.95rem', marginBottom: '0.35rem' }}>{p.label}</div>
                  <div style={{ color: p.color, fontWeight: 700, fontSize: '0.82rem' }}>{p.price}</div>
                  <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.75rem', marginTop: '0.35rem' }}>View full details →</div>
                </a>
              ))}
            </div>
          </AnimateOnScroll>
        </section>

        {/* Page Hero */}
        <section className={styles.hero}>
          <AnimateOnScroll direction="fade">
            <span className={styles.label}>{cohort ? `6 and 8-Week Classes Start ${cohort.label}` : 'Join The Next Class'}</span>
            <h1 className={styles.title}>Apply for Cybersecurity Training</h1>
            <p className={styles.subtitle}>
              Applying is free and has 3 short steps. We reply within 48 hours, and you can ask us anything before you pay.
            </p>
          </AnimateOnScroll>
        </section>

        {/* Application Steps */}
        <AnimateOnScroll direction="up" delay={100}>
          <section className={styles.steps}>
            <div className={`${styles.stepItem} ${styles.active}`}>
              <div className={styles.stepNumber}>1</div>
              <div className={styles.stepText}>Submit Application</div>
            </div>
            <div className={styles.stepItem}>
              <div className={styles.stepNumber}>2</div>
              <div className={styles.stepText}>Admissions Review<br/>(24-48hrs)</div>
            </div>
            <div className={styles.stepItem}>
              <div className={styles.stepNumber}>3</div>
              <div className={styles.stepText}>Orientation Call</div>
            </div>
            <div className={styles.stepItem}>
              <div className={styles.stepNumber}>4</div>
              <div className={styles.stepText}>Begin Training</div>
            </div>
          </section>
        </AnimateOnScroll>

        {/* Application Form Component */}
        <AnimateOnScroll direction="up" delay={200}>
          <Suspense fallback={<div style={{ textAlign: 'center', color: '#94a3b8', padding: '3rem 0' }}>Loading application form...</div>}>
            <ApplyForm />
          </Suspense>
        </AnimateOnScroll>

        {/* Why Apply Now */}
        <section className={styles.whyApplyGrid}>
          <AnimateOnScroll direction="up" delay={100}>
            <div className={styles.card}>
              <div className={styles.cardIcon}>
                <Users size={40} color="#22d3ee" />
              </div>
              <h3 aria-level={2} className={styles.cardTitle}>Small Classes</h3>
              <p className={styles.cardText}>
                {cohort?.seats && cohort.aiSecuritySeats ? `The next 6-week class has ${cohort.seats} seats, and the 8-week class has ${cohort.aiSecuritySeats}. ` : ''}We keep class sizes small so every student gets personal attention.
              </p>
            </div>
          </AnimateOnScroll>
          <AnimateOnScroll direction="up" delay={200}>
            <div className={styles.card}>
              <div className={styles.cardIcon}>
                <Rocket size={40} color="#f59e0b" />
              </div>
              <h3 aria-level={2} className={styles.cardTitle}>{cohort ? `Starts ${cohort.label}` : 'Next Class'}</h3>
              <p className={styles.cardText}>
                {cohort
                  ? `The next 6-week and 8-week classes begin on ${cohort.longLabel}. Classes are live and online, and your class votes on the days and times.`
                  : 'Apply now and we will tell you the next start date. Classes are live and online.'}
              </p>
            </div>
          </AnimateOnScroll>
          <AnimateOnScroll direction="up" delay={300}>
            <div className={styles.card}>
              <div className={styles.cardIcon}>
                <CreditCard size={40} color="#10b981" />
              </div>
              <h3 aria-level={2} className={styles.cardTitle}>Pay in 2 Parts (16-Week Only)</h3>
              <p className={styles.cardText}>
                The 16-week fee can be split into 2 payments at most. The 6 and 8-week fees are paid once. All payments are non-refundable.
              </p>
            </div>
          </AnimateOnScroll>
        </section>

        {/* Bottom Section */}
        <section className={styles.bottomSection}>
          <AnimateOnScroll direction="left" delay={100}>
            <div className={styles.infoCard}>
              <h3 aria-level={2} className={styles.infoTitle}>
                <Briefcase size={24} color="#38bdf8" /> What Happens in the Internship
              </h3>
              <ul className={styles.infoList}>
                <li>
                  <span className={styles.infoIcon}><Check size={16} /></span>
                  <div>
                    <strong style={{ color: '#f8fafc' }}>You get a real task, online</strong><br/>
                    It depends on what you&apos;ve learned and what a partner company needs, such as checking network security or troubleshooting a website.
                  </div>
                </li>
                <li>
                  <span className={styles.infoIcon}><Check size={16} /></span>
                  <div>
                    <strong style={{ color: '#f8fafc' }}>Sensitive work starts with simulated data</strong><br/>
                    You show how you handle it first, before you work on the real problem.
                  </div>
                </li>
                <li>
                  <span className={styles.infoIcon}><Check size={16} /></span>
                  <div>
                    <strong style={{ color: '#f8fafc' }}>You finish with a stamped report</strong><br/>
                    It shows what you did, so you can add the work to your CV. The internship is unpaid, and we don&apos;t promise a job.
                  </div>
                </li>
              </ul>
            </div>
          </AnimateOnScroll>

          <AnimateOnScroll direction="right" delay={200}>
            <div className={styles.infoCard}>
              <h3 aria-level={2} className={styles.infoTitle}>
                <CreditCard size={24} color="#38bdf8" /> Payment Information
              </h3>
              <ul className={styles.infoList}>
                <li>
                  <span className={styles.infoIcon}><Check size={16} /></span>
                  <div>
                    <strong style={{ color: '#f8fafc' }}>Pay in 2 Installments (16-Week class only)</strong><br/>
                    Pay part now and the rest in a second installment. Ask us for the dates before you pay.
                  </div>
                </li>
                <li>
                  <span className={styles.infoIcon}><Check size={16} /></span>
                  <div>
                    <strong style={{ color: '#f8fafc' }}>Bank Transfer Available</strong><br/>
                    Secure direct bank transfers supported for all major local and international banks.
                  </div>
                </li>
                <li>
                  <span className={styles.infoIcon}><Check size={16} /></span>
                  <div>
                    <strong style={{ color: '#f8fafc' }}>Refund Policy</strong><br/>
                    All payments are non-refundable. We advise you to ask necessary questions before paying.
                  </div>
                </li>
              </ul>
            </div>
          </AnimateOnScroll>
        </section>
      </div>
    </PageLayout>
  );
}
