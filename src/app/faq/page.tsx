import PageLayout from '@/components/PageLayout';
import AnimateOnScroll from '@/components/AnimateOnScroll';
import Link from 'next/link';
import { ChevronDown, ArrowRight } from '@/components/icons';
import styles from './faq.module.css';

export const metadata = {
  title: 'Cybersecurity Training FAQ: Fees, Jobs, Dates',
  description: 'Will a short course get you a job? What does it cost? When are classes? Straight answers about our cybersecurity training and website services in Nigeria.',
  alternates: {
    canonical: 'https://www.elitechub.com/faq',
  },
  openGraph: {
    title: 'Frequently Asked Questions | Elitech Hub',
    description: 'Find answers to common questions about our cybersecurity training programs, web development services, and general inquiries at Elitech Hub.',
    url: 'https://www.elitechub.com/faq',
    images: [{ url: 'https://www.elitechub.com/images/og-default.jpg' }],
    type: 'website',
  },
};

export default function FAQPage() {
  const faqs = [
    {
      category: "Cybersecurity Training",
      questions: [
        {
          q: 'How much does your cybersecurity training cost?',
          a: 'The 6-week beginner course is ₦100,000, the 8-week AI Security course is ₦200,000 and the 16-week professional programme is ₦350,000. All classes are live and online. Payments are non-refundable, so ask us everything first.'
        },
        {
          q: 'Can I get a job after a 6-week cybersecurity course?',
          a: 'Do not count on it, and be careful with anyone who promises it. Some people study cybersecurity for 4 years, and some roles need international certifications. A 6-week course teaches you the basics, shows you which area suits you, and gives you work to put in a portfolio.'
        },
        {
          q: 'Can I become a cybersecurity professional in a short bootcamp?',
          a: 'Honestly, no. Short-term training is an entry point. It gives you the foundational knowledge and basic practical skills required to start. True mastery requires continuous learning and practice. We bridge this gap by transitioning you into an internship to gain workflow experience.'
        },
        {
          q: 'What if I don\'t know my specialization yet?',
          a: 'That\'s perfectly normal. Our core methodology involves learning the basics and applying them first. Over the course of your program, you will be exposed to different domains like ethical hacking and network security, allowing you to discover what interests you before specializing.'
        },
        {
          q: 'What happens after the training?',
          a: 'Every programme ends with an internship phase: 2 weeks in the 6-week and 8-week programmes, and 4 weeks in the 16-week programme. You work online on a task from one of our partner companies, such as checking network security, troubleshooting a website or analysing malware. The task depends on what the company needs and what you have learned. If the real data is too sensitive, you start with simulated data. Then you write a report, which is endorsed and stamped, so you can add the work to your CV. The internship is unpaid and we do not guarantee employment.'
        },
        {
          q: 'Do I need prior IT experience?',
          a: 'Not for the 6-week and 16-week programmes, which start from the basics. The 8-week AI Security programme needs basic Linux, networking and a little Python.'
        },
        {
          q: 'When are classes held?',
          a: "Classes are live and online. Days and times aren't fixed: your class votes together on what suits everyone, usually 3 to 4 days a week, so you can keep your job or school. Classes are recorded in case you miss one."
        },
        {
          q: 'Will I get a certificate?',
          a: 'Yes. Upon completing the program and your industry project, you receive a verifiable certificate of completion from Elitech Hub.'
        }
      ]
    },
    {
      category: "Web Development & Digital Infrastructure",
      questions: [
        {
          q: 'How much does website development cost for a Nigerian business?',
          a: 'The cost varies depending on the complexity, features, and requirements of your project. Landing pages start at ₦250,000, full-stack websites with a database start at ₦700,000, portals start at ₦800,000, and online stores start at ₦1,200,000.'
        },
        {
          q: 'How long does it take to build a website?',
          a: 'A standard business website typically takes 2-4 weeks from discovery to launch. Complex secure web applications or enterprise digital infrastructure platforms may take 6-12 weeks depending on the scope.'
        },
        {
          q: 'What do you mean by Secure Digital Infrastructure?',
          a: 'As a cybersecurity firm, we don\'t just build websites; we build secure-by-design digital infrastructure. This means integrating Role-Based Access Control (RBAC), end-to-end encryption, input sanitization, and enterprise-grade authentication using technologies like Next.js, TypeScript, and Supabase.'
        },
        {
          q: 'Do you provide hosting and maintenance?',
          a: 'Yes, we handle the deployment via Vercel or your preferred infrastructure, ensuring zero-downtime deployments. Monthly maintenance is ₦50,000 for websites that cost less than ₦500,000 to build, from ₦100,000 for those from ₦500,000, and from ₦200,000 for those from ₦800,000, such as portals and stores.'
        },
        {
          q: 'Is the website SEO optimised?',
          a: 'Absolutely. We build all our websites with technical SEO best practices in mind from day one. Using Next.js Server-Side Rendering (SSR) and advanced caching, we ensure your site is fast, mobile-friendly, and easily discoverable by search engines.'
        }
      ]
    },
    {
      category: "General",
      questions: [
        {
          q: 'Can I pay in installments?',
          a: 'Only the 16-week programme can be split, into 2 payments at most. The 6-week and 8-week courses are paid once. For website projects, we usually split the payment by project stage.'
        },
        {
          q: 'Where are you located?',
          a: 'We are based in Ibadan, Oyo State, Nigeria. Our courses and consultations are live and online, so you can join from anywhere.'
        },
        {
          q: 'How can I get in touch?',
          a: 'Message us on WhatsApp at +234 708 196 8062, or use the form on our Contact page.'
        }
      ]
    }
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.flatMap(category => 
      category.questions.map(q => ({
        "@type": "Question",
        "name": q.q,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": q.a
        }
      }))
    )
  };

  return (
    <PageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <div className={styles.container}>
        <AnimateOnScroll direction="up">
          <h1 className={styles.title}>Questions About Our Cybersecurity Training</h1>
          <p className={styles.subtitle}>
            Fees, jobs, class times, certificates and website services, answered plainly.
          </p>
        </AnimateOnScroll>

        {faqs.map((category, index) => (
          <section key={index} className={styles.categorySection}>
            <AnimateOnScroll direction="fade" delay={index * 100}>
              <h2 className={styles.categoryTitle}>{category.category}</h2>
              <div className={styles.faqList}>
                {category.questions.map((item, i) => (
                  <details key={i} className={styles.faqItem}>
                    <summary className={styles.faqSummary}>
                      {item.q}
                      <ChevronDown className={styles.faqIcon} size={20} />
                    </summary>
                    <div className={styles.faqContent}>
                      {item.a}
                    </div>
                  </details>
                ))}
              </div>
            </AnimateOnScroll>
          </section>
        ))}

        <AnimateOnScroll direction="up">
          <div style={{ textAlign: 'center', marginTop: '4rem', padding: '2rem', background: 'var(--bg-secondary)', borderRadius: '12px' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Still have questions?</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>We are here to help. Reach out to our team directly.</p>
            <Link href="/contact" className="premium-button" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              Contact Us <ArrowRight size={18} />
            </Link>
          </div>
        </AnimateOnScroll>
      </div>
    </PageLayout>
  );
}
