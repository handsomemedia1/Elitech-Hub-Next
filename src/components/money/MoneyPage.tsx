import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import PageLayout from '@/components/PageLayout';
import PriceDisplay from '@/components/PriceDisplay';
import { ArrowRight, Calendar, CheckCircle2 } from '@/components/icons';
import type { MoneyPageData, MoneySection } from '@/data/moneyPages';
import { getPublishedOrDueFilter } from '@/lib/blog-visibility';
import { getNextCohort } from '@/lib/cohort';
import { COURSE_REVIEWS, type ReviewServiceId } from '@/lib/reviews';
import TeacherCard from '@/components/TeacherCard';
import ReviewStrip from '@/components/ReviewStrip';
import { getSupabaseServerClient } from '@/lib/supabase';
import styles from './money.module.css';

const SITE = 'https://www.elitechub.com';
const PHONE = '2347081968062';

/** Pages whose reviews are not simply "a course" or "a website". */
const PAGE_REVIEWS: Record<string, { services: ReviewServiceId[]; title: string }> = {
  '/programs/ethical-hacking': { services: ['past-class', '16-week', 'mentoring'], title: 'What our students say' },
  '/programs/corporate-training': { services: ['corporate'], title: 'What our training clients say' },
};

export function moneyMetadata(page: MoneyPageData): Metadata {
  const url = `${SITE}${page.path}`;
  return {
    // The site adds " | Elitech Hub" (14 characters), so long titles stand alone.
    title: page.title.length > 46 ? { absolute: page.title } : page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: {
      title: page.title,
      description: page.description,
      url,
      siteName: 'Elitech Hub',
      locale: 'en_NG',
      images: [{ url: `${SITE}/images/og-default.jpg`, width: 1200, height: 630 }],
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title: page.title, description: page.description, site: '@ElitechHub' },
  };
}

const COURSES = [
  { id: 'ai_training', price: '₦100,000', name: '6 weeks: AI-Powered Cybersecurity', forWho: 'You are new to this and want a solid start.', href: '/ai-training', link: 'See the 6-week course' },
  { id: 'ai_security', price: '₦200,000', name: '8 weeks: AI Security and Reverse Engineering', forWho: 'You know basic Linux, networking and a little Python.', href: '/programs/ai-security', link: 'See the 8-week course' },
  { id: 'professional', price: '₦350,000', name: '16 weeks: Professional Programme', forWho: 'You want to change career and go much deeper.', href: '/programs/professional', link: 'See the 16-week course' },
] as const;

function Section({ section }: { section: MoneySection }) {
  if (section.kind === 'lists') {
    return (
      <div className={styles.panels}>
        {section.panels.map((p) => (
          <div key={p.title} className={styles.panel}>
            <h2>{p.title}</h2>
            <ul>
              {p.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
            {p.note && <p>{p.note}</p>}
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      <div className={styles.heading}>
        <h2>{section.title}</h2>
        {section.intro && <p>{section.intro}</p>}
      </div>

      {section.kind === 'cards' && (
        <div className={styles.grid}>
          {section.items.map((i) => (
            <div key={i.title} className={styles.card}>
              <h3>{i.title}</h3>
              <p>{i.text}</p>
            </div>
          ))}
        </div>
      )}

      {section.kind === 'steps' && (
        <ol className={styles.steps}>
          {section.items.map((i) => (
            <li key={i.title}>
              <h3>{i.title}</h3>
              <p>{i.text}</p>
            </li>
          ))}
        </ol>
      )}

      {section.kind === 'table' && (
        <>
          <div className={styles.tableWrap} tabIndex={0} role="region" aria-label={section.title}>
            <table>
              <thead>
                <tr>
                  {section.head.map((h) => (
                    <th key={h} scope="col">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {section.rows.map(([first, ...rest]) => (
                  <tr key={first}>
                    <th scope="row">{first}</th>
                    {rest.map((c, i) => (
                      <td key={section.head[i + 1]} data-label={section.head[i + 1].replace(/([^?])$/, '$1:')}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {section.note && <p className={styles.note}>{section.note}</p>}
        </>
      )}

      {section.kind === 'work' && (
        <div className={styles.workGrid}>
          {section.items.map((w) => (
            <a key={w.name} href={w.url} target="_blank" rel="noopener noreferrer" className={styles.work}>
              <Image src={`/assets/images/money/${w.image}.webp`} alt={`${w.name} website built by Elitech Hub`} width={1024} height={576} sizes="(max-width: 700px) 100vw, 380px" />
              <span className={styles.workText}>
                <strong>{w.name}</strong>
                <span>{w.type}</span>
              </span>
            </a>
          ))}
        </div>
      )}

      {section.kind === 'courses' && (
        <div className={styles.grid}>
          {COURSES.map((c) => (
            <div key={c.id} className={styles.card}>
              <h3>{c.name}</h3>
              <div className={styles.price}>
                <PriceDisplay courseId={c.id} fallback={c.price} />
              </div>
              <p>{c.forWho}</p>
              <Link href={c.href}>{c.link}</Link>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export default async function MoneyPage({ page }: { page: MoneyPageData }) {
  const [cohort, live] = await Promise.all([
    page.showStartDate ? getNextCohort() : null,
    // Scheduled articles stay hidden here until they are live.
    getSupabaseServerClient()
      .from('blog_posts')
      .select('slug')
      .in('slug', page.articles.map((a) => a.slug))
      .or(getPublishedOrDueFilter()),
  ]);
  const liveSlugs = new Set((live.data || []).map((p) => p.slug as string));
  const articles = page.articles.filter((a) => liveSlugs.has(a.slug));

  const url = `${SITE}${page.path}`;
  const whatsapp = `https://wa.me/${PHONE}?text=${encodeURIComponent(`${page.whatsapp} `)}`;
  const provider = { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'Elitech Hub', url: SITE };
  const s = page.schema;
  const reviews = PAGE_REVIEWS[page.path]
    ?? (s.type === 'Course' || page.showStartDate
      ? { services: COURSE_REVIEWS, title: 'What our students say' }
      : { services: ['website'] as ReviewServiceId[], title: 'What our website clients say' });
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: page.parent.name, item: `${SITE}${page.parent.path}` },
        { '@type': 'ListItem', position: 3, name: page.crumb, item: url },
      ],
    },
    s.type === 'Course'
      ? {
          '@context': 'https://schema.org',
          '@type': 'Course',
          name: s.name,
          description: page.description,
          url,
          inLanguage: 'en',
          provider,
          hasCourseInstance: {
            '@type': 'CourseInstance',
            courseMode: 'Online',
            courseSchedule: { '@type': 'Schedule', repeatFrequency: 'Weekly', repeatCount: 16 },
          },
          offers: { '@type': 'Offer', category: 'Paid', price: s.price, priceCurrency: 'NGN', url: `${SITE}${s.url}` },
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: page.h1,
          serviceType: s.serviceType,
          description: page.description,
          url,
          provider,
          areaServed: { '@type': s.area === 'Nigeria' ? 'Country' : 'City', name: s.area },
          ...(s.price && {
            offers: {
              '@type': 'Offer',
              url,
              priceSpecification: { '@type': 'PriceSpecification', minPrice: s.price, priceCurrency: 'NGN' },
            },
          }),
        },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];

  // The source names the page and position, so we can see which pages bring in chats.
  const pageName = page.path.split('/').pop();
  const actions = (position: 'hero' | 'closing') => (
    <div className={styles.actions}>
      <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={styles.primary} data-wa-source={`money_${pageName}_${position}`}>
        Message Us on WhatsApp <ArrowRight size={18} aria-hidden="true" />
      </a>
      <Link href={page.action.href} className={styles.secondary}>{page.action.label}</Link>
    </div>
  );

  return (
    <PageLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <nav aria-label="Breadcrumb" className={styles.crumbs}>
            <Link href="/">Home</Link> / <Link href={page.parent.path}>{page.parent.name}</Link> / <span aria-current="page">{page.crumb}</span>
          </nav>
          <p className={styles.badge}>{page.badge}</p>
          <h1>{page.h1}</h1>
          <p className={styles.intro}>{page.intro}</p>
          <ul className={styles.facts}>
            {cohort && (
              <li>
                <Calendar size={17} aria-hidden="true" /> 6 and 8-week classes start {cohort.label}
              </li>
            )}
            {page.facts.map((f) => (
              <li key={f}>
                <CheckCircle2 size={17} aria-hidden="true" /> {f}
              </li>
            ))}
          </ul>
          {actions('hero')}
        </div>
      </section>

      {page.sections.map((section, i) => (
        <section key={i} className={styles.section}>
          <div className={styles.container}>
            <Section section={section} />
          </div>
        </section>
      ))}

      {page.showTeacher && <TeacherCard />}

      <ReviewStrip
        services={reviews.services}
        title={reviews.title}
      />

      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.closing}>
            <h2>{page.closing.title}</h2>
            <p>{page.closing.text}</p>
            <h3>What happens when you message us</h3>
            <ol className={styles.next}>
              {page.next.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ol>
            {actions('closing')}
            <p className={styles.proof}>
              See for yourself: <Link href="/testimonials">what people say</Link>, <Link href="/portfolio">our work</Link>, <Link href="/verify">verify a certificate</Link> or <Link href="/founder">meet the founder</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.heading}>
            <h2>Common questions</h2>
          </div>
          <div className={styles.faqs}>
            {page.faqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
          <div className={styles.more}>
            {articles.length > 0 && (
              <div>
                <h2>Read before you decide</h2>
                <ul>
                  {articles.map((a) => (
                    <li key={a.slug}>
                      <Link href={`/blog/${a.slug}`}>{a.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <h2>You may also need</h2>
              <ul>
                {page.related.map((r) => (
                  <li key={r.href}>
                    <Link href={r.href}>{r.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
