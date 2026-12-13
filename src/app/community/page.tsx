import Link from "next/link";
import PageLayout from "@/components/PageLayout";
import { ChannelButtons, ChannelJoinBox } from "@/components/ChannelJoin";
import { BellRinging } from "@/components/icons";
import { activeChannels, COMMUNITY } from "@/lib/community";
import styles from "./community.module.css";

const PAGE_URL = "https://www.elitechub.com/community";
const TITLE = "Free Scam Alerts & Cybersecurity Tips Channel for Nigerians";
const DESCRIPTION =
  "Join Elitech Hub's free WhatsApp and Telegram channel: new scams going round in Nigeria, quick security tips, cyber news and our newest guides.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: `${TITLE} | Elitech Hub`,
    description: DESCRIPTION,
    url: PAGE_URL,
    images: [{ url: "https://www.elitechub.com/images/og-default.jpg" }],
    type: "website",
  },
};

const WHAT_YOU_GET = [
  {
    title: "Scam alerts",
    text: "Fake bank alerts, POS tricks, fake loan apps, AI voice-clone calls and fake online stores: what's going round, and how to spot it.",
  },
  {
    title: "One quick security tip",
    text: "Short, practical tips you can apply in a minute, like turning on two-step verification or checking which apps use your camera.",
  },
  {
    title: "Cyber news that matters",
    text: "Big breaches and dangerous vulnerabilities, explained in plain English, with what to do about them.",
  },
  {
    title: "New guides and opportunities",
    text: "Our newest blog guides, laptop tips, and announcements about training, scholarships and events.",
  },
];

const SAMPLE_ALERTS = [
  {
    tag: "Fake alert",
    text: "A \"customer\" shows you a transfer screenshot or an SMS alert. Check your banking app before you release anything. SMS and screenshots can be faked.",
  },
  {
    tag: "AI voice scam",
    text: "A crying voice that sounds like your relative asks for money urgently. Hang up and call them back on the number you saved, and agree a family code word.",
  },
  {
    tag: "Loan apps",
    text: "An app wants access to your contacts before lending. That's how debt-shaming apps message your family. Don't install it.",
  },
];

const FAQS = [
  {
    q: "Is the Elitech Hub channel free?",
    a: "Yes. Joining is free, and you can leave at any time.",
  },
  {
    q: "Will other members see my phone number?",
    a: "No. On WhatsApp and Telegram channels, followers can't see each other's numbers, and only Elitech Hub posts.",
  },
  {
    q: "How often do you post?",
    a: "A few useful posts a day at most: scam alerts when something new is going round, a security tip, and new guides.",
  },
  {
    q: "What if I've already been scammed?",
    a: "Call your bank immediately, then message the Elitech Hub team on WhatsApp and we'll help you work out the next steps.",
  },
];

export default function CommunityPage() {
  const channels = activeChannels();
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${PAGE_URL}#webpage`,
      url: PAGE_URL,
      name: TITLE,
      description: DESCRIPTION,
      isPartOf: { "@id": "https://www.elitechub.com/#website" },
      about: { "@id": "https://www.elitechub.com/#organization" },
      significantLink: channels.map((c) => c.url),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <PageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className={styles.container}>
        <header className={styles.hero}>
          <span className={styles.badge}>
            <BellRinging size={18} aria-hidden="true" /> Free channel
          </span>
          <h1 className={styles.title}>Free Scam Alerts and Cybersecurity Tips for Nigerians</h1>
          <p className={styles.subtitle}>
            Join the Elitech Hub channel to hear about new scams before they reach you, get one quick security tip at a
            time, and be first to read our new guides.
          </p>
          <ChannelButtons source="community_hero" className={styles.heroButtons} />
          <p className={styles.small}>
            Telegram: <a href={COMMUNITY.TELEGRAM_CHANNEL_URL}>{COMMUNITY.TELEGRAM_HANDLE}</a>
            {COMMUNITY.WHATSAPP_CHANNEL_URL ? (
              <>
                {" "}· WhatsApp: <a href={COMMUNITY.WHATSAPP_CHANNEL_URL}>Elitech Hub channel</a>
              </>
            ) : null}
          </p>
        </header>

        <section className={styles.section}>
          <h2 className={styles.h2}>What you get</h2>
          <div className={styles.grid}>
            {WHAT_YOU_GET.map((item) => (
              <div key={item.title} className={styles.card}>
                <h3 className={styles.h3}>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>The kind of alerts we send</h2>
          <div className={styles.alerts}>
            {SAMPLE_ALERTS.map((a) => (
              <div key={a.tag} className={styles.alert}>
                <span className={styles.alertTag}>{a.tag}</span>
                <p>{a.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>Start with these guides</h2>
          <ul className={styles.links}>
            <li><Link href="/blog/bank-account-hacking-in-nigeria-what-is-really-happening-and-how-to-stay-safe">How Bank Accounts Are Hacked in Nigeria (And How to Protect Yours)</Link></li>
            <li><Link href="/blog/detty-december-scams">Detty December Scams: 9 Ways Nigerians Get Robbed This Season</Link></li>
            <li><Link href="/blog/fake-online-stores">How to Spot a Fake Online Store in 30 Seconds</Link></li>
            <li><Link href="/blog/how-to-recognize-and-avoid-phishing-scams-in-nigeria-mo31j9uq">How to Recognize and Avoid Phishing Scams in Nigeria</Link></li>
            <li><Link href="/blog/clickfix-the-scam-hijacking-laptops-in-2026">ClickFix: The Scam Hijacking Laptops in 2026</Link></li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>Questions</h2>
          {FAQS.map((f) => (
            <div key={f.q} className={styles.faq}>
              <h3 className={styles.h3}>{f.q}</h3>
              <p>{f.a}</p>
            </div>
          ))}
        </section>

        <ChannelJoinBox
          source="community_bottom"
          kicker="Join free"
          title="Don't wait until it happens to you"
          text="Most scams work because people haven't heard of them yet. Join the channel and share it with your family."
        />
      </div>
    </PageLayout>
  );
}
