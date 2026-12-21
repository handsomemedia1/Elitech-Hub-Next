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
import { addMissingAlt, fixArticleLinks, sanitizeArticleHtml } from "@/lib/sanitize-article";
import { getPublishedOrDueFilter } from "@/lib/blog-visibility";
import { ArticleNextStep } from "./ArticleNextStep";
import { WhatsAppArticleCTA, WhatsAppLink } from "@/components/WhatsApp";
import { ChannelButtons, ChannelJoinBox } from "@/components/ChannelJoin";
import { blogWhatsAppMessage } from "@/lib/whatsapp";
import { ArrowLeft as IconArrowLeft, Clock as IconClock, Eye as IconEye, FacebookLogo as IconFacebookLogo, InstagramLogo as IconInstagramLogo, LinkedinLogo as IconLinkedinLogo, ThreadsLogo as IconThreadsLogo, TiktokLogo as IconTiktokLogo, WhatsappLogo as IconWhatsappLogo, XLogo as IconXLogo } from '@/components/icons';

export const revalidate = 60; // Revalidate every 60 seconds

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
      'Fake batteries, swapped RAM, HDDs sold as SSDs, "OLED" screens that aren\'t: 8 real laptop seller tricks in Nigeria and the 2-minute checks that expose them.',
  },
  "fake-laptop-batteries-in-nigeria": {
    seoTitle: "Fake Laptop Batteries in Nigeria: Is Replacing Worth It?",
    metaDescription:
      "A replacement battery that looked genuine had old cells inside. How fake laptop batteries work in Nigeria, how to check one, and when replacing is worth it.",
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
      "The gear I actually use alongside my laptop: USB 3.0+ flash drives, an external SSD, a USB Wi-Fi adapter and a Raspberry Pi. What each is for, and what to buy.",
  },
  "learning-tech-on-a-data-budget-in-nigeria": {
    seoTitle: "Learning Tech on a Data Budget in Nigeria (₦40k → ₦30k)",
    metaDescription:
      "I used about 120GB a month and spent ₦40,000+ on MTN and Airtel bundles, then moved to unlimited MTN FlyX for ₦30,000. How to cut data costs while learning.",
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
      "Entry-level cybersecurity jobs in Nigeria can pay as little as ₦80k–₦150k a month. Real entry, mid and senior salaries, which sector pays best, and the remote gap.",
  },
  "best-cybersecurity-certifications-for-beginners": {
    seoTitle: "Best Cybersecurity Certifications for Beginners (2026)",
    metaDescription:
      "Certifications didn't get me my jobs; projects and free learning did. Which beginner cybersecurity certifications are worth paying for, and what to do first.",
  },
  "how-to-land-a-remote-cybersecurity-job-from-nigeria": {
    seoTitle: "How to Land a Remote Cybersecurity Job From Nigeria",
    metaDescription:
      "Remote cybersecurity roles can pay $750–$1,000 a month at entry level, in stable dollars. Where to find them, how to stand out from Nigeria, how to get paid, and scams to avoid.",
  },
  "soc-analyst-roadmap-for-beginners": {
    seoTitle: "SOC Analyst Roadmap for Beginners (2026): Step by Step",
    metaDescription:
      "A step-by-step SOC analyst roadmap: the networking, Windows and log skills, SIEM tools like Splunk and Wazuh, free labs, certifications and how to land a first SOC role.",
  },
  "entry-level-cybersecurity-interview-questions": {
    seoTitle: "20 Entry-Level Cybersecurity Interview Questions + Answers",
    metaDescription:
      "20 entry-level cybersecurity interview questions with sample answers, from the CIA triad to \"investigate this alert\", plus the mistakes that quietly cost candidates the job.",
  },
  "tryhackme-vs-hack-the-box-for-beginners": {
    seoTitle: "TryHackMe vs Hack The Box: Which Should Beginners Start With?",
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
    const { data: post } = await supabase
      .from("blog_posts")
      .select("title, excerpt, thumbnail, category, author, published_at, created_at, updated_at, tags, writer_id")
      .in("slug", [slug, previousSlug(slug)].filter((x): x is string => !!x))
      .or(getPublishedOrDueFilter())
      .limit(1)
      .maybeSingle();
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
      title: metaTitle.length > 48 ? { absolute: metaTitle } : metaTitle,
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

  if (!post || error) {
    notFound();
  }
  post.title = rollYear(post.title, slug);
  post.excerpt = rollYear(post.excerpt, slug);

  // Related posts: same category first, topped up with the latest articles.
  // Categories are inconsistent (e.g. "Cybersecurity, News"), so an exact
  // category match alone often returned nothing and left readers at a dead end.
  const RELATED_FIELDS = "id, title, slug, thumbnail, category, published_at, word_count";
  const { data: sameCategory } = await supabase
    .from("blog_posts")
    .select(RELATED_FIELDS)
    .or(visibilityFilter)
    .eq("category", post.category)
    .neq("slug", post.slug)
    .limit(3);
  let related = sameCategory || [];
  if (related.length < 3) {
    const { data: latest } = await supabase
      .from("blog_posts")
      .select(RELATED_FIELDS)
      .or(visibilityFilter)
      .neq("slug", post.slug)
      .order("published_at", { ascending: false })
      .limit(6);
    const seen = new Set(related.map((r) => r.slug));
    related = [...related, ...(latest || []).filter((r) => !seen.has(r.slug))].slice(0, 3);
  }

  // Display logic below still uses writerData; schema authorship uses resolveAuthor.
  const writerData = (await getPublicWriter(post.writer_id)) as any;
  const isPublicWriter = writerData?.is_public === true && writerData?.status === "approved" && writerData?.slug;
  const author = resolveAuthor(post.author, writerData);
  const { data: livePosts } = await supabase
    .from("blog_posts")
    .select("slug")
    .or(visibilityFilter)
    .limit(1000);
  const liveSlugs = new Set((livePosts || []).map((p) => p.slug as string));
  const cleanContent = addMissingAlt(
    fixArticleLinks(sanitizeArticleHtml(post.content), liveSlugs),
    post.title,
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
                      <img src={writerData.avatar_url} alt={writerData.display_name || writerData.name || post.author} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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
                      <img src={writerData.avatar_url} alt={writerData.display_name || writerData.name || post.author} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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
                    <img src="/assets/images/elijah-adeyeye.webp" alt="Elijah Adeyeye" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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
              <h4>Tags</h4>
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
            <h4>Share this article</h4>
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
        <p>Join 300+ students who have already transformed their careers with Elitech Hub.</p>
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


