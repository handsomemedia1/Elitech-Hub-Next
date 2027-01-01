import type { Metadata } from 'next';
import PageLayout from '@/components/PageLayout';
import layoutStyles from '@/components/PageLayout.module.css';
import styles from './ai-training.module.css';
import AnimateOnScroll from '@/components/AnimateOnScroll';
import Link from 'next/link';
import PriceDisplay from '@/components/PriceDisplay';
import { getNextCohort } from '@/lib/cohort';
import TeacherCard from '@/components/TeacherCard';
import ReviewStrip from '@/components/ReviewStrip';
import { COURSE_REVIEWS } from '@/lib/reviews';
import { 
  Zap, Calendar, Clock, Laptop, Flame, ArrowRight,
  Briefcase, Bot, Award, GraduationCap, Code2, Shield,
  ChevronRight, CheckCircle2
} from '@/components/icons';

export const metadata: Metadata = {
  title: { absolute: 'Beginner Cybersecurity Course Online: 6 Weeks, ₦100,000' },
  description:
    'A beginner cybersecurity course with live online classes. Learn Linux, PowerShell, Python and AI security in 4 weeks, then 2 weeks of unpaid internship.',
  keywords: [
    'AI cybersecurity training Nigeria',
    'AI powered cybersecurity course',
    'cybersecurity AI Nigeria',
    'PowerShell Python security course Nigeria',
    'AI security training online Nigeria',
    'cyber AI bootcamp Nigeria',
    'AI security course Lagos',
    'machine learning cybersecurity Nigeria',
    'automated threat detection course Nigeria',
  ],
  openGraph: {
    title: 'Beginner Cybersecurity Course Online: 6 Weeks, ₦100,000',
    description: 'A beginner cybersecurity course with live online classes. Learn Linux, PowerShell, Python and AI security in 4 weeks, then 2 weeks of unpaid internship.',
    url: 'https://www.elitechub.com/ai-training',
    siteName: 'Elitech Hub',
    locale: 'en_NG',
    images: [{ url: 'https://www.elitechub.com/images/og-default.jpg', width: 1200, height: 630 }],
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'Beginner Cybersecurity Course Online: 6 Weeks, ₦100,000', site: '@ElitechHub' },
  alternates: { canonical: 'https://www.elitechub.com/ai-training' },
};

// Refresh hourly, so a new start date saved in Admin > Settings shows up here.
export const revalidate = 3600;

const FAQS = [
  {
    q: 'Can I become a cybersecurity professional in just 6 weeks?',
    a: 'Honestly, no. Six weeks is an entry point. Four weeks of training give you the foundations and basic practical skills, and two weeks of internship experience help you put them to work. Real mastery takes continued learning and practice.',
  },
  {
    q: "What is the advantage of a 6-week course if it won't get me a job by itself?",
    a: 'You stop learning alone and at random. You finish able to use the Linux and PowerShell command line, write small Python scripts and explain what you built. You also find out if cybersecurity is really for you before you spend more time and money. People study this field for 4 years at university, and some roles ask for international certifications, so be careful with anyone who promises you a job after 6 weeks.',
  },
  {
    q: 'What should I do after this course?',
    a: 'Keep practising, build one or two projects of your own and choose an area you enjoy. If you want to continue with us, the 16-week programme goes deeper into attacking and defending systems, and the 8-week course focuses on AI security.',
  },
  {
    q: 'Do I need prior experience?',
    a: 'No. If you can use a computer and have internet access, you are ready to start.',
  },
  {
    q: 'Do I get one-to-one mentoring?',
    a: 'Yes. Classes usually have 10 to 15 students, so there is time for personal questions. You can ask in the group, where others often have the same question, or one-to-one at any point during the 6 weeks.',
  },
  {
    q: 'How are the 6 weeks split?',
    a: 'The first 4 weeks are live training. The last 2 weeks are unpaid internship experience, where you apply what you learned.',
  },
  {
    q: 'What do I do during the internship?',
    a: 'You work online on a task from one of our partner companies, such as checking network security, troubleshooting a website or analysing malware. The task depends on what the company needs and what you have learned. If the real data is too sensitive, you start with simulated data. Then you write a report, which is endorsed and stamped, so you can add the work to your CV. The internship is unpaid.',
  },
  {
    q: 'When are classes held?',
    a: "Classes are live and online. Days and times aren't fixed: your class votes together on what suits everyone, usually 3 to 4 days a week, so you can keep your job or school. Classes are recorded in case you miss one.",
  },
  {
    q: 'What equipment do I need?',
    a: 'A laptop with at least 8GB of RAM (16GB recommended) and a reliable internet connection.',
  },
  {
    q: 'What happens after the 6 weeks?',
    a: 'The internship experience is already part of the 6 weeks, so the programme ends there. We do not guarantee employment, but you leave with project work and a certificate anyone can verify on our website.',
  },
  {
    q: 'Can I get a refund?',
    a: 'Payments are non-refundable, so please ask us any questions on WhatsApp before you pay.',
  },
];

export default async function AITrainingPage() {
  const cohort = await getNextCohort();
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Course',
      '@id': 'https://www.elitechub.com/programs#ai6week',
      name: 'AI-Powered Cybersecurity Programme (6 Weeks)',
      description: 'Four weeks of live online classes covering Linux, PowerShell, Python and AI security systems for beginners, then two weeks of internship experience.',
      url: 'https://www.elitechub.com/ai-training',
      inLanguage: 'en',
      provider: { '@type': 'Organization', '@id': 'https://www.elitechub.com/#organization', name: 'Elitech Hub', sameAs: 'https://www.elitechub.com' },
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: 'Online',
        courseWorkload: 'PT15H',
        ...(cohort && { startDate: cohort.iso }),
      },
      offers: {
        '@type': 'Offer',
        category: 'Paid',
        price: '100000',
        priceCurrency: 'NGN',
        availability: 'https://schema.org/InStock',
        url: 'https://www.elitechub.com/apply?program=ai6',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];

  return (
    <PageLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <AnimateOnScroll>
            <div className={styles.badge}>
              <Zap size={14} /> 6-WEEK AI-POWERED CYBERSECURITY
            </div>
            <h1 className={styles.heroTitle}>
              <span className={styles.highlightCyan}>Beginner</span> Cybersecurity Course, <span className={styles.highlightRed}>Live Online</span>
            </h1>
            <p className={styles.heroDesc}>
              Start from zero. Spend 4 weeks in live classes learning Linux, PowerShell, Python and how AI is used in security, then 2 weeks applying it through unpaid internship experience. The fee is <PriceDisplay courseId="ai_training" fallback="₦100,000" />, paid once.
            </p>
            
            <div className={styles.heroMeta}>
              <span><Calendar size={18} /> {cohort ? `Starts ${cohort.longLabel}` : 'Enrolling for the next class'}</span>
              <span><Clock size={18} /> 4 Weeks Live Training + 2 Weeks Internship</span>
              <span><Laptop size={18} /> Beginner Friendly</span>
            </div>

            {cohort?.seats && (
              <div className={styles.scarcityBlock}>
                <div className={styles.scarcityTitle}>
                  <Flame size={20} /> {cohort.seats} seats in this class
                </div>
                <p className={styles.scarcityText}>Small enough for your questions to be answered, in the group or one-to-one.</p>
              </div>
            )}

            <div className={styles.actionButtons}>
              <Link href="/apply?program=ai6" className={styles.ctaBtn}>
                Apply for This Class <ArrowRight size={20} />
              </Link>
            </div>
          </AnimateOnScroll>
        </div>
      </section>

      {/* Trust Bar */}
      <AnimateOnScroll>
        <section className={styles.trustBar}>
          <div className={styles.container}>
            <div className={styles.trustGrid}>
              <div className={styles.trustItem}>
                <div className={styles.trustIconWrapper}>
                  <Briefcase size={24} />
                </div>
                <div>
                  <strong style={{ color: 'white', display: 'block', fontSize: '1.1rem', marginBottom: '0.25rem' }}>Internship Experience</strong>
                  <span style={{ color: '#94a3b8', fontSize: '0.95rem' }}>The last 2 weeks of the programme</span>
                </div>
              </div>
              <div className={styles.trustItem}>
                <div className={styles.trustIconWrapper}>
                  <Bot size={24} />
                </div>
                <div>
                  <strong style={{ color: 'white', display: 'block', fontSize: '1.1rem', marginBottom: '0.25rem' }}>Build Custom AI Agents</strong>
                  <span style={{ color: '#94a3b8', fontSize: '0.95rem' }}>Automate your security workflow</span>
                </div>
              </div>
              <div className={styles.trustItem}>
                <div className={styles.trustIconWrapper}>
                  <Award size={24} />
                </div>
                <div>
                  <strong style={{ color: 'white', display: 'block', fontSize: '1.1rem', marginBottom: '0.25rem' }}>Verified Certificate</strong>
                  <span style={{ color: '#94a3b8', fontSize: '0.95rem' }}>Anyone can check it at elitechub.com/verify</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </AnimateOnScroll>

      {/* Who is this for */}
      <AnimateOnScroll>
        <section className={layoutStyles.section}>
          <div className={styles.container}>
            <h2 className={styles.sectionTitle}>Is This Course for You?</h2>
            <div className={styles.audienceGrid}>
              <div className={styles.audienceCard}>
                <div className={styles.audienceIconWrapper} style={{ background: 'rgba(34, 211, 238, 0.1)' }}>
                  <GraduationCap size={32} color="#22d3ee" />
                </div>
                <h4 aria-level={3}>Absolute Beginners</h4>
                <p>No prior coding or IT experience required. We start from the absolute basics and build up your confidence.</p>
              </div>
              <div className={styles.audienceCard}>
                <div className={styles.audienceIconWrapper} style={{ background: 'rgba(239, 68, 68, 0.1)' }}>
                  <Code2 size={32} color="#ef4444" />
                </div>
                <h4 aria-level={3}>IT Professionals</h4>
                <p>Add AI automation, scripting and security skills to what you already know.</p>
              </div>
              <div className={styles.audienceCard}>
                <div className={styles.audienceIconWrapper} style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                  <Shield size={32} color="#10b981" />
                </div>
                <h4 aria-level={3}>Career Switchers</h4>
                <p>Start moving into cybersecurity from another field, with internship experience to put on your CV.</p>
              </div>
            </div>
          </div>
        </section>
      </AnimateOnScroll>

      {/* Curriculum Summary */}
      <AnimateOnScroll>
        <section className={layoutStyles.section} style={{ background: '#020408' }}>
          <div className={styles.container}>
            <h2 className={styles.sectionTitle}>4 Weeks of Training, 2 Weeks of Practice</h2>
            <div className={styles.curriculumGrid}>
              <div className={styles.currPhase}>
                <div className={styles.phaseHeader}>Training 1: Foundations</div>
                <ul className={styles.currList}>
                  <li><ChevronRight size={18} /> Linux / Ubuntu Command Line</li>
                  <li><ChevronRight size={18} /> PowerShell Administration</li>
                  <li><ChevronRight size={18} /> Networking Basics</li>
                  <li><ChevronRight size={18} /> Systems Architecture</li>
                </ul>
              </div>
              <div className={styles.currPhase}>
                <div className={styles.phaseHeader}>Training 2: Automation</div>
                <ul className={styles.currList}>
                  <li><ChevronRight size={18} /> Python for Security</li>
                  <li><ChevronRight size={18} /> Scripting & API Integration</li>
                  <li><ChevronRight size={18} /> Data Parsing & Log Analysis</li>
                  <li><ChevronRight size={18} /> Automating Routine Tasks</li>
                </ul>
              </div>
              <div className={styles.currPhase}>
                <div className={styles.phaseHeader}>Training 3: AI Security</div>
                <ul className={styles.currList}>
                  <li><ChevronRight size={18} /> Prompt Engineering for SecOps</li>
                  <li><ChevronRight size={18} /> Building Agentic Scanners</li>
                  <li><ChevronRight size={18} /> AI-Driven Threat Hunting</li>
                  <li><ChevronRight size={18} /> Final Capstone Project</li>
                </ul>
              </div>
              <div className={styles.currPhase}>
                <div className={styles.phaseHeader}>Weeks 5-6: Internship</div>
                <ul className={styles.currList}>
                  <li><ChevronRight size={18} /> Online task from a partner company</li>
                  <li><ChevronRight size={18} /> Stamped report for your CV</li>
                  <li><ChevronRight size={18} /> Unpaid internship experience</li>
                  <li><ChevronRight size={18} /> Group and one-to-one mentoring</li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </AnimateOnScroll>

      <TeacherCard />

      {/* Pricing */}
      <AnimateOnScroll>
        <section className={layoutStyles.section}>
          <div className={styles.container}>
            <div className={styles.pricingBox}>
              <h3 style={{ color: 'white', fontSize: '2rem', marginBottom: '0.5rem' }}>Full Program Access</h3>
              <div className={styles.priceTag}><PriceDisplay courseId="ai_training" fallback="₦100,000" /></div>
              <p style={{ color: '#94a3b8', fontSize: '1.1rem', marginBottom: '2rem' }}>One-time payment{cohort ? ` · Starts ${cohort.label}` : ''}</p>
              
              <ul className={styles.checklist}>
                <li><CheckCircle2 size={22} /> 4 Weeks of Live Classes, Recorded if You Miss One</li>
                <li><CheckCircle2 size={22} /> Group and One-to-One Mentoring During the Course</li>
                <li><CheckCircle2 size={22} /> Verifiable Certificate</li>
                <li><CheckCircle2 size={22} /> Hands-on Practical Lab Assignments</li>
                <li><CheckCircle2 size={22} /> 2 Weeks of Unpaid Internship Experience</li>
                <li><CheckCircle2 size={22} /> Resume Building & Interview Prep</li>
              </ul>
              
              <Link href="/apply?program=ai6" className={styles.ctaBtn} style={{ width: '100%', justifyContent: 'center' }}>
                Secure Your Spot Now <ArrowRight size={20} />
              </Link>
            </div>
          </div>
        </section>
      </AnimateOnScroll>

      <ReviewStrip services={COURSE_REVIEWS} title="What our students say" />

      {/* Questions people ask before paying */}
      <AnimateOnScroll>
        <section className={layoutStyles.section}>
          <div className={styles.container}>
            <h2 className={styles.sectionTitle}>Questions Before You Apply</h2>
            <div className={styles.faqList}>
              {FAQS.map((f) => (
                <details key={f.q} className={styles.faqItem}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
            <p className={styles.faqMore}>
              Want something deeper? See the <Link href="/programs/professional">16-Week Professional Programme</Link>.
            </p>
          </div>
        </section>
      </AnimateOnScroll>

    </PageLayout>
  );
}
