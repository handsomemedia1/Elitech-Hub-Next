import type { Metadata } from 'next';
import { cache } from 'react';
import Link from 'next/link';
import PageLayout from '@/components/PageLayout';
import LaptopAdvisor from '@/components/LaptopAdvisor';
import { LaptopCard } from '@/components/LaptopCard';
import ReviewStrip from '@/components/ReviewStrip';
import { WhatsAppLink } from '@/components/WhatsApp';
import { CheckCircle2, WhatsappLogo } from '@/components/icons';
import money from '@/components/money/money.module.css';
import { BUYING_TERMS, getLaptops, LAPTOP_ARTICLES, laptopAvailability, laptopImages, laptopPrice, liveArticles, SITE } from '@/lib/laptops';
import { COURSE_REVIEWS } from '@/lib/reviews';
import type { Laptop } from '@/types/laptop';
import styles from './laptops.module.css';

export const revalidate = 60;

const URL = `${SITE}/laptops`;
const HELP_MESSAGE = 'Hi Elitech Hub, please help me choose a laptop. My budget is: . I will use it for: ';
const loadLaptops = cache(getLaptops);

function cheapest(laptops: Laptop[]): string | null {
  const open = laptops.filter((l) => l.availability !== 'sold').sort((a, b) => a.price - b.price);
  return open[0] ? laptopPrice(open[0]) : null;
}

export async function generateMetadata(): Promise<Metadata> {
  const from = cheapest((await loadLaptops()).filter((l) => l.condition === 'uk-used'));
  const title = `UK Used Laptops in Nigeria for Cybersecurity${from ? `, From ${from}` : ''}`;
  const description = 'UK-used and new laptops in Nigeria, chosen by a cybersecurity teacher. See the price, what each one can run, and who should not buy it.';
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: URL },
    openGraph: {
      title,
      description,
      url: URL,
      siteName: 'Elitech Hub',
      locale: 'en_NG',
      images: [{ url: `${SITE}/images/og-default.jpg`, width: 1200, height: 630 }],
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title, description, site: '@ElitechHub' },
  };
}

const REASONS = [
  { title: 'We ask what you will use it for', text: 'A shop sells what is on the shelf. We teach cybersecurity, so we start with your course, your work and your budget, then match the laptop to it.' },
  { title: 'We tell you who should not buy it', text: 'Each UK-used laptop here says what it can run and where it struggles. If a cheaper one is enough for you, we will say so.' },
  { title: 'We list what the laptop shows', text: 'If a seller says Core i7 but the sticker on the laptop says Core i5, we write Core i5. It has happened, and you should not pay for the difference.' },
  { title: 'We show you how to check it yourself', text: 'Our free guide has the exact checks for RAM, storage, processor and battery. Run them before you pay, with us or with any other seller.' },
];

const NEEDS = [
  ['School work, browsing and learning Python', '8GB', '256GB SSD', '8th Gen Core i5 is fine'],
  ['Starting cybersecurity with Kali Linux', '16GB', '256GB SSD', '8th Gen Core i5 or newer'],
  ['Several practice machines at once', '16GB, with room to add more', '512GB SSD', '10th Gen Core i5 or newer'],
  ['Big security labs or many servers', '32GB', '1TB SSD', 'A newer Core i7 or Ryzen 7'],
] as const;

const NEXT = [
  'Tell us your budget and what you will use the laptop for.',
  'We suggest what fits, from this page or by looking for one for you.',
  'Ask for the battery health and a photo of the processor details before you pay.',
  'Pay in full, and we deliver to you anywhere in Nigeria.',
];

export default async function LaptopsPage() {
  const [laptops, articles] = await Promise.all([loadLaptops(), liveArticles(LAPTOP_ARTICLES)]);
  const used = laptops.filter((l) => l.condition === 'uk-used');
  const brandNew = laptops.filter((l) => l.condition === 'new');
  const onSale = used.filter((l) => l.availability !== 'sold');
  const from = cheapest(used);

  const faqs = [
    onSale.length > 0 && {
      q: 'How much is a UK-used laptop in Nigeria?',
      a: `It depends on the model, the processor generation and the RAM. Here, ${[...onSale].sort((a, b) => a.price - b.price).slice(0, 4).map((l) => `the ${l.name.replace(/ \(UK Used\)$/i, '')} with ${l.ram_gb}GB RAM is ${laptopPrice(l)}`).join(', ')}.`,
    },
    { q: 'Is a UK-used laptop good for cybersecurity?', a: 'Yes, if you choose well. A UK-used business laptop such as a ThinkPad often gives you more RAM and a better keyboard than a new laptop at the same price. Check the battery, the processor generation and the RAM before you pay.' },
    { q: 'Is 8GB RAM enough to learn cybersecurity?', a: 'It is enough to start: networking basics, Linux commands and one light virtual machine. If you want to run Kali Linux together with practice machines, go for 16GB, or buy a laptop with a free RAM slot and add more later.' },
    { q: 'Is Core i7 always better than Core i5?', a: 'No. The generation matters as much as the number. An 11th Gen Core i5 is usually a better choice than a 6th Gen Core i7.' },
    { q: 'Can you find a laptop that is not on this page?', a: 'Yes. We look for UK-used business laptops on request. Send us your budget and what you need it for on WhatsApp.' },
    { q: 'Do you deliver laptops outside Ibadan?', a: 'Yes. We are based in Ibadan and we deliver anywhere in Nigeria. Tell us your location on WhatsApp and we will tell you the delivery cost before you pay.' },
    { q: 'Can I pay small small?', a: 'No. We do not take part payments or instalments. You pay in full to get your order. If the price is too high for you now, tell us your budget and we will look for something that fits it.' },
    { q: 'Do UK-used laptops come with a warranty?', a: 'No, there is no warranty on our UK-used laptops. That is why we ask you to get the battery health and processor details, and to ask every question you have, before you pay.' },
  ].filter((f) => !!f);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Laptops', item: URL },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'UK-used and new laptops in Nigeria',
      url: URL,
      numberOfItems: laptops.length,
      itemListElement: [...used, ...brandNew].map((l, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'Product',
          name: l.name,
          url: `${URL}/${l.slug}`,
          image: laptopImages(l),
          description: l.short_description || undefined,
          brand: { '@type': 'Brand', name: l.brand },
          offers: {
            '@type': 'Offer',
            url: `${URL}/${l.slug}`,
            price: l.price,
            priceCurrency: l.currency || 'NGN',
            availability: laptopAvailability(l.availability),
            itemCondition: `https://schema.org/${l.condition === 'new' ? 'NewCondition' : 'UsedCondition'}`,
          },
        },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];

  return (
    <PageLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <section className={money.hero}>
        <div className={money.heroInner}>
          <nav aria-label="Breadcrumb" className={money.crumbs}>
            <Link href="/">Home</Link> / <span aria-current="page">Laptops</span>
          </nav>
          <h1>UK-used laptops in Nigeria, chosen by a cybersecurity teacher</h1>
          <p className={money.intro}>
            Most sellers tell you what they have. We tell you what each laptop can really run, from school work to Kali Linux, so you buy once and buy right.
          </p>
          <ul className={money.facts}>
            {from && (
              <li>
                <CheckCircle2 size={17} aria-hidden="true" /> UK-used from {from}
              </li>
            )}
            <li>
              <CheckCircle2 size={17} aria-hidden="true" /> Delivery anywhere in Nigeria
            </li>
            <li>
              <CheckCircle2 size={17} aria-hidden="true" /> We can look for a model you want
            </li>
          </ul>
          <div className={money.actions}>
            <a href="#uk-used" className={money.primary}>See the laptops</a>
            <WhatsAppLink message={HELP_MESSAGE} source="laptops_hero" className={money.secondary}>
              <WhatsappLogo size={20} aria-hidden="true" /> Help me choose
            </WhatsAppLink>
          </div>
        </div>
      </section>

      {used.length > 0 && (
        <section className={money.section} id="uk-used" style={{ scrollMarginTop: '5rem' }}>
          <div className={money.container}>
            <div className={money.heading}>
              <h2>UK-used laptops and prices</h2>
              <p>UK-used laptops sell one by one, so ask if the one you want is still here.</p>
            </div>
            <div className={styles.shop}>
              {used.map((l) => (
                <LaptopCard key={l.id} laptop={l} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={money.section}>
        <div className={money.container}>
          <div className={money.heading}>
            <h2>Why buy your laptop from us</h2>
          </div>
          <div className={money.grid}>
            {REASONS.map((r) => (
              <div key={r.title} className={money.card}>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
                {r === REASONS[3] && <Link href="/blog/new-laptop-checks-powershell">See the free laptop checks</Link>}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={money.section}>
        <div className={money.container}>
          <div className={money.heading}>
            <h2>Delivery, payment and warranty</h2>
          </div>
          <div className={money.grid}>
            {BUYING_TERMS.map((t) => (
              <div key={t.title} className={money.card}>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <LaptopAdvisor />

      <section className={money.section}>
        <div className={money.container}>
          <div className={money.heading}>
            <h2>Which laptop do you need?</h2>
            <p>Start from what you will do with it, not from the brand.</p>
          </div>
          <div className={money.tableWrap} tabIndex={0} role="region" aria-label="Laptop specs by use">
            <table>
              <thead>
                <tr>
                  <th scope="col">You want to do</th>
                  <th scope="col">RAM</th>
                  <th scope="col">Storage</th>
                  <th scope="col">Processor</th>
                </tr>
              </thead>
              <tbody>
                {NEEDS.map(([use, ram, storage, cpu]) => (
                  <tr key={use}>
                    <th scope="row">{use}</th>
                    <td data-label="RAM:">{ram}</td>
                    <td data-label="Storage:">{storage}</td>
                    <td data-label="Processor:">{cpu}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={money.note}>
            Want the full explanation? Read <Link href="/blog/what-laptop-do-i-need-to-learn-cybersecurity" style={{ color: 'var(--color-text-primary)', textDecoration: 'underline' }}>laptop requirements for cybersecurity students</Link>.
          </p>
        </div>
      </section>

      {brandNew.length > 0 && (
        <section className={money.section} id="brand-new" style={{ scrollMarginTop: '5rem' }}>
          <div className={money.container}>
            <div className={money.heading}>
              <h2>Brand new laptops</h2>
              <p>For anyone who prefers a new laptop and has a bigger budget.</p>
            </div>
            <div className={styles.shop}>
              {brandNew.map((l) => (
                <LaptopCard key={l.id} laptop={l} />
              ))}
            </div>
          </div>
        </section>
      )}

      <ReviewStrip services={COURSE_REVIEWS} title="What our students say about learning with us" />

      <section className={money.section}>
        <div className={money.container}>
          <div className={money.closing}>
            <h2>Not sure which one to buy?</h2>
            <p>Many people pay for power they never use, or save a little and buy a laptop that cannot do the work. Ask us first. It costs you nothing.</p>
            <h3>What happens when you message us</h3>
            <ol className={money.next}>
              {NEXT.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ol>
            <div className={money.actions}>
              <WhatsAppLink message={HELP_MESSAGE} source="laptops_closing" className={money.primary}>
                <WhatsappLogo size={20} aria-hidden="true" /> Ask us on WhatsApp
              </WhatsAppLink>
              <Link href="/contact" className={money.secondary}>Other ways to reach us</Link>
            </div>
          </div>
        </div>
      </section>

      <section className={money.section}>
        <div className={money.container}>
          <div className={money.heading}>
            <h2>Common questions</h2>
          </div>
          <div className={money.faqs}>
            {faqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
          <div className={money.more}>
            {articles.length > 0 && (
              <div>
                <h2>Read before you buy</h2>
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
              <h2>Learn with the laptop you have</h2>
              <ul>
                <li><Link href="/ai-training">6-week cybersecurity course for beginners</Link></li>
                <li><Link href="/programs/ai-security">8-week AI Security course</Link></li>
                <li><Link href="/consultation">Book a one-to-one consultation</Link></li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
