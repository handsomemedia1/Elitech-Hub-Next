import type { Metadata } from "next";
import PageLayout from "@/components/PageLayout";
import layoutStyles from "@/components/PageLayout.module.css";
import styles from "./blog.module.css";
import { getSupabaseServerClient, type BlogPost } from "@/lib/supabase";
import { getPublishedOrDueFilter } from "@/lib/blog-visibility";
import BlogList from "./BlogList";
import AnimateOnScroll from "@/components/AnimateOnScroll";
import Link from "next/link";
import NewsletterForm from "@/components/NewsletterForm";
import QuestionLinks from "@/components/QuestionLinks";
import { Mail } from '@/components/icons';
import { HubCard } from "@/components/HubCard";

export const revalidate = 60; // Revalidate every 60 seconds

const TITLE = 'Cybersecurity Blog for Beginners in Nigeria | Elitech Hub';
const DESCRIPTION =
  'Which laptop, which course, what it pays, and what to do if you get scammed. Plain answers from a Nigerian cybersecurity teacher and his team.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: 'https://www.elitechub.com/blog',
    siteName: 'Elitech Hub',
    locale: 'en_NG',
    images: [{ url: 'https://www.elitechub.com/images/og-default.jpg', width: 1200, height: 630 }],
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: TITLE, site: '@ElitechHub' },
  alternates: { canonical: 'https://www.elitechub.com/blog' },
};

export default async function BlogPage() {
  const supabase = getSupabaseServerClient();
  
  const { data: posts, error } = await supabase
    .from("blog_posts")
    .select("id, title, slug, excerpt, category, author, thumbnail, published_at, created_at, views, tags, word_count")
    .or(getPublishedOrDueFilter())
    // Redirected (308) to another article in next.config.ts.
    .neq("slug", "step-by-step-cybersecurity-guide-for-overwhelmed-beginners-moftm94x")
    .order("published_at", { ascending: false })
    // All published articles. A previous limit of 24 hid most of the archive,
    // because the list has no "load more" (filtering and search run in the browser).
    .limit(500);

  const blogPosts = (posts || []) as BlogPost[];

  const liveSlugs = new Set(blogPosts.map((p) => p.slug));

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Blog",
      name: "Elitech Hub Blog",
      url: "https://www.elitechub.com/blog",
      description: DESCRIPTION,
      inLanguage: "en-NG",
      publisher: {
        "@type": "Organization",
        name: "Elitech Hub",
        url: "https://www.elitechub.com",
        logo: { "@type": "ImageObject", url: "https://www.elitechub.com/images/logo.png" },
      },
      blogPost: blogPosts.slice(0, 20).map((p) => ({
        "@type": "BlogPosting",
        headline: p.title,
        url: `https://www.elitechub.com/blog/${p.slug}`,
        ...(p.published_at ? { datePublished: p.published_at } : {}),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://www.elitechub.com" },
        { "@type": "ListItem", position: 2, name: "Blog", item: "https://www.elitechub.com/blog" },
      ],
    },
  ];

  return (
    <PageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* ===== PAGE HERO ===== */}
      <section className={layoutStyles.pageHero} style={{ backgroundImage: "linear-gradient(135deg, rgba(10, 10, 10, 0.72) 0%, rgba(10, 10, 10, 0.88) 100%), url('/assets/images/programs-hero.webp')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <AnimateOnScroll direction="fade" delay={200}>
          <span className={layoutStyles.pageHeroLabel} style={{ color: '#ef4444' }}>Elitech Hub Blog</span>
          <h1 className={layoutStyles.pageHeroTitle}>
            Cybersecurity Blog for <span className="text-gradient-primary">Beginners in Nigeria</span>
          </h1>
          <p className={layoutStyles.pageHeroSub}>
            Which laptop to buy, how to start, what the jobs pay, and what to do if you get scammed.
            Written by <Link href="/founder" style={{ color: 'inherit' }}>Elijah Adeyeye</Link>, who has taught cybersecurity since 2024, and <Link href="/writers" style={{ color: 'inherit' }}>our writers</Link>.
          </p>
        </AnimateOnScroll>
      </section>
      
      {/* ===== COMMON QUESTIONS ===== */}
      <div className={styles.questions}>
        <div className={styles.sectionInner}>
          <QuestionLinks liveSlugs={liveSlugs} />
        </div>
      </div>

      <BlogList posts={blogPosts} />

      {/* ===== INTERNAL FUNNEL: Blog → Programs ===== */}
      {/* This section is the SEO content cluster bridge: article readers → program pages */}
      <section style={{ padding: '4rem 5%', borderTop: '1px solid var(--color-border)' }}>
        <AnimateOnScroll direction="up">
          <h2 style={{ textAlign: 'center', color: 'white', fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', fontWeight: 900, marginBottom: '0.75rem' }}>Want someone to teach you, live?</h2>
          <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)', maxWidth: '600px', margin: '0 auto 2.5rem', lineHeight: 1.7 }}>
            Our guides are free. Learning goes faster when someone can answer your questions and check your work. You can also <Link href="/testimonials" style={{ color: 'white', textDecoration: 'underline' }}>read what our students say</Link> first.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '1.25rem', maxWidth: '960px', margin: '0 auto' }}>
            <HubCard href="/ai-training" label="Beginner Cybersecurity Course" sub="6 weeks, live online · ₦100,000" color="#ef4444" cta="See the course →" />
            <HubCard href="/programs/professional" label="16-Week Professional Programme" sub="With unpaid internship · ₦350,000" color="#a855f7" cta="View program →" />
            <HubCard href="/programs/corporate-training" label="Staff Training" sub="For companies and schools" color="#06b6d4" cta="See staff training →" />
          </div>
        </AnimateOnScroll>
      </section>


      {error && (
        <div style={{ textAlign: "center", color: "var(--color-text-secondary)", padding: "2rem" }}>
          Unable to load articles at this time. Please try again later.
        </div>
      )}

      {/* ===== NEWSLETTER ===== */}
      <section className={styles.newsletterSection}>
        <div className={styles.sectionInner}>
          <AnimateOnScroll direction="up">
            <div className={styles.newsletterCard}>
              <Mail size={48} style={{ color: "var(--color-accent-bright)", marginBottom: "1.5rem" }} />
              <h2 className={styles.newsletterTitle}>Get one free lesson every two weeks</h2>
              <p className={styles.newsletterSub}>
                One lesson, one thing to try, and our newest articles, by email.
              </p>
              <NewsletterForm
                source="blog-page"
                formClassName={styles.newsletterForm}
                inputClassName={styles.newsletterInput}
                buttonClassName="premium-button"
              />
              <p className={styles.newsletterNote}>Unsubscribe any time.</p>
            </div>
          </AnimateOnScroll>
        </div>
      </section>
    </PageLayout>
  );
}
