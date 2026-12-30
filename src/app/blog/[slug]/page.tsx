import { rollYear, previousSlug } from "@/lib/new-year-2027";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import PageLayout from "@/components/PageLayout";
import styles from "./post.module.css";
import { getSupabaseServerClient } from "@/lib/supabase";
import { createServiceClient } from "@/lib/supabase-server";
import { Send, Briefcase, GraduationCap, MessageCircle, BookOpen } from '@/components/icons';
import { ArticleFeedback } from "@/components/ArticleFeedback";
import { ViewTracker } from "@/components/ViewTracker";
import { addImageSizes, addMissingAlt, fixArticleLinks, sanitizeArticleHtml } from "@/lib/sanitize-article";
import { getPublishedOrDueFilter } from "@/lib/blog-visibility";
import { ArticleNextStep } from "./ArticleNextStep";
import { WhatsAppArticleCTA, WhatsAppLink } from "@/components/WhatsApp";
import { ChannelButtons, ChannelJoinBox } from "@/components/ChannelJoin";
import { blogWhatsAppMessage } from "@/lib/whatsapp";
import { ArrowLeft as IconArrowLeft, Clock as IconClock, Eye as IconEye, FacebookLogo as IconFacebookLogo, InstagramLogo as IconInstagramLogo, LinkedinLogo as IconLinkedinLogo, ThreadsLogo as IconThreadsLogo, TiktokLogo as IconTiktokLogo, WhatsappLogo as IconWhatsappLogo, XLogo as IconXLogo } from '@/components/icons';

export const revalidate = 60; // Revalidate every 60 seconds

/**
 * Without this, Next.js rebuilds every article on every request and never
 * caches it. Articles live at build time are ready straight away; ones that go
 * live later are built on their first visit, then cached too.
 */
export async function generateStaticParams() {
  const { data } = await getSupabaseServerClient()
    .from("blog_posts")
    .select("slug")
    .or(getPublishedOrDueFilter())
    .limit(1000);
  return (data || []).map(({ slug }) => ({ slug: slug as string }));
}

/**
 * Splits article HTML just before a section heading about a third of the way
 * in, so a CTA reaches readers once they're engaged but before most of them
 * drop off. Only <h2>s between 20% and 60% of the article qualify; otherwise
 * the article is left whole.
 */
function splitForInlineCta(html: string): [string, string | null] {
  if (!html) return [html, null];
  const target = html.length * 0.35;
  let best = -1;
  for (const m of html.matchAll(/<h2[\s>]/gi)) {
    const i = m.index ?? -1;
    if (i < html.length * 0.2 || i > html.length * 0.6) continue;
    if (best === -1 || Math.abs(i - target) < Math.abs(best - target)) best = i;
  }
  if (best === -1) return [html, null];
  return [html.slice(0, best), html.slice(best)];
}

/** Splits the rest of the article at an H2 about halfway through it, for the channel join box. */
function splitForChannelCta(html: string | null): [string | null, string | null] {
  if (!html) return [html, null];
  const target = html.length * 0.5;
  let best = -1;
  for (const m of html.matchAll(/<h2[\s>]/gi)) {
    const i = m.index ?? -1;
    if (i < html.length * 0.3 || i > html.length * 0.8) continue;
    if (best === -1 || Math.abs(i - target) < Math.abs(best - target)) best = i;
  }
  if (best === -1) return [html, null];
  return [html.slice(0, best), html.slice(best)];
}

  const BLOG_SEO_OVERRIDES: Record<string, { seoTitle: string; metaDescription?: string }> = {
  "best-laptops-for-cybersecurity-2026": {
    seoTitle: "Best Laptops for Cybersecurity in 2026 (Beginner to Pro)",
    metaDescription:
      "The best laptops for cybersecurity in 2026 by budget, career path and OS: specs that matter, MacBook and gaming laptop verdicts, and what not to buy.",
  },
  "best-uk-used-laptops-for-cybersecurity-in-nigeria": {
    seoTitle: "Best UK-Used Laptops for Cybersecurity in Nigeria (2026)",
    metaDescription:
      "The best UK-used ThinkPad, Latitude and EliteBook models for learning cybersecurity in Nigeria: naira prices, RAM upgrade traps and what to check first.",
  },
  "laptop-seller-tricks-in-nigeria": {
    seoTitle: "8 Laptop Seller Tricks in Nigeria (and How to Spot Them)",
    metaDescription:
      "Fake batteries, swapped RAM, HDDs sold as SSDs: 8 real laptop seller tricks in Nigeria and the 2-minute checks that expose each one.",
  },
  "fake-laptop-batteries-in-nigeria": {
    seoTitle: "Fake Laptop Batteries in Nigeria: Is Replacing Worth It?",
    metaDescription:
      "A replacement battery that looked genuine had old cells inside. How fake laptop batteries work in Nigeria, how to check one, and when to replace.",
  },
  "can-you-use-a-laptop-without-a-battery": {
    seoTitle: "Can You Use a Laptop Without a Battery? Yes, But Read This",
    metaDescription:
      "Yes, most laptops run without a battery, and I've done it for years. Here are the real risks (power cuts, surges, slowdowns) and how to do it safely.",
  },
  "how-to-keep-learning-through-power-cuts-in-nigeria": {
    seoTitle: "How to Keep Learning Through Power Cuts in Nigeria",
    metaDescription:
      "NEPA shouldn't decide when you learn. How I keep my laptop running: power tanks like the EcoFlow River 2 Max, solar cafés, and how to size a setup.",
  },
  "can-you-learn-cybersecurity-on-a-cheap-laptop": {
    seoTitle: "Can You Learn Cybersecurity on a Cheap Laptop? My Story",
    metaDescription:
      "I started on an HP Stream with 32GB storage and under 4GB RAM, and still learned PowerShell and Python. What a cheap laptop can do and when to upgrade.",
  },
  "can-you-learn-cybersecurity-with-only-a-phone": {
    seoTitle: "Can You Learn Cybersecurity With Only a Phone?",
    metaDescription:
      "Yes, you can start learning cybersecurity on a phone. What works, what doesn't, why a Pixel 9 or Galaxy Z Fold works best, and when you need a laptop.",
  },
  "is-a-macbook-good-for-cybersecurity": {
    seoTitle: "Is a MacBook Good for Cybersecurity? A Real Student Case",
    metaDescription:
      "A MacBook can work for cybersecurity, but my student hit real walls with Windows, PowerShell and macOS security. Who a Mac suits, and who should avoid it.",
  },
  "what-laptops-my-students-use-for-cybersecurity": {
    seoTitle: "What Laptops My Cybersecurity Students Use (Real Class)",
    metaDescription:
      "Mostly HPs, one 6th-gen that couldn't update, an Alienware running Linux, a MacBook. What my cybersecurity students bring to class and what works.",
  },
  "upgrading-laptop-ssd-and-ram-in-nigeria": {
    seoTitle: "Laptop SSD and RAM Upgrade in Nigeria: Cost and Real Results",
    metaDescription:
      "I paid about ₦40,000 to replace a slow 64GB drive with a Samsung SSD, and the laptop came alive. How to upgrade SSD and RAM, and when you can't.",
  },
  "upgrading-from-thinkpad-t470s-next-cybersecurity-laptop": {
    seoTitle: "Upgrading From a ThinkPad T470s: My Cybersecurity Shortlist",
    metaDescription:
      "My ThinkPad T470s has served me well, but I've outgrown it. My target specs (32GB RAM, 512GB SSD, newer CPU) and the laptops on my shortlist.",
  },
  "new-laptop-checks-powershell": {
    seoTitle: "New Laptop Checks: The PowerShell Commands I Run First",
    metaDescription:
      "Before I trust a new or used laptop, I check the real RAM, SSD vs HDD, storage and system details in PowerShell. My commands, plus a copy-paste script.",
  },
  "laptop-stolen-backups-lost-nothing": {
    seoTitle: "My Laptop Was Stolen and I Lost Nothing: How to Back Up",
    metaDescription:
      "A neighbour stole my Chromebook and I never got it back, but I lost no files. The backup habit that saved me, and what to do if your laptop is stolen.",
  },
  "cybersecurity-gear-i-actually-use": {
    seoTitle: "Cybersecurity Gear I Actually Use (Beyond the Laptop)",
    metaDescription:
      "The gear I use alongside my laptop: USB 3.0+ flash drives, an external SSD, a USB Wi-Fi adapter and a Raspberry Pi. What each is for and what to buy.",
  },
  "learning-tech-on-a-data-budget-in-nigeria": {
    seoTitle: "Learning Tech on a Data Budget in Nigeria (₦40k → ₦30k)",
    metaDescription:
      "I used about 120GB a month and spent ₦40,000+ on MTN and Airtel bundles, then moved to unlimited MTN FlyX for ₦30,000. How to cut data costs.",
  },
  "detty-december-scams": {
    seoTitle: "Detty December Scams: 9 to Watch Out For This Season",
    metaDescription:
      "Fake concert tickets, fake shortlets, POS tricks and AI giveaways: the 9 Detty December scams to watch for in Nigeria, and how to enjoy the season safely.",
  },
  "fake-online-stores": {
    seoTitle: "How to Spot a Fake Online Store in 30 Seconds",
    metaDescription:
      "Fake online stores copy real brands and vanish with your money. 8 quick checks (website age, payment method, photos, reviews) before you pay.",
  },
  "how-to-protect-yourself-from-scams-in-nigeria": {
    seoTitle: "How to Protect Yourself From Scams and Hackers in Nigeria",
    metaDescription:
      "The scams Nigerians bring to me most: admission fraud, bank theft, hijacked WhatsApp, hacked websites and stolen phones, and how to protect yourself.",
  },
  "whatsapp-account-hijacked-how-to-recover": {
    seoTitle: "WhatsApp Hijacked? How I Recovered My Mum's Account",
    metaDescription:
      "My mum sent her WhatsApp code to a scammer by mistake. Here's how I got her account back, stopped the hijacker reaching her Facebook, and locked it down.",
  },
  "sim-swap-fraud-in-nigeria": {
    seoTitle: "SIM Swap Fraud in Nigeria: How a Lost SIM Cost ₦2.8m",
    metaDescription:
      "My friend lost a SIM linked to his bank and never blocked it. Months later ₦2.8m was gone. How SIM fraud works in Nigeria, and how to stop it.",
  },
  "how-to-spot-a-fake-bank-alert-in-nigeria": {
    seoTitle: "How to Spot a Fake Bank Alert in Nigeria",
    metaDescription:
      "How we caught a fake credit alert: the SMS came, the balance didn't move. Signs of a fake bank alert, POS scams, and the one check traders must always do.",
  },
  "admission-scams-in-nigeria": {
    seoTitle: "Admission Scams in Nigeria: How to Spot Them",
    metaDescription:
      "Admission scams are the scam people bring to me most. How fake admission connections work in Nigeria, the red flags, and how to check before you pay.",
  },
  "privacy-tools-i-actually-use": {
    seoTitle: "Password Manager, VPN & 2FA: The Tools I Actually Use",
    metaDescription:
      "The security tools a cybersecurity founder uses daily: Bitwarden, Proton VPN, Firefox, authenticator apps and passkeys. What each does, what's free.",
  },
  "cybersecurity-salary-in-nigeria": {
    seoTitle: "Cybersecurity Salary in Nigeria (2026): The Real Numbers",
    metaDescription:
      "Entry-level cybersecurity jobs in Nigeria can pay as little as ₦80k–₦150k a month. Real entry, mid and senior salaries, top sectors and the remote gap.",
  },
  "best-cybersecurity-certifications-for-beginners": {
    seoTitle: "Best Cybersecurity Certifications for Beginners (2026)",
    metaDescription:
      "Certifications didn't get me my jobs; projects did. Which beginner cybersecurity certifications are worth paying for, and what to do first.",
  },
  "how-to-land-a-remote-cybersecurity-job-from-nigeria": {
    seoTitle: "How to Land a Remote Cybersecurity Job From Nigeria",
    metaDescription:
      "Entry-level remote cybersecurity roles can pay $750–$1,000 a month. Where to find them from Nigeria, how to stand out, get paid and avoid job scams.",
  },
  "soc-analyst-roadmap-for-beginners": {
    seoTitle: "SOC Analyst Roadmap for Beginners (2026): Step by Step",
    metaDescription:
      "A step-by-step SOC analyst roadmap: networking, Windows and log skills, SIEM tools like Splunk and Wazuh, free labs, certifications and a first role.",
  },
  "entry-level-cybersecurity-interview-questions": {
    seoTitle: "20 Entry-Level Cybersecurity Interview Questions + Answers",
    metaDescription:
      "20 entry-level cybersecurity interview questions with sample answers, from the CIA triad to \"investigate this alert\", plus mistakes that cost the job.",
  },
  "tryhackme-vs-hack-the-box-for-beginners": {
    seoTitle: "TryHackMe vs Hack The Box: Which Should Beginners Use First?",
    metaDescription:
      "TryHackMe holds your hand; Hack The Box makes you think. How they differ, free vs paid, which suits SOC or pentesting, and the order I'd use them in.",
  },
  "cybersecurity-projects-for-beginners": {
    seoTitle: "10 Cybersecurity Projects for Beginners (Hands-On Labs)",
    metaDescription:
      "10 hands-on cybersecurity projects for beginners, from PowerShell and Nmap to a Wazuh home SOC: what each teaches and how to show it off.",
  },
  "how-to-install-kali-linux-in-virtualbox": {
    seoTitle: "How to Install Kali Linux in VirtualBox (2026 Guide)",
    metaDescription:
      "Install Kali Linux in VirtualBox on Windows the easy way with Kali's ready-made image. Settings, first steps, snapshots and common errors fixed.",
  },
  "powershell-for-cybersecurity-beginners": {
    seoTitle: "PowerShell for Cybersecurity: 12 Beginner Commands",
    metaDescription:
      "12 read-only PowerShell commands for cybersecurity beginners: open ports, suspicious processes, startup items, failed logins and file hashes.",
  },
  "wireshark-for-beginners": {
    seoTitle: "Wireshark for Beginners: Capture and Read Your First Packets",
    metaDescription:
      "A beginner's Wireshark guide: install it on Windows, capture traffic, use 10 essential filters, follow a TCP stream and see why HTTP logins are dangerous.",
  },
  "nmap-for-beginners": {
    seoTitle: "Nmap for Beginners: Scan Your Home Network Legally",
    metaDescription:
      "A beginner's Nmap guide: what it does, how to scan legally, 8 essential commands, how to read the results, and what to do about open ports on your network.",
  },
  "build-a-home-soc-lab-with-wazuh": {
    seoTitle: "Build a Free Home SOC Lab With Wazuh (Step by Step)",
    metaDescription:
      "Build a free home SOC lab with Wazuh, a Windows VM with Sysmon and Kali. Detect a brute-force attack, investigate it, and write it up for your portfolio.",
  },
  // Cluster D: Small Business Cybersecurity in Nigeria
  "cybersecurity-checklist-for-small-businesses-in-nigeria": {
    seoTitle: "Cybersecurity Checklist for Small Businesses in Nigeria",
    metaDescription:
      "A cybersecurity checklist for Nigerian SMEs: databases, backups, passwords, website, staff, email and NDPA. 15 fixes, most cheap or free.",
  },
  "ndpa-compliance-guide-for-small-businesses": {
    seoTitle: "NDPA Compliance for Small Businesses: Plain-English Guide",
    metaDescription:
      "The Nigeria Data Protection Act (NDPA) in plain English for small businesses: who it covers, what to do, 72-hour breach reporting and fines.",
  },
  "penetration-testing-cost-in-nigeria": {
    seoTitle: "Penetration Testing Cost in Nigeria (2026 Prices)",
    metaDescription:
      "What a penetration test costs in Nigeria in 2026, from ₦300,000: what changes the price, scan vs real pentest, timelines and the report.",
  },
  "business-email-compromise-in-nigeria": {
    seoTitle: "Business Email Compromise in Nigeria: How to Stop It",
    metaDescription:
      "How business email compromise works in Nigeria (fake invoices, changed account numbers, CEO fraud) and the simple rules that stop it.",
  },
  "how-to-secure-your-business-website": {
    seoTitle: "How to Secure Your Business Website (Even If AI Built It)",
    metaDescription:
      "Most business websites I check have no security headers, no access control and exposed databases. How to fix yours, even if AI built it.",
  },
  "staff-cybersecurity-awareness-training": {
    seoTitle: "Staff Cybersecurity Awareness Training for Businesses",
    metaDescription:
      "What staff security awareness training should cover for Nigerian businesses: phishing, fake payments, USBs, passwords and data, and how to run it.",
  },
  // Cluster E: Laptop Security and Requirements
  "what-laptop-do-i-need-to-learn-cybersecurity": {
    seoTitle: "Laptop Requirements for Cybersecurity Students (2026)",
    metaDescription:
      "Minimum, recommended and ideal laptop requirements for cybersecurity students in 2026: CPU, RAM, SSD, virtualization, plus the equipment checklist.",
  },
  "most-secure-laptops": {
    seoTitle: "The Most Secure Laptops of 2026 (and What Makes Them Secure)",
    metaDescription:
      "The most secure laptops of 2026: hardware kill switches, webcam shutters, TPM, Secure Boot and Linux-friendly designs, and who each one suits.",
  },
  "hidden-laptop-security-features": {
    seoTitle: "Hidden Laptop Security Features and How to Turn Them On",
    metaDescription:
      "9 security features already in your Windows laptop (TPM, encryption, Windows Hello, Secure Boot, Dynamic Lock) and the USB on/off switch I built.",
  },
  "cybersecurity-student-starter-kit": {
    seoTitle: "Cybersecurity Student Starter Kit: What to Buy and Skip",
    metaDescription:
      "The equipment cybersecurity students actually need: laptop, Ethernet cable, reliable power, external SSD, USB drive, Raspberry Pi, mouse, and what to skip.",
  },
  "is-your-laptop-camera-watching-you": {
    seoTitle: "Is Your Laptop Camera Watching You? Check in 2 Minutes",
    metaDescription:
      "How to check which apps used your laptop camera and microphone, and when, plus how to block them. One PowerShell command, tested on Windows 11.",
  },
  // Cluster F: Identity and Biometric Theft
  "identity-theft-in-nigeria": {
    seoTitle: "Identity Theft in Nigeria: Protect Your NIN, BVN and SIM",
    metaDescription:
      "How identity theft works in Nigeria: lost SIMs, NIN and BVN misuse, loans in your name and leaked data, and the simple steps that lock your identity down.",
  },
  "biometric-identity-theft-and-data-privacy-risks": {
    seoTitle: "What Is Biometric Theft? Can Your Face Be Stolen?",
    metaDescription:
      "Biometric theft explained: how fingerprints and faces get stolen or faked, why you can't reset them like a password, and how to protect yourself.",
  },
  "face-unlock-vs-fingerprint-vs-pin": {
    seoTitle: "Face Unlock vs Fingerprint vs PIN: Which Is Safest?",
    metaDescription:
      "Face unlock, fingerprint or PIN: which is most secure? An honest comparison, the PINs you must never use, and the setup a security founder uses.",
  },
  "loan-app-harassment-in-nigeria": {
    seoTitle: "Loan App Harassment in Nigeria: What to Do and Your Rights",
    metaDescription:
      "Loan app messaging your contacts or calling you a fraud? What to do today, how to report it to the FCCPC and NDPC, and how to avoid predatory lenders.",
  },
  "has-my-email-been-leaked": {
    seoTitle: "Has My Email Been Leaked? Check in 60 Seconds",
    metaDescription:
      "Check if your email or password was leaked in a data breach in 60 seconds, what a breach really exposes, and the 5 steps to take if you're on the list.",
  },
  "zero-trust-and-identity-first-security": {
    seoTitle: "Zero Trust and Identity-First Security, Explained Simply",
    metaDescription:
      "Zero trust in plain English: why \"trust no one, verify everything\" beats the old office-firewall model, and 6 steps a small business can take this week.",
  },
  // Cluster G: AI Scams and Threats
  "ai-scams": {
    seoTitle: "AI Scams in 2026: The 7 Tricks Criminals Use Most",
    metaDescription:
      "Deepfake video calls, cloned voices, AI avatars and flawless phishing: the 7 AI scams of 2026, how each one works, and simple ways to beat them.",
  },
  "ai-voice-cloning-scams": {
    seoTitle: "AI Voice Cloning Scams: How They Work and How to Stop Them",
    metaDescription:
      "Scammers can clone a loved one's voice from a short clip. How AI voice cloning scams work, the warning signs, and the family code word that stops them.",
  },
  "ai-phishing-emails": {
    seoTitle: "How to Spot AI Phishing Emails (When There Are No Typos)",
    metaDescription:
      "AI phishing emails are perfectly written and personal. The new signs to check (sender, link, request, pressure) and what to do if you clicked.",
  },
  "how-attackers-are-using-ai-inside-the-modern-cyberattack": {
    seoTitle: "How Hackers Use AI in 2026, and How Defenders Fight Back",
    metaDescription:
      "How cybercriminals really use AI (phishing at scale, deepfakes, faster recon, malware help), what's hype, and how defenders use AI to fight back.",
  },
  "staff-using-chatgpt-at-work": {
    seoTitle: "Staff Using ChatGPT at Work? The Data Leak Fix",
    metaDescription:
      "Staff using ChatGPT and other AI tools with company data? The real risks, why banning fails, and a simple AI use policy any small business can adopt.",
  },
  // Cluster H — Choosing a Cybersecurity Course (2027)
  "how-to-start-learning-cybersecurity": {
    seoTitle: "How to Start Learning Cybersecurity in 2027 (First 30 Days)",
    metaDescription:
      "How to start learning cybersecurity in 2027: what I'd read, watch and practise in the first 30 days before paying for any course, even on a weak laptop.",
  },
  "best-cybersecurity-course-to-take": {
    seoTitle: "Best Cybersecurity Course to Take in 2027: Honest Answer",
    metaDescription:
      "The best cybersecurity course to take in 2027 depends on your stage. I compare free, self-paced and live options, what each costs, and how to choose one.",
  },
  "cost-of-learning-cybersecurity-in-nigeria": {
    seoTitle: "Cost of Learning Cybersecurity in Nigeria (2027 Budget)",
    metaDescription:
      "What it costs to learn cybersecurity in Nigeria: laptop, monthly data, courses, exams and time, with sample first-year budgets from about ₦660,000.",
  },
  "is-cybersecurity-still-worth-it-with-ai": {
    seoTitle: "Is Cybersecurity Still Worth It With AI? (2027)",
    metaDescription:
      "Is cybersecurity still worth it with AI? AI now writes the scripts I used to write by hand. Here's what it changes, what it doesn't, and what to learn.",
  },
  "how-to-choose-a-cybersecurity-training-in-nigeria": {
    seoTitle: "How to Choose a Cybersecurity Training in Nigeria",
    metaDescription:
      "How to choose a cybersecurity training in Nigeria: 10 questions to ask before you pay, the answers to walk away from, and how to test a school for free.",
  },
  "learn-cybersecurity-on-weekends": {
    seoTitle: "Learn Cybersecurity on Weekends With a Full-Time Job",
    metaDescription:
      "Yes, you can learn cybersecurity on weekends with a full-time job. About 80% of my students work. Here's a weekly plan, even for shift workers.",
  },
  "6-vs-8-vs-16-week-cybersecurity-course": {
    seoTitle: "6, 8 or 16 Weeks: Which Cybersecurity Course to Take?",
    metaDescription:
      "6, 8 or 16 weeks? Compare our three cybersecurity courses by price, topics and internship, and see what students do in the internship weeks.",
  },
  "cybersecurity-during-nysc": {
    seoTitle: "Cybersecurity During NYSC: How to Use Your Service Year",
    metaDescription:
      "Learning cybersecurity during NYSC? I taught 2 days a week in Kano and used the rest to learn and build my company. Here's a 12-month plan for you.",
  },
  // Cluster I — Scams and Online Safety (2027)
  "romance-scams-in-nigeria": {
    seoTitle: "Romance Scams in Nigeria: Signs Before They Ask for Money",
    metaDescription:
      "Romance scams in Nigeria follow a pattern: too much love, then an emergency. Learn the signs before they ask for money, and how to check who it is.",
  },
  "can-you-get-a-cybersecurity-job-with-an-unrelated-degree": {
    seoTitle: "Cybersecurity Job With an Unrelated Degree: How to Switch",
    metaDescription:
      "Law, accounting, psychology or engineering degree? You can still get into cybersecurity. See which security roles fit your background and how to switch.",
  },
  "how-to-get-your-first-cybersecurity-job-with-little-or-no-experience": {
    seoTitle: "First Cybersecurity Job With No Experience: How to Get In",
    metaDescription:
      "Entry-level jobs asking for 3 to 5 years of experience? Here are the IT roles that lead into cybersecurity and the practical steps to your first job.",
  },
  "can-you-get-a-cybersecurity-job-without-certifications": {
    seoTitle: "Cybersecurity Jobs Without Certifications: Is It Possible?",
    metaDescription:
      "Do you need Security+, CEH or CISSP to get a cybersecurity job? When certifications help, when they waste money, and how practical proof compares.",
  },
  "why-every-business-needs-a-website": {
    seoTitle: "Why Every Business Needs a Website, Not Just Social Media",
    metaDescription:
      "Social media can build your audience, but you don't own it. Here's why every Nigerian business needs its own website, and what happens without one.",
  },
  "which-cybersecurity-career-should-you-choose-based-on-your-background": {
    seoTitle: "Which Cybersecurity Career Should You Choose? 6 Main Tracks",
    metaDescription:
      "Blue team, red team, cloud security, GRC or digital forensics? Match your background and personality to the cybersecurity career that fits you.",
  },
  "how-long-does-it-really-take-to-become-job-ready-in-cybersecurity-in-the-ai-era": {
    seoTitle: "How Long Does It Take to Learn Cybersecurity? Month by Month",
    metaDescription:
      "Nobody becomes a cybersecurity professional in 30 days. Here's a realistic month-by-month learning plan and what to be able to do at each stage.",
  },
  "can-you-get-a-cybersecurity-job-in-nigeria-or-abroad": {
    seoTitle: "Cybersecurity Jobs in Nigeria or Abroad: Which Is Realistic?",
    metaDescription:
      "Nigerian banks and fintechs, remote contracts or relocation? An honest look at visa sponsorship, remote hiring and cybersecurity pay in Nigeria.",
  },
  "php2shell-vulnerability-and-litellm-supply-chain-attack-2026": {
    seoTitle: "PHP2Shell and the LiteLLM Supply Chain Attack Explained",
    metaDescription:
      "What happened in the PHP2Shell remote code execution flaw and the LiteLLM supply chain attack, who was exposed, and what developers should check.",
  },
  "bank-account-hacking-in-nigeria-what-is-really-happening-and-how-to-stay-safe": {
    seoTitle: "How Bank Accounts Are Hacked in Nigeria and How to Stay Safe",
    metaDescription:
      "How bank account hacking happens in Nigeria, and the practical steps you can take today to protect your money and stay safe online.",
  },
  "the-hackers-new-best-friend-how-ai-is-being-weaponized-against-you": {
    seoTitle: "How Hackers Use AI: Deepfakes, Voice Cloning and More",
    metaDescription:
      "Criminals now use deepfakes, voice cloning and prompt injection to attack faster. Here's how hackers use AI and what you can do to protect yourself.",
  },
  "how-to-set-up-your-first-cybersecurity-lab-at-home-even-with-zero-it-experience": {
    seoTitle: "How to Set Up a Cybersecurity Lab at Home for Free",
    metaDescription:
      "Build your first cybersecurity lab at home for free with VirtualBox, Kali Linux and Metasploitable. A step-by-step guide, even with no IT experience.",
  },
  "can-you-get-a-cybersecurity-job-without-a-degree": {
    seoTitle: "Can You Get a Cybersecurity Job Without a Degree?",
    metaDescription:
      "Can you get into cybersecurity without a degree? Elijah Adeyeye explains the honest reality, how to show proof of skill, and the paths that work.",
  },
  "nigerias-rising-exposure-to-cyber-threats-and-the-realities-often-left-unaddressed": {
    seoTitle: "Cyber Threats in Nigeria: The Risks Nobody Is Addressing",
  },
  "how-to-build-a-cybersecurity-portfolio-that-employers-can-evaluate": {
    seoTitle: "How to Build a Cybersecurity Portfolio (With Project Ideas)",
    metaDescription:
      "Most beginner cybersecurity portfolios get ignored. See how to document investigations, home labs and detection work so employers can judge your skill.",
  },
  "patch-everything-week-your-digital-life-might-be-more-exposed-mo690dji": {
    seoTitle: "Patch Everything Week: Is Your Digital Life Exposed?",
  },
  "best-laptop-for-virtualization-cybersecurity": {
    seoTitle: "Best Laptop for Virtualization: Is 16GB RAM Enough?",
    metaDescription:
      "Your laptop feels fast until you open Kali and Windows together. See the RAM, CPU and storage that virtual machines need, and what to check before you pay.",
  },
  "how-much-ram-do-i-need-for-cybersecurity": {
    seoTitle: "How Much RAM for Cybersecurity? 8GB vs 16GB vs 32GB",
    metaDescription:
      "A normal lab session can use 10 to 15GB. See what 8GB can still run, when 16GB is enough, and who really needs 32GB before you spend more.",
  },
  "best-premium-laptops-for-learning-cybersecurity-in-2026": {
    seoTitle: "Best Cybersecurity Laptops 2026: 4 Worth the Extra Money",
    metaDescription:
      "Got the budget? See which of these 4 laptops suits privacy, repairs or heavy labs, and why most beginners shouldn't buy any of them yet.",
  },
  "best-cybersecurity-laptops-in-nigeria-2026-guide": {
    seoTitle: "Best Cybersecurity Laptops in Nigeria (2026 Guide)",
    metaDescription:
      "Learning cybersecurity in Nigeria? What to buy with ₦250K, ₦300K, ₦400K or ₦500K+, including UK-used laptops and what to inspect before you pay.",
  },
  "how-much-does-a-business-website-cost-in-nigeria": {
    seoTitle: "How Much Does a Business Website Cost in Nigeria in 2026?",
    metaDescription:
      "Business website prices in Nigeria vary a lot. Here's an honest breakdown of what affects the price and what your business actually needs.",
  },
  "jamb-score-upgrade-scams": {
    seoTitle: "JAMB Score Upgrade: Can Your Result Really Be Changed?",
    metaDescription:
      "JAMB score upgrade is a scam. Nobody can increase your UTME result for money. See how the \"pay before it's sealed\" trick works and what to do instead.",
  },
  "how-to-protect-your-childs-phone-in-nigeria": {
    seoTitle: "How to Protect Your Child's Phone in Nigeria",
    metaDescription:
      "How to protect your child's phone in Nigeria: the \"easy money\" trick, harmful groups, warning signs, free parental controls and how to talk about it.",
  },
  // Cluster J — Learn With Elitech Hub (2027)
  "best-place-to-learn-cybersecurity-in-nigeria": {
    seoTitle: "Best Place to Learn Cybersecurity in Nigeria (2027)",
    metaDescription:
      "Best place to learn cybersecurity in Nigeria? Compare university, self-study, physical classes and live online training, and see how I teach beginners.",
  },
  "cybersecurity-mentorship-in-nigeria": {
    seoTitle: "Cybersecurity Mentorship in Nigeria: How It Works",
    metaDescription:
      "Looking for cybersecurity mentorship in Nigeria? See what a mentor really does, what to ask, what it costs and three ways you can learn with me.",
  },
  // Cluster K — Website Costs in Nigeria (2027)
  "ecommerce-website-price-in-nigeria": {
    seoTitle: "E-commerce Website Price in Nigeria (2027 Guide)",
    metaDescription:
      "E-commerce website price in Nigeria for 2027: store apps, custom online stores, Paystack fees, yearly costs, and how to know which one you need.",
  },
  "cost-of-owning-a-website-in-nigeria": {
    seoTitle: "Cost of Owning a Website in Nigeria Per Year (2027)",
    metaDescription:
      "The cost of owning a website in Nigeria doesn't end at launch. See yearly prices for a domain, hosting, email and maintenance, and the renewal trap.",
  },
  "cost-to-build-a-school-website-in-nigeria": {
    seoTitle: "Cost to Build a School Website in Nigeria (2027)",
    metaDescription:
      "How much does it cost to build a school website in Nigeria? Compare a website, a result portal and school software, plus pupil data safety.",
  },
  // Cluster L — Careers, AI Security and Hands-On Skills (2027)
  "is-cybersecurity-a-good-career-in-nigeria": {
    seoTitle: "Is Cybersecurity a Good Career in Nigeria? (2027)",
    metaDescription:
      "Is cybersecurity a good career in Nigeria? Real naira salaries, who employs people, the hard parts nobody mentions, and how to tell if it fits you.",
  },
  "how-to-become-an-ai-security-engineer": {
    seoTitle: "How to Become an AI Security Engineer (Roadmap)",
    metaDescription:
      "Want to become an AI security engineer? See what the job involves, the skills to learn in order, three projects to build and how long it takes.",
  },
  "python-for-cybersecurity-beginners": {
    seoTitle: "Python for Cybersecurity: What Beginners Should Learn",
    metaDescription:
      "Do you need Python for cybersecurity? See how much to learn, a simple order to learn it in, and a working script that finds failed logins in a log.",
  },
  "prompt-injection-explained": {
    seoTitle: "Prompt Injection Explained With Simple Examples",
    metaDescription:
      "Prompt injection tricks an AI app into following the wrong person's instructions. See simple examples, the two types and how to reduce the risk.",
  },
  "how-to-learn-reverse-engineering": {
    seoTitle: "How to Learn Reverse Engineering From Scratch",
    metaDescription:
      "Learn reverse engineering from scratch: what it is, what to learn first, a tiny exercise you can do in Python, and when to open Ghidra.",
  },
  "business-automation-in-nigeria": {
    seoTitle: "Business Automation in Nigeria: 10 Tasks to Automate",
    metaDescription:
      "Business automation in Nigeria: 10 tasks to stop doing by hand, from Excel reports to backups, how to choose the first one and what it costs.",
  },
  "malware-analysis-for-beginners": {
    seoTitle: "Malware Analysis for Beginners: How to Start Safely",
    metaDescription:
      "Malware analysis for beginners: what it is, how to build a safe lab, the first checks to make on a file, and how to practise without real malware.",
  },
  "bash-scripting-for-cybersecurity": {
    seoTitle: "Bash Scripting for Cybersecurity: 3 Beginner Scripts",
    metaDescription:
      "Learn Bash scripting for cybersecurity with 3 small scripts: count failed logins, check disk space and back up a folder. Each line is explained.",
  },
  "what-is-vulnerability-research": {
    seoTitle: "What Is Vulnerability Research? A Beginner's Guide",
    metaDescription:
      "What is vulnerability research? Learn how researchers find software weaknesses, what CVE means, how to report a bug properly and how to begin.",
  },
  "free-vs-paid-cybersecurity-training": {
    seoTitle: "Free vs Paid Cybersecurity Training: Which Do You Need?",
    metaDescription:
      "Free cybersecurity training can take you far. See what you can learn without paying, when a paid class is worth it and a simple plan to use both.",
  },
  // Cluster M — Learning Questions (2027)
  "ai-in-cybersecurity": {
    seoTitle: "AI in Cybersecurity: Every Tool I've Used Got It Wrong",
    metaDescription:
      "AI in cybersecurity can read logs and write scripts fast, but every tool I've used has been wrong. See what to trust, what to check and how to start.",
  },
  "how-to-learn-ethical-hacking": {
    seoTitle: "How to Learn Ethical Hacking: I Began With My Own Laptop",
    metaDescription:
      "How to learn ethical hacking from scratch in 6 legal steps: networks, Linux, your own lab, one tool, fixing and reporting. You don't need an IT degree.",
  },
  "is-cybersecurity-hard-to-learn": {
    seoTitle: "Is Cybersecurity Hard to Learn With No IT Background?",
    metaDescription:
      "Is cybersecurity hard to learn? At first, yes, because everything is new. See which parts confuse beginners, how long it takes and how to make it easier.",
  },
  "cybersecurity-internship-in-nigeria": {
    seoTitle: "Cybersecurity Internship in Nigeria With No Experience",
    metaDescription:
      "Looking for a cybersecurity internship in Nigeria? See where to look, what to send with no experience, what week one is like and how to avoid fake offers.",
  },
  "online-cybersecurity-certificate-recognised-in-nigeria": {
    seoTitle: "Is an Online Cybersecurity Certificate Valid in Nigeria?",
    metaDescription:
      "Is an online cybersecurity certificate valid in Nigeria? About five employers and schools have contacted me about my students. Here's what they asked.",
  },
  // Cluster N — January Searches (2027)
  "what-is-a-cybersecurity-course-about": {
    seoTitle: "What Is a Cybersecurity Course About? See Every Week",
    metaDescription:
      "What is a cybersecurity course about? Networks, Linux, scripting, attack and defence. See a real 6-week plan, what homework looks like and who should wait.",
  },
  "cybersecurity-cv-with-no-experience": {
    seoTitle: "Cybersecurity CV With No Experience (Sample Included)",
    metaDescription:
      "How to write a cybersecurity CV with no experience. Put projects before schools, turn your old job into proof, and use this one-page sample for Nigeria.",
  },
  "what-is-ai-security": {
    seoTitle: "What Is AI Security? Why Nigerians Are Searching for It",
    metaDescription:
      "What is AI security? It means protecting AI tools and the data they can reach. See five simple examples, how to learn it and what to know before you start.",
  },
  "clicked-on-a-phishing-link": {
    seoTitle: "Clicked on a Phishing Link? Do This in the First Hour",
    metaDescription:
      "Clicked on a phishing link? Don't panic. What to do depends on whether you only opened it, typed a password, shared a bank code or installed an app.",
  },
  "use-ai-to-learn-cybersecurity": {
    seoTitle: "Use AI to Learn Cybersecurity (Without Fooling Yourself)",
    metaDescription:
      "Use AI to learn cybersecurity the right way: seven prompts that teach you, the mistakes to catch, and why I tell students to learn function before syntax.",
  },
  // Cluster O (Getting Hired, Getting Unstuck and Staying Safe - Jan 2027)
  "cv-mistakes-to-avoid": {
    seoTitle: "CV Mistakes to Avoid: 7 I See on Beginners' CVs",
    metaDescription:
      "The CV mistakes I see most from beginners in Nigeria: old formats, 8-page CVs, duties instead of results, no keywords and photos nobody asked for.",
  },
  "how-to-get-a-job-through-linkedin": {
    seoTitle: "How to Get a Job on LinkedIn: How My First Job Found Me",
    metaDescription:
      "How to get a job through LinkedIn: most jobs I applied for, I didn't get. My first paid tech work found me there after a free 10-minute call.",
  },
  "cybersecurity-final-year-project-topics": {
    seoTitle: "Cybersecurity Final Year Project Topics AI Can't Do for You",
    metaDescription:
      "Cybersecurity final year project topics that solve real problems, the topics to avoid, and one rule: if AI can do the project for you, choose another.",
  },
  "stuck-as-a-cybersecurity-beginner": {
    seoTitle: "Stuck as a Cybersecurity Beginner? How to Move On",
    metaDescription:
      "Still a cybersecurity beginner after months of intro courses? Why new terms keep pulling you back, and how to know you're ready to move on.",
  },
  "election-scams-in-nigeria": {
    seoTitle: "Election Scams in Nigeria: The ₦50,000 \"Pledge\" Link",
    metaDescription:
      "Election scams in Nigeria: a link offering ₦50,000 to pledge your vote is a scam. What to expect before 16 January, and how to check any INEC message.",
  },
  "why-your-website-is-not-bringing-customers": {
    seoTitle: "Why Your Website Isn't Bringing Customers in Nigeria",
    metaDescription:
      "Website isn't bringing customers? It doesn't feed itself. Why most business websites in Nigeria stay quiet, and how one simple site grew into orders.",
  },
  "is-public-wifi-safe": {
    seoTitle: "Is Public Wi-Fi Safe? What to Do Before You Connect",
    metaDescription:
      "Is public Wi-Fi safe at airports, hotels and campuses in Nigeria? The real risks, why I avoid it, and five steps to take if you must connect.",
  },
  "phishing-email-examples": {
    seoTitle: "Phishing Email Examples: Two Real Ones From My Spam Folder",
    metaDescription:
      "Real phishing email examples from my own inbox: a fake \"United Nations compensation\" PDF and a fake Proton security email. The signs that gave them away.",
  },
  // Cluster P (Practical Guides - 1 to 9 Jan 2027)
  "how-to-turn-on-two-step-verification": {
    seoTitle: "Two-Step Verification: Set It Up on WhatsApp and Gmail Today",
    metaDescription:
      "How to turn on two-step verification on WhatsApp, Gmail, Facebook and Instagram in five minutes, and why an authenticator app beats SMS codes.",
  },
  "how-to-create-a-strong-password": {
    seoTitle: "Strong Password Ideas: Why password123 Leaked 2.2M Times",
    metaDescription:
      "How to create a strong password: use a long passphrase, never reuse it, and check it hasn't leaked. Includes a tested way to check leaked passwords.",
  },
  "check-devices-logged-into-your-accounts": {
    seoTitle: "Is Someone Else in Your WhatsApp? Check Logged-In Devices",
    metaDescription:
      "How to check devices logged into your Google, WhatsApp, Facebook, Instagram and Telegram accounts, and how to remove one you don't recognise.",
  },
  "how-to-back-up-your-phone": {
    seoTitle: "Back Up Your Phone Before It's Stolen: Android and iPhone",
    metaDescription:
      "How to back up your phone on Android and iPhone, including photos, contacts and WhatsApp chats, so a lost, stolen or broken phone doesn't take everything.",
  },
  "how-to-lock-your-sim-card-with-a-pin": {
    seoTitle: "SIM PIN: The Lock That Stops Thieves Getting Your Codes",
    metaDescription:
      "How to lock your SIM card with a PIN so a thief can't use your number for bank and WhatsApp codes. Steps for Android and iPhone, and what a PUK is.",
  },
  "facebook-account-hacked-and-password-changed": {
    seoTitle: "Facebook Hacked and Password Changed? Do This First",
    metaDescription:
      "Facebook account hacked and password changed? Start at facebook.com/hacked, use Facebook's security email, and what to do if your email changed too.",
  },
  "instagram-account-hacked": {
    seoTitle: "Instagram Hacked? How the Video Selfie Check Gets It Back",
    metaDescription:
      "Instagram account hacked? Use Instagram's security email, instagram.com/hacked and the video selfie check to get it back, then lock it down.",
  },
  "gmail-account-hacked": {
    seoTitle: "Gmail Hacked? Recover It, Then Check These 5 Hidden Settings",
    metaDescription:
      "Gmail account hacked? Use Google's account recovery at g.co/recover, then check forwarding rules, devices and recovery details the hacker may have changed.",
  },
  "lost-your-phone-in-nigeria": {
    seoTitle: "Lost Your Phone in Nigeria? The Step That Cost ₦2.8m",
    metaDescription:
      "Lost your phone in Nigeria? Block your SIM and get the same number back, call your bank, lock or erase the phone remotely and change key passwords.",
  },
  "how-to-report-a-scammer-in-nigeria": {
    seoTitle: "How to Report a Scammer in Nigeria: Bank, Police, EFCC",
    metaDescription:
      "How to report a scammer in Nigeria: your bank first, then the Nigeria Police cybercrime portal, the EFCC Eagle Eye app and the platform the scam used.",
  },
  "best-linux-for-cybersecurity-beginners": {
    seoTitle: "Best Linux for Cybersecurity Beginners (Hint: Not Kali)",
    metaDescription:
      "Which Linux is best for cybersecurity beginners? Why Ubuntu or Linux Mint comes first, where Kali fits, and why you should run it in a virtual machine.",
  },
  "linux-commands-for-cybersecurity": {
    seoTitle: "15 Linux Commands for Cybersecurity, Tested on a Real Log",
    metaDescription:
      "The Linux commands for cybersecurity beginners should learn first, with tested examples: finding failed logins with grep and counting attackers.",
  },
  "linux-vs-windows-for-cybersecurity": {
    seoTitle: "Linux vs Windows for Cybersecurity: Why You Need Both",
    metaDescription:
      "Linux vs Windows for cybersecurity: you need both. Where each one is used, what attackers target, and the order to learn them in as a beginner.",
  },
  "linux-file-permissions-explained": {
    seoTitle: "Linux File Permissions Explained: Why chmod 777 Is Risky",
    metaDescription:
      "Linux file permissions explained: what rwx means, how to read ls -l, what chmod 600, 644 and 755 do, and why chmod 777 is a security risk.",
  },
  "what-is-ssh": {
    seoTitle: "What Is SSH? And Why Attackers Try Port 22 First",
    metaDescription:
      "What is SSH? A secure way to control another computer over the internet. How to connect, create a key (tested), and lock SSH down against attackers.",
  },
  "what-is-network-security": {
    seoTitle: "What Is Network Security? The Open Door Most Offices Miss",
    metaDescription:
      "What is network security? How networks get attacked, the layers that protect them, and the open services and missing firewalls found in real offices.",
  },
  "what-is-a-firewall": {
    seoTitle: "What Is a Firewall? Check If Yours Is On in 10 Seconds",
    metaDescription:
      "What is a firewall? How it decides what traffic gets in and out, the difference between hardware and software firewalls, and a tested check for Windows.",
  },
  "what-is-a-vpn-used-for": {
    seoTitle: "What Is a VPN Used For? 4 Real Uses and 3 Myths",
    metaDescription:
      "What is a VPN used for? Protecting you on public Wi-Fi, remote work and privacy from your network. What a VPN can't do, and how to pick a safe one.",
  },
  "how-to-find-your-network-security-key": {
    seoTitle: "Network Security Key: Where to Find It (Windows, Router)",
    metaDescription:
      "The network security key is your Wi-Fi password. How to find it on your router label, in Windows settings and on Android, and when to change it.",
  },
  "types-of-computer-networks": {
    seoTitle: "Types of Computer Networks: LAN, WAN and the One You Use",
    metaDescription:
      "The types of computer networks explained simply: PAN, LAN, WLAN, MAN, WAN and VPN, with Nigerian examples, and why each matters for cybersecurity.",
  },
  "how-to-verify-a-file-hash": {
    seoTitle: "How to Verify a File Hash (Tested Commands, All Systems)",
    metaDescription:
      "How to verify a file hash so you know a download wasn't changed: tested Get-FileHash, sha256sum and shasum commands, and how to compare the result.",
  },
  "how-to-find-your-ip-address": {
    seoTitle: "How to Find Your IP Address: Private vs Public, Explained",
    metaDescription:
      "How to find your IP address on Windows, phone and router, the difference between private and public IP addresses, and what yours reveals.",
  },
  "how-to-check-if-a-link-is-safe": {
    seoTitle: "How to Check If a Link Is Safe Before You Click (5 Checks)",
    metaDescription:
      "How to check if a link is safe: read the real domain, expand short links, use Google's Safe Browsing check and spot lookalike addresses.",
  },
  "what-is-https": {
    seoTitle: "What Is HTTPS? Why the Padlock Doesn't Mean a Site Is Safe",
    metaDescription:
      "What is HTTPS? How it encrypts your connection to a website, why scam sites have padlocks too, and how to check a business site is set up right.",
  },
  "automate-file-tasks-with-powershell": {
    seoTitle: "Automate File Tasks With PowerShell: Rename 100 Files Fast",
    metaDescription:
      "Automate file tasks with PowerShell: rename, sort and clean up files with tested commands, and use -WhatIf to preview changes before anything moves.",
  },
  "how-to-back-up-business-data": {
    seoTitle: "How to Back Up Business Data: The 3-2-1 Rule, Simply",
    metaDescription:
      "How to back up business data with the 3-2-1 rule: what to back up, where to keep copies, how often, and how to test that a backup actually restores.",
  },
  "spf-dkim-dmarc-explained": {
    seoTitle: "SPF, DKIM and DMARC Explained (Check Yours in 1 Minute)",
    metaDescription:
      "SPF, DKIM and DMARC explained simply: how they stop scammers faking your business email, how to check your records with one command, and what to fix.",
  },
  "how-to-accept-payments-on-your-website-in-nigeria": {
    seoTitle: "Accept Payments on Your Website in Nigeria: How It Works",
    metaDescription:
      "How to accept payments on your website in Nigeria with Paystack or Flutterwave: what you need to register, how checkout works and how to keep it secure.",
  },
  "whatsapp-chatbot-for-business": {
    seoTitle: "WhatsApp Chatbot for Business: What It Can Really Do",
    metaDescription:
      "A WhatsApp chatbot for business answers questions, takes orders and books appointments around the clock. What it can do, what it can't, and how to start.",
  },
  "how-schools-can-protect-student-data": {
    seoTitle: "How Schools Can Protect Student Data (NDPA Checklist)",
    metaDescription:
      "How schools can protect student data: what to collect, who can see results and records, safer portals and passwords, and what Nigeria's NDPA expects.",
  },
  "how-to-install-virtualbox-on-windows": {
    seoTitle: "How to Install VirtualBox on Windows (and Fix the 2 Errors)",
    metaDescription:
      "How to install VirtualBox on Windows 10 and 11: download it safely, check your laptop is ready, and fix the two errors beginners hit most.",
  },
  "what-is-a-virtual-machine": {
    seoTitle: "What Is a Virtual Machine? A Computer Inside Your Computer",
    metaDescription:
      "What is a virtual machine? A full computer running inside yours, so you can practise and break things safely. How VMs work and what to pick.",
  },
  "how-to-enable-virtualization-in-bios": {
    seoTitle: "Enable Virtualization in BIOS: Keys for HP, Dell, Lenovo",
    metaDescription:
      "How to enable virtualization in BIOS: check if it's on, the BIOS key for HP, Dell and Lenovo laptops, and where Intel VT-x and AMD-V settings hide.",
  },
  "github-for-cybersecurity-portfolio": {
    seoTitle: "GitHub for a Cybersecurity Portfolio: What to Put on It",
    metaDescription:
      "How to use GitHub for a cybersecurity portfolio: tested git commands to publish a project, what to include in a README, and what you must never upload.",
  },
  "cybersecurity-terms-for-beginners": {
    seoTitle: "Cybersecurity Terms for Beginners: 30 Words, Plain English",
    metaDescription:
      "Cybersecurity terms for beginners explained in plain English: phishing, malware, firewall, VPN, SOC, SIEM, pentest and more, with everyday examples.",
  },
  "how-to-check-voter-registration-status": {
    seoTitle: "Check Your Voter Registration Status (Official INEC Only)",
    metaDescription:
      "How to check your voter registration status and polling unit on INEC's official portal before 16 January, and how to spot the fake links going round.",
  },
  "how-to-spot-a-deepfake-video": {
    seoTitle: "How to Spot a Deepfake Video: 7 Signs, and the Real Test",
    metaDescription:
      "How to spot a deepfake video or cloned voice: 7 visual and audio signs, why they're getting harder to see, and the one check that always works.",
  },
  "how-to-check-if-news-is-fake": {
    seoTitle: "How to Check If News Is Fake: A 2-Minute Test Before Sharing",
    metaDescription:
      "How to check if news is fake before forwarding it: check the source, search for it, reverse-search images, and use Nigerian fact-checkers like Dubawa.",
  },
  "how-to-stop-spam-calls-and-sms-in-nigeria": {
    seoTitle: "Stop Spam Calls and SMS in Nigeria: Text STOP to 2442",
    metaDescription:
      "How to stop spam calls and SMS in Nigeria: activate NCC's Do-Not-Disturb by texting STOP to 2442, turn on phone spam filters, and report scam numbers.",
  },
  "how-to-secure-your-whatsapp": {
    seoTitle: "How to Secure Your WhatsApp: 8 Settings to Change Today",
    metaDescription:
      "How to secure your WhatsApp: two-step verification, privacy settings, who can add you to groups, linked devices, silencing unknown callers and more.",
  },
  "how-to-use-a-password-manager": {
    seoTitle: "How to Use a Password Manager (Set It Up in 15 Minutes)",
    metaDescription:
      "How to use a password manager: choose one, create a strong master password, import saved passwords, and replace reused ones, starting with email and bank.",
  },
  "how-to-remove-malware-from-android": {
    seoTitle: "How to Remove Malware From Android (Safe Mode Trick)",
    metaDescription:
      "How to remove malware from Android: boot into safe mode, remove the app and its admin rights, scan with Play Protect, and when to factory reset.",
  },
  "who-should-own-your-domain-name": {
    seoTitle: "Who Should Own Your Domain Name? Check Yours in 1 Minute",
    metaDescription:
      "Who should own your domain name? Why the business must control it, how to check who's listed with a WHOIS lookup, and what to ask your web designer.",
  },
  "how-to-check-website-speed": {
    seoTitle: "How to Check Website Speed: Our Logo Was 1,215KB",
    metaDescription:
      "How to check website speed with Google PageSpeed Insights, what the Core Web Vitals scores mean, and the fixes that matter most for Nigerian mobile users.",
  },
  "how-to-secure-your-home-wifi-router": {
    seoTitle: "How to Secure Your Home Wi-Fi Router: 7 Steps, 20 Minutes",
    metaDescription:
      "How to secure your home Wi-Fi router: change the admin password, use WPA2 or WPA3, update firmware, turn off WPS and set up a guest network.",
  },
  // Cluster W (10 to 19 Jan 2027 - 80 posts)
  "ethical-hacking-course-what-it-covers": {
    seoTitle: "Ethical Hacking Course: What a Good One Covers (and Skips)",
    metaDescription:
      "Before you pay for an ethical hacking course, see what a good one covers week by week, what's missing from weak ones, and what you need first.",
  },
  "cyber-security-school-in-lagos": {
    seoTitle: "Cyber Security School in Lagos: 9 Checks Before You Pay",
    metaDescription:
      "Looking for a cyber security school in Lagos? Check these 9 things first: registration, live labs, who teaches, internships and what \"certificate\" means.",
  },
  "cyber-security-training-in-abuja": {
    seoTitle: "Cyber Security Training in Abuja: Price and What You Get",
    metaDescription:
      "What cyber security training in Abuja costs, what each price should include, and how to tell a real course from a cheap advert before you pay.",
  },
  "how-to-choose-a-website-designer-in-nigeria": {
    seoTitle: "Choosing a Website Designer in Nigeria? Ask These 8 First",
    metaDescription:
      "How to choose a website designer in Nigeria: 8 questions to ask before you pay, and the mistake that took one site down after 3 months.",
  },
  "how-to-create-a-website-for-your-business": {
    seoTitle: "How to Create a Website for Your Business, Step by Step",
    metaDescription:
      "How to create a website for your business in Nigeria: the 6 steps, what to prepare first, and when it makes sense to pay someone to build it.",
  },
  "how-to-become-a-cybersecurity-analyst-in-nigeria": {
    seoTitle: "How to Become a Cybersecurity Analyst in Nigeria (Real Path)",
    metaDescription:
      "How to become a cybersecurity analyst in Nigeria: the skills, the order to learn them, how banks really hire, and what a normal day looks like.",
  },
  "someone-is-using-my-whatsapp-account": {
    seoTitle: "Someone Is Using My WhatsApp? Check This Setting First",
    metaDescription:
      "Think someone is using my WhatsApp account? Check Linked devices first, log them out, and turn on two-step verification. Here's how, step by step.",
  },
  "laptop-prices-in-nigeria": {
    seoTitle: "Laptop Prices in Nigeria 2027: What ₦250k to ₦500k Buys",
    metaDescription:
      "Laptop prices in Nigeria for 2027, by budget: what ₦250,000, ₦300,000 to ₦400,000 and ₦500,000+ really get you, and the specs to check before you pay.",
  },
  "ethical-hacking-tools-for-beginners": {
    seoTitle: "Ethical Hacking Tools for Beginners: 8 Worth Learning First",
    metaDescription:
      "The ethical hacking tools beginners should learn first, what each one is for, and why knowing why a tool works matters more than running it.",
  },
  "soc-analyst-salary-and-jobs-in-nigeria": {
    seoTitle: "SOC Analyst Salary in Nigeria, and Why Jobs Go Unposted",
    metaDescription:
      "SOC analyst salary in Nigeria, from what I've seen paid, plus why banks rarely post SOC analyst jobs and how people actually get hired.",
  },
  "which-tech-skill-is-in-high-demand-in-nigeria": {
    seoTitle: "Which Tech Skill Is in High Demand in Nigeria? (Honest Take)",
    metaDescription:
      "Which tech skill is in high demand in Nigeria? The honest answer depends on who's paying. Here's how to choose, and why my own path was crooked.",
  },
  "how-to-sell-online-in-nigeria": {
    seoTitle: "Sell Online in Nigeria: Website, Instagram or WhatsApp?",
    metaDescription:
      "How to sell online in Nigeria: compare a website, Instagram and WhatsApp, how to take payment safely, and how to make buyers trust you.",
  },
  "website-hacked-what-to-do": {
    seoTitle: "Website Hacked? What to Do in the First Hour (7 Steps)",
    metaDescription:
      "Website hacked? What to do in the first hour: 7 steps in order, from changing passwords to checking Google, and when to rebuild instead of patch.",
  },
  "vulnerability-assessment-vs-penetration-testing": {
    seoTitle: "Vulnerability Assessment vs Penetration Test: Which First?",
    metaDescription:
      "Vulnerability assessment vs penetration testing: one lists your weaknesses, the other proves what an attacker could do. Which does your business need?",
  },
  "how-to-recover-deleted-whatsapp-messages": {
    seoTitle: "Recover Deleted WhatsApp Messages: What Works, What's a Scam",
    metaDescription:
      "How to recover deleted WhatsApp messages from a backup on Android or iPhone, what can't be brought back, and why \"recovery apps\" are a risk.",
  },
  "best-laptop-for-coding-and-programming-in-nigeria": {
    seoTitle: "Best Laptop for Coding and Programming in Nigeria, by Budget",
    metaDescription:
      "The best laptop for coding and programming in Nigeria isn't the most expensive. Here are the specs that matter, by budget, and the mistakes to avoid.",
  },
  "ethical-hacking-salary-in-nigeria": {
    seoTitle: "Ethical Hacking Salary in Nigeria: What Actually Pays",
    metaDescription:
      "Ethical hacking salary in Nigeria: what full-time, remote, contract and bug bounty work really pays, from what I've seen, and what moves the number.",
  },
  "cybersecurity-jobs-in-nigeria": {
    seoTitle: "Cybersecurity Jobs in Nigeria: Where They Really Are",
    metaDescription:
      "Cybersecurity jobs in Nigeria hide behind vague titles and referrals. Here's where they really are, what employers ask for, and the scams to avoid.",
  },
  "easiest-tech-skill-to-learn-in-nigeria": {
    seoTitle: "Easiest Tech Skill to Learn in Nigeria? The Honest Answer",
    metaDescription:
      "Looking for the easiest tech skill to learn in Nigeria? None stays easy once you want to be paid. Here's how to find the one that's easiest for you.",
  },
  "how-to-create-an-online-store-in-nigeria": {
    seoTitle: "How to Create an Online Store in Nigeria, Step by Step",
    metaDescription:
      "How to create an online store in Nigeria: products, payments with Paystack or Flutterwave, delivery, trust and security, in the right order.",
  },
  "school-management-software-in-nigeria": {
    seoTitle: "School Management Software in Nigeria: 10 Checks First",
    metaDescription:
      "Choosing school management software in Nigeria? Check these 10 things first: who owns the data, results, fees, security, and what happens if you leave.",
  },
  "phishing-training-for-employees": {
    seoTitle: "Phishing Training for Employees: Run a Test Staff Learn From",
    metaDescription:
      "Phishing training for employees works when it teaches, not when it shames. How to run a safe phishing test, what to teach, and how to measure it.",
  },
  "why-does-my-data-finish-so-fast": {
    seoTitle: "Why Does My Data Finish So Fast? 8 Causes and Fixes",
    metaDescription:
      "Why does my data finish so fast? Check these 8 causes, from background apps to a shared hotspot, and how to see which app is using your data.",
  },
  "thinkpad-t480-in-nigeria": {
    seoTitle: "ThinkPad T480 in Nigeria: Still Worth Buying in 2027?",
    metaDescription:
      "Is a ThinkPad T480 still worth buying in Nigeria in 2027? What it does well, its limits, and what to check before you pay for a UK-used one.",
  },
  "bug-bounty-for-beginners": {
    seoTitle: "Bug Bounty for Beginners: Is It Realistic From Nigeria?",
    metaDescription:
      "Bug bounty for beginners in Nigeria: how it works, why most first months pay nothing, the skills to build first, and how to get paid when you find a bug.",
  },
  "how-to-become-a-cybersecurity-engineer": {
    seoTitle: "How to Become a Cybersecurity Engineer: The Builder's Path",
    metaDescription:
      "How to become a cybersecurity engineer: what the role builds, how it differs from an analyst, the skills in order, and how long it takes.",
  },
  "ai-red-teaming-for-beginners": {
    seoTitle: "AI Red Teaming for Beginners: What It Is and How to Start",
    metaDescription:
      "AI red teaming for beginners: what it means to test an AI for weaknesses, the main risks testers look for, and the skills you need first.",
  },
  "web-app-vs-website": {
    seoTitle: "Web App vs Website: Which Does Your Business Need?",
    metaDescription:
      "Web app vs website: a website shows information, a web app lets people do things like log in, book or pay. Here's which your business needs, with costs.",
  },
  "website-not-showing-on-google": {
    seoTitle: "Website Not Showing on Google? 8 Reasons and Fixes",
    metaDescription:
      "Website not showing on Google? Check these 8 reasons, from a hidden noindex tag to a new site Google hasn't found yet, and how to fix each one.",
  },
  "ai-for-business-owners-in-nigeria": {
    seoTitle: "AI for Business Owners in Nigeria: 10 Real Uses, 3 Mistakes",
    metaDescription:
      "AI for business owners in Nigeria: 10 practical uses that save time, from customer replies to reports, and 3 mistakes that put your data at risk.",
  },
  "tiktok-account-hacked": {
    seoTitle: "TikTok Account Hacked? How to Get It Back (Step by Step)",
    metaDescription:
      "TikTok account hacked? Try password reset first, then TikTok's hacked-account report, and lock it with 2-step verification. Here's each step.",
  },
  "best-laptop-for-students-in-nigeria": {
    seoTitle: "Best Laptop for Students in Nigeria, by Course (Not Brand)",
    metaDescription:
      "The best laptop for students in Nigeria depends on your course. What a law, business, engineering, design or computing student really needs, by budget.",
  },
  "penetration-testing-roadmap-for-beginners": {
    seoTitle: "Penetration Testing Roadmap for Beginners (5 Stages)",
    metaDescription:
      "A penetration testing roadmap for beginners in 5 stages: foundations, labs, web testing, reports and first paid work, with what to learn at each.",
  },
  "cyber-security-training-in-ibadan": {
    seoTitle: "Cyber Security Training in Ibadan: What to Look For",
    metaDescription:
      "Looking for cyber security training in Ibadan? What a good course should include, the questions to ask before paying, and how live online classes fit.",
  },
  "llm-security-top-risks": {
    seoTitle: "LLM Security: The Top Risks Explained in Plain English",
    metaDescription:
      "LLM security explained simply: the top risks when businesses use AI chatbots and agents, from prompt injection to data leaks, and how each is reduced.",
  },
  "portfolio-for-job-application": {
    seoTitle: "Portfolio for Job Application: What to Include, by Role",
    metaDescription:
      "What a portfolio for job application should include for data, design, writing, tech and cybersecurity roles, and the mistakes that make recruiters skip it.",
  },
  "result-checking-portal-for-schools": {
    seoTitle: "Result Checking Portal for Schools: How It Works",
    metaDescription:
      "How a result checking portal for schools works, from teachers entering scores to parents logging in, what it costs, and the security it needs.",
  },
  "hiring-a-cybersecurity-company-in-nigeria": {
    seoTitle: "Hiring a Cybersecurity Company in Nigeria? Ask These 10",
    metaDescription:
      "Hiring a cybersecurity company in Nigeria? Ask these 10 questions first, about scope, reports, data handling and who does the work, before you sign.",
  },
  "someone-is-using-my-number-on-whatsapp": {
    seoTitle: "Someone Is Using My Number on WhatsApp? What It Means",
    metaDescription:
      "Someone is using my number on WhatsApp? It can mean a hijack, a SIM swap or a recycled old number. Here's how to tell which, and what to do.",
  },
  "what-is-email-spoofing": {
    seoTitle: "Email Spoofing: How Scammers Fake Your Business Email",
    metaDescription:
      "Email spoofing is when scammers send emails that look like they're from your business. How it works, how to spot it, and the 3 records that stop it.",
  },
  "from-it-support-to-cybersecurity": {
    seoTitle: "From IT Support to Cybersecurity: Closer Than You Think",
    metaDescription:
      "Moving from IT support to cybersecurity? You already do parts of the job. What carries over, what to add, and how to show it on your CV.",
  },
  "which-tech-skill-pays-the-most": {
    seoTitle: "Which Tech Skill Pays the Most? It's Not the Skill",
    metaDescription:
      "Which tech skill pays the most? Pay depends less on the skill than on depth, proof and who pays you. Here's what actually raises tech pay in Nigeria.",
  },
  "prompt-injection-vs-jailbreak": {
    seoTitle: "Prompt Injection vs Jailbreak: What's the Difference?",
    metaDescription:
      "Prompt injection vs jailbreak: a jailbreak talks an AI out of its rules; prompt injection hides instructions in what it reads. Why it matters.",
  },
  "wordpress-or-custom-website": {
    seoTitle: "WordPress or Custom Website? An Honest Comparison",
    metaDescription:
      "WordPress or custom website? A fair comparison of cost, speed, security and control, from a developer who builds from scratch.",
  },
  "business-website-examples": {
    seoTitle: "Business Website Examples: What Good Nigerian Sites Include",
    metaDescription:
      "Business website examples by type, from caterers to clinics and churches, and the sections every good Nigerian business website includes.",
  },
  "whatsapp-automation-for-business": {
    seoTitle: "WhatsApp Automation for Business: Allowed vs Banned",
    metaDescription:
      "WhatsApp automation for business: what the free app can automate, what the official platform allows, and the bulk-sending tools that get numbers banned.",
  },
  "forgot-gmail-password": {
    seoTitle: "Forgot Gmail Password? How to Recover It (and What Helps)",
    metaDescription:
      "Forgot your Gmail password? How to recover it with Google's official steps, what improves your chances, and the \"recovery services\" to avoid.",
  },
  "thinkpad-t14-vs-t490": {
    seoTitle: "ThinkPad T14 vs T490: Which Used ThinkPad to Buy?",
    metaDescription:
      "ThinkPad T14 vs T490: processors, RAM, battery and price compared for UK-used buyers in Nigeria, and which one suits study, coding or labs.",
  },
  "how-to-write-a-security-incident-report": {
    seoTitle: "How to Write a Security Incident Report (Free Sample)",
    metaDescription:
      "How to write a security incident report: the 8 sections, a short sample you can copy, and the mistakes that make managers stop reading.",
  },
  "cybersecurity-vs-software-engineering": {
    seoTitle: "Cybersecurity vs Software Engineering: Which to Learn?",
    metaDescription:
      "Cybersecurity vs software engineering: one builds, one protects. Compare the daily work, skills, pay and who each suits, from someone who has done both.",
  },
  "church-website-cost-and-features": {
    seoTitle: "Church Website in Nigeria: What It Costs, What to Put On It",
    metaDescription:
      "A church website helps visitors find you and members stay connected. What to put on it, what it costs in Nigeria, and what can wait.",
  },
  "portfolio-website-examples-for-students": {
    seoTitle: "Portfolio Website Examples for Students and Graduates",
    metaDescription:
      "Portfolio website examples for students and graduates, by course, with the 5 sections every student portfolio needs and what to show with no experience.",
  },
  "excel-automation-for-small-businesses": {
    seoTitle: "Excel Automation for Small Businesses (Tested Examples)",
    metaDescription:
      "Excel automation for small businesses: formulas that total sales for you, and a tested PowerShell script that summarises a sales sheet in seconds.",
  },
  "someone-is-using-my-google-account": {
    seoTitle: "Someone Is Using My Google Account? Check These 2 Pages",
    metaDescription:
      "Think someone is using my Google account? Check Your devices and Recent security activity, sign them out, and close the doors they left open.",
  },
  "is-this-website-safe-to-buy-from": {
    seoTitle: "Is This Website Safe to Buy From? 6 Checks Before You Pay",
    metaDescription:
      "Is this website safe to buy from? Six checks before you pay, from the domain's age to how it takes payment, plus what to do if you've already paid.",
  },
  "automate-invoices-and-receipts": {
    seoTitle: "Automate Invoices and Receipts for a Small Business (Tested)",
    metaDescription:
      "How to automate invoices and receipts for a small business: what payment gateways do, and a tested script that numbers invoices for you.",
  },
  "start-cybersecurity-at-30-35-or-40": {
    seoTitle: "Start Cybersecurity at 30, 35 or 40? Yes, and Here's How",
    metaDescription:
      "Can you start cybersecurity at 30, 35 or 40? Most people I've taught were already working, some near 50. Here's what helps, what's harder, and how to plan.",
  },
  "cybersecurity-vs-computer-science": {
    seoTitle: "Cybersecurity vs Computer Science: Which Should You Study?",
    metaDescription:
      "Cybersecurity vs computer science for JAMB candidates and graduates: what each degree covers, where each leads, and why your choice isn't final.",
  },
  "ai-security-certifications": {
    seoTitle: "AI Security Certifications: Which Ones Matter in 2027?",
    metaDescription:
      "AI security certifications are new and changing fast. Which kinds matter, who they suit, and why skills you can show still count for more.",
  },
  "ngo-website": {
    seoTitle: "NGO Website: What Donors Check Before They Give",
    metaDescription:
      "An NGO website should prove you're real, show your impact and make giving easy. What donors check first, what to include, and what it costs.",
  },
  "what-parents-look-for-on-a-school-website": {
    seoTitle: "What Parents Look For on a School Website",
    metaDescription:
      "What parents look for on a school website: fees, safety, results, real photos and an easy way to ask questions. Here's how to give them all of it.",
  },
  "cybersecurity-training-for-school-staff": {
    seoTitle: "Cybersecurity Training for School Staff: What to Cover",
    metaDescription:
      "Cybersecurity training for school staff: the 7 topics teachers and admin staff need, from phishing to protecting student records, and how to run it.",
  },
  "company-leaked-my-data-what-to-do": {
    seoTitle: "A Company Leaked My Data: What to Do Next in Nigeria",
    metaDescription:
      "A company leaked my data: what now? What to change first, the scams that follow a breach, and your rights under Nigeria's Data Protection Act.",
  },
  "domain-security-checklist": {
    seoTitle: "Domain Security Checklist for Small Businesses (9 Checks)",
    metaDescription:
      "A domain security checklist for small businesses: 9 checks to stop your domain expiring, being stolen or used to fake your email.",
  },
  "cybersecurity-vs-cloud-computing": {
    seoTitle: "Cybersecurity vs Cloud Computing: Which to Learn First?",
    metaDescription:
      "Cybersecurity vs cloud computing: what each job does, how they overlap in cloud security, and which to learn first if you're starting out in Nigeria.",
  },
  "cybersecurity-course-requirements-in-nigeria": {
    seoTitle: "Cybersecurity Course Requirements in Nigeria",
    metaDescription:
      "Cybersecurity course requirements in Nigeria for a university degree (JAMB and O'level) and for private courses, plus how to check the official rules.",
  },
  "real-estate-website-features": {
    seoTitle: "Real Estate Website: 8 Features That Bring Enquiries",
    metaDescription:
      "A real estate website should turn visitors into enquiries. The 8 features that matter for Nigerian agents and developers, and the extras that can wait.",
  },
  "cv-website-vs-pdf-cv": {
    seoTitle: "CV Website vs PDF CV: Which Gets You Noticed?",
    metaDescription:
      "CV website vs PDF CV: when a PDF is what employers need, when a website helps you stand out, and why most job seekers should have both.",
  },
  "how-to-hire-a-web-developer-in-nigeria": {
    seoTitle: "How to Hire a Web Developer in Nigeria Without Getting Burnt",
    metaDescription:
      "How to hire a web developer in Nigeria: what to prepare, how to judge their work, what to put in writing, and what to ask before you pay.",
  },
  "chatbot-for-business-website": {
    seoTitle: "Chatbot for Business Website: What It Should Do",
    metaDescription:
      "A chatbot for business website visitors should answer common questions and hand people to a human. What it should and shouldn't do, and how to stay safe.",
  },
  "what-a-penetration-test-report-should-contain": {
    seoTitle: "What a Penetration Test Report Should Contain: 9 Parts",
    metaDescription:
      "What a penetration test report should contain: the 9 parts, how findings should be ranked, and the signs you've been handed a scan printout.",
  },
  "fake-scholarship-offers-in-nigeria": {
    seoTitle: "Fake Scholarship Offers in Nigeria: 7 Signs Before You Pay",
    metaDescription:
      "Fake scholarship offers in Nigeria ask for fees, rush you and use free email addresses. Seven signs to check, and how to confirm a real scholarship.",
  },
  "cybersecurity-or-data-analysis": {
    seoTitle: "Cybersecurity or Data Analysis: Which Should You Learn?",
    metaDescription:
      "Cybersecurity or data analysis? Compare the daily work, tools, entry route and who each suits, from someone who did data analysis before security.",
  },
  "how-to-choose-a-cybersecurity-mentor": {
    seoTitle: "How to Choose a Cybersecurity Mentor: 7 Questions to Ask",
    metaDescription:
      "How to choose a cybersecurity mentor: what a good mentor does, 7 questions to ask, the warning signs, and why good mentors are rarely free.",
  },
  "ecommerce-website-features": {
    seoTitle: "Ecommerce Website Features Nigerian Buyers Expect (12)",
    metaDescription:
      "The ecommerce website features Nigerian buyers expect: clear prices with delivery, trusted payment, WhatsApp help and fast pages. Twelve to check.",
  },
  "start-an-online-business-in-nigeria-with-little-money": {
    seoTitle: "Start an Online Business in Nigeria With Little Money",
    metaDescription:
      "How to start an online business in Nigeria with little money: what to sell, where to sell, how to get paid safely, and the scams that target new sellers.",
  },
  "what-a-school-portal-should-do": {
    seoTitle: "What a School Portal Should Do: A Guide for Proprietors",
    metaDescription:
      "What a school portal should do for proprietors: the 8 core features, who uses each, how to roll it out without chaos, and what to avoid.",
  },
  "website-maintenance-cost-in-nigeria": {
    seoTitle: "Website Maintenance Cost in Nigeria: What You Pay For",
    metaDescription:
      "Website maintenance cost in Nigeria, with our real monthly prices, what a plan should cover, and what happens to websites nobody maintains.",
  },
  "security-awareness-topics-for-employees": {
    seoTitle: "Security Awareness Topics for Employees: A 12-Month Plan",
    metaDescription:
      "Security awareness topics for employees, one a month for a year: phishing, passwords, WhatsApp, payments, phones and more, with real Nigerian examples.",
  },
  "python-automation-scripts-for-business": {
    seoTitle: "Python Automation Scripts for Business Tasks (3 Tested)",
    metaDescription:
      "Three tested Python automation scripts for everyday business tasks: totalling sales files, finding duplicate files and renaming receipts by date.",
  },
};

/**
 * The writers table isn't publicly readable, so a join from the public client
 * always came back empty. Read it on the server, approved public profiles only.
 */
async function getPublicWriter(writerId: string | null | undefined) {
  const db = writerId ? createServiceClient() : null;
  if (!db) return null;
  const { data } = await db
    .from("writers")
    .select("id, display_name, name, slug, avatar_url, professional_title, is_public, status, bio, full_bio")
    .eq("id", writerId)
    .eq("is_public", true)
    .eq("status", "approved")
    .not("slug", "is", null)
    .maybeSingle();
  return data;
}

/** Cut a long description at a word, so Google doesn't cut it mid-sentence. */
function trimDescription(text: string): string {
  if (text.length <= 160) return text;
  return `${text.slice(0, 157).replace(/\s+\S*$/, "").replace(/[,;:.\s]+$/, "")}...`;
}

export async function generateMetadata({
    params,
  }: {
    params: Promise<{ slug: string }>;
  }): Promise<Metadata> {
    const { slug } = await params;
    const supabase = getSupabaseServerClient();
    const { data: post, error } = await supabase
      .from("blog_posts")
      .select("title, excerpt, thumbnail, category, author, published_at, created_at, updated_at, tags, writer_id")
      .in("slug", [slug, previousSlug(slug)].filter((x): x is string => !!x))
      .or(getPublishedOrDueFilter())
      .limit(1)
      .maybeSingle();
    if (error) throw new Error(`Article could not be loaded: ${error.message}`);
    if (post) {
      post.title = rollYear(post.title, slug);
      post.excerpt = rollYear(post.excerpt, slug);
    }
  
    if (!post) {
      return {
        title: "Post Not Found",
      };
    }
  
    const authorCanonicalUrl = resolveAuthor(post.author, await getPublicWriter(post.writer_id)).url;
    const seoOverride = BLOG_SEO_OVERRIDES[slug] ?? BLOG_SEO_OVERRIDES[previousSlug(slug) ?? ""];
    const metaTitle = rollYear(seoOverride?.seoTitle, slug) || post.title;
    const metaDescription = trimDescription(rollYear(seoOverride?.metaDescription, slug) || post.excerpt || "Cybersecurity insights from Elitech Hub.");

    const rawThumbnail = post.thumbnail || 'https://www.elitechub.com/images/og-default.jpg';
    const absoluteThumbnail = rawThumbnail.startsWith('http')
      ? rawThumbnail
      : `https://www.elitechub.com${rawThumbnail.startsWith('/') ? '' : '/'}${rawThumbnail}`;

    return {
      // " | Elitech Hub" is added to titles; drop it when it would push the title past what Google shows.
      title: metaTitle.length > 46 ? { absolute: metaTitle } : metaTitle,
      description: metaDescription,
      keywords: post.tags || ["cybersecurity", "tech", "elitech hub", "training", "Zero Trust"],
      openGraph: {
        title: post.title,
        description: metaDescription,
        images: [
          {
            url: absoluteThumbnail,
            width: 1200,
            height: 630,
            alt: post.title,
          }
        ],
        url: `https://www.elitechub.com/blog/${slug}`,
        type: "article",
        publishedTime: post.published_at || post.created_at,
        modifiedTime: laterUpdate(post) || post.published_at || post.created_at,
        authors: authorCanonicalUrl ? [authorCanonicalUrl] : undefined,
        siteName: "Elitech Hub",
      },
      twitter: {
        card: "summary_large_image",
        title: metaTitle,
        description: metaDescription,
        images: [absoluteThumbnail],
      },
      alternates: { canonical: `https://www.elitechub.com/blog/${slug}` },
    };
  }

const SITE = "https://www.elitechub.com";
// Bylines that aren't a real person; these are credited to the organization.
const GENERIC_AUTHORS = new Set(["admin", "writer", "elitech hub", ""]);

type WriterRef = { slug?: string | null; is_public?: boolean | null; status?: string | null; display_name?: string | null; name?: string | null } | null;

/**
 * One source of truth for article authorship (used by metadata and JSON-LD).
 * Only link a person to a profile that is actually theirs: a public writer
 * profile, or /founder for the founder. Previously every non-public writer's
 * post pointed at /founder, crediting their work to the wrong person.
 */
function resolveAuthor(byline: string | null | undefined, writers: unknown) {
  const w = (Array.isArray(writers) ? writers[0] : writers) as WriterRef;
  const isPublicWriter = !!(w?.is_public === true && w?.status === "approved" && w?.slug);
  const name = (isPublicWriter ? w?.display_name || w?.name : null) || byline || "";
  if (isPublicWriter) {
    return { name, url: `${SITE}/authors/${w!.slug}`, isPerson: true };
  }
  if (name.toLowerCase().includes("elijah")) {
    return { name, url: `${SITE}/founder`, isPerson: true };
  }
  if (GENERIC_AUTHORS.has(name.trim().toLowerCase())) {
    return { name: "Elitech Hub", url: SITE, isPerson: false };
  }
  return { name, url: undefined, isPerson: true };
}

/** Escape "<" so a title like "</script>" can't break out of the JSON-LD tag. */
function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function stripHtmlText(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function extractFaqJsonLd(html: string) {
  if (!html) return null;
  const faqHeaderMatch = html.match(/<h2[^>]*>\s*Frequently\s+asked\s+questions\s*<\/h2>/i);
  if (!faqHeaderMatch || faqHeaderMatch.index === undefined) return null;

  const afterHeader = html.slice(faqHeaderMatch.index + faqHeaderMatch[0].length);
  const nextH2 = afterHeader.search(/<h2[\s>]/i);
  const faqSection = nextH2 === -1 ? afterHeader : afterHeader.slice(0, nextH2);

  const qRegex = /<h3[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3[\s>]|$)/gi;
  const mainEntity: Array<{
    "@type": "Question";
    name: string;
    acceptedAnswer: { "@type": "Answer"; text: string };
  }> = [];

  let match: RegExpExecArray | null;
  while ((match = qRegex.exec(faqSection)) !== null) {
    const question = stripHtmlText(match[1]);
    const answer = stripHtmlText(match[2]);
    if (question && answer) {
      mainEntity.push({
        "@type": "Question",
        name: question,
        acceptedAnswer: {
          "@type": "Answer",
          text: answer,
        },
      });
    }
  }

  if (mainEntity.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity,
  };
}

function countWords(html: string | null | undefined): number {
  if (!html) return 0;
  return html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
}

function estimateReadTime(wordCount: number | null): string {
  if (!wordCount) return "5 min read";
  return `${Math.max(2, Math.ceil(wordCount / 200))} min read`;
}

function getAuthorInitials(name: string): string {
  return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
}

/**
 * Scheduled posts are written (updated_at) before they go out (published_at).
 * Return the update time only when it is a real edit made after publishing.
 */
function laterUpdate(post: { published_at?: string | null; created_at?: string | null; updated_at?: string | null }): string | null {
  const published = post.published_at || post.created_at;
  if (!post.updated_at || !published) return null;
  return new Date(post.updated_at).getTime() - new Date(published).getTime() > 24 * 60 * 60 * 1000 ? post.updated_at : null;
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "Unknown Date";
  const date = new Date(dateStr);
  if (isNaN(date.getTime()) || date.getFullYear() === 1970) return "Unknown Date";
  return date.toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = getSupabaseServerClient();

  const visibilityFilter = getPublishedOrDueFilter();

  const { data: post, error } = await supabase
    .from("blog_posts")
    .select("id, title, slug, excerpt, content, category, author, thumbnail, published_at, created_at, updated_at, views, tags, word_count, status, writer_id")
    .in("slug", [slug, previousSlug(slug)].filter((x): x is string => !!x))
    .or(visibilityFilter)
    .limit(1)
    .maybeSingle();

  // A database error must not be cached as "not found": throwing keeps the last good copy.
  if (error) throw new Error(`Article could not be loaded: ${error.message}`);
  if (!post) {
    notFound();
  }
  post.title = rollYear(post.title, slug);
  post.excerpt = rollYear(post.excerpt, slug);

  // Related posts: same category first, topped up with other articles.
  // Categories are inconsistent (e.g. "Cybersecurity, News"), so an exact
  // category match alone often returned nothing and left readers at a dead end.
  const RELATED_FIELDS = "id, title, slug, thumbnail, category, published_at, word_count";
  const { data: sameCategory } = await supabase
    .from("blog_posts")
    .select(RELATED_FIELDS)
    .or(visibilityFilter)
    .eq("category", post.category)
    .order("id")
    .limit(500);
  // Take the next three after this one, going round in a circle, so every
  // article in a category is linked from others instead of the same three.
  const nextInCircle = <T extends { id: unknown }>(ring: T[]) => {
    const here = ring.findIndex((r) => r.id === post.id);
    return [...ring.slice(here + 1), ...ring.slice(0, Math.max(here, 0))];
  };
  let related = nextInCircle(sameCategory || []).slice(0, 3);
  if (related.length < 3) {
    const { data: all } = await supabase
      .from("blog_posts")
      .select(RELATED_FIELDS)
      .or(visibilityFilter)
      .order("id")
      .limit(1000);
    const seen = new Set(related.map((r) => r.slug));
    related = [...related, ...nextInCircle(all || []).filter((r) => !seen.has(r.slug))].slice(0, 3);
  }

  // Display logic below still uses writerData; schema authorship uses resolveAuthor.
  const writerData = (await getPublicWriter(post.writer_id)) as any;
  const isPublicWriter = writerData?.is_public === true && writerData?.status === "approved" && writerData?.slug;
  const author = resolveAuthor(post.author, writerData);
  const { data: livePosts, error: livePostsError } = await supabase
    .from("blog_posts")
    .select("slug")
    .or(visibilityFilter)
    .limit(1000);
  if (livePostsError) throw new Error(`Live articles could not be loaded: ${livePostsError.message}`);
  const liveSlugs = new Set((livePosts || []).map((p) => p.slug as string));
  const cleanContent = addImageSizes(
    addMissingAlt(fixArticleLinks(sanitizeArticleHtml(post.content), liveSlugs), post.title),
  );
  const wordCount = post.word_count || countWords(cleanContent);
  const [contentFirstHalf, contentSecondHalf] = splitForInlineCta(cleanContent);
  const [contentMiddle, contentEnd] = splitForChannelCta(contentSecondHalf);
  const whatsappMessage = blogWhatsAppMessage(post.title);

  const elitechHubOrg = {
    "@type": "Organization",
    name: "Elitech Hub",
    url: "https://www.elitechub.com",
  };

  const rawPostThumb = post.thumbnail || 'https://www.elitechub.com/images/og-default.jpg';
  const absolutePostThumb = rawPostThumb.startsWith('http')
    ? rawPostThumb
    : `https://www.elitechub.com${rawPostThumb.startsWith('/') ? '' : '/'}${rawPostThumb}`;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    image: absolutePostThumb ? [absolutePostThumb] : [],
    datePublished: post.published_at || post.created_at,
    dateModified: laterUpdate(post) || post.published_at || post.created_at,
    author: author.isPerson
      ? {
          "@type": "Person",
          name: author.name,
          ...(author.url ? { url: author.url } : {}),
          ...(isPublicWriter && writerData.avatar_url ? { image: writerData.avatar_url } : {}),
          worksFor: elitechHubOrg,
        }
      : { ...elitechHubOrg },
    ...(wordCount ? { wordCount } : {}),
    ...(post.category ? { articleSection: post.category } : {}),
    publisher: {
      "@type": "Organization",
      name: "Elitech Hub",
      url: "https://www.elitechub.com",
      logo: { "@type": "ImageObject", url: "https://www.elitechub.com/images/logo.png" },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": `https://www.elitechub.com/blog/${slug}` },
    keywords: post.tags?.join(", "),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: `${SITE}/blog/${slug}` },
    ],
  };

  const faqJsonLd = extractFaqJsonLd(cleanContent);

  return (
    <PageLayout>
      <ViewTracker postId={post.id} writerId={post.writer_id} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
        />
      )}

      {/* ===== ARTICLE HERO ===== */}
      <section className={styles.articleHero}>
        {post.thumbnail && (
          <div className={styles.heroImageWrapper}>
            <Image
              src={post.thumbnail}
              alt={post.title}
              fill
              style={{ objectFit: "cover" }}
              priority
              className={styles.heroImage}
            />
            <div className={styles.heroImageOverlay} />
          </div>
        )}
        <div className={styles.articleHeroInner}>
          <Link href="/blog" className={styles.backLink}>
            <IconArrowLeft size="1em" aria-hidden="true" /> Back to Blog
          </Link>
          <div className={styles.articleMeta}>
            <span className={styles.categoryTag} style={{ background: "#c3151c" }}>{post.category}</span>
            <span className={styles.readTime}><IconClock size="1em" aria-hidden="true" /> {estimateReadTime(wordCount)}</span>
            <span className={styles.postDate}>
              Published {formatDate(post.published_at || post.created_at)}
              {laterUpdate(post) && (
                <span style={{ fontStyle: 'italic', marginLeft: '8px' }}>
                  (Updated {formatDate(laterUpdate(post))})
                </span>
              )}
            </span>
            {post.views > 0 && (
              <span className={styles.readTime}><IconEye size="1em" aria-hidden="true" /> {Number(post.views).toLocaleString()} reads</span>
            )}
          </div>
          <h1 className={styles.articleTitle}>{post.title}</h1>
          {post.excerpt && (
            <p className={styles.articleExcerpt}>{post.excerpt}</p>
          )}
          <div className={styles.articleAuthor} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '2rem', padding: '1.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
              Written by
            </div>
            {writerData ? (
              isPublicWriter ? (
                <Link href={`/authors/${writerData.slug}`} className="flex items-start gap-4 hover:opacity-90 transition" style={{ textDecoration: 'none' }}>
                  <div className={styles.authorAvatar} style={{ overflow: 'hidden', width: '64px', height: '64px', flexShrink: 0, borderRadius: '50%' }}>
                    {writerData.avatar_url ? (
                      <img src={writerData.avatar_url} alt={writerData.display_name || writerData.name || post.author} width={48} height={48} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-raised)', fontSize: '1.2rem', fontWeight: 'bold' }}>
                        {getAuthorInitials(writerData.display_name || writerData.name || post.author)}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className={styles.authorName} style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                      {writerData.display_name || writerData.name || post.author}
                    </div>
                    <div className={styles.authorRole} style={{ color: 'var(--color-accent)', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                      {writerData.professional_title || 'Writer'} at Elitech Hub
                    </div>
                    {(writerData.bio || writerData.full_bio) && (
                      <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {writerData.bio || writerData.full_bio}
                      </div>
                    )}
                  </div>
                </Link>
              ) : (
                <div className="flex items-start gap-4" style={{ textDecoration: 'none' }}>
                  <div className={styles.authorAvatar} style={{ overflow: 'hidden', width: '64px', height: '64px', flexShrink: 0, borderRadius: '50%' }}>
                    {writerData.avatar_url ? (
                      <img src={writerData.avatar_url} alt={writerData.display_name || writerData.name || post.author} width={48} height={48} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-raised)', fontSize: '1.2rem', fontWeight: 'bold' }}>
                        {getAuthorInitials(writerData.display_name || writerData.name || post.author)}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className={styles.authorName} style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                      {writerData.display_name || writerData.name || post.author}
                    </div>
                    <div className={styles.authorRole} style={{ color: 'var(--color-accent)', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                      {writerData.professional_title || 'Writer'} at Elitech Hub
                    </div>
                    {(writerData.bio || writerData.full_bio) && (
                      <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {writerData.bio || writerData.full_bio}
                      </div>
                    )}
                  </div>
                </div>
              )
            ) : author.url && author.isPerson ? (
              <Link href={author.url.replace(SITE, "") || "/founder"} style={{ display: 'flex', alignItems: 'center', gap: '1rem', textDecoration: 'none', textAlign: 'left', flexWrap: 'wrap' }}>
                <div className={styles.authorAvatar} style={{ overflow: 'hidden', width: '56px', height: '56px', flexShrink: 0, borderRadius: '50%' }}>
                  {post.author?.toLowerCase().includes('elijah') ? (
                    <img src="/assets/images/elijah-adeyeye.webp" alt="Elijah Adeyeye" width={48} height={48} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-raised)', fontSize: '1.2rem', fontWeight: 'bold' }}>
                      {getAuthorInitials(post.author || 'Elijah Adeyeye')}
                    </div>
                  )}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className={styles.authorName} style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                    {post.author}
                  </div>
                  <div className={styles.authorRole} style={{ color: 'var(--color-accent)', fontSize: '0.9rem', fontWeight: 500, lineHeight: 1.4 }}>
                    {post.author?.toLowerCase().includes('elijah') ? 'Founder & Lead Instructor at Elitech Hub · View profile →' : 'Writer at Elitech Hub'}
                  </div>
                </div>
              </Link>
            ) : (
              <div className="flex items-center gap-4">
                <div className={styles.authorAvatar} style={{ overflow: 'hidden', width: '56px', height: '56px', flexShrink: 0, borderRadius: '50%' }}>
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-raised)', fontSize: '1.2rem', fontWeight: 'bold' }}>
                    {getAuthorInitials(author.isPerson ? post.author : 'Elitech Hub')}
                  </div>
                </div>
                <div>
                  <div className={styles.authorName} style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                    {author.isPerson ? post.author : 'Elitech Hub Editorial'}
                  </div>
                  <div className={styles.authorRole} style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
                    {post.author?.toLowerCase().includes('elijah') ? 'Founder & Lead Instructor at Elitech Hub' : author.isPerson ? 'Writer at Elitech Hub' : 'Reviewed by the Elitech Hub team'}
                  </div>
                </div>
              </div>
            )}
            {post.writer_id && post.status === "published" && (
              <div style={{ marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid rgba(255,255,255,0.1)", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <div style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>
                  Edited By
                </div>
                <div style={{ color: "white", fontWeight: 500, fontSize: "0.95rem" }}>
                  Elijah Adeyeye, Founder, Elitech Hub
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===== ARTICLE CONTENT & SIDEBAR ===== */}
      <div className={styles.articleBody}>
        <article className={styles.articleInner}>
          {post.content ? (
            <>
              <div
                className={styles.richContent}
                dangerouslySetInnerHTML={{ __html: contentFirstHalf }}
              />
              {contentSecondHalf && (
                <>
                  <WhatsAppArticleCTA message={whatsappMessage} source="blog_inline" />
                  <div
                    className={styles.richContent}
                    dangerouslySetInnerHTML={{ __html: contentMiddle ?? "" }}
                  />
                  {contentEnd && (
                    <>
                      <ChannelJoinBox source="blog_inline" />
                      <div
                        className={styles.richContent}
                        dangerouslySetInnerHTML={{ __html: contentEnd }}
                      />
                    </>
                  )}
                </>
              )}
              {!contentEnd && <ChannelJoinBox source="blog_end" />}
            </>
          ) : (
            <p className={styles.articleLead}>{post.excerpt}</p>
          )}

          <WhatsAppArticleCTA
            message={whatsappMessage}
            source="blog_end_article"
            kicker="Before you go"
            title="Have a question about this article?"
            text="Ask the Elitech Hub team directly on WhatsApp. We help beginners, career changers and IT professionals plan their next step."
            button="Ask us on WhatsApp"
          />

          <ArticleNextStep post={post} />

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className={styles.tagsSection}>
              <p className={styles.blockLabel}>Tags</p>
              <div className={styles.tagsList}>
                {post.tags.slice(0, 6).map((tag: string, i: number) => (
                  <span key={i} className={styles.tagPill}>{tag}</span>
                ))}
              </div>
            </div>
          )}

          <ArticleFeedback slug={slug} />

          {/* Share */}
          <div className={styles.shareSection}>
            <p className={styles.blockLabel}>Share this article</p>
            <div className={styles.shareButtons}>
              <a href={`https://wa.me/?text=${encodeURIComponent(post.title + " " + `https://www.elitechub.com/blog/${slug}`)}`} target="_blank" rel="noopener noreferrer" className={styles.shareBtn}>
                <IconWhatsappLogo size="1em" aria-hidden="true" /> WhatsApp
              </a>
              <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(`https://www.elitechub.com/blog/${slug}`)}`} target="_blank" rel="noopener noreferrer" className={styles.shareBtn}>
                <IconXLogo size="1em" aria-hidden="true" /> X (Twitter)
              </a>
              <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`https://www.elitechub.com/blog/${slug}`)}`} target="_blank" rel="noopener noreferrer" className={styles.shareBtn}>
                <IconLinkedinLogo size="1em" aria-hidden="true" /> LinkedIn
              </a>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`https://www.elitechub.com/blog/${slug}`)}`} target="_blank" rel="noopener noreferrer" className={styles.shareBtn}>
                <IconFacebookLogo size="1em" aria-hidden="true" /> Facebook
              </a>
              <a href="https://www.threads.net/@elitechhub" target="_blank" rel="noopener noreferrer" className={styles.shareBtn}>
                <IconThreadsLogo size="1em" aria-hidden="true" /> Threads
              </a>
              <a href="https://www.instagram.com/elitechhub" target="_blank" rel="noopener noreferrer" className={styles.shareBtn}>
                <IconInstagramLogo size="1em" aria-hidden="true" /> Instagram
              </a>
              <a href="https://www.tiktok.com/@elitechhub" target="_blank" rel="noopener noreferrer" className={styles.shareBtn}>
                <IconTiktokLogo size="1em" aria-hidden="true" /> TikTok
              </a>
            </div>
          </div>
        </article>

        {/* ===== STICKY SIDEBAR CTAs ===== */}
        <aside className={styles.sidebar}>
          <div className={styles.stickyWrapper}>
            <div className={styles.sidebarCard}>
              <Send className={styles.sidebarIcon} size={28} />
              <h3 className={styles.sidebarTitle}>Free Scam Alerts</h3>
              <p className={styles.sidebarText}>New scams going round in Nigeria, quick security tips and our newest guides, free on our channel.</p>
              <ChannelButtons source="blog_sidebar" />
            </div>

            {/* Conditionally render Web Dev or Cyber CTA based on category */}
            {post.category?.toLowerCase().includes('development') || post.category?.toLowerCase().includes('web') || post.category?.toLowerCase().includes('ai') ? (
              <>
                <div className={styles.sidebarCard}>
                  <Briefcase className={styles.sidebarIcon} size={28} />
                  <h3 className={styles.sidebarTitle}>Custom Web Development</h3>
                  <p className={styles.sidebarText}>Build secure, high-performing websites and web applications.</p>
                  <Link href="/services/web-development" className={styles.sidebarLink}>
                    View Services →
                  </Link>
                </div>
                <div className={styles.sidebarCard}>
                  <BookOpen className={styles.sidebarIcon} size={28} />
                  <h3 className={styles.sidebarTitle}>AI & Chatbot Solutions</h3>
                  <p className={styles.sidebarText}>Automate your business with custom agentic AI applications.</p>
                  <Link href="/services/ai-chatbots" className={styles.sidebarLink}>
                    Learn More →
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className={styles.sidebarCard}>
                  <GraduationCap className={styles.sidebarIcon} size={28} />
                  <h3 className={styles.sidebarTitle}>Master Cybersecurity</h3>
                  <p className={styles.sidebarText}>Enroll in our industry-recognized practical training programs.</p>
                  <Link href="/programs" className={styles.sidebarLink}>
                    Enroll Now →
                  </Link>
                </div>
                <div className={styles.sidebarCard}>
                  <BookOpen className={styles.sidebarIcon} size={28} />
                  <h3 className={styles.sidebarTitle}>Cybersecurity Research</h3>
                  <p className={styles.sidebarText}>Read our latest published papers and open-source threat intelligence.</p>
                  <Link href="/research" className={styles.sidebarLink}>
                    Read Research →
                  </Link>
                </div>
              </>
            )}

            <div className={styles.sidebarCard}>
              <Briefcase className={styles.sidebarIcon} size={28} />
              <h3 className={styles.sidebarTitle}>Elitech Portfolio</h3>
              <p className={styles.sidebarText}>See our success stories, corporate training, and VAPT services.</p>
              <Link href="/portfolio" className={styles.sidebarLink}>
                View Portfolio →
              </Link>
            </div>

            <div className={styles.sidebarCard}>
              <MessageCircle className={styles.sidebarIcon} size={28} />
              <h3 className={styles.sidebarTitle}>Need Expert Advice?</h3>
              <p className={styles.sidebarText}>Talk to our team about securing your business infrastructure.</p>
              <Link href="/contact" className={styles.sidebarLink}>
                Book Consultation →
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {/* ===== RELATED POSTS ===== */}
      {related && related.length > 0 && (
        <section className={styles.relatedSection}>
          <div className={styles.relatedInner}>
            <h2 className={styles.relatedTitle}>Keep reading</h2>
            <div className={styles.relatedGrid}>
              {related.map((r) => (
                <Link key={r.slug} href={`/blog/${r.slug}`} className={styles.relatedCard}>
                  {r.thumbnail && (
                    <div className={styles.relatedCardImage}>
                      <Image src={r.thumbnail} alt={r.title} fill style={{ objectFit: "cover" }} sizes="350px" />
                    </div>
                  )}
                  <div className={styles.relatedCardBody}>
                    <span className={styles.relatedCategory}>{r.category}</span>
                    <h3>{r.title}</h3>
                    <span className={styles.relatedDate}>{formatDate(r.published_at)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===== CTA ===== */}
      <section className={styles.ctaSection}>
        <h2>Ready to start your cybersecurity journey?</h2>
        <p>Live online classes, hands-on labs and a real person to ask when you get stuck.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", justifyContent: "center" }}>
          <Link href="/apply" className="premium-button">Apply Now →</Link>
          <WhatsAppLink message={whatsappMessage} source="blog_footer_cta" className="premium-button-outline">
            <IconWhatsappLogo size="1em" aria-hidden="true" /> Ask us on WhatsApp
          </WhatsAppLink>
        </div>
      </section>
    </PageLayout>
  );
}


