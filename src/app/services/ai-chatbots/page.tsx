import PageLayout from '@/components/PageLayout';
import Link from 'next/link';
import AnimateOnScroll from '@/components/AnimateOnScroll';
import layoutStyles from '@/components/PageLayout.module.css';
import styles from './ai-chatbots.module.css';
import { Brain, Bot, Code, Database, Globe, MessageSquare, TrendingUp, Users, ArrowRight, ArrowLeft, Shield, CheckCircle2, ChevronDown, Zap, Network } from '@/components/icons';
import { PricingTiers } from '@/components/PricingTiers';

export const metadata = {
  title: { absolute: 'WhatsApp Chatbot for Business in Nigeria, From ₦500,000' },
  description: 'WhatsApp chatbots for businesses in Nigeria from ₦500,000, and website chatbots from ₦300,000. See what each one does, then try the chatbot on this page.',
  keywords: [
    'AI chatbot development',
    'agentic AI applications',
    'custom AI solutions',
    'conversational AI',
    'GPT-4 chatbot',
    'LLM application development',
    'AI customer support bot',
    'WhatsApp chatbot',
    'business AI automation',
    'Elitech Hub AI services',
  ],
  alternates: {
    canonical: 'https://www.elitechub.com/services/ai-chatbots',
  },
  openGraph: {
    url: 'https://www.elitechub.com/services/ai-chatbots',
    title: 'WhatsApp Chatbot for Business in Nigeria, From ₦500,000',
    description: 'WhatsApp chatbots for businesses in Nigeria from ₦500,000, and website chatbots from ₦300,000. See what each one does, then try the chatbot on this page.',
    images: [{ url: 'https://www.elitechub.com/images/og-default.jpg' }],
    type: 'website',
  }
};

export default function AIChatbotsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.elitechub.com/" },
          { "@type": "ListItem", "position": 2, "name": "Services", "item": "https://www.elitechub.com/services" },
          { "@type": "ListItem", "position": 3, "name": "AI Chatbots & Agentic AI", "item": "https://www.elitechub.com/services/ai-chatbots" }
        ]
      },
      {
        "@type": "Service",
        "name": "AI Chatbot & Agentic AI Application Development Nigeria",
        "serviceType": "AI Application Development",
        "provider": {
          "@type": "Organization",
          "name": "Elitech Hub"
        },
        "areaServed": "Nigeria",
        "description": "Custom AI chatbots and agentic AI applications powered by advanced LLMs."
      },
      {
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "What kinds of AI chatbots do you build?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "We build diverse AI solutions including customer support bots, sales & lead generation agents, internal knowledge bots, and document analyzers."
            }
          },
          {
            "@type": "Question",
            "name": "Can you build a WhatsApp chatbot for my business?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, from ₦500,000. The bot answers common questions, collects customer details and can book appointments, all inside WhatsApp."
            }
          },
          {
            "@type": "Question",
            "name": "How long does it take to build an AI chatbot?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "A standard AI chatbot can be developed in 2-4 weeks. Complex agentic AI applications with custom knowledge bases may take 4-8 weeks."
            }
          },
          {
            "@type": "Question",
            "name": "What AI models do you use?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "It depends on your task, your budget and how private your information is. We choose a current model that fits, and we tell you which one before we build."
            }
          }
        ]
      }
    ]
  };

  return (
    <PageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <div className={styles.pageContainer}>
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb}>
          <Link href="/services" className="back-link">
            <ArrowLeft size={16} /> Back to Services
          </Link>
        </nav>

        {/* Hero Section */}
        <section className={styles.heroSection} style={{ backgroundImage: "linear-gradient(135deg, rgba(10, 10, 10, 0.72) 0%, rgba(10, 10, 10, 0.88) 100%), url('/assets/images/programs-hero.webp')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
          <AnimateOnScroll direction="up">
            <div className={styles.badge}>
              <Brain className={styles.badgeIcon} />
              <span>AI CHATBOTS</span>
            </div>
            <h1 className={styles.heroTitle}>WhatsApp and AI Chatbots for Nigerian Businesses</h1>
            <p className={styles.heroSubtitle}>
              Customers ask the same things all day: the price, the location, if it is available. A chatbot answers them at any hour, takes their details and calls you in when a person is needed. Want to see one? The chat button at the bottom of this page is an AI chatbot we built.
            </p>
            
            {/* An example, labelled as one */}
            <div className={styles.demoChatContainer}>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', margin: '0 0 0.75rem' }}>Example of a chat with a shop&apos;s bot</p>
              <div className={styles.demoChat}>
                <div className={`${styles.chatMessage} ${styles.userMessage}`}>
                  Good evening. Do you deliver to Bodija?
                </div>
                <div className={`${styles.chatMessage} ${styles.botMessage} ${styles.animatedMessage1}`}>
                  <Bot size={16} className={styles.inlineBotIcon} />
                  Good evening. Yes, we do. What would you like to order, and what day do you want it?
                </div>
                <div className={`${styles.chatMessage} ${styles.userMessage} ${styles.animatedMessage2}`}>
                  I want to ask about a bulk order first.
                </div>
                <div className={`${styles.chatMessage} ${styles.botMessage} ${styles.animatedMessage3}`}>
                  <Bot size={16} className={styles.inlineBotIcon} />
                  No problem. Please send your name and the quantity. I will pass you to the manager.
                </div>
              </div>
            </div>
            
            <div className={styles.ctaGroup}>
              <Link href="/portfolio" className="premium-button">
                View Portfolio <ArrowRight size={20} />
              </Link>
              <Link href="#pricing" className="premium-button secondary">
                View Prices
              </Link>
            </div>
          </AnimateOnScroll>
        </section>

        {/* What We Build */}
        <section className={styles.whatWeBuildSection}>
          <AnimateOnScroll direction="fade">
            <h2 className={styles.sectionTitle}>What We Build</h2>
            <div className={styles.cardsGrid}>
              <div className={styles.card}>
                <MessageSquare className={styles.cardIcon} />
                <h3>Customer Support Bot</h3>
                <p>24/7 instant support resolving common queries and routing complex issues.</p>
              </div>
              <div className={styles.card}>
                <TrendingUp className={styles.cardIcon} />
                <h3>Sales & Lead Gen Agent</h3>
                <p>Engage visitors, qualify leads, and schedule meetings autonomously.</p>
              </div>
              <div className={styles.card}>
                <Code className={styles.cardIcon} />
                <h3>Document Analyzer</h3>
                <p>Extract data and insights from PDFs, invoices, and legal documents.</p>
              </div>
              <div className={styles.card}>
                <MessageSquare className={styles.cardIcon} />
                <h3>WhatsApp Business Bot</h3>
                <p>Connect with customers directly on their preferred messaging platform.</p>
              </div>
              <div className={styles.card}>
                <Users className={styles.cardIcon} />
                <h3>Internal Knowledge Bot</h3>
                <p>Empower your team with instant answers from company wikis and docs.</p>
              </div>
            </div>
          </AnimateOnScroll>
        </section>

        {/* Pricing Section */}
        <section className={styles.pricingSection} id="pricing">
          <AnimateOnScroll direction="up">
            <h2 className={styles.sectionTitle}>Chatbot Prices</h2>
            <p className={styles.sectionSubtitle}>These are starting prices. Tell us what the bot must do and we will confirm yours.</p>
            <PricingTiers tiers={[
              {
                id: "chatbot-basic",
                title: "Basic Support Bot",
                priceNgn: 300000,
                description: "AI chatbot to handle 24/7 customer support and FAQs.",
                features: [
                  "Trained on your business data",
                  "Website Widget Integration",
                  "Automated FAQ Responses",
                  "Basic Analytics Dashboard"
                ]
              },
              {
                id: "chatbot-standard",
                title: "Agentic CRM Bot",
                priceNgn: 500000,
                description: "Autonomous bot that captures leads and schedules meetings via WhatsApp.",
                features: [
                  "WhatsApp Business Integration",
                  "Lead Qualification & Capture",
                  "Calendar Scheduling Auto-Pilot",
                  "Multi-lingual Support"
                ],
                isPopular: true
              },
              {
                id: "chatbot-premium",
                title: "Custom Autonomous Agent",
                priceNgn: 800000,
                description: "Full RAG pipeline with LangChain and custom API tool integrations.",
                features: [
                  "Custom Vector Database (RAG)",
                  "Backend API Integrations",
                  "Complex Multi-Step Reasoning",
                  "Custom Dashboard & Logs"
                ]
              }
            ]} />
          </AnimateOnScroll>
        </section>

        {/* How It Works */}
        <section className={styles.processSection}>
          <AnimateOnScroll direction="up">
            <h2 className={styles.sectionTitle}>How It Works</h2>
            <div className={styles.processSteps}>
              <div className={styles.step}>
                <div className={styles.stepNumber}>1</div>
                <h4 aria-level={3}>Discovery & Use Case</h4>
                <p>Identifying the highest-impact processes to automate.</p>
              </div>
              <div className={styles.step}>
                <div className={styles.stepNumber}>2</div>
                <h4 aria-level={3}>AI Model Selection</h4>
                <p>Choosing the right LLM and architecture for your needs.</p>
              </div>
              <div className={styles.step}>
                <div className={styles.stepNumber}>3</div>
                <h4 aria-level={3}>Build & Train</h4>
                <p>Developing the agent and training it on your custom data.</p>
              </div>
              <div className={styles.step}>
                <div className={styles.stepNumber}>4</div>
                <h4 aria-level={3}>Deploy & Monitor</h4>
                <p>Launching securely and continuously improving performance.</p>
              </div>
            </div>
          </AnimateOnScroll>
        </section>

        {/* Why Elitech Hub for AI */}
        <section className={styles.whyUsSection}>
          <AnimateOnScroll direction="up">
            <h2 className={styles.sectionTitle}>Why Elitech Hub for AI?</h2>
            <div className={styles.whyUsPoints}>
              <div className={styles.whyUsPoint}>
                <Shield className={styles.whyUsIcon} />
                <h4 aria-level={3}>Security-Conscious AI</h4>
                <p>We teach people how chatbots are attacked, so we build yours to give away as little as possible.</p>
              </div>
              <div className={styles.whyUsPoint}>
                <Network className={styles.whyUsIcon} />
                <h4 aria-level={3}>Local Business Context</h4>
                <p>Your bot answers with your own prices, delivery areas and rules, in the way your customers talk.</p>
              </div>
              <div className={styles.whyUsPoint}>
                <Zap className={styles.whyUsIcon} />
                <h4 aria-level={3}>Checked After Launch</h4>
                <p>We read how it answers real customers and correct what it gets wrong.</p>
              </div>
            </div>
          </AnimateOnScroll>
        </section>

        {/* FAQ Section */}
        <section className={styles.faqSection}>
          <AnimateOnScroll direction="fade">
            <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
            <div className={styles.faqContainer}>
              <details className={styles.faqItem}>
                <summary className={styles.faqSummary}>
                  What kinds of AI chatbots do you build?
                  <ChevronDown className={styles.faqIcon} />
                </summary>
                <p className={styles.faqContent}>
                  We build diverse AI solutions including customer support bots, sales & lead generation agents, internal knowledge bots, and document analyzers.
                </p>
              </details>
              <details className={styles.faqItem}>
                <summary className={styles.faqSummary}>
                  Can you build a WhatsApp chatbot for my business?
                  <ChevronDown className={styles.faqIcon} />
                </summary>
                <p className={styles.faqContent}>
                  Yes, from ₦500,000. The bot answers common questions, collects customer details and can book appointments, all inside WhatsApp.
                </p>
              </details>
              <details className={styles.faqItem}>
                <summary className={styles.faqSummary}>
                  How long does it take to build an AI chatbot?
                  <ChevronDown className={styles.faqIcon} />
                </summary>
                <p className={styles.faqContent}>
                  A standard AI chatbot can be developed in 2-4 weeks. Complex agentic AI applications with custom knowledge bases may take 4-8 weeks.
                </p>
              </details>
              <details className={styles.faqItem}>
                <summary className={styles.faqSummary}>
                  What AI models do you use?
                  <ChevronDown className={styles.faqIcon} />
                </summary>
                <p className={styles.faqContent}>
                  It depends on your task, your budget and how private your information is. We choose a current model that fits, and we tell you which one before we build.
                </p>
              </details>
            </div>
          </AnimateOnScroll>
        </section>

        {/* CTA Section */}
        <section className={styles.ctaSection}>
          <AnimateOnScroll direction="up">
            <h2 className={styles.ctaTitle}>Tell us what your customers keep asking</h2>
            <div className={styles.ctaButtons} style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <Link href="/contact" className="premium-button">
                Schedule a Consultation <ArrowRight size={20} />
              </Link>
              <Link href="/portfolio" className="premium-button-outline">
                View Use Cases
              </Link>
            </div>
          </AnimateOnScroll>
        </section>
      </div>
    </PageLayout>
  );
}
