'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import styles from './security-check.module.css';
import { Shield, Mail, Globe, CheckCircle, AlertTriangle, Loader2 } from '@/components/icons';

export default function SecurityCheckPage() {
  const [domain, setDomain] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setReport(null);

    try {
      if (typeof window !== 'undefined' && (window as any).dataLayer) {
        (window as any).dataLayer.push({
          event: 'health_check_start',
          domain: domain
        });
      }

      const res = await fetch('/api/security-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain, email }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to perform security check.');
      }

      setReport(data.report);
      
      if (typeof window !== 'undefined' && (window as any).dataLayer) {
        (window as any).dataLayer.push({
          event: 'health_check_complete',
          domain: data.report.domain
        });
        (window as any).dataLayer.push({
          event: 'generate_lead',
          source: 'security-check'
        });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.main}>
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <Shield className={styles.heroIcon} size={64} />
          <h1 className={styles.title}>Free Domain and Email Security Check</h1>
          <p className={styles.subtitle}>
            Can a stranger send email that looks like it came from your company? Type your domain to find out. We only read public settings, so nothing on your website is attacked or changed.
          </p>
        </div>
      </div>

      <div className={styles.container}>
        <div className={styles.card}>
          {!report ? (
            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.formGroup}>
                <label className={styles.label} htmlFor="domain">Domain Name</label>
                <div className={styles.inputWrapper}>
                  <Globe className={styles.inputIcon} size={20} />
                  <input
                    id="domain"
                    type="text"
                    className={styles.input}
                    placeholder="example.com"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label} htmlFor="email">Work Email</label>
                <div className={styles.inputWrapper}>
                  <Mail className={styles.inputIcon} size={20} />
                  <input
                    id="email"
                    type="email"
                    className={styles.input}
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              {error && <div className={styles.error}>{error}</div>}

              <button type="submit" className={styles.submitBtn} disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className={styles.spinner} size={20} />
                    Analyzing...
                  </>
                ) : (
                  'Run Security Check'
                )}
              </button>
            </form>
          ) : (
            <div className={styles.report}>
              <h2 className={styles.reportTitle}>Security Posture Report for {report.domain}</h2>
              
              <div className={styles.reportGrid}>
                <div className={styles.reportCard}>
                  <h3 className={styles.reportCardTitle}>Transport Security</h3>
                  <div className={`${styles.statusBadge} ${report.overallTransport === 'Good' ? styles.statusGood : styles.statusWarning}`}>
                    {report.overallTransport === 'Good' ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
                    {report.overallTransport}
                  </div>
                  <p className={styles.detailText}>HSTS: {report.hsts ? 'Enabled' : 'Missing'}</p>
                </div>

                <div className={styles.reportCard}>
                  <h3 className={styles.reportCardTitle}>Web Security</h3>
                  <div className={`${styles.statusBadge} ${report.overallWeb === 'Good' ? styles.statusGood : styles.statusWarning}`}>
                    {report.overallWeb === 'Good' ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
                    {report.overallWeb}
                  </div>
                  <p className={styles.detailText}>CSP: {report.csp ? 'Present' : 'Missing'}</p>
                  <p className={styles.detailText}>X-Content-Type-Options: {report.xContentTypeOptions ? 'Present' : 'Missing'}</p>
                </div>

                <div className={styles.reportCard}>
                  <h3 className={styles.reportCardTitle}>Email Security</h3>
                  <div className={`${styles.statusBadge} ${report.overallEmail === 'Good' ? styles.statusGood : styles.statusWarning}`}>
                    {report.overallEmail === 'Good' ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
                    {report.overallEmail}
                  </div>
                  <p className={styles.detailText}>SPF: {report.spf ? 'Configured' : 'Missing'}</p>
                  <p className={styles.detailText}>DMARC: {report.dmarc ? 'Configured' : 'Missing'}</p>
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', padding: '1rem 1.25rem', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.04)', border: '1px solid rgba(15, 23, 42, 0.1)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                <strong>Next steps for your business:</strong>{' '}
                <Link href="/blog/business-email-compromise-in-nigeria" style={{ color: 'var(--color-accent-bright)', fontWeight: 600, textDecoration: 'underline' }}>
                  Stop Business Email Compromise (SPF/DKIM/DMARC &amp; invoice fraud guide)
                </Link>{' '}
                and run through our{' '}
                <Link href="/blog/cybersecurity-checklist-for-small-businesses-in-nigeria" style={{ color: 'var(--color-accent-bright)', fontWeight: 600, textDecoration: 'underline' }}>
                  15-point Cybersecurity Checklist for Small Businesses in Nigeria
                </Link>.
              </div>

              <button onClick={() => setReport(null)} className={styles.resetBtn}>
                Check Another Domain
              </button>
            </div>
          )}
        </div>

        <section className={styles.explain}>
          <h2>What we check, and why it matters</h2>
          <dl>
            <dt>SPF</dt>
            <dd>A public list of the services allowed to send email for your domain. Without it, other mail systems find it harder to tell your real email from a fake one.</dd>
            <dt>DMARC</dt>
            <dd>Tells other mail systems what to do with email that fails the checks: let it in, send it to spam or refuse it. It helps stop people from sending fake invoices in your name.</dd>
            <dt>HSTS</dt>
            <dd>Tells browsers to open your website only through a secure connection.</dd>
            <dt>CSP and X-Content-Type-Options</dt>
            <dd>Instructions that limit what a browser will run on your pages. They reduce the harm if someone manages to insert bad code.</dd>
          </dl>
          <h2>What this check cannot tell you</h2>
          <p>
            A good result does not mean your website is safe. This check does not log in, look for weak passwords or test your pages for holes. For that, you need <Link href="/services/penetration-testing">penetration testing</Link>. If something is missing and you want help to fix it, see <Link href="/services/website-maintenance">website maintenance</Link> or <Link href="/contact">contact us</Link>.
          </p>
        </section>
      </div>
    </main>
  );
}
