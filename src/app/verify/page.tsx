'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import styles from './verify.module.css';
import { CheckCircle as IconCheckCircle, Loader2 as IconLoader2, XCircle as IconXCircle } from '@/components/icons';

/** For anyone who has the certificate ID but not the QR code. */
function IdForm() {
  return (
    <form action="/verify" method="get" className={styles.idForm}>
      <label htmlFor="certificate-id">Certificate ID</label>
      <input id="certificate-id" name="id" required maxLength={100} autoComplete="off" placeholder="Printed on the certificate" />
      <button type="submit">Check certificate</button>
    </form>
  );
}

function VerifyContent() {
  const searchParams = useSearchParams();
  const certId = searchParams.get('id')?.trim();
  
  const [status, setStatus] = useState<'loading' | 'valid' | 'invalid' | 'error' | 'missing_id'>('loading');
  const [certData, setCertData] = useState<any>(null);

  useEffect(() => {
    async function checkCertificate() {
      if (!certId) {
        setStatus('missing_id');
        return;
      }

      try {
        const res = await fetch(`/api/certificates/verify?id=${encodeURIComponent(certId)}`);
        if (res.ok) {
          setCertData((await res.json()).certificate);
          setStatus('valid');
        } else {
          setStatus(res.status === 404 ? 'invalid' : 'error');
        }
      } catch {
        setStatus('error');
      }
    }

    checkCertificate();
  }, [certId]);

  return (
    <div className={styles.verifyContainer}>
      <div className={styles.logoContainer}>
        <img src="/images/logo.png" alt="Elitech Hub" className={styles.logo} />
      </div>

      {status === 'loading' && (
        <div className={styles.stateBlock}>
          <IconLoader2 size="4rem" className="icon-spin status-icon" style={{ color: '#94a3b8', marginBottom: '20px' }} aria-hidden="true" />
          <h1 className={styles.stateTitle}>VERIFYING<span className={styles.cursor}></span></h1>
          <p style={{ color: '#94a3b8', marginTop: '10px' }}>Querying certificate database...</p>
        </div>
      )}

      {status === 'valid' && certData && (
        <div className={styles.stateBlock}>
          <IconCheckCircle size="4rem" style={{ color: '#00ff41', marginBottom: '20px' }} aria-hidden="true" />
          <h1 className={styles.stateTitle} style={{ color: '#00ff41' }}>CERTIFICATE VALID</h1>
          
          <div className={styles.certDetails}>
            <div className={styles.detailRow}>
              <div className={styles.detailLabel}>Certificate ID</div>
              <div className={styles.detailValue} style={{ color: '#00ff41' }}>{certData.cert_id}</div>
            </div>
            <div className={styles.detailRow}>
              <div className={styles.detailLabel}>Recipient</div>
              <div className={styles.detailValue}>{certData.recipient_name}</div>
            </div>
            <div className={styles.detailRow}>
              <div className={styles.detailLabel}>Program</div>
              <div className={styles.detailValue}>{certData.course_name}</div>
            </div>
            <div className={styles.detailRow}>
              <div className={styles.detailLabel}>Issue Date</div>
              <div className={styles.detailValue}>
                {new Date(certData.issue_date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </div>
            </div>
            <div className={styles.detailRow}>
              <div className={styles.detailLabel}>Issuer</div>
              <div className={styles.detailValue}>Elitech Hub</div>
            </div>
          </div>
        </div>
      )}

      {status === 'invalid' && (
        <div className={styles.stateBlock}>
          <IconXCircle size="4rem" style={{ color: 'var(--color-accent-bright)', marginBottom: '20px' }} aria-hidden="true" />
          <h1 className={styles.stateTitle} style={{ color: 'var(--color-accent-bright)' }}>INVALID RECORD</h1>
          <p className={styles.errorMessage}>
            We could not find a matching certificate in our secure database. 
            Check the ID and try again. If it still fails, <a href="/contact" style={{ color: 'inherit' }}>ask us</a> before you trust the certificate.
          </p>
          <IdForm />
        </div>
      )}

      {status === 'error' && (
        <div className={styles.stateBlock}>
          <h1 className={styles.stateTitle}>We could not check it just now</h1>
          <p className={styles.errorMessage}>
            This does not mean the certificate is false. Try again in a few minutes, or <a href="/contact" style={{ color: 'inherit' }}>ask us</a>.
          </p>
        </div>
      )}

      {status === 'missing_id' && (
        <div className={styles.stateBlock}>
          <h1 className={styles.stateTitle}>Check a certificate</h1>
          <p className={styles.errorMessage}>
            Type the ID printed on an Elitech Hub certificate, or scan its QR code.
          </p>
          <IdForm />
        </div>
      )}
    </div>
  );
}

export default function VerifyPage() {
  return (
    <div className={styles.pageWrapper}>
      <Suspense fallback={<div className={styles.loadingFallback}>Loading...</div>}>
        <VerifyContent />
      </Suspense>
    </div>
  );
}
