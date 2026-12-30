import EmailLink from '@/components/EmailLink';
import type { Metadata } from 'next';
import PageLayout from '@/components/PageLayout';
import layoutStyles from '@/components/PageLayout.module.css';
import AnimateOnScroll from '@/components/AnimateOnScroll';
import Link from 'next/link';
import { Compass as IconCompass } from '@/components/icons';

export const metadata: Metadata = {
  title: 'Become a Cybersecurity Mentor in Nigeria',
  description: 'Mentor cybersecurity students in Nigeria online, 2 to 4 hours a week on your own schedule. See what mentors do and how to apply as a volunteer.',
  keywords: 'volunteer mentor, cybersecurity mentor Nigeria, tech mentoring Africa, give back to tech community, cybersecurity instructor, Elitech Hub volunteer',
  alternates: { canonical: 'https://www.elitechub.com/volunteer' },
  openGraph: {
    title: 'Volunteer & Mentor | Elitech Hub',
    description: 'Join Elitech Hub as a volunteer mentor and help shape the next generation of African cybersecurity professionals.',
    url: 'https://www.elitechub.com/volunteer',
    images: [{ url: 'https://www.elitechub.com/images/og-default.jpg' }],
    type: 'website',
  }
};

export default function VolunteerPage() {
  return (
    <PageLayout>
      <AnimateOnScroll>
        <section className={layoutStyles.pageHero}>
          <span className={layoutStyles.pageHeroLabel}>Give Back</span>
          <h1 className={layoutStyles.pageHeroTitle}>
            Become a <span className={layoutStyles.accentRed}>Cybersecurity Mentor</span>
          </h1>
          <p className={layoutStyles.pageHeroSub}>
            Your cybersecurity expertise can change lives. Help guide the next generation of African cyber defenders.
          </p>
        </section>
      </AnimateOnScroll>

      <section className={layoutStyles.section}>
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 2rem 4rem' }}>
          <AnimateOnScroll>
            <div style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '1rem',
              padding: '2.5rem',
              marginBottom: '2rem',
            }}>
              <h2 style={{ color: 'white', fontWeight: 800, fontSize: '1.5rem', marginBottom: '1rem' }}>
                <IconCompass size="1em" className="inline-icon" aria-hidden="true" /> Mentorship Program
              </h2>
              <p style={{ color: '#94a3b8', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                As an Elitech Hub mentor, you&apos;ll guide students through their cybersecurity journey by answering questions, reviewing projects, and providing career advice based on your real-world experience.
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '2rem' }}>
                {['2 to 4 hours per week, fully flexible schedule', '1:1 sessions plus optional group guidance', 'Access to Elitech Hub resources and community'].map(item => (
                  <li key={item} style={{ color: '#94a3b8', paddingLeft: '1.5rem', position: 'relative' }}>
                    <span style={{ position: 'absolute', left: 0, color: 'var(--color-accent-bright)', fontWeight: 800 }}>✓</span>
                    {item}
                  </li>
                ))}
              </ul>
              <h2 style={{ color: 'white', fontWeight: 800, fontSize: '1.25rem', marginBottom: '0.75rem' }}>What our students are learning</h2>
              <p style={{ color: '#94a3b8', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                Classes are live and online, so you can mentor from anywhere. Students take the{' '}
                <Link href="/ai-training" style={{ color: 'var(--color-accent-bright)', textDecoration: 'underline' }}>6-week beginner course</Link>, the{' '}
                <Link href="/programs/ai-security" style={{ color: 'var(--color-accent-bright)', textDecoration: 'underline' }}>8-week AI security course</Link> or the{' '}
                <Link href="/programs/professional" style={{ color: 'var(--color-accent-bright)', textDecoration: 'underline' }}>16-week professional programme</Link>.
              </p>
              <h2 style={{ color: 'white', fontWeight: 800, fontSize: '1.25rem', marginBottom: '0.75rem' }}>What to put in your email</h2>
              <p style={{ color: '#94a3b8', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                Tell us your name, the security work you do, the topics you can help with and how many hours a week you can give. A link to your LinkedIn or portfolio helps too. Never send passwords or work secrets.
              </p>
              <EmailLink subject="Mentor Application"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: '#c3151c',
                  color: 'white',
                  padding: '0.875rem 2rem',
                  borderRadius: '8px',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                Apply to Mentor
              </EmailLink>
            </div>
          </AnimateOnScroll>

          <AnimateOnScroll>
            <div style={{ textAlign: 'center', marginTop: '3rem' }}>
              <p style={{ color: '#94a3b8', marginBottom: '1rem' }}>Want to contribute in other ways?</p>
              <Link href="/get-involved" style={{ display: 'inline-block', padding: '0.4rem 0', color: 'var(--color-accent-bright)', fontWeight: 700, textDecoration: 'underline' }}>
                See all ways to get involved →
              </Link>
            </div>
          </AnimateOnScroll>
        </div>
      </section>
    </PageLayout>
  );
}
