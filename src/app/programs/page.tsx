import React from 'react';
import PageLayout from '@/components/PageLayout';
import Link from 'next/link';
import styles from './programs.module.css';
import { WhatsAppLink } from '@/components/WhatsApp';
import ProgramsApplyForm from './ProgramsApplyForm';
import { WhatsappLogo } from '@/components/icons';

import layoutStyles from '@/components/PageLayout.module.css';
import AnimateOnScroll from '@/components/AnimateOnScroll';
import PriceDisplay from '@/components/PriceDisplay';
import { getNextCohort, getProfessionalLabel } from '@/lib/cohort';
import TeacherCard from '@/components/TeacherCard';
import ReviewStrip from '@/components/ReviewStrip';
import { COURSE_REVIEWS } from '@/lib/reviews';
import table from '@/components/money/money.module.css';
import NextClassPill from '@/components/NextClassPill';
import { 
  GraduationCap, ShieldCheck, Briefcase, Zap, Crown, Building2, 
  ArrowRight, ShieldAlert, CheckCircle2, ChevronDown, Terminal,
  Network, Search, Server, FileSearch, Flag, Target, Award,
  Database, Code, Brain, ChevronRight, Sparkles, Calendar,
  Globe, Clock, Users, Shield, BookOpen, UserPlus, Check, Send
} from '@/components/icons';
import { Crown as IconCrown, Zap as IconZap } from '@/components/icons';
import { Check as IconCheck } from '@/components/icons';

const ADMISSIONS_MESSAGE =
  "Hi Elitech Hub, I'm interested in your cybersecurity programs. Can you tell me about the next cohort, fees and payment options?";

export const metadata = {
  title: { absolute: 'Cybersecurity Courses in Nigeria: Fees and Start Dates' },
  description:
    'Compare three live online cybersecurity courses in Nigeria: 6 weeks for ₦100,000, 8 weeks for ₦200,000 and 16 weeks for ₦350,000, with start dates.',
  keywords: [
    // LOCAL (high-intent, low competition)
    'cybersecurity training in Lagos',
    'cybersecurity course in Nigeria',
    'ethical hacking course Lagos',
    'learn cybersecurity in Lagos',
    'cybersecurity training Ibadan',
    'cybersecurity course Ibadan',
    'ethical hacking Oyo State',
    'cybersecurity bootcamp Nigeria',
    'cybersecurity school Nigeria',
    'IT security training Nigeria',
    'online cybersecurity Nigeria',
    // PROGRAM-SPECIFIC
    'AI cybersecurity course',
    'CompTIA Security+ training Nigeria',
    'CEH training Lagos',
    'OSCP prep Nigeria',
    '6 week cybersecurity bootcamp',
    '16 week cybersecurity program',
    // INTENT-BASED
    'cybersecurity jobs Nigeria',
    'how to learn cybersecurity in Nigeria',
    'cybersecurity internship Nigeria',
    'cybersecurity career Nigeria',
    'cybersecurity for beginners Nigeria',
    // LLM-TARGETED (how people ask AI assistants)
    'best cybersecurity school in Nigeria',
    'how to become a hacker in Nigeria',
    'how to get into cybersecurity in Nigeria',
    'cybersecurity certification Nigeria cost',
  ],
  openGraph: {
    title: 'Cybersecurity Courses in Nigeria: Fees and Start Dates',
    description:
      'Compare three live online cybersecurity courses in Nigeria: 6 weeks for ₦100,000, 8 weeks for ₦200,000 and 16 weeks for ₦350,000, with start dates.',
    url: 'https://www.elitechub.com/programs',
    siteName: 'Elitech Hub',
    locale: 'en_NG',
    images: [
      {
        url: 'https://www.elitechub.com/images/og-default.jpg',
        width: 1200,
        height: 630,
        alt: 'Elitech Hub Cybersecurity Programs in Nigeria',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cybersecurity Courses in Nigeria: Fees and Start Dates',
    description:
      'Compare three live online cybersecurity courses in Nigeria: 6 weeks for ₦100,000, 8 weeks for ₦200,000 and 16 weeks for ₦350,000, with start dates.',
    images: ['https://www.elitechub.com/images/og-default.jpg'],
  },
  alternates: {
    canonical: 'https://www.elitechub.com/programs',
  },
};


// Refresh hourly, so a new start date saved in Admin > Settings shows up here.
export const revalidate = 3600;

export default async function ProgramsPage() {
  const [cohort, professional] = await Promise.all([getNextCohort(), getProfessionalLabel()]);
  const jsonLd = [
    // ——— COURSE 1: AI 6-Week with pricing ———
    {
      '@context': 'https://schema.org',
      '@type': 'Course',
      '@id': 'https://www.elitechub.com/programs#ai6week',
      name: 'AI-Powered Cybersecurity Programme (6 Weeks)',
      description:
        'Master AI security systems, Python scripting, PowerShell, and Ubuntu in this 6-week virtual programme: 4 weeks of live training and 2 weeks of internship experience.',
      url: 'https://www.elitechub.com/ai-training',
      image: 'https://www.elitechub.com/images/og-default.jpg',
      inLanguage: 'en',
      availableLanguage: ['English'],
      provider: {
        '@type': 'Organization',
        '@id': 'https://www.elitechub.com/#organization',
        name: 'Elitech Hub',
        sameAs: 'https://www.elitechub.com',
      },
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: 'Online',
        courseWorkload: 'PT15H',
        ...(cohort && { startDate: cohort.iso }),
        location: { '@type': 'VirtualLocation', url: 'https://www.elitechub.com' },
      },
      offers: {
        '@type': 'Offer',
        price: '100000',
        priceCurrency: 'NGN',
        eligibleRegion: {
          '@type': 'Country',
          name: 'NG',
        },
        availability: 'https://schema.org/InStock',
        url: 'https://www.elitechub.com/apply?program=ai6week',
      },
    },
    // ——— COURSE 2: 8-Week AI Security and Reverse Engineering ———
    {
      '@context': 'https://schema.org',
      '@type': 'Course',
      '@id': 'https://www.elitechub.com/programs#aisecurity',
      name: 'AI Security and Reverse Engineering',
      description:
        'An 8-week specialization (6 weeks of training, then 2 weeks of unpaid internship experience) covering AI security, prompt injection, reverse engineering and vulnerability research.',
      url: 'https://www.elitechub.com/programs/ai-security',
      image: 'https://www.elitechub.com/images/og-default.jpg',
      inLanguage: 'en',
      provider: {
        '@type': 'Organization',
        '@id': 'https://www.elitechub.com/#organization',
        name: 'Elitech Hub',
      },
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: 'Online',
        location: { '@type': 'VirtualLocation', url: 'https://www.elitechub.com' },
      },
      offers: {
        '@type': 'Offer',
        price: '200000',
        priceCurrency: 'NGN',
        eligibleRegion: {
          '@type': 'Country',
          name: 'NG',
        },
        availability: 'https://schema.org/InStock',
        url: 'https://www.elitechub.com/apply?program=ai_security',
      },
    },
    // ——— COURSE 3: 16-Week Professional Program with pricing ———
    {
      '@context': 'https://schema.org',
      '@type': 'Course',
      '@id': 'https://www.elitechub.com/programs#prof16',
      name: '16-Week Professional Cybersecurity Programme',
      description:
        'A 16-week cybersecurity programme: 12 weeks of training and 4 weeks of unpaid internship experience, 1-on-1 mentorship, CompTIA Security+, CEH, and OSCP preparation.',
      url: 'https://www.elitechub.com/programs/professional',
      image: 'https://www.elitechub.com/images/og-default.jpg',
      inLanguage: 'en',
      provider: {
        '@type': 'Organization',
        '@id': 'https://www.elitechub.com/#organization',
        name: 'Elitech Hub',
      },
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: 'Online',
        location: { '@type': 'VirtualLocation', url: 'https://www.elitechub.com' },
      },
      offers: {
        '@type': 'Offer',
        price: '350000',
        priceCurrency: 'NGN',
        eligibleRegion: {
          '@type': 'Country',
          name: 'NG',
        },
        availability: 'https://schema.org/InStock',
        url: 'https://www.elitechub.com/apply?program=prof16',
      },
    },
    // ——— FAQ PAGE (shows in Google's People Also Ask) ———
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Do I need prior IT experience to enroll at Elitech Hub?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Not for the 6-week and 16-week programmes, which start from the basics. The 8-week AI Security programme needs basic Linux, networking and a little Python.',
          },
        },
        {
          '@type': 'Question',
          name: 'How does the internship experience work at Elitech Hub?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Unpaid internship experience is built into every programme, after the training weeks. The 6-week programme is 4 weeks of training and 2 weeks of internship, the 8-week programme is 6 and 2, and the 16-week programme is 12 and 4. You work online on a task from one of our partner companies, such as checking network security, troubleshooting a website or analysing malware. The task depends on what the company needs and what you have learned. If the real data is too sensitive, you start with simulated data. Then you write a report, which is endorsed and stamped, so you can add the work to your CV.',
          },
        },
        {
          '@type': 'Question',
          name: 'How much does the Elitech Hub cybersecurity course cost in Nigeria?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'The AI-Powered Cybersecurity Programme is ₦100,000 (6 weeks). The AI Security and Reverse Engineering programme is ₦200,000 (8 weeks). The 16-Week Professional Cybersecurity Programme is ₦350,000 with flexible payment plans available.',
          },
        },
        {
          '@type': 'Question',
          name: 'Is Elitech Hub cybersecurity training online or in-person?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'All Elitech Hub classes are fully virtual and live on Zoom with real-time labs, not pre-recorded videos. Students from anywhere in Nigeria and the world can join.',
          },
        },
        {
          '@type': 'Question',
          name: 'What certifications will I be prepared for at Elitech Hub?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'The 16-week programme includes preparation for CompTIA Security+ and Certified Ethical Hacker (CEH). Exam fees are separate.',
          },
        },
      ],
    },
    // ——— BREADCRUMB (improves click-through in search results) ———
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.elitechub.com' },
        { '@type': 'ListItem', position: 2, name: 'Programs', item: 'https://www.elitechub.com/programs' },
      ],
    },
  ];

  return (
    <PageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Page Hero */}
      <section className={layoutStyles.pageHero} style={{ backgroundImage: "linear-gradient(135deg, rgba(10, 10, 10, 0.72) 0%, rgba(10, 10, 10, 0.88) 100%), url('/assets/images/programs-hero.webp')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <AnimateOnScroll direction="fade" delay={200}>
          <div className={styles.badge}><GraduationCap size={16} /> TRAINING PROGRAMS</div>
          <h1 className={layoutStyles.pageHeroTitle}>
            <span className="text-gradient-primary">Cybersecurity Courses</span> in Nigeria and Their Fees
          </h1>
          <p className={layoutStyles.pageHeroSub}>
            Three live online courses, from ₦100,000. See the fee, the length, the start date and who each one is for before you message us.
          </p>
          {cohort && <div style={{ marginTop: '1.5rem' }}><NextClassPill text={`6 and 8-week classes start ${cohort.label}. Apply now`} /></div>}
          <div style={{ display: 'flex', justifyContent: 'center', margin: '1.5rem 0 0.5rem' }}>
            <WhatsAppLink message={ADMISSIONS_MESSAGE} source="programs_hero" className="premium-button-outline">
              <WhatsappLogo size={18} aria-hidden="true" /> Not sure which program? Chat with admissions
            </WhatsAppLink>
          </div>
        </AnimateOnScroll>
      </section>

      <div className={styles.programsContainer}>
        <section className={layoutStyles.section}>
          <div className={table.container}>
            <div className={table.heading}>
              <h2>Course fees, length and start dates</h2>
              <p>Every course is live and online, and your class votes on the days and times. Classes are recorded in case you miss one.</p>
            </div>
            <div className={table.tableWrap} tabIndex={0} role="region" aria-label="Course fees, length and start dates">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Course</th>
                    <th scope="col">Fee</th>
                    <th scope="col">Length</th>
                    <th scope="col">Next class</th>
                    <th scope="col">Choose it if</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { id: 'ai_training' as const, price: '₦100,000', href: '/ai-training', name: 'Beginner cybersecurity course', length: '6 weeks: 4 of classes, 2 of internship', start: cohort?.label, who: 'You are starting from zero' },
                    { id: 'ai_security' as const, price: '₦200,000', href: '/programs/ai-security', name: 'AI security and reverse engineering course', length: '8 weeks: 6 of classes, 2 of internship', start: cohort?.label, who: 'You know basic Linux, networking and a little Python' },
                    { id: 'professional' as const, price: '₦350,000', href: '/programs/professional', name: '16-week professional programme', length: '16 weeks: 12 of classes, 4 of internship', start: professional, who: 'You want to go deeper and change career' },
                  ].map((c) => (
                    <tr key={c.id}>
                      <th scope="row"><Link href={c.href} style={{ color: 'white', textDecoration: 'underline' }}>{c.name}</Link></th>
                      <td data-label="Fee:"><PriceDisplay courseId={c.id} fallback={c.price} /></td>
                      <td data-label="Length:">{c.length}</td>
                      <td data-label="Next class:">{c.start ? c.start.charAt(0).toUpperCase() + c.start.slice(1) : 'Ask us on WhatsApp'}</td>
                      <td data-label="Choose it if:">{c.who}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className={table.note}>
              The internship is unpaid. Only the 16-week fee can be split, into 2 payments at most. Payments are non-refundable, so ask us everything first.
            </p>
          </div>
        </section>

        <section className={layoutStyles.section}>
          <div className={table.container}>
            <div className={table.heading}>
              <h2>Will a course get you a job?</h2>
              <p>
                Not by itself. People study cybersecurity for 4 years at university, and some roles also ask for international certifications. What a good short course can do is give you skills and work to show. Here is what to expect from ours.
              </p>
            </div>
            <div className={table.tableWrap} tabIndex={0} role="region" aria-label="What each course can and cannot do for you">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Course</th>
                    <th scope="col">What you should be able to do after it</th>
                    <th scope="col">What it will not do</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['6 weeks', 'Use the Linux and PowerShell command line, write small Python scripts, and know if cybersecurity is really for you', 'Make you ready for a job on its own'],
                    ['8 weeks', 'Test an AI chatbot for weaknesses, take a practice program apart and write a proper report', 'Teach you Linux and networking from zero'],
                    ['16 weeks', 'Attack and defend systems in a lab, show finished projects, and start preparing for Security+ or CEH', 'Guarantee a job, or pay for your certification exams'],
                  ].map(([name, can, cannot]) => (
                    <tr key={name}>
                      <th scope="row">{name}</th>
                      <td data-label="After it you can:">{can}</td>
                      <td data-label="It will not:">{cannot}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.8, margin: '2rem auto 0', maxWidth: '760px', textAlign: 'center' }}>
              Want to learn hacking the legal way? See our <Link href="/programs/ethical-hacking" style={{ color: 'white', textDecoration: 'underline' }}>ethical hacking course</Link>. Training a team? See <Link href="/programs/corporate-training" style={{ color: 'white', textDecoration: 'underline' }}>cybersecurity awareness training for staff</Link>. You can also read how training works in <Link href="/cybersecurity-training/lagos" style={{ color: 'white', textDecoration: 'underline' }}>Lagos</Link> and <Link href="/cybersecurity-training/abuja" style={{ color: 'white', textDecoration: 'underline' }}>Abuja</Link>.
            </p>
          </div>
        </section>

        <TeacherCard />

        {/* Pricing/Program Cards */}
        <section className={layoutStyles.section}>
          <div className={styles.pricingContainer}>
            {/* AI-Powered Cybersecurity Programme */}
            <AnimateOnScroll direction="left" delay={100}>
              <div className={styles.pricingCard}>
                <div className={styles.pricingIcon} style={{ color: '#06B6D4' }}><Zap size={32} /></div>
                <div className={styles.pricingHeader}>
                  <h3>AI-Powered Cybersecurity</h3>
                  <p className={styles.pricingSubtitle}>Defensive &amp; Offensive AI</p>
                </div>
                <div className={styles.pricingPrice}>
                  <PriceDisplay courseId="ai_training" fallback="₦100,000" />
                </div>
                <span className={styles.pricingPeriod}>one-time payment (6 weeks){cohort && <><br />Starts {cohort.label}{cohort.seats ? ` · ${cohort.seats} seats` : ''}</>}</span>
                <ul className={styles.pricingFeatures}>
                  <li><CheckCircle2 size={18} color="#06B6D4" /> 4 weeks live virtual training</li>
                  <li><CheckCircle2 size={18} color="#06B6D4" /> Class days chosen by vote</li>
                  <li><CheckCircle2 size={18} color="#06B6D4" /> Python, PowerShell &amp; Linux</li>
                  <li><CheckCircle2 size={18} color="#06B6D4" /> Autonomous AI security systems</li>
                  <li><CheckCircle2 size={18} color="#06B6D4" /> 2 weeks unpaid internship experience</li>
                  <li><CheckCircle2 size={18} color="#06B6D4" /> Group and one-to-one mentoring</li>
                </ul>
                <Link href="/ai-training" className="premium-button-outline w-full" style={{ justifyContent: 'center' }}>Learn More</Link>
              </div>
            </AnimateOnScroll>

            {/* AI Security and Reverse Engineering */}
            <AnimateOnScroll direction="up" delay={150}>
              <div id="ai-security" className={styles.pricingCard} style={{ scrollMarginTop: '100px' }}>
                <div className={styles.pricingIcon} style={{ color: '#8b5cf6' }}><Shield size={32} /></div>
                <div className={styles.pricingHeader}>
                  <h3>AI Security and Reverse Engineering</h3>
                  <p className={styles.pricingSubtitle}>Advanced Vulnerability Research</p>
                </div>
                <div className={styles.pricingPrice}>
                  <PriceDisplay courseId="ai_security" fallback="₦200,000" />
                </div>
                <span className={styles.pricingPeriod}>one-time payment (8 weeks){cohort && <><br />Starts {cohort.label}{cohort.aiSecuritySeats ? ` · ${cohort.aiSecuritySeats} seats` : ''}</>}</span>
                <ul className={styles.pricingFeatures}>
                  <li><CheckCircle2 size={18} color="#8b5cf6" /> 6 weeks intensive training</li>
                  <li><CheckCircle2 size={18} color="#8b5cf6" /> Reverse engineering with Ghidra</li>
                  <li><CheckCircle2 size={18} color="#8b5cf6" /> LLM &amp; agentic attack defense</li>
                  <li><CheckCircle2 size={18} color="#8b5cf6" /> Binary analysis &amp; security auditing</li>
                  <li><CheckCircle2 size={18} color="#8b5cf6" /> 2 weeks unpaid internship experience</li>
                </ul>
                <Link href="/programs/ai-security" style={{ display: 'block', textAlign: 'center', textDecoration: 'underline', marginBottom: '1rem' }}>See the weekly plan</Link>
                <Link href="/apply?program=ai_security" className="premium-button-outline w-full" style={{ justifyContent: 'center' }}>Enroll Now</Link>
              </div>
            </AnimateOnScroll>

            {/* 16-Week Professional */}
            <AnimateOnScroll direction="up" delay={200}>
              <div className={`${styles.pricingCard} ${styles.featured}`}>
                <div className={styles.pricingBadge}>MOST POPULAR</div>
                <div className={styles.pricingIcon} style={{ color: '#ef4444' }}><Crown size={32} /></div>
                <div className={styles.pricingHeader}>
                  <h3>16-Week Professional</h3>
                  <p className={styles.pricingSubtitle}>Complete Career Transformation</p>
                </div>
                <div className={styles.pricingPrice}>
                  <PriceDisplay courseId="professional" fallback="₦350,000" />
                </div>
                <span className={styles.pricingPeriod}>flexible payments available{professional && <><br />Starts {professional}</>}</span>
                <ul className={styles.pricingFeatures}>
                  <li><CheckCircle2 size={18} color="#ef4444" /> 12 weeks of training, 3× per week</li>
                  <li><Award size={18} color="#ef4444" /> <strong>4 weeks unpaid internship experience</strong></li>
                  <li><CheckCircle2 size={18} color="#ef4444" /> Industry certifications</li>
                  <li><CheckCircle2 size={18} color="#ef4444" /> 1-on-1 mentorship</li>
                  <li><CheckCircle2 size={18} color="#ef4444" /> Portfolio building</li>
                </ul>
                <Link href="/programs/professional" className="premium-button w-full" style={{ justifyContent: 'center' }}>Get Started</Link>
              </div>
            </AnimateOnScroll>

            {/* Corporate Training */}
            <AnimateOnScroll direction="right" delay={300}>
              <div className={`${styles.pricingCard} ${styles.corporate}`}>
                <div className={styles.pricingIcon} style={{ color: '#10B981' }}><Building2 size={32} /></div>
                <div className={styles.pricingHeader}>
                  <h3>Corporate Training</h3>
                  <p className={styles.pricingSubtitle}>Team Development</p>
                </div>
                <div className={styles.pricingPrice}>
                  <span className={styles.pricingAmountCustom}>Custom</span>
                </div>
                <span className={styles.pricingPeriod}>tailored to your needs</span>
                <ul className={styles.pricingFeatures}>
                  <li><CheckCircle2 size={18} color="#10B981" /> Customized curriculum</li>
                  <li><CheckCircle2 size={18} color="#10B981" /> On-site or virtual</li>
                  <li><CheckCircle2 size={18} color="#10B981" /> Team-based projects</li>
                  <li><CheckCircle2 size={18} color="#10B981" /> Executive briefings</li>
                  <li><CheckCircle2 size={18} color="#10B981" /> Ongoing support</li>
                </ul>
                <Link href="/programs/corporate-training" className="premium-button-outline w-full" style={{ justifyContent: 'center' }}>See Staff Training</Link>
              </div>
            </AnimateOnScroll>
          </div>
        </section>

        {/* 6-Week Bootcamp Deep Dive */}
        <section className={layoutStyles.section} style={{ padding: '0 5%' }}>
          <AnimateOnScroll direction="fade">
            <h2 className={styles.sectionTitle}>Comprehensive Program Breakdown</h2>
          </AnimateOnScroll>
          
          <div className={styles.deepDiveCard}>
            <AnimateOnScroll direction="up">
              <h3 className={styles.deepDiveTitle}>
                <Zap className={styles.iconRed} size={32} /> 6-Week AI-Powered Cybersecurity Breakdown
              </h3>
              <p className={styles.deepDiveDesc}>
                Four weeks of live training in cybersecurity foundations, automation and AI security, then two weeks of unpaid internship experience to apply it.
              </p>
            </AnimateOnScroll>

            <AnimateOnScroll direction="up">
              <h4 aria-level={3} className={styles.subTitle}>What You Will Learn</h4>
              <div className={styles.curriculumGrid}>
                <div className={styles.weekCard}>
                  <div className={styles.weekHeader}>
                    <div className={styles.weekNumberRed}>1</div>
                    <h5 aria-level={4}>Training: Foundations</h5>
                  </div>
                  <ul className={styles.weekList}>
                    <li>Linux / Ubuntu command line</li>
                    <li>PowerShell administration</li>
                    <li>Networking basics</li>
                    <li>Systems architecture</li>
                  </ul>
                </div>
                <div className={styles.weekCard}>
                  <div className={styles.weekHeader}>
                    <div className={styles.weekNumberBlue}>2</div>
                    <h5 aria-level={4}>Training: Automation</h5>
                  </div>
                  <ul className={styles.weekList}>
                    <li>Python for security</li>
                    <li>Scripting and API integration</li>
                    <li>Data parsing and log analysis</li>
                    <li>Automating routine tasks</li>
                  </ul>
                </div>
                <div className={styles.weekCard}>
                  <div className={styles.weekHeader}>
                    <div className={styles.weekNumberGreen}>3</div>
                    <h5 aria-level={4}>Training: AI Security</h5>
                  </div>
                  <ul className={styles.weekList}>
                    <li>Prompt engineering for security operations</li>
                    <li>Building agentic scanners</li>
                    <li>AI-driven threat hunting</li>
                    <li>Final capstone project</li>
                  </ul>
                </div>
                <div className={styles.weekCard}>
                  <div className={styles.weekHeader}>
                    <div className={styles.weekNumberRed}>4</div>
                    <h5 aria-level={4}>Weeks 5-6: Internship</h5>
                  </div>
                  <ul className={styles.weekList}>
                    <li>Apply what you learned</li>
                    <li>Unpaid internship experience</li>
                    <li>Group and one-to-one mentoring</li>
                  </ul>
                </div>
              </div>
              <p style={{ textAlign: 'center', marginTop: '2rem' }}>
                <Link href="/ai-training" className="premium-button">See the full 6-week course</Link>
              </p>
            </AnimateOnScroll>
          </div>
        </section>

        {/* 16-Week Professional Program */}
        <section className={layoutStyles.section} style={{ padding: '0 5%' }}>
          <AnimateOnScroll direction="up">
            <div className={styles.masterclassHero}>
              <div className={styles.flagshipBadge}><Crown size={16} /> FLAGSHIP PROGRAM</div>
              <h3 className={styles.masterclassTitle}>16-Week Professional Cybersecurity Program</h3>
              <p className={styles.masterclassDesc}>
                Our flagship comprehensive program gives complete beginners a full cybersecurity foundation. With an <strong className={styles.textGreen}>unpaid internship experience</strong> and <strong className={styles.textGreen}>intensive hands-on labs</strong>, this program includes everything from foundational concepts to advanced penetration testing.
              </p>
              <div className={styles.statsGrid}>
                <div className={styles.statBox}>
                  <div className={styles.statBoxNumBlue}>16</div>
                  <div className={styles.statBoxLabel}>Weeks in total</div>
                </div>
                <div className={styles.statBox}>
                  <div className={styles.statBoxNumGreen}>12</div>
                  <div className={styles.statBoxLabel}>Weeks of training</div>
                </div>
                <div className={styles.statBox}>
                  <div className={styles.statBoxNumRed}>4</div>
                  <div className={styles.statBoxLabel}>Weeks of internship</div>
                </div>
              </div>
            </div>
          </AnimateOnScroll>

          <div className={styles.phasesContainer}>
            {/* Phase 1 */}
            <AnimateOnScroll direction="up">
              <div className={styles.phaseRow}>
                <div className={styles.phaseIndicator}>
                  <div className={styles.phaseCircleGreen}>
                    <div className={styles.phaseNum}>1</div>
                    <div className={styles.phaseText}>Phase</div>
                  </div>
                  <div className={styles.phaseLineGreen}></div>
                </div>
                <div className={styles.phaseContent}>
                  <div className={styles.phaseHeaderGreen}>
                    <div>
                      <div className={styles.phaseWeeks}>Weeks 1-4</div>
                      <h5 aria-level={4} className={styles.phaseTitle}>Foundations</h5>
                      <p className={styles.phaseSubtitle}>Network Security, Linux, Python basics</p>
                    </div>
                  </div>
                  <div className={styles.phaseBody}>
                    <div className={styles.phaseGrid}>
                      <div className={styles.phaseCard}>
                        <h6 aria-level={4}>PowerShell Live Forensics</h6>
                        <p>Process analysis, logs, and memory</p>
                        <ul>
                          <li><Terminal size={14} color="#6ee7b7" /> <span><strong>Process Analysis:</strong> Build suspicious process scanner</span></li>
                          <li><FileSearch size={14} color="#6ee7b7" /> <span><strong>Event Log Triage:</strong> Create breach timeline generator</span></li>
                          <li><Database size={14} color="#6ee7b7" /> <span><strong>Memory Forensics:</strong> Develop memory scraper</span></li>
                        </ul>
                      </div>
                      <div className={styles.phaseCard}>
                        <h6 aria-level={4}>Disk & Network Forensics</h6>
                        <p>NTFS, Packets, and Automated Triage</p>
                        <ul>
                          <li><Database size={14} color="#6ee7b7" /> <span><strong>Disk Forensics:</strong> Build $MFT analyzer</span></li>
                          <li><Network size={14} color="#6ee7b7" /> <span><strong>Network Forensics:</strong> Create beaconing detection</span></li>
                          <li><Zap size={14} color="#6ee7b7" /> <span><strong>Automated Triage:</strong> KAPE integration</span></li>
                        </ul>
                      </div>
                      <div className={styles.phaseCard}>
                        <h6 aria-level={4}>Python Security Essentials</h6>
                        <p>Scapy, Yara, and Forensic Automation</p>
                        <ul>
                          <li><Code size={14} color="#6ee7b7" /> <span><strong>Python Basics:</strong> Custom network scanner with Scapy</span></li>
                          <li><ShieldCheck size={14} color="#6ee7b7" /> <span><strong>Defensive Automation:</strong> Ransomware detection</span></li>
                          <li><Zap size={14} color="#6ee7b7" /> <span><strong>Forensic Automation:</strong> Auto-timeline generator</span></li>
                        </ul>
                      </div>
                      <div className={styles.phaseCard}>
                        <h6 aria-level={4}>AI Threat Detection</h6>
                        <p>Machine Learning for Security</p>
                        <ul>
                          <li><Brain size={14} color="#6ee7b7" /> <span><strong>AI Threat Detection:</strong> Login anomaly detector</span></li>
                          <li><Search size={14} color="#6ee7b7" /> <span><strong>ML Malware Analysis:</strong> Static malware classifier</span></li>
                          <li><Target size={14} color="#6ee7b7" /> <span><strong>Capstone Integration:</strong> Endpoint monitoring</span></li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </AnimateOnScroll>

            {/* Phase 2 */}
            <AnimateOnScroll direction="up">
              <div className={styles.phaseRow}>
                <div className={styles.phaseIndicator}>
                  <div className={styles.phaseCircleBlue}>
                    <div className={styles.phaseNum}>2</div>
                    <div className={styles.phaseText}>Phase</div>
                  </div>
                  <div className={styles.phaseLineBlue}></div>
                </div>
                <div className={styles.phaseContent}>
                  <div className={styles.phaseHeaderBlue}>
                    <div>
                      <div className={styles.phaseWeeks}>Weeks 5-8</div>
                      <h5 aria-level={4} className={styles.phaseTitle}>Offensive Security</h5>
                      <p className={styles.phaseSubtitle}>Penetration testing, web app hacking</p>
                    </div>
                  </div>
                  <div className={styles.phaseBody}>
                    <div className={styles.phaseListOnly}>
                      <ul>
                        <li><CheckCircle2 size={18} color="#67e8f9" /> SIEM deployment and management (Splunk, ELK Stack)</li>
                        <li><CheckCircle2 size={18} color="#67e8f9" /> Log analysis and correlation techniques</li>
                        <li><CheckCircle2 size={18} color="#67e8f9" /> Threat hunting and proactive defense</li>
                        <li><CheckCircle2 size={18} color="#67e8f9" /> Incident response procedures and playbooks</li>
                        <li><CheckCircle2 size={18} color="#67e8f9" /> Digital forensics and evidence preservation</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </AnimateOnScroll>

            {/* Phase 3 */}
            <AnimateOnScroll direction="up">
              <div className={styles.phaseRow}>
                <div className={styles.phaseIndicator}>
                  <div className={styles.phaseCircleRed}>
                    <div className={styles.phaseNum}>3</div>
                    <div className={styles.phaseText}>Phase</div>
                  </div>
                  <div className={styles.phaseLineRed}></div>
                </div>
                <div className={styles.phaseContent}>
                  <div className={styles.phaseHeaderRed}>
                    <div>
                      <div className={styles.phaseWeeks}>Weeks 9-12</div>
                      <h5 aria-level={4} className={styles.phaseTitle}>Defensive Security</h5>
                    </div>
                  </div>
                  <div className={styles.phaseBody}>
                    <div className={styles.phaseGrid}>
                      <div className={styles.phaseCard}>
                        <h6 aria-level={4}>Vulnerability Assessment & Exploitation</h6>
                        <p>Find and exploit vulnerabilities</p>
                        <ul>
                          <li><ChevronRight size={14} color="#6ee7b7" /> Advanced vulnerability scanning (Nessus, OpenVAS, Qualys)</li>
                          <li><ChevronRight size={14} color="#6ee7b7" /> OWASP Top 10 in-depth analysis and exploitation</li>
                          <li><ChevronRight size={14} color="#6ee7b7" /> Web application security testing (Burp Suite, OWASP ZAP)</li>
                          <li><ChevronRight size={14} color="#6ee7b7" /> SQL injection, XSS, CSRF, and XXE attacks</li>
                          <li><ChevronRight size={14} color="#6ee7b7" /> API security testing and GraphQL vulnerabilities</li>
                        </ul>
                      </div>
                      <div className={styles.phaseCard}>
                        <h6 aria-level={4}>Advanced Penetration Testing</h6>
                        <p>Master advanced attack techniques</p>
                        <ul>
                          <li><ChevronRight size={14} color="#6ee7b7" /> Metasploit Framework mastery and exploit development</li>
                          <li><ChevronRight size={14} color="#6ee7b7" /> Active Directory attacks (Kerberoasting, Pass-the-Hash)</li>
                          <li><ChevronRight size={14} color="#6ee7b7" /> Privilege escalation techniques (Windows & Linux)</li>
                          <li><ChevronRight size={14} color="#6ee7b7" /> Post-exploitation and lateral movement</li>
                          <li><ChevronRight size={14} color="#6ee7b7" /> Social engineering and phishing campaigns</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </AnimateOnScroll>

            {/* Phase 4 */}
            <AnimateOnScroll direction="up">
              <div className={styles.phaseRow}>
                <div className={styles.phaseIndicator}>
                  <div className={styles.phaseCircleDarkRed}>
                    <div className={styles.phaseNum}>4</div>
                    <div className={styles.phaseText}>Phase</div>
                  </div>
                  <div className={styles.phaseLineDarkRed}></div>
                </div>
                <div className={styles.phaseContent}>
                  <div className={styles.phaseHeaderDarkRed}>
                    <div>
                      <div className={styles.phaseWeeks}>Weeks 13-16</div>
                      <h5 aria-level={4} className={styles.phaseTitle}>The Internship</h5>
                    </div>
                  </div>
                  <div className={styles.phaseBody}>
                    <div className={styles.phaseGrid}>
                      <div className={styles.phaseCard}>
                        <h6 aria-level={4}>Specialized Security Tracks</h6>
                        <p>Choose your specialization path</p>
                        <ul>
                          <li><ChevronRight size={14} color="#6ee7b7" /> Cloud security (AWS, Azure security fundamentals)</li>
                          <li><ChevronRight size={14} color="#6ee7b7" /> Container security (Docker, Kubernetes)</li>
                          <li><ChevronRight size={14} color="#6ee7b7" /> Mobile application security (Android & iOS)</li>
                          <li><ChevronRight size={14} color="#6ee7b7" /> Malware analysis and reverse engineering basics</li>
                          <li><ChevronRight size={14} color="#6ee7b7" /> Cryptography and secure coding practices</li>
                        </ul>
                      </div>
                      <div className={styles.phaseCardGreen}>
                        <h6 aria-level={4}>Capstone Project & Career Preparation</h6>
                        <p>Real-world application at partner companies</p>
                        <ul>
                          <li><Award size={14} color="white" /> Full-scale penetration testing capstone project</li>
                          <li><Award size={14} color="white" /> Professional security report writing</li>
                          <li><Award size={14} color="white" /> Resume building and LinkedIn optimization</li>
                          <li><Award size={14} color="white" /> Mock interviews with industry professionals</li>
                          <li><Award size={14} color="white" /> Final presentation to partner companies</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </AnimateOnScroll>
          </div>

          {/* NEW: A Day in the Trenches */}
          <AnimateOnScroll direction="fade" delay={100}>
            <div className={styles.trenchesHero}>
              <h4 aria-level={3} className={styles.trenchesTitle}>IMMERSIVE EXPERIENCE</h4>
              <h3>A Day in the Trenches</h3>
              <p>This isn&apos;t a passive lecture. Experience what a typical day looks like during the intensive phases of the 16-Week Professional Program.</p>
            </div>
            <div className={styles.trenchesTimeline}>
              <div className={styles.timelineItem}>
                <div className={styles.timelineTime}>[09:00 AM]</div>
                <div className={styles.timelineContent}>
                  <h5 aria-level={4}>Threat Intel Briefing</h5>
                  <p>Review the latest overnight CVEs and zero-days. Discuss real-world attacks happening right now and how to defend against them.</p>
                </div>
              </div>
              <div className={styles.timelineItem}>
                <div className={styles.timelineTime}>[11:00 AM]</div>
                <div className={styles.timelineContent}>
                  <h5 aria-level={4}>Live Attack Simulation</h5>
                  <p>Connect to the Elitech Hypervisor. We launch an active Ransomware simulation on a dummy network. Your job? Detect it, isolate the infected nodes, and stop the spread.</p>
                </div>
              </div>
              <div className={styles.timelineItem}>
                <div className={styles.timelineTime}>[14:00 PM]</div>
                <div className={styles.timelineContent}>
                  <h5 aria-level={4}>Defensive Coding & Scripting</h5>
                  <p>Build custom Python scripts to parse massive log files in seconds. Write YARA rules to detect the malware signature you saw in the morning session.</p>
                </div>
              </div>
              <div className={styles.timelineItem}>
                <div className={styles.timelineTime}>[16:00 PM]</div>
                <div className={styles.timelineContent}>
                  <h5 aria-level={4}>Code Review & Hot Seat</h5>
                  <p>Present your findings to the instructor and peers. Defend your incident response decisions. This is where real confidence is built before job interviews.</p>
                </div>
              </div>
            </div>
          </AnimateOnScroll>
        </section>

        {/* NEW: Certifications & Career Support */}
        <section className={layoutStyles.section} style={{ padding: '0 5%' }}>
          <div className={styles.careerGrid}>
            <AnimateOnScroll direction="left">
              <div className={styles.certsBox}>
                <h3 className={styles.sectionTitle}>Industry Certifications Preparation</h3>
                <p className={styles.sectionSubtitle}>Our program prepares you for the most sought-after cybersecurity certifications in the industry:</p>
                <div className={styles.certList}>
                  <div className={styles.certCard}>
                    <Shield size={24} className={styles.certIcon} />
                    <div>
                      <h5 aria-level={4}>CompTIA Security+</h5>
                      <p>Foundation certification covering essential security concepts</p>
                    </div>
                  </div>
                  <div className={styles.certCard}>
                    <Code size={24} className={styles.certIcon} />
                    <div>
                      <h5 aria-level={4}>Certified Ethical Hacker (CEH)</h5>
                      <p>Advanced penetration testing and ethical hacking</p>
                    </div>
                  </div>
                  <div className={styles.certCard}>
                    <Target size={24} className={styles.certIcon} />
                    <div>
                      <h5 aria-level={4}>OSCP (Recommended)</h5>
                      <p>Hands-on penetration testing certification</p>
                    </div>
                  </div>
                </div>
              </div>
            </AnimateOnScroll>
            
            <AnimateOnScroll direction="right" delay={100}>
              <div className={styles.supportBox}>
                <h3 className={styles.sectionTitle}>Comprehensive Career Support</h3>
                <p className={styles.sectionSubtitle}>We don&apos;t just train you; we prepare you for the workforce.</p>
                <div className={styles.supportList}>
                  <div className={styles.supportItem}>
                    <UserPlus size={20} className={styles.supportIcon} />
                    <div>
                      <h6 aria-level={4}>1-on-1 Mentorship</h6>
                      <p>Personal guidance from industry professionals</p>
                    </div>
                  </div>
                  <div className={styles.supportItem}>
                    <Briefcase size={20} className={styles.supportIcon} />
                    <div>
                      <h6 aria-level={4}>Internship Experience</h6>
                      <p>Real-world experience with our partner companies</p>
                    </div>
                  </div>
                  <div className={styles.supportItem}>
                    <FileSearch size={20} className={styles.supportIcon} />
                    <div>
                      <h6 aria-level={4}>Resume & LinkedIn Optimization</h6>
                      <p>Professional profile building and personal branding</p>
                    </div>
                  </div>
                  <div className={styles.supportItem}>
                    <Users size={20} className={styles.supportIcon} />
                    <div>
                      <h6 aria-level={4}>Interview Preparation</h6>
                      <p>Mock interviews and technical assessment practice</p>
                    </div>
                  </div>
                  <div className={styles.supportItem}>
                    <Network size={20} className={styles.supportIcon} />
                    <div>
                      <h6 aria-level={4}>Alumni Network</h6>
                      <p>Stay in touch with past students after your course</p>
                    </div>
                  </div>
                </div>
                <div className={styles.placementBadge}>
                  <Briefcase size={28} />
                  <strong>Unpaid internship experience</strong>
                  <span>Gain real-world SOC & Pentesting skills</span>
                </div>
              </div>
            </AnimateOnScroll>
          </div>
        </section>

        {/* Program Comparison — responsive card layout */}
        <section className={layoutStyles.section} style={{ padding: '0 5%' }}>
          <AnimateOnScroll direction="up">
            <h2 className={styles.sectionTitle}>Program Comparison</h2>

            {/* Column headers */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', maxWidth: '900px', margin: '0 auto 1rem' }}>
              <div style={{ background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.3)', borderRadius: '12px', padding: '1rem', textAlign: 'center' }}>
                <div style={{ color: '#06b6d4', fontWeight: 800, fontSize: '1rem' }}><IconZap size="1em" className="inline-icon" aria-hidden="true" /> AI-Powered Programme (6 Weeks)</div>
                <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem' }}>Defensive &amp; Offensive AI</div>
              </div>
              <div style={{ background: 'rgba(195,21,28,0.1)', border: '2px solid rgba(195,21,28,0.4)', borderRadius: '12px', padding: '1rem', textAlign: 'center', position: 'relative' }}>
                <div style={{ position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)', background: 'var(--color-primary)', color: 'white', fontSize: '0.65rem', fontWeight: 800, padding: '0.2rem 0.75rem', borderRadius: '20px', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>MOST POPULAR</div>
                <div style={{ color: '#ef4444', fontWeight: 800, fontSize: '1rem' }}><IconCrown size="1em" className="inline-icon" aria-hidden="true" /> 16-Week Professional</div>
                <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem' }}>Complete Career Transformation</div>
              </div>
            </div>

            {/* Comparison rows */}
            {[
              { label: 'Duration', bootcamp: '6 Weeks (4 training + 2 internship)', pro: '16 Weeks (12 training + 4 internship)' },
              { label: 'Class Schedule', bootcamp: 'Your class votes', pro: 'Your class votes' },
              { label: 'Price', bootcamp: null, pro: null, isPrice: true },
              { label: 'Hands-on Labs', bootcamp: <IconCheck size="1em" aria-hidden="true" />, pro: <IconCheck size="1em" aria-hidden="true" /> },
              { label: 'Industry Project', bootcamp: <IconCheck size="1em" aria-hidden="true" />, pro: <IconCheck size="1em" aria-hidden="true" /> },
              { label: 'Internship Experience', bootcamp: '2 Weeks, Unpaid', pro: '4 Weeks, Unpaid', proHighlight: true },
              { label: '1-on-1 Mentorship', bootcamp: <IconCheck size="1em" aria-hidden="true" />, pro: <IconCheck size="1em" aria-hidden="true" />, proHighlight: true },
              { label: 'Certification Prep', bootcamp: 'Basic', pro: 'Security+ and CEH', proHighlight: true },
              { label: 'Career Support', bootcamp: 'Basic Resume Help', pro: 'Full Career Services', proHighlight: true },
              { label: 'Alumni Network', bootcamp: <IconCheck size="1em" aria-hidden="true" />, pro: <IconCheck size="1em" aria-hidden="true" />, proHighlight: true },
            ].map((row, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', maxWidth: '900px', margin: '0 auto 0.5rem', alignItems: 'stretch' }}>
                {/* Feature label spans full width above */}
                <div style={{ gridColumn: '1 / -1', color: 'var(--color-text-secondary)', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0.4rem 0 0.1rem' }}>{row.label}</div>
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border)', borderRadius: '10px', padding: '0.75rem 1rem', color: 'white', fontWeight: 600, fontSize: '0.9rem', textAlign: 'center' }}>
                  {row.isPrice ? <PriceDisplay courseId="ai_training" fallback="₦100,000" /> : row.bootcamp}
                </div>
                <div style={{ background: 'rgba(195,21,28,0.07)', border: '1px solid rgba(195,21,28,0.25)', borderRadius: '10px', padding: '0.75rem 1rem', color: row.proHighlight ? '#10b981' : 'white', fontWeight: 700, fontSize: '0.9rem', textAlign: 'center' }}>
                  {row.isPrice ? <PriceDisplay courseId="professional" fallback="₦350,000" /> : row.pro}
                </div>
              </div>
            ))}
          </AnimateOnScroll>
        </section>

        <ReviewStrip services={COURSE_REVIEWS} title="What our students say" />

        {/* NEW: Apply Application Form */}
        <section className={styles.applySection} id="applyForm">
          <AnimateOnScroll direction="fade">
            <div className={styles.applyContainer}>
              <div className={styles.applyHeader}>
                <h4 aria-level={3} className={styles.applyPretitle}>START YOUR JOURNEY</h4>
                <h2 className={styles.applyTitle}>Apply to Elitech Hub</h2>
                <p>Take the first step towards your cybersecurity career. Fill out the form below and we&apos;ll get back to you within 48 hours.</p>
                <p style={{ marginTop: '0.75rem' }}>
                  Prefer a quick answer?{' '}
                  <WhatsAppLink message={ADMISSIONS_MESSAGE} source="programs_apply_section" className={styles.whatsappInline}>
                    <WhatsappLogo size={16} aria-hidden="true" /> Message admissions on WhatsApp
                  </WhatsAppLink>
                </p>
              </div>
              <ProgramsApplyForm whatsappMessage={ADMISSIONS_MESSAGE} />
            </div>
          </AnimateOnScroll>
        </section>

        {/* Warning Section */}
        <section className={styles.warningSection}>
          <AnimateOnScroll direction="up">
            <div className={styles.warningCard}>
              <div className={styles.warningTape}>WARNING</div>
              <div className={styles.warningIcon}><ShieldAlert size={48} /></div>
              <h2 className={styles.warningTitle}>Our Programmes are <span className={styles.textRed}>Not For Everyone</span></h2>
              <p className={styles.warningDesc}>
                Every programme ends with <strong>internship experience</strong>, so you will be doing real work. 
                If you are looking for easy videos to watch passively while you scroll social media, <strong className={styles.textRed}>do not apply.</strong>
              </p>
              <div className={styles.warningGrid}>
                <div className={styles.warningBoxRed}>
                  <h4 aria-level={3}>We demand grit.</h4>
                  <p>You will get stuck. Servers will crash. Scripts will fail. You must be willing to troubleshoot and fight through the frustration.</p>
                </div>
                <div className={styles.warningBoxDark}>
                  <h4 aria-level={3}>We demand time.</h4>
                  <p>This requires intensive focus. You must commit to the schedule and the demanding hands-on labs.</p>
                </div>
              </div>
              <p className={styles.warningFooter}>
                But if you are ready to do the work, <span className={styles.highlightBgRed}>we will equip you with industry skills.</span>
              </p>
            </div>
          </AnimateOnScroll>
        </section>

        {/* FAQ Section */}
        <section className={styles.faqSection}>
          <AnimateOnScroll direction="fade">
            <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
            <div className={styles.faqList}>
              <details className={styles.faqItem}>
                <summary className={styles.faqQuestion}>Do I need prior IT experience? <ChevronDown size={20} /></summary>
                <div className={styles.faqAnswer}>
                  Not for the 6-week and 16-week courses, which start from the basics. The 8-week AI security course needs basic Linux, networking and a little Python.
                </div>
              </details>
              <details className={styles.faqItem}>
                <summary className={styles.faqQuestion}>What equipment do I need? <ChevronDown size={20} /></summary>
                <div className={styles.faqAnswer}>
                  A laptop with at least 8GB RAM (16GB recommended) and a stable internet connection. We'll guide you through setting up all necessary software including virtual machines and security tools—all free and open-source.
                </div>
              </details>
              <details className={styles.faqItem}>
                <summary className={styles.faqQuestion}>How does the internship experience work? <ChevronDown size={20} /></summary>
                <div className={styles.faqAnswer}>
                  Unpaid internship experience is built into every programme, after the training weeks. The 6-week programme is 4 weeks of training and 2 weeks of internship, the 8-week programme is 6 and 2, and the 16-week programme is 12 and 4. You work online on a task from one of our partner companies, such as checking network security, troubleshooting a website or analysing malware. The task depends on what the company needs and what you have learned. If the real data is too sensitive, you start with simulated data. Then you write a report, which is endorsed and stamped, so you can add the work to your CV. We don&apos;t promise a job.
                </div>
              </details>
              <details className={styles.faqItem}>
                <summary className={styles.faqQuestion}>Are the classes online or in-person? <ChevronDown size={20} /></summary>
                <div className={styles.faqAnswer}>
                  All classes are conducted live online via Zoom with interactive labs and breakout sessions. This allows you to learn from anywhere while still getting real-time interaction with instructors and peers. Recordings are available for review.
                </div>
              </details>
              <details className={styles.faqItem}>
                <summary className={styles.faqQuestion}>Can I pay in installments? <ChevronDown size={20} /></summary>
                <div className={styles.faqAnswer}>
                  Yes! The 16-week program (<PriceDisplay courseId="professional" fallback="₦350,000" />) offers flexible payment plans. You can pay in a maximum of 2 installments. Contact our admissions team <WhatsAppLink message={ADMISSIONS_MESSAGE} source="programs_faq_installments" className={styles.whatsappInline}>via WhatsApp</WhatsAppLink> to discuss payment options that work for your budget.
                </div>
              </details>
              <details className={styles.faqItem}>
                <summary className={styles.faqQuestion}>What's the difference between the 6-week and 16-week programs? <ChevronDown size={20} /></summary>
                <div className={styles.faqAnswer}>
                  The 6-week AI-Powered Cybersecurity Programme focuses on rapid foundational skills and autonomous AI security systems. The 8-week AI Security and Reverse Engineering Programme specializes in advanced vulnerability research and binary auditing. The 16-week Professional Programme is our complete career transformation journey, featuring 1-on-1 mentorship, comprehensive defense &amp; offensive certification prep, and practical internship experience.
                </div>
              </details>
            </div>
          </AnimateOnScroll>
        </section>
      </div>
    </PageLayout>
  );
}
