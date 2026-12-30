import styles from '@/components/Profile.module.css';
import { getSupabaseServerClient } from "@/lib/supabase";
import { createServiceClient } from "@/lib/supabase-server";
import { getPublishedOrDueFilter } from "@/lib/blog-visibility";
import { notFound } from "next/navigation";
import Link from "next/link";
import PageLayout from "@/components/PageLayout";
import type { Metadata } from "next";
import { MapPin as IconMapPin, Trophy as IconTrophy } from '@/components/icons';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  // The writers table isn't publicly readable. This runs on the server and only
  // ever selects approved writers who chose a public profile.
  const supabase = createServiceClient() || getSupabaseServerClient();
  const { data: writer } = await supabase
    .from("writers")
    .select("display_name, professional_title, bio, avatar_url")
    .eq("slug", slug)
    .eq("is_public", true)
    .eq("status", "approved")
    .single();

  if (!writer) return { title: "Author Not Found" };

  const full = `${writer.display_name}: ${writer.professional_title || "Writer"}`;
  // The site name adds 14 characters; Google cuts titles at about 60.
  const title = full.length <= 46 ? full : `${writer.display_name}, Writer`;
  const description = writer.bio || `Read articles and insights by ${writer.display_name}, a writer at Elitech Hub.`;

  return {
    title,
    description,
    alternates: { canonical: `https://www.elitechub.com/authors/${slug}` },
    openGraph: {
      title,
      description,
      url: `https://www.elitechub.com/authors/${slug}`,
      siteName: "Elitech Hub",
      images: [{ url: writer.avatar_url || 'https://www.elitechub.com/images/og-default.jpg', alt: writer.display_name }],
      type: "profile",
    },
    twitter: { card: "summary", title, description, images: writer.avatar_url ? [writer.avatar_url] : [] },
    robots: { index: true, follow: true },
  };
}

export default async function AuthorProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // The writers table isn't publicly readable. This runs on the server and only
  // ever selects approved writers who chose a public profile.
  const supabase = createServiceClient() || getSupabaseServerClient();

  const { data: writer } = await supabase
    .from("writers")
    .select("id, display_name, name, professional_title, bio, full_bio, avatar_url, expertise, location, linkedin_url, portfolio_url, website_url, posts_count, total_views, level, badges, slug, is_public, status")
    .eq("slug", slug)
    .eq("is_public", true)
    .eq("status", "approved")
    .single();

  if (!writer) notFound();

  const { data: posts } = await supabase
    .from("blog_posts")
    .select("id, slug, title, excerpt, published_at, thumbnail, views")
    .eq("writer_id", writer.id)
    .or(getPublishedOrDueFilter())
    .order("published_at", { ascending: false });

  const publishedCount = posts?.length || 0;
  const canonicalUrl = `https://www.elitechub.com/authors/${slug}`;

  const elitechHubOrg = {
    "@type": "Organization",
    name: "Elitech Hub",
    url: "https://www.elitechub.com",
  };

  const personSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: writer.display_name || writer.name,
      jobTitle: writer.professional_title || "Writer",
      worksFor: elitechHubOrg,
      affiliation: elitechHubOrg,
      url: canonicalUrl,
      ...(writer.avatar_url && { image: writer.avatar_url }),
      ...(writer.full_bio || writer.bio ? { description: writer.full_bio || writer.bio } : {}),
      ...(writer.location && { homeLocation: { "@type": "Place", name: writer.location } }),
      ...(writer.expertise?.length > 0 && { knowsAbout: writer.expertise }),
      sameAs: [writer.linkedin_url, writer.portfolio_url, writer.website_url].filter(Boolean),
    },
  };

  if (posts && posts.length > 0) {
    (personSchema.mainEntity as Record<string, unknown>)["author"] = posts.map((post, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `https://www.elitechub.com/blog/${post.slug}`,
      name: post.title,
    }));
  }

  return (
    <PageLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      <div className={styles.page}>
        <nav className={styles.crumbs} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/writers">Writers</Link>
          <span aria-hidden="true">/</span>
          <span>{writer.display_name}</span>
        </nav>

        <div className={styles.card}>
          <div className={styles.avatar}>
            {writer.avatar_url ? (
              <img src={writer.avatar_url} alt={writer.display_name} width={160} height={160} />
            ) : (
              writer.display_name?.charAt(0).toUpperCase()
            )}
          </div>
          <div className={styles.info}>
            <h1>{writer.display_name}</h1>
            <p className={styles.role}>{writer.professional_title || "Writer"} at Elitech Hub</p>
            {writer.location && <p className={styles.meta}><IconMapPin size="1em" className="inline-icon" aria-hidden="true" /> {writer.location}</p>}
            <p className={styles.bio}>
              {writer.full_bio || writer.bio || `${writer.display_name} is a writer at Elitech Hub covering cybersecurity and technology.`}
            </p>
            <div className={styles.stats}>
              <span><strong>{publishedCount}</strong> {publishedCount === 1 ? "article" : "articles"}</span>
              {writer.total_views > 0 && <span><strong>{writer.total_views.toLocaleString()}</strong> views</span>}
              {writer.level && writer.level !== "Newcomer" && <span>{writer.level}</span>}
            </div>
            {writer.expertise?.length > 0 && (
              <div className={styles.group}>
                <h2>Areas of expertise</h2>
                <div className={styles.tags}>
                  {writer.expertise.map((skill: string) => <span key={skill} className={styles.tag}>{skill}</span>)}
                </div>
              </div>
            )}
            {writer.badges?.length > 0 && (
              <div className={styles.group}>
                <h2>Achievements</h2>
                <div className={styles.tags}>
                  {writer.badges.map((badge: string) => (
                    <span key={badge} className={styles.tag}><IconTrophy size="1em" className="inline-icon" aria-hidden="true" /> {badge}</span>
                  ))}
                </div>
              </div>
            )}
            <div className={styles.links}>
              {writer.linkedin_url && <a href={writer.linkedin_url} target="_blank" rel="noopener noreferrer me">LinkedIn</a>}
              {writer.portfolio_url && <a href={writer.portfolio_url} target="_blank" rel="noopener noreferrer me">Portfolio</a>}
              {writer.website_url && <a href={writer.website_url} target="_blank" rel="noopener noreferrer me">Website</a>}
            </div>
          </div>
        </div>

        <h2 className={styles.heading}>Articles by {writer.display_name} <span>({publishedCount})</span></h2>
        {publishedCount > 0 ? (
          <div className={styles.posts}>
            {posts?.map(post => (
              <Link key={post.id} href={`/blog/${post.slug}`} className={styles.post}>
                {post.thumbnail && <img src={post.thumbnail} alt="" loading="lazy" />}
                <div className={styles.postBody}>
                  <h3>{post.title}</h3>
                  {post.excerpt && <p>{post.excerpt}</p>}
                  <span className={styles.date}>{new Date(post.published_at).toLocaleDateString("en-GB", { month: "long", day: "numeric", year: "numeric" })}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className={styles.meta}>No published articles yet.</p>
        )}

        <div className={styles.back}>
          <p>Want someone to teach you, live? <Link href="/programs">See our cybersecurity courses</Link></p>
          <p><Link href="/writers">See all Elitech Hub writers</Link></p>
        </div>
      </div>
    </PageLayout>
  );
}
