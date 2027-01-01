import React from 'react';
import type { Metadata } from 'next';
import PageLayout from '@/components/PageLayout';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Bot, Terminal } from '@/components/icons';
import AnimateOnScroll from '@/components/AnimateOnScroll';

export const metadata: Metadata = {
  title: 'Rusty Threads Bot Case Study',
  description: 'Rusty Threads Bot is a social media manager we built in Rust. It creates and publishes posts for Threads, LinkedIn and Meta accounts.',
  alternates: {
    canonical: 'https://www.elitechub.com/portfolio/rusty-threads-bot',
  },
  openGraph: {
    title: 'Rusty Threads Bot Case Study | Elitech Hub',
    description: 'Rusty Threads Bot is a social media manager we built in Rust. It creates and publishes posts for Threads, LinkedIn and Meta accounts.',
    url: 'https://www.elitechub.com/portfolio/rusty-threads-bot',
    images: [{ url: 'https://www.elitechub.com/images/og-default.jpg' }],
  },
};

export default function RustyThreadsCaseStudy() {
  return (
    <PageLayout>
      <div style={{ background: '#f8fafc', padding: '4rem 5%', minHeight: '100vh', color: '#0f172a' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <Link href="/portfolio" style={{ minHeight: '32px', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', textDecoration: 'none', marginBottom: '2rem', fontWeight: 600 }}>
            <ArrowLeft size={16} /> Back to Portfolio
          </Link>

          <AnimateOnScroll>
            <div style={{ background: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0' }}>
              <div style={{ background: 'linear-gradient(135deg, #78350f, #451a03)', padding: '4rem 2rem', textAlign: 'center', color: 'white' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(245, 158, 11, 0.2)', padding: '0.5rem 1rem', borderRadius: '2rem', marginBottom: '1.5rem', color: '#fbbf24', fontWeight: 700, fontSize: '0.85rem' }}>
                  <Bot size={16} /> AUTOMATION BOT
                </div>
                <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 800, marginBottom: '1rem', lineHeight: 1.2 }}>Rusty Threads Bot</h1>
                <p style={{ fontSize: '1.1rem', color: '#fcd34d', maxWidth: '600px', margin: '0 auto' }}>
                  A social media manager bot, built in Rust, that posts to Threads, LinkedIn and Meta accounts.
                </p>
              </div>

              <div style={{ padding: '3rem 2rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '2rem', marginBottom: '3rem' }}>
                  <div>
                    <h3 aria-level={2} style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', color: '#0f172a' }}>The Job</h3>
                    <p style={{ color: '#475569', lineHeight: 1.7 }}>
                      Keeping several social media accounts active means writing and posting to each one, again and again. We wanted one bot to handle that work across Threads, LinkedIn and Meta accounts.
                    </p>
                  </div>
                  <div>
                    <h3 aria-level={2} style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', color: '#0f172a' }}>What We Built</h3>
                    <p style={{ color: '#475569', lineHeight: 1.7 }}>
                      Rusty Threads works like a social media manager. It creates the content and publishes it to each account. We wrote it in Rust, which is where the name comes from. It is part of our work in <Link href="/services/ai-chatbots" style={{ color: '#b45309', textDecoration: 'underline' }}>AI chatbots and automation</Link>.
                    </p>
                  </div>
                </div>

                <div style={{ background: '#f1f5f9', padding: '2rem', borderRadius: '12px', marginBottom: '3rem' }}>
                  <h3 aria-level={2} style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem', color: '#0f172a', textAlign: 'center' }}>What It Does</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: '1rem' }}>
                    {[
                      'Creates social media posts',
                      'Publishes to Threads',
                      'Publishes to LinkedIn',
                      'Publishes to Meta accounts'
                    ].map((feature, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                        <CheckCircle2 size={20} color="#f59e0b" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span style={{ color: '#334155', fontWeight: 500 }}>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <h3 aria-level={2} style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem', color: '#0f172a' }}>Built With</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center' }}>
                    {[
                      { icon: <Terminal size={18} />, name: 'Rust' },
                    ].map((tech, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.25rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '2rem', color: '#475569', fontWeight: 600 }}>
                        <span style={{ color: '#f59e0b' }}>{tech.icon}</span> {tech.name}
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ textAlign: 'center', marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid #e2e8f0' }}>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', color: '#0f172a' }}>Want a bot for your business?</h2>
                  <Link href="/services/ai-chatbots" style={{ display: 'inline-block', background: '#c3151c', color: 'white', padding: '0.85rem 1.75rem', borderRadius: '8px', fontWeight: 700, textDecoration: 'none' }}>See chatbot prices</Link>
                </div>
              </div>
            </div>
          </AnimateOnScroll>
        </div>
      </div>
    </PageLayout>
  );
}
