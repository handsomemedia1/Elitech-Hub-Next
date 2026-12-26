import type { Metadata } from 'next';
import PageLayout from '@/components/PageLayout';
import layoutStyles from '@/components/PageLayout.module.css';
import styles from './services.module.css';
import AnimateOnScroll from '@/components/AnimateOnScroll';
import Link from 'next/link';
import { ShieldCheck, GraduationCap, ArrowRight, Skull, Shield, Microscope, CheckCircle2 } from '@/components/icons';
import { HubCard } from '@/components/HubCard';
import { Bot as IconBot, Globe as IconGlobe, Laptop as IconLaptop, ShieldCheck as IconShieldCheck } from '@/components/icons';


export const metadata: Metadata = {
  title: 'Cybersecurity, Web & AI Services in Nigeria',
  description:
    'Penetration testing, secure websites, AI chatbots and custom automation for businesses, schools and government bodies in Nigeria, from Elitech Hub.',
  keywords: [
    'cybersecurity services',
    'web development',
    'AI chatbot development',
    'penetration testing',
    'security awareness training',
    'corporate IT training',
    'cybersecurity research',
    'custom web application',
    'NDPR compliance',
    'Elitech Hub Nigeria',
  ],
  openGraph: {
    title: 'Cybersecurity, Web Dev & AI Services | Elitech Hub Nigeria',
    description:
      'From penetration testing and vCISO services to custom websites, AI chatbots, and automation scripts — Elitech Hub is Nigeria\'s full-stack tech and security partner.',
    url: 'https://www.elitechub.com/services',
    siteName: 'Elitech Hub',
    locale: 'en_NG',
    images: [
      {
        url: 'https://www.elitechub.com/images/og-default.jpg',
        width: 1200,
        height: 630,
        alt: 'Elitech Hub Services — Cybersecurity, Web Dev, AI Chatbots Nigeria',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cybersecurity, Web Dev & AI Chatbot Services in Nigeria',
    description:
      'Pentesting, custom websites, agentic AI apps, and corporate training — all from Elitech Hub.',
    images: ['https://www.elitechub.com/images/og-default.jpg'],
    site: '@ElitechHub',
  },
  alternates: { canonical: 'https://www.elitechub.com/services' },
};


export default function ServicesPage() {
  const jsonLd = [
    // --- BREADCRUMB ---
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.elitechub.com' },
        { '@type': 'ListItem', position: 2, name: 'Services', item: 'https://www.elitechub.com/services' },
      ],
    },
    // --- SERVICE 1: Cybersecurity Training ---
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': 'https://www.elitechub.com/services#training',
      name: 'Corporate Cybersecurity Training Nigeria',
      description:
        'Elitech Hub delivers corporate cybersecurity training, security awareness programs, and custom curriculum for organisations in Lagos, Ibadan, Abuja, and across Nigeria.',
      url: 'https://www.elitechub.com/services',
      provider: { '@type': 'Organization', '@id': 'https://www.elitechub.com/#organization', name: 'Elitech Hub' },
      serviceType: 'Cybersecurity Training',
      areaServed: [{ '@type': 'Country', name: 'Nigeria' }, { '@type': 'City', name: 'Lagos' }, { '@type': 'City', name: 'Ibadan' }],
    },
    // --- SERVICE 2: Penetration Testing ---
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': 'https://www.elitechub.com/services#pentesting',
      name: 'Penetration Testing & Security Consulting Nigeria',
      description:
        'Web application pentesting, network penetration testing, mobile security assessment, cloud infrastructure auditing, vCISO, ISO 27001, and NDPR compliance consulting for Nigerian businesses.',
      url: 'https://www.elitechub.com/services',
      provider: { '@type': 'Organization', '@id': 'https://www.elitechub.com/#organization', name: 'Elitech Hub' },
      serviceType: 'Penetration Testing',
      areaServed: [{ '@type': 'Country', name: 'Nigeria' }, { '@type': 'City', name: 'Lagos' }, { '@type': 'City', name: 'Ibadan' }],
    },
    // --- SERVICE 3: Web Development ---
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': 'https://www.elitechub.com/services#webdev',
      name: 'Custom Website Development Nigeria',
      description:
        'Elitech Hub builds custom, premium websites and web applications for businesses in Lagos, Ibadan, Abuja, and across Nigeria. Fast, secure, and SEO-optimised.',
      url: 'https://www.elitechub.com/services',
      provider: { '@type': 'Organization', '@id': 'https://www.elitechub.com/#organization', name: 'Elitech Hub' },
      serviceType: 'Web Development',
      areaServed: [{ '@type': 'Country', name: 'Nigeria' }, { '@type': 'City', name: 'Lagos' }, { '@type': 'City', name: 'Ibadan' }, { '@type': 'City', name: 'Abuja' }],
    },
    // --- SERVICE 4: AI Chatbot / Agentic AI ---
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': 'https://www.elitechub.com/services#aichatbot',
      name: 'AI Chatbot & Agentic AI Application Development Nigeria',
      description:
        'Elitech Hub builds custom AI chatbots, agentic AI applications, and intelligent automation systems for Nigerian businesses. Powered by large language models and real-time data integration.',
      url: 'https://www.elitechub.com/services',
      provider: { '@type': 'Organization', '@id': 'https://www.elitechub.com/#organization', name: 'Elitech Hub' },
      serviceType: 'AI Application Development',
      areaServed: [{ '@type': 'Country', name: 'Nigeria' }],
    },
    // --- SERVICE 5: Custom Scripts ---
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': 'https://www.elitechub.com/services#scripts',
      name: 'Custom Script Development for Organisations Nigeria',
      description:
        'Elitech Hub writes bespoke Python, PowerShell, and Bash automation scripts for organisations. Security scripts, data processing pipelines, DevOps automation, and more.',
      url: 'https://www.elitechub.com/services',
      provider: { '@type': 'Organization', '@id': 'https://www.elitechub.com/#organization', name: 'Elitech Hub' },
      serviceType: 'Custom Software Development',
      areaServed: [{ '@type': 'Country', name: 'Nigeria' }],
    },
    // --- SERVICE 6: Research ---
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': 'https://www.elitechub.com/services#research',
      name: 'Cybersecurity Research & Threat Intelligence Nigeria',
      description:
        'Community-driven cybersecurity research covering threat intelligence, malware analysis, reverse engineering, blockchain security, and open-source security tooling.',
      url: 'https://www.elitechub.com/services',
      provider: { '@type': 'Organization', '@id': 'https://www.elitechub.com/#organization', name: 'Elitech Hub' },
      serviceType: 'Cybersecurity Research',
      areaServed: [{ '@type': 'Country', name: 'Nigeria' }],
    },
    // --- FAQ PAGE (People Also Ask targeting) ---
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Does Elitech Hub build websites and AI chatbots?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Elitech Hub builds custom websites and agentic AI applications including intelligent chatbots for businesses in Nigeria. Services are available remotely across all states.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can Elitech Hub write custom automation scripts for my organisation?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Elitech Hub writes bespoke Python, PowerShell, and Bash scripts for organisations, including security automation, data processing, and DevOps pipelines.',
          },
        },
        {
          '@type': 'Question',
          name: 'Does Elitech Hub offer penetration testing in Nigeria?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Elitech Hub provides web application pentesting, network penetration testing, mobile app security assessments, and cloud infrastructure auditing for Nigerian businesses.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can Elitech Hub help with NDPR compliance in Nigeria?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Elitech Hub offers ISO 27001 and NDPR readiness consulting, virtual CISO (vCISO) services, and incident response planning for Nigerian organisations.',
          },
        },
        {
          '@type': 'Question',
          name: 'Does Elitech Hub offer corporate cybersecurity training?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Elitech Hub delivers corporate security awareness training, custom curriculum development, and on-site or remote training for teams across Nigeria.',
          },
        },
      ],
    },
  ];

  return (
    <PageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero */}
      <section className={layoutStyles.pageHero}>
        <AnimateOnScroll direction="fade" delay={200}>
          <span className={layoutStyles.pageHeroLabel} style={{ color: '#ef4444' }}>Our Services</span>
          <h1 className={layoutStyles.pageHeroTitle}>
            <span className="text-gradient-primary">Cybersecurity, Website and AI</span> Services in Nigeria
          </h1>
          <p className={layoutStyles.pageHeroSub}>
            We build websites and chatbots, test systems for weaknesses and train staff. Choose what you need below. The starting prices are on the cards.
          </p>
        </AnimateOnScroll>
      </section>

      {/* === SERVICES HUB CARDS — link to dedicated sub-pages === */}
      <section style={{ padding: '3rem 5% 0' }}>
        <AnimateOnScroll direction="fade">
          <p style={{ textAlign: 'center', color: 'var(--color-accent-bright)', fontWeight: 800, letterSpacing: '0.15em', fontSize: '0.8rem', marginBottom: '0.5rem' }}>EXPLORE BY SERVICE</p>
          <h2 style={{ textAlign: 'center', color: 'white', fontSize: 'clamp(1.3rem, 2.5vw, 1.9rem)', fontWeight: 800, marginBottom: '2rem' }}>What do you need help with?</h2>
        </AnimateOnScroll>
        <AnimateOnScroll direction="up">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(250px, 100%), 1fr))', gap: '1rem', maxWidth: '1100px', margin: '0 auto 1rem' }}>
            <HubCard href="/services/web-development" icon={<IconGlobe size="1em" aria-hidden="true" />} label="Web Development" sub="From ₦250,000" color="#3b82f6" />
            <HubCard href="/services/ai-chatbots" icon={<IconBot size="1em" aria-hidden="true" />} label="AI Chatbots & Agents" sub="From ₦300,000" color="#a855f7" />
            <HubCard href="/services/penetration-testing" icon={<IconShieldCheck size="1em" aria-hidden="true" />} label="Penetration Testing" sub="From ₦300,000" color="#ef4444" />
            <HubCard href="/services/custom-scripts" icon={<IconLaptop size="1em" aria-hidden="true" />} label="Custom Scripts" sub="From ₦300,000" color="#10b981" />
            <HubCard href="/services/business-website" icon={<IconGlobe size="1em" aria-hidden="true" />} label="Business Websites" sub="From ₦250,000" color="#3b82f6" />
            <HubCard href="/services/online-store" icon={<IconGlobe size="1em" aria-hidden="true" />} label="Online Stores" sub="From ₦1,200,000" color="#3b82f6" />
            <HubCard href="/services/school-website" icon={<IconGlobe size="1em" aria-hidden="true" />} label="School Websites" sub="From ₦250,000" color="#3b82f6" />
            <HubCard href="/services/website-maintenance" icon={<IconShieldCheck size="1em" aria-hidden="true" />} label="Website Maintenance" sub="From ₦50,000 a month" color="#3b82f6" />
            <HubCard href="/programs/corporate-training" icon={<GraduationCap size="1em" aria-hidden="true" />} label="Staff Training" sub="Priced for your team" color="#f59e0b" />
          </div>
        </AnimateOnScroll>
      </section>

      {/* Main Services */}
      <section className={layoutStyles.section}>
        <AnimateOnScroll direction="fade">
          <div className={styles.sectionHeader} style={{ marginBottom: '4rem' }}>
            <h2 className={styles.sectionTitle}>Our Services</h2>
            <p className={styles.sectionDesc}>Three core areas of expertise: Education, Security Solutions, and Research Innovation</p>
          </div>
        </AnimateOnScroll>

        <div className={styles.grid3Col}>
          {/* Education */}
          <AnimateOnScroll direction="up" delay={100}>
            <div className={styles.serviceCard} style={{ borderColor: 'rgba(195, 21, 28, 0.3)' }}>
              <div className={styles.serviceIcon} style={{ background: 'linear-gradient(135deg, #c3151c, #991B1B)' }}>
                <GraduationCap size={32} />
              </div>
              <h3 className={styles.serviceTitle} style={{ color: '#ef4444' }}>Education & Training</h3>
              <p className={styles.serviceDesc}>Comprehensive cybersecurity training for individuals and organizations</p>

              <div className={styles.serviceGroup}>
                <h4 aria-level={3}>For Individuals:</h4>
                <ul>
                  <li><CheckCircle2 size={16} color="#ef4444" /> AI-Powered Cybersecurity (6 Weeks)</li>
                  <li><CheckCircle2 size={16} color="#ef4444" /> AI Security and Reverse Engineering</li>
                  <li><CheckCircle2 size={16} color="#ef4444" /> 16-Week Professional Programme</li>
                  <li><CheckCircle2 size={16} color="#ef4444" /> Practical Internship Experience</li>
                  <li><CheckCircle2 size={16} color="#ef4444" /> 1-on-1 Mentorship &amp; Career Support</li>
                </ul>
              </div>

              <div className={styles.serviceGroup}>
                <h4 aria-level={3}>For Organizations:</h4>
                <ul>
                  <li><CheckCircle2 size={16} color="#ef4444" /> Corporate Training Programs</li>
                  <li><CheckCircle2 size={16} color="#ef4444" /> Security Awareness Training</li>
                  <li><CheckCircle2 size={16} color="#ef4444" /> Custom Curriculum Development</li>
                  <li><CheckCircle2 size={16} color="#ef4444" /> On-site or Remote Delivery</li>
                </ul>
              </div>

              <div className={styles.serviceActions}>
                <Link href="/programs" className={styles.btnPrimary}>View Programs</Link>
                <Link href="/contact" className={styles.btnOutline}>Get Quote</Link>
              </div>
            </div>
          </AnimateOnScroll>

          {/* Security Solutions */}
          <AnimateOnScroll direction="up" delay={300}>
            <div className={styles.serviceCard} style={{ borderColor: 'rgba(16, 185, 129, 0.3)' }}>
              <div className={styles.serviceIcon} style={{ background: 'linear-gradient(135deg, #059669, #047857)' }}>
                <ShieldCheck size={32} />
              </div>
              <h3 className={styles.serviceTitle} style={{ color: '#10b981' }}>Security Solutions</h3>
              <p className={styles.serviceDesc}>Protecting your business with enterprise-grade security consulting and testing</p>

              <div className={styles.serviceGroup}>
                <h4 aria-level={3}>Offensive Security:</h4>
                <ul>
                  <li><CheckCircle2 size={16} color="#10b981" /> Web Application Pentesting</li>
                  <li><CheckCircle2 size={16} color="#10b981" /> Network Penetration Testing</li>
                  <li><CheckCircle2 size={16} color="#10b981" /> Mobile App Security Assessment</li>
                  <li><CheckCircle2 size={16} color="#10b981" /> Cloud Infrastructure Auditing</li>
                </ul>
              </div>

              <div className={styles.serviceGroup}>
                <h4 aria-level={3}>Defensive & Consulting:</h4>
                <ul>
                  <li><CheckCircle2 size={16} color="#10b981" /> Virtual CISO (vCISO) Services</li>
                  <li><CheckCircle2 size={16} color="#10b981" /> ISO 27001 / NDPR Readiness</li>
                  <li><CheckCircle2 size={16} color="#10b981" /> Vulnerability Assessment</li>
                  <li><CheckCircle2 size={16} color="#10b981" /> Incident Response Planning</li>
                </ul>
              </div>

              <div className={styles.serviceActions}>
                <Link href="/contact" className={styles.btnGreen}>Request Assessment</Link>
              </div>
            </div>
          </AnimateOnScroll>

          {/* Research */}
          <AnimateOnScroll direction="up" delay={500}>
            <div className={styles.serviceCard} style={{ borderColor: 'rgba(59, 130, 246, 0.3)' }}>
              <div className={styles.serviceIcon} style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}>
                <Microscope size={32} />
              </div>
              <h3 className={styles.serviceTitle} style={{ color: '#3b82f6' }}>Research & Innovation</h3>
              <p className={styles.serviceDesc}>Pushing the boundaries of cybersecurity through community-driven research</p>

              <div className={styles.serviceGroup}>
                <h4 aria-level={3}>Our Focus Areas:</h4>
                <ul>
                  <li><CheckCircle2 size={16} color="#3b82f6" /> Threat Intelligence Analysis</li>
                  <li><CheckCircle2 size={16} color="#3b82f6" /> Malware & Reverse Engineering</li>
                  <li><CheckCircle2 size={16} color="#3b82f6" /> Open Source Security Tools</li>
                  <li><CheckCircle2 size={16} color="#3b82f6" /> Blockchain Security Research</li>
                </ul>
              </div>

              <div className={styles.serviceGroup}>
                <h4 aria-level={3}>For Researchers:</h4>
                <ul>
                  <li><CheckCircle2 size={16} color="#3b82f6" /> Access to Cyber Lab</li>
                  <li><CheckCircle2 size={16} color="#3b82f6" /> Research Grants & Funding</li>
                  <li><CheckCircle2 size={16} color="#3b82f6" /> Publication Support</li>
                  <li><CheckCircle2 size={16} color="#3b82f6" /> Collaborative Projects</li>
                </ul>
              </div>

              <div className={styles.serviceActions}>
                <Link href="/research" className={styles.btnBlue}>Explore Research</Link>
                <Link href="/researcher-guidelines" className={styles.btnOutline}>Join Lab</Link>
              </div>
            </div>
          </AnimateOnScroll>
        </div>
      </section>
    </PageLayout>
  );
}
