import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import { PricingProvider } from "@/context/PricingContext";
import ScrollProgressBar from "@/components/ScrollProgressBar";
import ScrollNavbar from "@/components/ScrollNavbar";
import LeadPopup from "@/components/LeadPopup";
import PublicWidgets from "@/components/PublicWidgets";
import { COMMUNITY } from "@/lib/community";
import ConsentManager from "@/components/ConsentManager";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const SITE_URL = 'https://www.elitechub.com';
const SITE_NAME = 'Elitech Hub';
const DEFAULT_OG_IMAGE = `${SITE_URL}/images/og-default.jpg`;

export const metadata: Metadata = {
  // --- TITLE TEMPLATE: Every page title auto-appended with brand ---
  title: {
    default: `${SITE_NAME} | Nigeria's Leading AI, Cybersecurity, Research & Digital Innovation Hub`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "We train individuals to become highly skilled cybersecurity professionals, and we partner with businesses to build secure, AI-driven, and future-ready digital solutions worldwide.",
  keywords: [
    'cybersecurity training Nigeria',
    'ethical hacking course Lagos',
    'AI cybersecurity bootcamp Nigeria',
    'learn cybersecurity in Nigeria',
    'cybersecurity jobs Nigeria',
    'CompTIA Security Plus Nigeria',
    'CEH training Nigeria',
    'online cybersecurity course',
    'Elitech Hub',
    'cybersecurity internship Nigeria',
  ],
  // --- CANONICAL: prevents duplicate content penalties ---
  metadataBase: new URL(SITE_URL),

  // --- OPEN GRAPH: controls every shared link preview ---
  openGraph: {
    type: 'website',
    locale: 'en_NG',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Nigeria's Leading AI, Cybersecurity, Research & Digital Innovation Hub`,
    description:
      "We train individuals to become highly skilled cybersecurity professionals, and we partner with businesses to build secure, AI-driven, and future-ready digital solutions worldwide.",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Elitech Hub — AI Cybersecurity Training in Nigeria',
      },
    ],
  },
  // --- TWITTER CARD: rich preview for Twitter / X shares ---
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} | Nigeria's Leading AI, Cybersecurity, Research & Digital Innovation Hub`,
    description:
      "Elitech Hub is a Nigeria-based AI, Cybersecurity, Research and Digital Innovation company helping businesses, professionals and organizations build secure, intelligent and future-ready digital solutions worldwide.",
    images: [DEFAULT_OG_IMAGE],
  },
  // --- VERIFICATION: connect to Google Search Console, Bing etc. ---
  verification: {
    google: 'piBoWaLCSxsP7CpAkK9fYvSfTCDTLABvvq5bmjYWa1U',
    other: { 
      'msvalidate.01': '5C9DBFD3E865819C65965645EF87729F',
      'yandex-verification': 'ef4b95c61d650b05'
    },
  },
  // --- ROBOTS DIRECTIVE: maximum indexing permissions ---
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  // --- APP LINKS & MANIFEST ---
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/images/logo.png', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    shortcut: '/images/logo.png',
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-NG" className={`${inter.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <head>

        {/* === SCHEMA 1: Organization (Entity Graph) ===
            This tells Google/LLMs exactly WHO Elitech Hub is as an entity.
            The sameAs links tie us to verified external sources (crucial for AI trust). */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              '@id': 'https://www.elitechub.com/#organization',
              name: 'Elitech Hub',
              legalName: 'Elitech Hub',
              url: 'https://www.elitechub.com',
              logo: {
                '@type': 'ImageObject',
                url: 'https://www.elitechub.com/images/logo.png',
                width: 200,
                height: 60,
              },
              image: 'https://www.elitechub.com/images/og-default.jpg',
              description:
                "Elitech Hub is a Nigeria-based AI, Cybersecurity, Research and Digital Innovation company helping businesses, professionals and organizations build secure, intelligent and future-ready digital solutions worldwide.",
              foundingDate: '2023',
              address: {
                '@type': 'PostalAddress',
                addressLocality: 'Ibadan',
                addressRegion: 'Oyo State',
                addressCountry: 'NG',
              },
              contactPoint: [
                {
                  '@type': 'ContactPoint',
                  contactType: 'customer support',
                  telephone: '+234 708 196 8062',
                  email: 'info@elitechub.com',
                  availableLanguage: ['English'],
                },
              ],
              sameAs: [
                'https://twitter.com/ElitechHub',
                'https://www.linkedin.com/company/elitech-hub',
                'https://www.instagram.com/elitechhub',
                'https://www.youtube.com/@elitechub',
                COMMUNITY.TELEGRAM_CHANNEL_URL,
                ...(COMMUNITY.WHATSAPP_CHANNEL_URL ? [COMMUNITY.WHATSAPP_CHANNEL_URL] : []),
              ],
              knowsAbout: [
                'Cybersecurity',
                'Ethical Hacking',
                'AI Security',
                'Penetration Testing',
                'Network Security',
                'CompTIA Security+',
                'CEH Certification',
              ],
            }),
          }}
        />

        {/* === SCHEMA 2: LocalBusiness (ranks in local/maps searches) ===
            This is what gets you into Google Maps results and
            "cybersecurity training near me" / "in Ibadan" / "in Lagos" queries. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'EducationalOrganization',
              '@id': 'https://www.elitechub.com/#localbusiness',
              name: 'Elitech Hub',
              url: 'https://www.elitechub.com',
              telephone: '+234 708 196 8062',
              email: 'info@elitechub.com',
              priceRange: '₦₦',
              image: 'https://www.elitechub.com/images/og-default.jpg',
              description:
                "Elitech Hub provides AI, Cybersecurity, Research, and Digital Innovation training and solutions in Nigeria and worldwide.",
              address: {
                '@type': 'PostalAddress',
                addressLocality: 'Ibadan',
                addressRegion: 'Oyo State',
                postalCode: '200001',
                addressCountry: 'NG',
              },
              geo: {
                '@type': 'GeoCoordinates',
                latitude: 7.3775,
                longitude: 3.9470,
              },
              hasMap: 'https://maps.google.com/?q=Ibadan,Nigeria',
              openingHoursSpecification: [
                {
                  '@type': 'OpeningHoursSpecification',
                  dayOfWeek: ['Saturday', 'Sunday'],
                  opens: '09:00',
                  closes: '18:00',
                },
              ],
              areaServed: [
                { '@type': 'City', name: 'Lagos' },
                { '@type': 'City', name: 'Abuja' },
                { '@type': 'City', name: 'Ibadan' },
                { '@type': 'State', name: 'Oyo State' },
                { '@type': 'Country', name: 'Nigeria' },
              ],
              hasOfferCatalog: {
                '@type': 'OfferCatalog',
                name: 'Cybersecurity Training Programs',
                itemListElement: [
                  {
                    '@type': 'Offer',
                    itemOffered: {
                      '@type': 'Course',
                      name: 'AI-Powered Cybersecurity Programme (6 Weeks)',
                      url: 'https://www.elitechub.com/ai-training',
                    },
                  },
                  {
                    '@type': 'Offer',
                    itemOffered: {
                      '@type': 'Course',
                      name: 'AI Security and Reverse Vulnerability',
                      url: 'https://www.elitechub.com/programs/ai-security',
                    },
                  },
                  {
                    '@type': 'Offer',
                    itemOffered: {
                      '@type': 'Course',
                      name: '16-Week Professional Cybersecurity Programme',
                      url: 'https://www.elitechub.com/programs/professional',
                    },
                  },
                ],
              },
            }),
          }}
        />

        {/* === SCHEMA 3: WebSite with SearchAction (Sitelinks search box) ===
            This is what creates a search box directly inside Google results
            when someone searches for "Elitech Hub". */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              '@id': 'https://www.elitechub.com/#website',
              url: 'https://www.elitechub.com',
              name: 'Elitech Hub',
              // Common misspellings people search for (Search Console, Dec 2026).
              alternateName: ['Elite Tech Hub', 'EliteTech Hub', 'Elitech'],
              description:
                "Nigeria's Leading AI, Cybersecurity, Research & Digital Innovation Hub for Businesses and Professionals.",
              publisher: {
                '@id': 'https://www.elitechub.com/#organization',
              },
              // SearchAction removed: /blog ignores ?q=, so it advertised a
              // search URL that didn't work (and Google retired the sitelinks
              // search box in 2024).
            }),
          }}
        />

        {/* Feeds & AI knowledge files. Set here, not in metadata.alternates:
            pages define their own alternates (canonical), which would replace it. */}
        <link rel="alternate" type="application/rss+xml" title="Elitech Hub Blog" href="/rss.xml" />
        <link rel="alternate" type="text/plain" title="LLM summary" href="/llms.txt" />

        {/* Impact affiliate network (TryHackMe etc.): site verification and link tracking. */}
        <script
          type="text/javascript"
          dangerouslySetInnerHTML={{
            __html: `(function(i,m,p,a,c,t){c.ire_o=p;c[p]=c[p]||function(){(c[p].a=c[p].a||[]).push(arguments)};t=a.createElement(m);var z=a.getElementsByTagName(m)[0];t.async=1;t.src=i;z.parentNode.insertBefore(t,z)})('https://utt.impactcdn.com/P-A8454573-f155-430e-89a4-a41b482bbaf61.js','script','impactStat',document,window);impactStat('transformLinks');impactStat('trackImpression');`,
          }}
        />
      </head>
      <body suppressHydrationWarning>
        
        <ScrollProgressBar />
        <PricingProvider>
          <ScrollNavbar />
          <SmoothScroll>
            {children}
          </SmoothScroll>
          <PublicWidgets />
        </PricingProvider>
        {/* All analytics load from here, and only after the visitor accepts. */}
        <ConsentManager />
      </body>
    </html>
  );
}
