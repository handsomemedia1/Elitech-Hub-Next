import EmailLink from '@/components/EmailLink';
import { WhatsAppLink } from '@/components/WhatsApp';
import type { Metadata } from 'next';
import PageLayout from '@/components/PageLayout';
import ReviewStrip from '@/components/ReviewStrip';
import { COURSE_REVIEWS } from '@/lib/reviews';
import AnimateOnScroll from '@/components/AnimateOnScroll';
import Image from 'next/image';
import Link from 'next/link';
import { Mail, Phone, ExternalLink, Shield, Database, Award, BookOpen, Briefcase, GraduationCap, ChevronLeft } from '@/components/icons';
import { LinkedinLogo, PhosphorGlobe } from '@/components/PhosphorIcons';
import { ChatCircleText } from '@phosphor-icons/react/ssr';

export const metadata: Metadata = {
  title: { absolute: 'Elijah Adeyeye: Cybersecurity Teacher and Founder' },
  description: 'Elijah Adeyeye founded Elitech Hub and has taught cybersecurity since 2024. See his background, how he teaches and the live courses he runs in Nigeria.',
  alternates: { canonical: 'https://www.elitechub.com/founder' },
  openGraph: {
    title: 'Elijah Adeyeye: Cybersecurity Teacher and Founder',
    description: 'Elijah Adeyeye founded Elitech Hub and has taught cybersecurity since 2024. See his background, how he teaches and the live courses he runs in Nigeria.',
    url: 'https://www.elitechub.com/founder',
    images: [{ url: 'https://www.elitechub.com/images/og-default.jpg' }],
    type: 'profile',
  },
};

// Refresh hourly, so new reviews show up.
export const revalidate = 3600;

export default function FounderPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name: 'Elijah Adeyeye',
      jobTitle: 'Founder & Lead Instructor',
      worksFor: {
        '@type': 'Organization',
        name: 'Elitech Hub',
        url: 'https://www.elitechub.com'
      },
      url: 'https://www.elitechub.com/founder',
      sameAs: [
        'https://elijahadeyeye.vercel.app/',
        'https://orcid.org/0009-0005-4853-7813',
        'https://www.quora.com/profile/Elijah-Adeyeye'
      ],
      description: 'Elijah Adeyeye approaches digital security through a behavioral lens, leveraging his background in Psychology, Cybersecurity, and Data Analysis.',
      knowsAbout: ['Behavioral Cybersecurity', 'Data Analysis', 'Psychology', 'Ethical Hacking']
    }
  };

  return (
    <PageLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      
      {/* HERO SECTION */}
      <section style={{ 
        paddingTop: '120px', 
        paddingBottom: '4rem',
        background: 'linear-gradient(to bottom, var(--color-bg-base), var(--color-bg-main))'
      }}>
        <div className="container">
          <Link href="/about" className="back-link">
            <ChevronLeft size={16} /> Back to About
          </Link>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '4rem', alignItems: 'flex-start', marginTop: '2rem' }}>
            <AnimateOnScroll direction="left">
              <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
                <div style={{ position: 'relative', width: 'min(250px, 100%)', aspectRatio: '1', margin: '0 auto 2rem', borderRadius: '50%', overflow: 'hidden', border: '4px solid var(--color-border)', boxShadow: 'var(--shadow-glow)' }}>
                  <Image 
                    src="/assets/images/elijah-adeyeye.webp" 
                    alt="Elijah Adeyeye" 
                    fill
                    sizes="250px"
                    preload
                    style={{ objectFit: 'cover' }}
                  />
                </div>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Elijah Adeyeye</h1>
                <div style={{ color: 'var(--color-accent-bright)', fontWeight: '600', fontSize: '1.1rem', marginBottom: '1.5rem' }}>
                  Founder & Lead Instructor
                </div>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <EmailLink email="elijah@elitechub.com" className="premium-button" style={{ padding: '0.6rem 1.5rem' }}>
                    <Mail size={16} /> Contact
                  </EmailLink>
                  <a href="https://elijahadeyeye.vercel.app/" target="_blank" rel="noopener noreferrer" className="premium-button-outline">
                    <PhosphorGlobe size={16} /> Portfolio
                  </a>
                  <a href="https://www.quora.com/profile/Elijah-Adeyeye" target="_blank" rel="noopener noreferrer me" className="premium-button-outline">
                    <ChatCircleText size={16} weight="duotone" aria-hidden="true" /> Quora
                  </a>
                </div>
              </div>
            </AnimateOnScroll>
            
            <AnimateOnScroll direction="right" delay={200}>
              <div>
                <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem', color: 'var(--color-text-primary)' }}>
                  He teaches <span className="text-accent">cybersecurity</span> and studies how people behave
                </h2>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.1rem', lineHeight: '1.8', marginBottom: '1.5rem' }}>
                  Elijah founded Elitech Hub in Ibadan and has taught cybersecurity since 2024. He first taught and mentored for other organisations, then started his own classes. He has a B.Sc. in <strong>Guidance and Counselling</strong> from the University of Ibadan, with further training in <strong>cybersecurity and data analysis</strong>.
                </p>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.1rem', lineHeight: '1.8', marginBottom: '2rem' }}>
                  Many attacks start with a person, not a computer: a call, a message, a promise. That is why he teaches how scammers think as well as how systems work.
                </p>
                
                <div style={{ padding: '2rem', borderLeft: '4px solid var(--color-accent)', background: 'var(--color-bg-panel)', borderRadius: '0 12px 12px 0', marginBottom: '2rem', fontStyle: 'italic', color: 'var(--color-text-primary)', fontSize: '1.2rem' }}>
                  "Cybersecurity isn't just about firewalls—it's about profiling. Hackers study their victims' habits, fears, and routines. The safest systems are built by psychologists who speak code."
                </div>

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <span className="glass-panel" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <Shield size={16} color="var(--color-success)" /> Cybersecurity
                  </span>
                  <span className="glass-panel" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <Database size={16} color="#3b82f6" /> Data Analysis
                  </span>
                  <span className="glass-panel" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <Award size={16} color="#a855f7" /> B.Sc. Guidance and Counselling
                  </span>
                </div>
              </div>
            </AnimateOnScroll>
          </div>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: '4rem', maxWidth: '900px' }}>
        <h2 style={{ fontSize: '1.75rem', marginBottom: '1rem', color: 'var(--color-text-primary)' }}>How he learned, and how he teaches</h2>
        <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.8, marginBottom: '1rem' }}>
          Elijah started on a small laptop with 32GB of storage and less than 4GB of RAM. It could not install Python, so he practised PowerShell with what Windows already had and wrote Python in a browser. He collected certificates quickly and still found he was not good yet, because learning needs practice. So his classes are live, with labs, and you build things.
        </p>
        <h2 style={{ fontSize: '1.75rem', margin: '2rem 0 1rem', color: 'var(--color-text-primary)' }}>What he will tell you before you pay</h2>
        <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.8, marginBottom: '1rem' }}>
          Many people hope to finish a short course and get a job at once. Elijah will not promise you that. People study cybersecurity for 4 years at university, and some roles also need international certifications. A good course puts you on the right path, and your practice takes you further.
        </p>
        <h2 style={{ fontSize: '1.75rem', margin: '2rem 0 1rem', color: 'var(--color-text-primary)' }}>Learn with him</h2>
        <ul style={{ color: 'var(--color-text-secondary)', lineHeight: 2, paddingLeft: '1.25rem', margin: 0 }}>
          <li><Link href="/ai-training" style={{ textDecoration: 'underline' }}>Beginner cybersecurity course</Link>, 6 weeks</li>
          <li><Link href="/programs/ai-security" style={{ textDecoration: 'underline' }}>AI security and reverse engineering course</Link>, 8 weeks</li>
          <li><Link href="/programs/professional" style={{ textDecoration: 'underline' }}>Cybersecurity training with internship</Link>, 16 weeks</li>
          <li><Link href="/coaching" style={{ textDecoration: 'underline' }}>One-to-one cybersecurity mentorship</Link></li>
        </ul>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
          <Link href="/programs" className="premium-button">See courses, fees and dates</Link>
          <WhatsAppLink source="founder_page" className="premium-button-outline" message="Hello Elijah, I read your page and I'd like to ask about learning cybersecurity with you.">
            Ask Elijah on WhatsApp
          </WhatsAppLink>
        </div>
      </section>

      <ReviewStrip services={COURSE_REVIEWS} title="What his students say" />

      {/* EXPERTISE & PROJECTS */}
      <section className="container" style={{ paddingBottom: '4rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '2rem' }}>
          <AnimateOnScroll direction="up">
            <div className="glass-panel" style={{ padding: '2.5rem', height: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <Briefcase size={28} color="var(--color-accent)" />
                <h3 style={{ fontSize: '1.5rem' }}>Experience</h3>
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <li>
                  <div style={{ fontWeight: '600', color: 'var(--color-text-primary)', fontSize: '1.1rem' }}>Founder & Lead Instructor</div>
                  <div style={{ color: 'var(--color-accent-bright)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Elitech Hub</div>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>Plans and teaches the live courses, mentors students one-to-one, and works on websites and security checks for clients.</p>
                </li>
                {/* Additional experiences can be populated here */}
              </ul>
            </div>
          </AnimateOnScroll>

          <AnimateOnScroll direction="up" delay={150}>
            <div className="glass-panel" style={{ padding: '2.5rem', height: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <BookOpen size={28} color="#3b82f6" />
                <h3 style={{ fontSize: '1.5rem' }}>Publications</h3>
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <li>
                  <a href="https://orcid.org/0009-0005-4853-7813" target="_blank" rel="noopener noreferrer" style={{ display: 'block', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--color-border)', transition: 'all 0.2s ease' }} className="hover:border-blue-500">
                    <div style={{ fontWeight: '500', color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}>View ORCID Profile</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>
                      <ExternalLink size={14} /> 0009-0005-4853-7813
                    </div>
                  </a>
                </li>
              </ul>
            </div>
          </AnimateOnScroll>

          <AnimateOnScroll direction="up" delay={300}>
            <div className="glass-panel" style={{ padding: '2.5rem', height: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <GraduationCap size={28} color="#10b981" />
                <h3 style={{ fontSize: '1.5rem' }}>Education & Certifications</h3>
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <li>
                  <div style={{ fontWeight: '600', color: 'var(--color-text-primary)', fontSize: '1.1rem' }}>B.Sc. Guidance and Counselling (Psychology)</div>
                  <div style={{ color: 'var(--color-success)', fontSize: '0.9rem' }}>University of Ibadan</div>
                </li>
                <li>
                  <div style={{ fontWeight: '600', color: 'var(--color-text-primary)', fontSize: '1.1rem' }}>Advanced Data Analysis</div>
                  <div style={{ color: 'var(--color-success)', fontSize: '0.9rem' }}>Certification</div>
                </li>
                <li>
                  <div style={{ fontWeight: '600', color: 'var(--color-text-primary)', fontSize: '1.1rem' }}>Cybersecurity Specialist</div>
                  <div style={{ color: 'var(--color-success)', fontSize: '0.9rem' }}>Certification</div>
                </li>
              </ul>
            </div>
          </AnimateOnScroll>
        </div>
      </section>
    </PageLayout>
  );
}
