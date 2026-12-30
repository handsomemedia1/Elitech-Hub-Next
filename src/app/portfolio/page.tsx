import React from 'react';
import PageLayout from '@/components/PageLayout';
import styles from './portfolio.module.css';
import AnimateOnScroll from '@/components/AnimateOnScroll';
import Link from 'next/link';
import ReviewStrip from '@/components/ReviewStrip';
import { ExternalLink, Lock } from '@/components/icons';

export const metadata = {
  title: 'Our Work: Websites, AI & Security Projects',
  description:
    'Custom websites, AI chatbots and cybersecurity projects built by Elitech Hub for businesses in Nigeria and abroad. See the work and the results.',
  keywords: [
    'web development portfolio Nigeria',
    'AI chatbot portfolio Nigeria',
    'website design portfolio Lagos',
    'Elitech Hub portfolio',
    'custom website examples Nigeria',
    'agentic AI examples Nigeria',
    'cybersecurity project portfolio',
    'website design Ibadan',
    'Next.js portfolio Nigeria',
  ],
  openGraph: {
    title: 'Portfolio | Elitech Hub Nigeria — Web Dev, AI & Cybersecurity',
    description: 'Premium websites, AI agents, and security projects built by Elitech Hub for Nigerian and global clients.',
    url: 'https://www.elitechub.com/portfolio',
    siteName: 'Elitech Hub',
    locale: 'en_NG',
    images: [{ url: 'https://www.elitechub.com/images/og-default.jpg', width: 1200, height: 630 }],
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'Elitech Hub Portfolio — Web Dev & AI Nigeria', site: '@ElitechHub' },
  alternates: { canonical: 'https://www.elitechub.com/portfolio' },
};


type Project = {
  id: number;
  title: string;
  tag: string;
  description: string;
  image: string;
  /** Leave out when the website is no longer online. */
  link?: string;
  external: boolean;
};

const projects: Project[] = [
  {
    id: 1,
    title: 'Mercy Ogunwale',
    tag: 'Personal Portfolio',
    description: 'A premium, dynamic portfolio website featuring a dark-theme claymorphism aesthetic and vibrant orange accents. Designed for high impact and modern typography.',
    image: '/assets/images/money/mercy-ogunwale.webp',
    external: true
  },
  {
    id: 2,
    title: 'Primero Solutions',
    tag: 'Corporate Website',
    description: 'A professional business website focusing on clean corporate identity, providing clear navigation, and a strong professional presence for B2B engagement.',
    image: '/assets/images/money/primero.webp',
    link: 'https://primerosolutionsllc.com/',
    external: true
  },
  {
    id: 3,
    title: 'Dr. Yemi Adeyeye',
    tag: 'Professional Profile',
    description: 'An academic and professional portfolio with advanced integrations, highlighting research, publications, and professional background.',
    image: '/assets/images/money/dr-yemi.webp',
    link: 'https://yemiadeyeye.com/',
    external: true
  },
  {
    id: 4,
    title: 'EPIX Initiative',
    tag: 'Organization / Initiative',
    description: 'A completely optimized, mobile-responsive organization platform featuring modern UI components, smooth navigation, and dynamic content presentation.',
    image: '/assets/images/money/epix.webp',
    external: true
  },
  {
    id: 5,
    title: 'Cee Writing',
    tag: 'Service Platform',
    description: 'A streamlined, conversion-focused service platform for professional writing services, featuring sleek UI and robust order management integrations.',
    image: '/assets/images/money/cee-writing.webp',
    link: 'https://ceewriting.com/',
    external: true
  },
  {
    id: 6,
    title: 'HIIM',
    tag: 'Web Application',
    description: 'A modern web application built for seamless user interaction. It features highly responsive interfaces and state-of-the-art web performance optimizations.',
    image: '/assets/images/money/hiim.webp',
    link: 'https://hiim.vercel.app/',
    external: true
  },
  {
    id: 7,
    title: 'Elijah Adeyeye',
    tag: 'Professional Profile',
    description: 'A premium personal portfolio for a Cybersecurity Researcher, Behavioral Scientist & Founder. Features a dynamic layout highlighting research and technical expertise.',
    image: '/assets/images/money/elijah-adeyeye.webp',
    link: 'https://elijahadeyeye.vercel.app/',
    external: true
  },
  {
    id: 8,
    title: 'CyberOutreach Agent v2.0',
    tag: 'Agentic AI',
    description: 'An autonomous AI system for discovering prospects, generating content, and automating complex outreach workflows. Features real-time system health monitoring and action tracking.',
    image: '/assets/images/money/cyberoutreach.webp',
    link: '/portfolio/cyberoutreach-agent',
    external: false
  },
  {
    id: 9,
    title: 'Mama DD\'s',
    tag: 'E-Commerce / Restaurant',
    description: 'An authentic, visually rich e-commerce and restaurant website for Mama DD\'s African Cuisine, featuring an integrated menu and food ordering system.',
    image: '/assets/images/money/mamadd.webp',
    link: 'https://mamadd.com/',
    external: true
  },
  {
    id: 10,
    title: 'TwineCord',
    tag: 'SaaS / Platform',
    description: 'A premium Christian digital matchmaking platform built with modern web technologies. Focuses on faith-centered connections with a sleek, user-friendly interface.',
    image: '/assets/images/money/twinecord.webp',
    link: 'https://twinecor.netlify.app/',
    external: true
  },
  {
    id: 11,
    title: 'Elitech-Hub Admin Bot',
    tag: 'Threat Hunting / Network Scanning',
    description: 'A private, autonomous threat hunting and network scanning bot built for Elitech-Hub\'s internal security operations. Also features a custom engine for tracking writer performance metrics.',
    image: '/assets/images/portfolio/elitech-admin-bot.webp',
    link: '/portfolio/elitech-admin-bot',
    external: false
  },
  {
    id: 12,
    title: 'Cee Writing Service Bot',
    tag: 'Telegram AI Assistant',
    description: 'An intelligent Telegram AI assistant serving as the frontline customer success agent. It automates client inquiries, service routing, and engagement for a global writing agency.',
    image: '/assets/images/portfolio/cee-writing-bot.webp',
    link: 'https://t.me/ceewritingservice',
    external: true
  },
  {
    id: 13,
    title: 'Rusty Threads Bot',
    tag: 'Agentic AI / Rust',
    description: 'A high-performance autonomous agentic AI built in Rust. It manages complex content generation and publishing workflows across Threads and LinkedIn.',
    image: '/assets/images/portfolio/rusty-threads-bot.webp',
    link: '/portfolio/rusty-threads-bot',
    external: false
  }
];



/** Shows approved reviews, so refresh every hour. */
export const revalidate = 3600;

export default function PortfolioPage() {
  return (
    <PageLayout>
      {/* Hero Section */}
      <section className={styles.heroSection} style={{ backgroundImage: "linear-gradient(135deg, rgba(10, 10, 10, 0.72) 0%, rgba(10, 10, 10, 0.88) 100%), url('/assets/images/portfolio-hero.webp')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className={styles.heroOverlay}></div>
        <div className={styles.container}>
          <AnimateOnScroll direction="fade" delay={100}>
            <div className={styles.heroContent}>
              <div className={styles.featuredBadge}>
                <span className={styles.pulseDot}></span>
                Featured Work
              </div>
              <h1 className={styles.heroTitle}>
                Our <span className={styles.textGradient}>Work</span>
              </h1>
              <p className={styles.heroDescription}>
                Websites, AI tools and security projects we have built, and projects our students have built with our guidance.
              </p>
            </div>
          </AnimateOnScroll>
        </div>
      </section>

      {/* Portfolio Grid Section */}
      <section className={styles.portfolioSection}>
        <div className={styles.container}>
          <div className={styles.portfolioGrid}>
            {projects.map((project, index) => (
              <AnimateOnScroll key={project.id} direction="up" delay={(index % 3) * 150}>
                <div className={styles.portfolioCard}>
                  <div className={styles.imageContainer}>
                    <img
                      src={project.image}
                      alt={project.title}
                      width={1024}
                      height={576}
                      className={styles.portfolioImage}
                      loading="lazy"
                    />
                    {project.link && <div className={styles.overlay}>
                      <a
                        href={project.link}
                        target={project.external ? '_blank' : '_self'}
                        rel={project.external ? 'noopener noreferrer' : ''}
                        className={styles.visitBtn}
                      >
                        {project.external ? <><ExternalLink size={14} /> Visit Site</> : <><ExternalLink size={14} /> View Case Study</>}
                      </a>
                    </div>}
                  </div>
                  <div className={styles.cardContent}>
                    <span className={styles.tag}>{project.tag}</span>
                    <h3 aria-level={2} className={styles.title}>{project.title}</h3>
                    <p className={styles.description}>{project.description}</p>
                    {project.link && <a
                      href={project.link}
                      target={project.external ? '_blank' : '_self'}
                      rel={project.external ? 'noopener noreferrer' : ''}
                      className={styles.link}
                    >
                      {project.external ? 'View Live Project' : 'View Case Study'}
                      {project.external ? <ExternalLink size={16} /> : <ExternalLink size={16} />}
                    </a>}
                  </div>
                </div>
              </AnimateOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Student projects */}
      <section id="student-projects" className={styles.studentSection}>
        <div className={styles.container}>
          <h2>Projects our students built</h2>
          <div className={styles.studentGrid}>
            <article>
              <h3>Roy: a monitoring dashboard for his MacBook</h3>
              <p>Built with Python, Flask and SQLite. It tracks processes, logs USB devices and watches for suspicious activity.</p>
              <a href="https://www.linkedin.com/feed/update/urn:li:ugcPost:7353777252897099777" target="_blank" rel="noopener noreferrer">See Roy&apos;s post on LinkedIn</a>
            </article>
            <article>
              <h3>Michael: a security dashboard that scans files</h3>
              <p>You upload a suspicious file. It scans the file with YARA rules, then an AI explains the result with a score and a recommended action.</p>
              <Link href="/programs">See the courses our students take</Link>
            </article>
          </div>
        </div>
      </section>

      <ReviewStrip services={['website']} title="What our website clients say" />

      {/* Call to Action */}
      <section className={styles.ctaSection}>
        <AnimateOnScroll direction="up">
          <div className={styles.container}>
            <div className={styles.ctaContent}>
              <h2 className={styles.ctaTitle}>Ready to build your digital presence?</h2>
              <p className={styles.ctaDescription}>
                Let's collaborate on your next <Link href="/services/web-development" style={{ color: 'inherit', textDecoration: 'underline' }}>custom web development project</Link> to create a secure, high-performing website that perfectly represents your brand.
              </p>
              <Link href="/contact" className={styles.ctaBtn}>
                Start a Project Today
              </Link>
            </div>
          </div>
        </AnimateOnScroll>
      </section>
    </PageLayout>
  );
}
