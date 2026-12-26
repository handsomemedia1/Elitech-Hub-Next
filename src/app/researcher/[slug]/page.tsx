import styles from '@/components/Profile.module.css';
import { getSupabaseServerClient } from '@/lib/supabase';
import { notFound } from 'next/navigation';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;
  const supabase = getSupabaseServerClient();
  const { data: researcher } = await supabase.from('researchers').select('*').eq('slug', slug).single();

  if (!researcher) return { title: 'Researcher Not Found' };

  return {
    title: `${researcher.full_name} - Cybersecurity Researcher`,
    description: researcher.biography || `Research profile and publications by ${researcher.full_name}.`,
    alternates: {
      canonical: `https://www.elitechub.com/researcher/${slug}`
    },
    openGraph: {
      title: `${researcher.full_name} - Cybersecurity Researcher | Elitech Hub`,
      description: researcher.biography || `Research profile and publications by ${researcher.full_name}.`,
      url: `https://www.elitechub.com/researcher/${slug}`,
      images: [{ url: researcher.profile_image_url || 'https://www.elitechub.com/images/og-default.jpg' }],
    },
  };
}

export default async function ResearcherProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;
  const supabase = getSupabaseServerClient();
  const { data: researcher } = await supabase.from('researchers').select('*').eq('slug', slug).single();

  if (!researcher) notFound();

  // JSON-LD Person Schema
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: researcher.full_name,
    jobTitle: 'Cybersecurity Researcher',
    worksFor: {
      '@type': 'Organization',
      name: researcher.institution || 'Elitech Hub'
    },
    url: `https://www.elitechub.com/researcher/${slug}`,
    ...(researcher.profile_image_url && { image: researcher.profile_image_url }),
    description: researcher.biography,
    sameAs: [
      researcher.linkedin_url,
      researcher.personal_website_url,
      researcher.orcid ? `https://orcid.org/${researcher.orcid}` : null
    ].filter(Boolean)
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className={styles.page}>
        <div className={styles.card}>
          <div className={styles.avatar}>
            {researcher.profile_image_url ? (
              <img src={researcher.profile_image_url} alt={researcher.full_name} />
            ) : (
              researcher.full_name?.charAt(0).toUpperCase() || 'R'
            )}
          </div>
          <div className={styles.info}>
            <h1>{researcher.full_name}</h1>
            <p className={styles.role}>
              {researcher.institution}{researcher.department ? `, ${researcher.department}` : ''}
            </p>
            <p className={styles.bio}>{researcher.biography}</p>
            {researcher.research_interests?.length > 0 && (
              <div className={styles.group}>
                <h2>Research interests</h2>
                <div className={styles.tags}>
                  {researcher.research_interests.map((interest: string, i: number) => (
                    <span key={i} className={styles.tag}>{interest}</span>
                  ))}
                </div>
              </div>
            )}
            <div className={styles.links}>
              {researcher.orcid && <a href={`https://orcid.org/${researcher.orcid}`} target="_blank" rel="noreferrer">ORCID</a>}
              {researcher.linkedin_url && <a href={researcher.linkedin_url} target="_blank" rel="noreferrer">LinkedIn</a>}
            </div>
          </div>
        </div>
        <div className={styles.back}>
          <a href="/research">See Elitech Hub research</a>
        </div>
      </div>
    </>
  );
}
