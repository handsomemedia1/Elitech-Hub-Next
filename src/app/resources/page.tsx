import React from 'react';
import { getSupabaseServerClient } from '@/lib/supabase';
import type { Metadata } from 'next';
import Link from 'next/link';
import PageLayout from '@/components/PageLayout';
import { FileText, Download, Tag, Calendar, User, Search, BookOpen, Clock, File } from '@/components/icons';
import QuestionLinks from '@/components/QuestionLinks';
import styles from './resources.module.css';

export const metadata: Metadata = {
  title: { absolute: 'Free Cybersecurity Resources for Beginners | Elitech Hub' },
  description: 'Free cybersecurity guides for beginners: what to learn first, which laptop to use, home lab steps, project ideas and a free security check. No sign-up.',
  alternates: {
    canonical: 'https://www.elitechub.com/resources',
  },
  openGraph: {
    title: 'Free Cybersecurity Resources for Beginners | Elitech Hub',
    description: 'What to learn first, which laptop to use, home lab steps, project ideas and a free security check.',
    type: 'website',
    url: 'https://www.elitechub.com/resources',
    images: [{ url: 'https://www.elitechub.com/images/og-default.jpg' }],
  }
};

export default async function ResourcesIndexPage() {
  const supabase = getSupabaseServerClient();
  
  // Fetch published resources
  const { data: resources, error } = await supabase
    .from('resources')
    .select('*')
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  const hasResources = resources && resources.length > 0;

  return (
    <PageLayout>
      {/* ── HERO / HEADER ── */}
      <div style={{
        background: 'linear-gradient(145deg, #0f172a 0%, #020617 100%)',
        position: 'relative',
        overflow: 'hidden',
        padding: '7rem 2rem 5rem',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}>
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: '1px',
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)',
        }} />

        <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 10 }}>
          <h1 style={{
            fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 800, color: 'white',
            lineHeight: 1.2, marginBottom: '1.25rem', letterSpacing: '-0.02em',
          }}>
            Free Cybersecurity Resources <span style={{ color: '#60a5fa' }}>for Beginners</span>
          </h1>
          <p style={{
            fontSize: 'clamp(1rem, 2.5vw, 1.2rem)', color: '#cbd5e1',
            maxWidth: '680px', margin: '0 auto', lineHeight: 1.7,
          }}>
            Start with your question. Every guide here is free to read, with no sign-up.
          </p>
        </div>
      </div>

      {/* ── BODY ── */}
      <div style={{ padding: '4rem 5%' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <QuestionLinks />

          <h2 style={{ color: 'white', fontSize: '1.5rem', fontWeight: 800, margin: '3.5rem 0 1rem' }}>Free tools and next steps</h2>
          <ul className={styles.nextSteps}>
            <li><Link href="/security-check">Free domain and email security check</Link>: see if criminals can send email in your business name.</li>
            <li><Link href="/community">Free scam alerts channel</Link>: new scams in Nigeria, on WhatsApp and Telegram.</li>
            <li><Link href="/blog">All our articles</Link>: laptops, careers, scams and hands-on labs.</li>
            <li><Link href="/programs">Live courses and their fees</Link>: for when you want someone to teach you and check your work.</li>
          </ul>
          
          {hasResources ? (
            <div className={styles.grid}>
              {resources.map((resource: any) => {
                const publishDate = resource.publication_date 
                  ? new Date(resource.publication_date) 
                  : new Date(resource.created_at);
                
                return (
                  <Link href={`/resources/${resource.slug}`} key={resource.id} className={styles.card}>
                    <div className={styles.cardHeader}>
                      <span className={styles.badge}>{resource.topic || 'Resource'}</span>
                      <span className={styles.typeBadge}>
                        <FileText size={12} /> {resource.resource_type || 'Document'}
                      </span>
                    </div>
                    
                    <h3 className={styles.title}>{resource.title}</h3>
                    
                    {resource.description && (
                      <p className={styles.description}>
                        {resource.description.length > 150 
                          ? resource.description.substring(0, 150) + '...' 
                          : resource.description}
                      </p>
                    )}
                    
                    <div className={styles.meta}>
                      {resource.author && (
                        <div className={styles.metaItem}>
                          <User size={14} />
                          <span>{resource.author}</span>
                        </div>
                      )}
                      <div className={styles.metaItem}>
                        <Calendar size={14} />
                        <span>{publishDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                      </div>
                    </div>
                    
                    <div className={styles.cardFooter}>
                      <span className={styles.cta}>View Resource &rarr;</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : null}

        </div>
      </div>
    </PageLayout>
  );
}
