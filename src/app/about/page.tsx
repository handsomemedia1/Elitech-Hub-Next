import EmailLink from '@/components/EmailLink';
import type { Metadata } from 'next';
import PageLayout from '@/components/PageLayout';
import styles from './about.module.css';
import AnimateOnScroll from '@/components/AnimateOnScroll';
import Link from 'next/link';
import Image from 'next/image';
import CountUp from '@/components/CountUp';
import { Shield, Brain, Network, Award, Lock, ChevronRight, Mail, Phone, ExternalLink, ShieldCheck, Users, Target, Building2, CheckCircle2, ArrowRight, Database } from '@/components/icons';
import { LinkedinLogo, PhosphorGlobe } from '@/components/PhosphorIcons';

export const metadata: Metadata = {
  title: { absolute: "About Elitech Hub: Cybersecurity Training in Nigeria" },
  description: "Elitech Hub is a CAC-registered cybersecurity training and services company in Nigeria, founded by Elijah Adeyeye in 2023. Meet the team and advisors.",
  keywords: ['about Elitech Hub', 'SMEDAN certified cybersecurity', 'CAC registered cybersecurity training', 'Elitech Hub founder', 'Elijah Adeyeye', 'cybersecurity training Nigeria', 'cybersecurity school Lagos'],
  openGraph: {
    title: "About Elitech Hub: Cybersecurity Training in Nigeria",
    description: "Elitech Hub is a CAC-registered cybersecurity training and services company in Nigeria, founded by Elijah Adeyeye in 2023. Meet the team and advisors.",
    url: 'https://www.elitechub.com/about',
    siteName: 'Elitech Hub',
    locale: 'en_NG',
    images: [{ url: 'https://www.elitechub.com/images/og-default.jpg', width: 1200, height: 630 }],
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'About Elitech Hub' },
  alternates: { canonical: 'https://www.elitechub.com/about' },
};

export default function AboutPage() {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.elitechub.com' },
        { '@type': 'ListItem', position: 2, name: 'About', item: 'https://www.elitechub.com/about' },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': 'https://www.elitechub.com/#organization',
      name: 'Elitech Hub',
      url: 'https://www.elitechub.com',
      logo: 'https://www.elitechub.com/images/logo.png',
      description: "A cybersecurity training organisation in Ibadan, Nigeria, teaching beginners live online.",
      foundingDate: '2023',
      address: { '@type': 'PostalAddress', addressLocality: 'Ibadan', addressRegion: 'Oyo State', addressCountry: 'NG' },
      founder: { '@type': 'Person', name: 'Elijah Adeyeye', jobTitle: 'Founder & CEO' },
      knowsAbout: ['Cybersecurity', 'Ethical Hacking', 'AI Security', 'Web Development', 'Penetration Testing'],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Elijah Adeyeye',
      jobTitle: 'Founder & CEO',
      worksFor: { '@type': 'Organization', name: 'Elitech Hub', url: 'https://www.elitechub.com' },
      url: 'https://www.elitechub.com/founder',
    },
  ];

  return (
    <PageLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* HERO SECTION */}
      <section className={styles.hero} style={{ backgroundImage: "linear-gradient(135deg, rgba(15, 23, 42, 0.72) 0%, rgba(15, 23, 42, 0.88) 100%), url('/assets/images/about-hero.webp')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <AnimateOnScroll direction="fade" delay={200}>
          <div className={styles.badge}>
            <span className={styles.pulseDot}></span>
            Our Story
          </div>
          <h1 className={styles.title}>
            Building Africa's <span className="text-gradient-primary">Cybersecurity</span> Future
          </h1>
          <p className={styles.subtitle}>
            We don't just teach cybersecurity; we build the next generation of digital defenders. 
            Unlike the "gurus" who promise overnight success, we provide <strong>live training, practical work and internship experience.</strong>
            <br/><br/>
            Now enrolling students globally — Nigeria, UK, USA, Canada, UAE, and Kuwait.
          </p>

          <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', padding: '0.75rem 1.25rem', borderRadius: '1rem' }}>
              <ShieldCheck size={20} style={{ color: '#10b981' }} />
              <div style={{ textAlign: 'left' }}>
                <div style={{ color: 'white', fontWeight: 600, fontSize: '0.9rem' }}>SMEDAN Certified</div>
                <div style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.75rem' }}>Verified Business</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', padding: '0.75rem 1.25rem', borderRadius: '1rem' }}>
              <Award size={20} style={{ color: 'var(--color-accent-bright)' }} />
              <div style={{ textAlign: 'left' }}>
                <div style={{ color: 'white', fontWeight: 600, fontSize: '0.9rem' }}>CAC Registered</div>
                <div style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.75rem' }}>RC: 8693883</div>
              </div>
            </div>
          </div>
        </AnimateOnScroll>
      </section>

      {/* STATS ROW */}
      <div className={styles.statsContainer}>
        <AnimateOnScroll direction="up" delay={400}>
          <div className={styles.statsRow}>
            <div className={styles.statItem}>
              <div className={styles.statNum}><CountUp end={300} suffix="+" /></div>
              <div className={styles.statLabel}>Students Trained</div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statNum} style={{ color: 'white' }}><CountUp end={3} /></div>
              <div className={styles.statLabel}>Live Programmes</div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statNum} style={{ color: 'var(--color-verification)' }}><CountUp end={3} /></div>
              <div className={styles.statLabel}>Academic Advisors</div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statNum} style={{ color: '#3b82f6' }}>2023</div>
              <div className={styles.statLabel}>Founded</div>
            </div>
          </div>
        </AnimateOnScroll>
      </div>

      {/* MISSION & VISION */}
      <section className={styles.section}>
        <div className={styles.mvGrid}>
          {/* Mission */}
          <AnimateOnScroll direction="left">
            <div className={styles.mvCard}>
              <div className={`${styles.mvIcon} ${styles.missionIcon}`}>
                <Target size={32} />
              </div>
              <div className={styles.badge} style={{ background: 'rgba(195, 21, 28, 0.1)', color: 'var(--color-accent-bright)', border: 'none' }}>
                Our Mission
              </div>
              <h3 aria-level={2} className={styles.mvTitle}>Empowering Africa's Cyber Defenders</h3>
              <p className={styles.mvDesc}>
                To make practical cybersecurity training affordable in Africa, so more people can learn to protect systems and build a career from it.
              </p>
              <div className={styles.mvTags}>
                <span className={styles.mvTag}><ShieldCheck size={14} /> Practical Education</span>
                <span className={styles.mvTag}><Network size={14} /> Global Standards</span>
              </div>
            </div>
          </AnimateOnScroll>

          {/* Vision */}
          <AnimateOnScroll direction="right" delay={200}>
            <div className={styles.mvCard}>
              <div className={`${styles.mvIcon} ${styles.visionIcon}`}>
                <Brain size={32} />
              </div>
              <div className={styles.badge} style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', border: 'none' }}>
                Our Vision
              </div>
              <h3 aria-level={2} className={styles.mvTitle}>Skilled Defenders Across Africa</h3>
              <p className={styles.mvDesc}>
                To be a cybersecurity training company Africans trust, known for graduates who can do the work and protect the businesses around them.
              </p>
              <div className={styles.mvTags}>
                <span className={styles.mvTag}><Award size={14} /> Trusted Training</span>
                <span className={styles.mvTag}><Lock size={14} /> Secure Africa</span>
              </div>
            </div>
          </AnimateOnScroll>
        </div>
      </section>

      {/* CORE VALUES */}
      <section className={styles.section} style={{ background: '#020408' }}>
        <AnimateOnScroll direction="fade">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Our Core <span className="text-gradient">Values</span></h2>
            <p className={styles.subtitle}>What we hold ourselves to</p>
          </div>
        </AnimateOnScroll>

        <div className={styles.valuesGrid}>
          {[
            { icon: Award, title: "Excellence", desc: "We teach with live classes, real tools and work you can show an employer.", color: "#f59e0b" },
            { icon: Users, title: "Community", desc: "Students help each other, and nobody is left to figure it out alone.", color: "#3b82f6" },
            { icon: Brain, title: "Innovation", desc: "We update our lessons as new threats appear.", color: "#a855f7" },
            { icon: Shield, title: "Integrity", desc: "We teach every student to test only what they have permission to test.", color: "#10b981" }
          ].map((val, i) => (
            <AnimateOnScroll key={val.title} direction="up" delay={i * 100}>
              <div className={styles.valueCard}>
                <div className={styles.valueIconWrap}>
                  <val.icon size={40} color={val.color} />
                </div>
                <h3 className={styles.valueTitle}>{val.title}</h3>
                <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{val.desc}</p>
              </div>
            </AnimateOnScroll>
          ))}
        </div>
      </section>

      {/* FOUNDER */}
      <section className={styles.section}>
        <AnimateOnScroll direction="fade">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Meet Our <span className="text-gradient-primary">Founder</span></h2>
          </div>
        </AnimateOnScroll>

        <AnimateOnScroll direction="up">
          <div className={styles.founderCard}>
            <div className={styles.founderImgWrap}>
              <Image 
                src="/assets/images/elijah-adeyeye.webp" 
                alt="Elijah Adeyeye" 
                width={250} height={250}
                className={styles.founderImg}
              />
            </div>
            <div className={styles.founderInfo}>
              <h3 className={styles.founderName}>Elijah Adeyeye</h3>
              <div className={styles.founderRole}>Founder & Lead Instructor</div>
              
              <p className={styles.founderDesc}>
                Elijah studied <strong>Guidance and Counselling</strong> at the University of Ibadan, then earned certifications in <strong>Cybersecurity and Data Analysis</strong>. That is why he looks at security through how people behave.
              </p>
              <p className={styles.founderDesc}>
                He teaches students to understand the attacker, not only the tools. 
                <em> "Cybersecurity isn't just about firewalls—it's about profiling. Hackers study their victims' habits, fears, and routines."</em>
              </p>

              <div className={styles.founderQuote}>
                "The safest systems are built by psychologists who speak code."
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
                <a href="https://orcid.org/0009-0005-4853-7813" target="_blank" rel="noopener noreferrer" className={styles.badge} style={{ background: 'var(--color-bg-panel)', border: '1px solid var(--color-border)', padding: '0.4rem 0.8rem', borderRadius: '4px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none', color: 'inherit' }}>
                  <ExternalLink size={12} color="var(--color-accent)" /> ORCID: 0009-0005-4853-7813
                </a>
                <span className={styles.badge} style={{ background: 'var(--color-bg-panel)', border: '1px solid var(--color-border)', padding: '0.4rem 0.8rem', borderRadius: '4px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Award size={12} color="var(--color-accent)" /> B.Sc. Guidance and Counselling
                </span>
                <span className={styles.badge} style={{ background: 'var(--color-bg-panel)', border: '1px solid var(--color-border)', padding: '0.4rem 0.8rem', borderRadius: '4px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Shield size={12} color="var(--color-accent)" /> Cybersecurity Expert
                </span>
                <span className={styles.badge} style={{ background: 'var(--color-bg-panel)', border: '1px solid var(--color-border)', padding: '0.4rem 0.8rem', borderRadius: '4px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Database size={12} color="var(--color-accent)" /> Data Analyst
                </span>
              </div>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <EmailLink email="elijah@elitechub.com" className="premium-button">
                  <Mail size={16} /> Email
                </EmailLink>
                <a href="https://wa.me/2347081968062" className="premium-button-outline">
                  <Phone size={16} /> WhatsApp
                </a>
                <a href="https://elijahadeyeye.vercel.app/" target="_blank" rel="noopener noreferrer" className="premium-button-outline" style={{ borderColor: 'var(--color-primary)', color: 'var(--color-accent-bright)' }}>
                  <ExternalLink size={16} /> Portfolio
                </a>
              </div>
            </div>
          </div>
        </AnimateOnScroll>
      </section>

      {/* ADVISORS */}
      <section className={styles.section} style={{ background: '#020408' }}>
        <AnimateOnScroll direction="fade">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Our <span className="text-gradient">Advisors</span></h2>
            <p className={styles.subtitle}>Experienced professionals guiding our curriculum and vision.</p>
          </div>
        </AnimateOnScroll>

        <div className={styles.advisorsGrid}>
          {[
            { 
              slug: "olasunkanmi-kehinde", name: "Dr. Olasunkanmi J. Kehinde", role: "Ph.D., Educational Psychology (Washington State University)",
              location: "Assistant Professor, Norfolk State University", color: "var(--color-accent-bright)", img: "olasunkanmi-kehinde.png",
              desc: "Psychometrician and Assistant Professor of Psychology, using AI and data science to improve how learning is measured.",
              links: [
                { icon: Mail, url: "mailto:ojkehinde@nsu.edu", label: "Email" },
                { icon: LinkedinLogo, url: "https://www.linkedin.com/in/olasunkanmi-kehinde", label: "LinkedIn" },
              ]
            },
            { 
              slug: "ayodele-alonge", name: "Dr. Ayodele John Alonge", role: "Ph.D., Communication and Information Studies (University of Nairobi)",
              location: "Lecturer, University of Ibadan", color: "#3b82f6", img: "ayodele-alonge.png",
              desc: "Researches digital libraries, publishing and health communication. Formerly a Digital Transformation Researcher at the Amsterdam University of Applied Sciences.",
              links: [
                { icon: Mail, url: "mailto:ayoalonge@gmail.com", label: "Email" },
                { icon: LinkedinLogo, url: "https://www.linkedin.com/in/ayodele-john-alonge", label: "LinkedIn" },
                { icon: PhosphorGlobe, url: "https://optimisticscholar.vercel.app", label: "Website" }
              ]
            },
            { 
              slug: "yemi-adeyeye", name: "Yemi Adeyeye, Ph.D.", role: "Ph.D., Forestry (University of British Columbia)",
              location: "City Forester, City of Windsor", color: "#10b981", img: "yemi-adeyeye.webp",
              desc: "City Forester for Windsor, Ontario, and former Global Director of YPARD, working on environmental governance and urban forestry.",
              links: [
                { icon: Mail, url: "mailto:adeyeye_yemi@yahoo.com", label: "Email" },
                { icon: LinkedinLogo, url: "https://www.linkedin.com/in/yemi-adeyeye", label: "LinkedIn" },
                { icon: PhosphorGlobe, url: "https://yemiadeyeye.com/", label: "Website" }
              ]
            }
          ].map((adv, i) => (
            <AnimateOnScroll key={adv.name} direction="up" delay={i * 150}>
              <div className={styles.advisorCard}>
                <div className={styles.advisorHeader}>
                  <div className={styles.advisorAvatar} style={{ borderColor: adv.color }}>
                    <Image src={`/assets/images/${adv.img}`} alt={adv.name} width={128} height={128} />
                  </div>
                  <div>
                    <h3 className={styles.advisorName}><Link href={`/advisors/${adv.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>{adv.name}</Link></h3>
                    <p className={styles.advisorRole} style={{ color: adv.color }}>{adv.role}</p>
                  </div>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Building2 size={14} color={adv.color} /> {adv.location}
                </p>
                <p className={styles.advisorDesc}>{adv.desc}</p>
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
                  {adv.links.map((link, idx) => link.url.startsWith("mailto:") ? (
                    <EmailLink key={idx} email={link.url.slice(7)} className={styles.advisorLink} title={link.label} aria-label={`Email ${adv.name}`}>
                      <link.icon size={16} />
                    </EmailLink>
                  ) : (
                    <a key={idx} aria-label={`${adv.name}: ${link.label}`} href={link.url} target="_blank" rel="noopener noreferrer" 
                       className={styles.advisorLink}
                       title={link.label}>
                      <link.icon size={16} />
                    </a>
                  ))}
                </div>
              </div>
            </AnimateOnScroll>
          ))}
        </div>
      </section>
      {/* PARTNERSHIPS */}
      <section className={styles.section}>
        <AnimateOnScroll direction="fade">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Partnership <span className="text-gradient-primary">Opportunities</span></h2>
            <p className={styles.subtitle}>We work with organisations that want more people in Africa to learn cybersecurity</p>
          </div>
        </AnimateOnScroll>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '2rem' }}>
          
          <AnimateOnScroll direction="up" delay={100}>
            <div className="glass-panel" style={{ padding: '2rem', height: '100%', display: 'flex', flexDirection: 'column', borderStyle: 'solid' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-secondary)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem', textTransform: 'uppercase' }}>
                <Building2 size={16} /> Partner
              </div>
              <Image src="/assets/images/cee-partner.png" alt="Ceewritingservices Logo" width={225} height={225} style={{ maxWidth: '180px', maxHeight: '60px', objectFit: 'contain', marginBottom: '1rem' }} />
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, flexGrow: 1, marginBottom: '1.5rem' }}>
                Works with us on professional writing and documents.
              </p>
              <Link href="https://ceewriting.com" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', minHeight: '32px', color: 'var(--color-accent-bright)', fontSize: '0.9rem', fontWeight: 600 }}>
                Visit Ceewritingservices <ArrowRight size={16} />
              </Link>
            </div>
          </AnimateOnScroll>
          
          <AnimateOnScroll direction="up" delay={200}>
            <div className="glass-panel" style={{ padding: '2rem', height: '100%', display: 'flex', flexDirection: 'column', borderStyle: 'solid' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-secondary)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem', textTransform: 'uppercase' }}>
                <Building2 size={16} /> Partner
              </div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1rem' }}>Optimistic Scholar</h3>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, flexGrow: 1, marginBottom: '1.5rem' }}>
                Works with us to support students and researchers.
              </p>
              <Link href="https://optimisticscholar.vercel.app" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', minHeight: '32px', color: 'var(--color-accent-bright)', fontSize: '0.9rem', fontWeight: 600 }}>
                Visit Optimistic Scholar <ArrowRight size={16} />
              </Link>
            </div>
          </AnimateOnScroll>

        </div>

        <AnimateOnScroll direction="up" delay={300}>
          <div style={{ marginTop: '4rem', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Interested in Partnering?</h3>
            <p style={{ color: 'var(--color-text-secondary)', maxWidth: '600px', margin: '0 auto 2rem' }}>
              Tell us what you have in mind and we will work out how to do it together.
            </p>
            <Link href="/contact" className="premium-button">
              Contact Us for Partnership <ChevronRight size={16} />
            </Link>
          </div>
        </AnimateOnScroll>
      </section>

      {/* CTA Section */}
      <section className={styles.section}>
        <AnimateOnScroll direction="up">
          <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem', background: 'linear-gradient(135deg, rgba(195, 21, 28, 0.1) 0%, rgba(7, 13, 26, 0.8) 100%)' }}>
            <h2 className={styles.sectionTitle}>Ready to Transform Your Career?</h2>
            <p className={styles.subtitle} style={{ marginBottom: '2rem' }}>
              See the courses, fees and start dates, or talk to us first.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/programs" className="premium-button">
                View Programs <ChevronRight size={16} />
              </Link>
              <a href="https://wa.me/2347081968062" className="premium-button-outline">
                <Phone size={16} /> Talk to Us
              </a>
            </div>
          </div>
        </AnimateOnScroll>
      </section>
    </PageLayout>
  );
}

