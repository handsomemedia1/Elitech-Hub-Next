import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Free Domain and Email Security Check',
  description: 'Check if strangers can send email in your company name. This free tool reads your public SPF, DMARC and website security settings and changes nothing.',
  alternates: {
    canonical: 'https://www.elitechub.com/security-check',
  },
  openGraph: {
    title: 'Free Domain and Email Security Check',
    description: 'Check if strangers can send email in your company name. This free tool reads your public SPF, DMARC and website security settings and changes nothing.',
    url: 'https://www.elitechub.com/security-check',
    siteName: 'Elitech Hub',
    locale: 'en_NG',
    images: [
      {
        url: 'https://www.elitechub.com/images/og-default.jpg',
        width: 1200,
        height: 630,
        alt: 'Elitech Hub Domain Security Check',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Domain and Email Security Check',
    description: 'Check if strangers can send email in your company name. This free tool reads your public SPF, DMARC and website security settings and changes nothing.',
    images: ['https://www.elitechub.com/images/og-default.jpg'],
  },
};

export default function SecurityCheckLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
