import type { Metadata } from 'next';
import { cache } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageLayout from '@/components/PageLayout';
import LaptopAdvisor from '@/components/LaptopAdvisor';
import { LaptopCard } from '@/components/LaptopCard';
import LaptopGallery from '@/components/LaptopGallery';
import { WhatsAppLink } from '@/components/WhatsApp';
import { WhatsappLogo } from '@/components/icons';
import money from '@/components/money/money.module.css';
import { BUYING_TERMS, getLaptops, LAPTOP_ARTICLES, laptopAvailability, laptopImages, laptopPrice, liveArticles, SITE } from '@/lib/laptops';
import { laptopWhatsAppMessage } from '@/lib/whatsapp';
import styles from '../laptops.module.css';

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

const loadLaptops = cache(getLaptops);

const STATUS = {
  limited: 'Only a few left',
  reserved: 'Reserved for a buyer. Ask us if it opens up again.',
  sold: 'Sold. Ask us for a similar one.',
} as const;

export async function generateStaticParams() {
  return (await getLaptops()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const laptop = (await loadLaptops()).find((l) => l.slug === slug);
  if (!laptop) return { title: 'Laptop Not Found' };

  const specs = [
    laptop.cpu,
    laptop.ram_gb && `${laptop.ram_gb}GB RAM`,
    laptop.storage_gb && `${laptop.storage_gb}GB ${laptop.storage_type || 'storage'}`,
  ].filter(Boolean).join(', ');
  // When the admin leaves the SEO fields empty, build them from the specs.
  const title = laptop.seo_title || `${laptop.name} Price in Nigeria for Cybersecurity`;
  const description =
    laptop.seo_description ||
    `${laptop.name} at ${laptopPrice(laptop)}, ${laptop.condition === 'uk-used' ? 'UK-used' : 'brand new'}${specs ? `. ${specs}` : ''}. See what it can run before you buy.`;
  const url = `${SITE}/laptops/${slug}`;
  const image = laptopImages(laptop)[0];

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: 'Elitech Hub', locale: 'en_NG', type: 'website', images: image ? [{ url: image, alt: laptop.name }] : undefined },
    twitter: { card: 'summary_large_image', title, description, site: '@ElitechHub', images: image ? [image] : undefined },
  };
}

export default async function LaptopDetailPage({ params }: Props) {
  const { slug } = await params;
  const laptops = await loadLaptops();
  const laptop = laptops.find((l) => l.slug === slug);
  if (!laptop) notFound();

  const articles = await liveArticles([
    ...(/thinkpad/i.test(laptop.name) ? [{ slug: 'thinkpad-t14-vs-t490', title: 'ThinkPad T14 vs T490: which used ThinkPad should you buy?' }] : []),
    ...LAPTOP_ARTICLES,
  ]);
  const used = laptop.condition === 'uk-used';
  const sold = laptop.availability === 'sold';
  const price = laptopPrice(laptop);
  const images = laptopImages(laptop);
  // Same condition first, then the closest price.
  const others = laptops
    .filter((l) => l.slug !== slug && l.availability !== 'sold')
    .sort((a, b) =>
      Number(b.condition === laptop.condition) - Number(a.condition === laptop.condition) ||
      Math.abs(a.price - laptop.price) - Math.abs(b.price - laptop.price))
    .slice(0, 3);

  const specs = [
    ['Processor', [laptop.cpu, laptop.cpu_generation].filter(Boolean).join(' ')],
    ['RAM', laptop.ram_gb && `${laptop.ram_gb}GB`],
    ['Storage', laptop.storage_gb && [`${laptop.storage_gb}GB`, laptop.storage_type].filter(Boolean).join(' ')],
    ['Screen', [laptop.display_size, laptop.display_resolution].filter(Boolean).join(' ')],
    ['Graphics', laptop.gpu],
    ['Windows', laptop.os],
    ['Battery', laptop.battery],
    ['Weight', laptop.weight],
    ['Ports', laptop.ports],
    ['Wireless', laptop.connectivity],
    ['Upgrades', laptop.upgradeability],
  ].filter((s): s is [string, string] => !!s[1]);

  const fit = [
    { title: 'Can it handle cybersecurity?', text: laptop.cybersecurity_suitability },
    { title: 'Can it handle programming?', text: laptop.programming_suitability },
  ].filter((f) => !!f.text);

  const message = laptopWhatsAppMessage({ name: laptop.name, price, slug: laptop.slug, sold });
  const url = `${SITE}/laptops/${laptop.slug}`;
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: laptop.name,
      image: images,
      description: laptop.seo_description || laptop.short_description || laptop.description || undefined,
      brand: { '@type': 'Brand', name: laptop.brand },
      model: laptop.model,
      sku: laptop.slug,
      category: 'Laptops',
      offers: {
        '@type': 'Offer',
        url,
        priceCurrency: laptop.currency || 'NGN',
        price: laptop.price,
        availability: laptopAvailability(laptop.availability),
        itemCondition: `https://schema.org/${used ? 'UsedCondition' : 'NewCondition'}`,
        seller: { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'Elitech Hub', url: SITE },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Laptops', item: `${SITE}/laptops` },
        { '@type': 'ListItem', position: 3, name: laptop.name, item: url },
      ],
    },
  ];

  return (
    <PageLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <section className={styles.top}>
        <div className={money.container}>
          <nav aria-label="Breadcrumb" className={styles.crumbs}>
            <Link href="/">Home</Link> / <Link href="/laptops">Laptops</Link> / <span aria-current="page">{laptop.model}</span>
          </nav>
          <div className={styles.product}>
            <LaptopGallery images={images} name={laptop.name} />
            <div className={styles.info}>
              <p className={styles.condition}>{used ? 'UK-used laptop' : 'Brand new laptop'}</p>
              <h1>{laptop.name}</h1>
              <p className={styles.price}>{price}</p>
              {laptop.availability !== 'available' && <p className={styles.status}>{STATUS[laptop.availability]}</p>}
              {laptop.short_description && <p className={styles.lead}>{laptop.short_description}</p>}
              <div className={styles.ask}>
                <WhatsAppLink message={message} source="laptop_page_top" className={money.primary}>
                  <WhatsappLogo size={20} aria-hidden="true" /> {sold ? 'Ask for a similar laptop' : 'Ask about this laptop'}
                </WhatsAppLink>
              </div>
              <p className={styles.askNote}>
                {sold ? 'We can look for another one for you.' : used ? 'Ask if it is still available, and for the battery health, before you pay. We deliver anywhere in Nigeria.' : 'Ask if it is still available. We deliver anywhere in Nigeria.'} No WhatsApp? <Link href="/contact">Contact us here</Link>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {fit.length > 0 && (
        <section className={money.section}>
          <div className={money.container}>
            <div className={money.panels}>
              {fit.map((f) => (
                <div key={f.title} className={money.panel}>
                  <h2>{f.title}</h2>
                  <p style={{ border: 0, color: 'var(--color-text-secondary)', margin: 0, padding: 0 }}>{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={money.section}>
        <div className={money.container}>
          <div className={money.heading}>
            <h2>{laptop.model} specs</h2>
          </div>
          <dl className={styles.specs}>
            {specs.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {laptop.description && (
        <section className={money.section}>
          <div className={money.container}>
            <div className={money.heading}>
              <h2>Before you buy it</h2>
            </div>
            <div className={styles.details}>{laptop.description}</div>
          </div>
        </section>
      )}

      {!sold && (
        <section className={money.section}>
          <div className={money.container}>
            <div className={money.heading}>
              <h2>Delivery{used ? ', payment and warranty' : ' and payment'}</h2>
            </div>
            <div className={money.grid}>
              {BUYING_TERMS.filter((t) => used || t.title !== 'Warranty').map((t) => (
                <div key={t.title} className={money.card}>
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <LaptopAdvisor />

      {others.length > 0 && (
        <section className={money.section}>
          <div className={money.container}>
            <div className={money.heading}>
              <h2>Compare with these laptops</h2>
            </div>
            <div className={styles.shop}>
              {others.map((l) => (
                <LaptopCard key={l.id} laptop={l} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={money.section}>
        <div className={money.container}>
          <div className={money.closing}>
            <h2>Is this the right laptop for you?</h2>
            <p>Tell us your budget and what you will use it for. If something else suits you better, we will say so.</p>
            <div className={money.actions}>
              <WhatsAppLink message={message} source="laptop_page_closing" className={money.primary}>
                <WhatsappLogo size={20} aria-hidden="true" /> Ask us on WhatsApp
              </WhatsAppLink>
              <Link href="/laptops" className={money.secondary}>See all laptops</Link>
            </div>
          </div>
          {articles.length > 0 && (
            <div className={money.more}>
              <div>
                <h2>Read before you buy</h2>
                <ul>
                  {articles.slice(0, 5).map((a) => (
                    <li key={a.slug}>
                      <Link href={`/blog/${a.slug}`}>{a.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>
    </PageLayout>
  );
}
