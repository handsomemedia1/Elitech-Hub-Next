import type { Metadata } from 'next';
import Link from 'next/link';
import PageLayout from '@/components/PageLayout';
import layoutStyles from '@/components/PageLayout.module.css';
import PriceDisplay from '@/components/PriceDisplay';
import { getNextCohort } from '@/lib/cohort';
import TeacherCard from '@/components/TeacherCard';
import ReviewStrip from '@/components/ReviewStrip';
import { ArrowRight, Calendar, CheckCircle2, Clock, Laptop, Shield } from '@/components/icons';
import course from '../../ai-training/ai-training.module.css';
import styles from './ai-security.module.css';

const URL = 'https://www.elitechub.com/programs/ai-security';
const TITLE = 'AI Security & Reverse Engineering Course';
const DESCRIPTION =
  'AI security course, live online: prompt injection, AI red teaming, reverse engineering and vulnerability research. 6 weeks training, 2 weeks internship.';
const APPLY = '/apply?program=ai_security';
const WHATSAPP =
  "https://wa.me/2347081968062?text=Hi%20Elitech%20Hub%2C%20I'm%20interested%20in%20the%208-week%20AI%20Security%20course.%20I%20have%20a%20question%3A";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'AI security course',
    'AI security course Nigeria',
    'AI red teaming course',
    'prompt injection course',
    'reverse engineering course',
    'learn reverse engineering',
    'vulnerability research course',
  ],
  alternates: { canonical: URL },
  openGraph: {
    title: `${TITLE} | Elitech Hub`,
    description: DESCRIPTION,
    url: URL,
    siteName: 'Elitech Hub',
    locale: 'en_NG',
    images: [{ url: 'https://www.elitechub.com/images/og-default.jpg', width: 1200, height: 630 }],
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: `${TITLE} | Elitech Hub`, description: DESCRIPTION, site: '@ElitechHub' },
};

const WEEKS = [
  {
    title: 'Foundations',
    classes: [
      'How AI apps work: the model, prompts, data and tools',
      'Where they can be attacked, plus permission and the law',
    ],
    lab: 'Set up a safe virtual lab, and refresh your Python and Linux',
    outcome: 'a working lab and a threat map of one AI app',
  },
  {
    title: 'Attacking AI apps',
    classes: [
      'Prompt injection, both typed directly and hidden inside documents',
      'Data leaks, jailbreaks and the OWASP Top 10 for LLM applications',
    ],
    lab: 'Attack a practice chatbot',
    outcome: 'three documented findings',
  },
  {
    title: 'Defending AI apps and agents',
    classes: [
      'AI agents: their tools, their permissions and what goes wrong',
      'Filters, access limits, logging and human approval',
    ],
    lab: 'Fix the practice chatbot, then attack it again',
    outcome: 'a before-and-after test report',
  },
  {
    title: 'Reverse engineering basics',
    classes: [
      'How code becomes a program, and how to read simple assembly',
      'Ghidra: finding strings and functions, and following the program flow',
    ],
    lab: 'Solve two small practice programs',
    outcome: 'notes explaining what a program does',
  },
  {
    title: 'Finding vulnerabilities',
    classes: [
      'Memory, buffer overflows and using a debugger',
      'Fuzzing, and comparing a patched version with the old one',
    ],
    lab: 'Crash a practice program and find out why',
    outcome: 'a root-cause write-up',
  },
  {
    title: 'Final project',
    classes: [
      'Using AI to help with reverse engineering, and catching its mistakes',
      'Rating severity, writing reports and responsible disclosure',
    ],
    lab: 'Present your project',
    outcome: 'a security report for your portfolio',
  },
];

const START_QUESTION = 'When does the next class start?';

const BASE_FAQS = [
  {
    q: 'What will I learn in this AI security course?',
    a: 'You learn how AI apps are attacked and defended, including prompt injection, data leaks and agents with too many permissions. Then you learn the basics of reverse engineering and how to find the cause of a software vulnerability.',
  },
  {
    q: 'Is this course for beginners?',
    a: 'Not complete beginners. You need basic Linux, networking and a little Python. If you are starting from zero, take our 6-week AI-Powered Cybersecurity course first.',
  },
  {
    q: 'How much time do I need every week?',
    a: 'Plan for 6 to 8 hours a week during the 6 training weeks: two live classes and one guided lab of 2 hours each, plus 2 optional live hours for questions and catching up.',
  },
  {
    q: 'What does "reverse engineering" mean?',
    a: 'It means taking a finished program apart to understand how it works, without its source code. In this course you use it to find where a program fails and to explain the cause.',
  },
  {
    q: 'Will I be an expert after 8 weeks?',
    a: 'No. You get a solid foundation and work you can show. Reverse engineering and vulnerability research take much longer to master, and this course shows you how to keep practising.',
  },
  {
    q: 'What laptop do I need?',
    a: 'We recommend 16GB of RAM, because you will run a virtual lab. You also need a reliable internet connection.',
  },
  {
    q: 'Do we work with live malware?',
    a: 'No. You use practice programs and systems built for training, inside your own lab.',
  },
  {
    q: START_QUESTION,
    a: 'Ask us on WhatsApp for the next start date before you pay.',
  },
  {
    q: 'What days and times are the classes?',
    a: 'They are not fixed. Your class votes together on the days and times that suit everyone, so students and people who work shifts can both take part. Every class is live, and recorded in case you miss one.',
  },
  {
    q: 'Do I get one-to-one mentoring?',
    a: 'Yes, it is included in the ₦200,000 for the 8 weeks of the course. If you want mentoring after the course ends, you pay for it separately.',
  },
  {
    q: 'What do I do during the internship?',
    a: 'In weeks 7 and 8 you work online on a task from one of our partner companies. The task depends on what the company needs and what you have learned. If the real data is too sensitive, you start with simulated data. Then you write a report, which is endorsed and stamped, so you can add the work to your CV. The internship is unpaid.',
  },
  {
    q: 'Do you guarantee a job or a refund?',
    a: 'No. We do not guarantee employment, and payments are non-refundable and made in full. Please ask us your questions before you pay.',
  },
];

// Refresh hourly, so a new start date saved in Admin > Settings shows up here.
export const revalidate = 3600;

export default async function AISecurityPage() {
  const cohort = await getNextCohort();
  const FAQS = BASE_FAQS.map((f) =>
    f.q === START_QUESTION && cohort
      ? { ...f, a: `The next class starts on ${cohort.longLabel}. ${cohort.aiSecuritySeats ? `It has ${cohort.aiSecuritySeats} seats. ` : ''}The days and times after that are chosen by a class vote.` }
      : f,
  );
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.elitechub.com/' },
        { '@type': 'ListItem', position: 2, name: 'Programs', item: 'https://www.elitechub.com/programs' },
        { '@type': 'ListItem', position: 3, name: 'AI Security and Reverse Engineering', item: URL },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Course',
      '@id': 'https://www.elitechub.com/programs#aisecurity',
      name: 'AI Security and Reverse Engineering',
      description: DESCRIPTION,
      url: URL,
      inLanguage: 'en',
      coursePrerequisites: 'Basic Linux, networking and a little Python',
      provider: { '@type': 'Organization', '@id': 'https://www.elitechub.com/#organization', name: 'Elitech Hub', sameAs: 'https://www.elitechub.com' },
      hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: 'PT36H', ...(cohort && { startDate: cohort.iso }) },
      offers: {
        '@type': 'Offer',
        category: 'Paid',
        price: '200000',
        priceCurrency: 'NGN',
        availability: 'https://schema.org/InStock',
        url: `https://www.elitechub.com${APPLY}`,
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <section className={course.hero}>
        <div className={course.heroContent}>
          <div className={course.badge}>
            <Shield size={14} aria-hidden="true" /> AI Security and Reverse Engineering
          </div>
          <h1 className={course.heroTitle}>
            AI Security and <span className={course.highlightCyan}>Reverse Engineering</span> Course
          </h1>
          <p className={course.heroDesc}>
            Learn how AI apps are attacked and how to protect them. Then learn to take a program apart and find the weakness inside it. Live online classes, with a lab every week.
          </p>
          <div className={course.heroMeta}>
            {cohort && <span><Calendar size={18} aria-hidden="true" /> Starts {cohort.longLabel}</span>}
            <span><CheckCircle2 size={18} aria-hidden="true" /> 6 weeks training + 2 weeks internship</span>
            <span><Clock size={18} aria-hidden="true" /> 6 to 8 hours a week</span>
            <span><Laptop size={18} aria-hidden="true" /> Basic Linux and Python needed</span>
          </div>
          <div className={styles.actions}>
            <Link href={APPLY} className={course.ctaBtn}>
              Apply for This Course <ArrowRight size={20} aria-hidden="true" />
            </Link>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={styles.secondary}>
              Ask a question on WhatsApp
            </a>
          </div>
        </div>
      </section>

      <section className={layoutStyles.section}>
        <div className={course.container}>
          <div className={styles.heading}>
            <h2>What you learn each week</h2>
            <p>Each training week has two live classes and one guided lab, 2 hours each. There are 2 more optional live hours for questions and catching up. Your class votes on the days and times, and classes are recorded in case you miss one.</p>
          </div>
          <ol className={styles.weeks}>
            {WEEKS.map((w, i) => (
              <li key={w.title} className={styles.week}>
                <span className={styles.weekLabel}>Week {i + 1}</span>
                <h3>{w.title}</h3>
                <dl>
                  <div>
                    <dt>Class 1</dt>
                    <dd>{w.classes[0]}</dd>
                  </div>
                  <div>
                    <dt>Class 2</dt>
                    <dd>{w.classes[1]}</dd>
                  </div>
                  <div>
                    <dt>Lab</dt>
                    <dd>{w.lab}</dd>
                  </div>
                </dl>
                <p className={styles.outcome}>You finish with {w.outcome}.</p>
              </li>
            ))}
          </ol>
          <div className={styles.internship}>
            <span className={styles.weekLabel}>Weeks 7 and 8</span>
            <h3>Unpaid internship experience</h3>
            <p>You work online on a task from one of our partner companies, then write a report. It is endorsed and stamped, so you can add the work to your CV.</p>
          </div>
        </div>
      </section>

      <section className={layoutStyles.section}>
        <div className={course.container}>
          <div className={styles.twoCol}>
            <div className={styles.panel}>
              <h2>This course is for you if</h2>
              <ul>
                <li>You know basic Linux and networking, and can read a little Python.</li>
                <li>You want to test or protect AI chatbots and agents.</li>
                <li>You are curious about how software breaks.</li>
                <li>You can give it 6 to 8 hours a week.</li>
              </ul>
              <p>
                Starting from zero? Take the <Link href="/ai-training">6-week AI-Powered Cybersecurity course</Link> first.
              </p>
            </div>
            <div className={styles.panel}>
              <h2>Your final project</h2>
              <ul>
                <li>Test and secure an AI chatbot, or</li>
                <li>Reverse a practice program, find its weakness and recommend a fix.</li>
              </ul>
              <p>You present it in Week 6 and keep the report for your portfolio. We only use practice programs and systems built for training.</p>
              <p>
                Your laptop should have 16GB of RAM for the lab. <Link href="/laptops">See the laptops we recommend</Link>.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className={layoutStyles.section}>
        <div className={course.container}>
          <div className={course.pricingBox}>
            <h2 style={{ color: 'var(--color-text-primary)', fontSize: '1.75rem', margin: '0 0 0.5rem' }}>Course fee</h2>
            <div className={course.priceTag}><PriceDisplay courseId="ai_security" fallback="₦200,000" /></div>
            <p style={{ color: 'var(--color-text-secondary)', margin: 0 }}>One payment for the full 8 weeks{cohort ? ` · Starts ${cohort.label}` : ''}{cohort?.aiSecuritySeats ? ` · ${cohort.aiSecuritySeats} seats` : ''}</p>
            <ul className={course.checklist}>
              <li><CheckCircle2 size={22} aria-hidden="true" /> 6 weeks of live online training, recorded if you miss a class</li>
              <li><CheckCircle2 size={22} aria-hidden="true" /> One-to-one mentoring while the course is running</li>
              <li><CheckCircle2 size={22} aria-hidden="true" /> A guided lab every week</li>
              <li><CheckCircle2 size={22} aria-hidden="true" /> A final project for your portfolio</li>
              <li><CheckCircle2 size={22} aria-hidden="true" /> 2 weeks of unpaid internship experience</li>
              <li><CheckCircle2 size={22} aria-hidden="true" /> A certificate anyone can verify</li>
            </ul>
            <Link href={APPLY} className={course.ctaBtn} style={{ width: '100%', justifyContent: 'center' }}>
              Apply for This Course <ArrowRight size={20} aria-hidden="true" />
            </Link>
            <p className={styles.note}>
              Payments are <Link href="/policies">non-refundable</Link>, so ask us anything on WhatsApp first.
            </p>
          </div>
        </div>
      </section>

      <TeacherCard />

      <ReviewStrip services={['8-week', '6-week', 'mentoring', 'past-class', '16-week']} title="What our students say" />

      <section className={layoutStyles.section}>
        <div className={course.container}>
          <h2 className={course.sectionTitle}>Questions before you apply</h2>
          <div className={course.faqList}>
            {FAQS.map((f) => (
              <details key={f.q} className={course.faqItem}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
          <p className={course.faqMore}>
            Not sure this is the right one? <Link href="/programs">Compare all our programmes</Link>.
          </p>
        </div>
      </section>
    </PageLayout>
  );
}
