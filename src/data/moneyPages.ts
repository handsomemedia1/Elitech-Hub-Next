/**
 * Content for the "money pages": one page for one service or course.
 * Prices here must match /services/web-development and public/llms.txt.
 * Every page needs its own real content. Don't copy one and swap the city or service name.
 */

export type MoneySection =
  | { kind: 'cards'; title: string; intro?: string; items: { title: string; text: string }[] }
  | { kind: 'table'; title: string; intro?: string; head: string[]; rows: string[][]; note?: string }
  | { kind: 'steps'; title: string; intro?: string; items: { title: string; text: string }[] }
  | { kind: 'lists'; panels: { title: string; items: string[]; note?: string }[] }
  | { kind: 'work'; title: string; intro?: string; items: { name: string; type: string; image: string; url: string }[] }
  | { kind: 'courses'; title: string; intro?: string };

export type MoneyPageData = {
  path: string;
  crumb: string;
  parent: { name: string; path: string };
  /** 60 characters or fewer. " | Elitech Hub" is added only where it fits. */
  title: string;
  description: string;
  badge: string;
  h1: string;
  intro: string;
  facts: string[];
  /** Shows the next start date of the 6-week and 8-week classes. */
  showStartDate?: boolean;
  /** Shows who teaches the course. */
  showTeacher?: boolean;
  /** What happens after they message us. Answers the last worry before contact. */
  next: string[];
  /** The second button. The first is always WhatsApp. */
  action: { label: string; href: string };
  whatsapp: string;
  sections: MoneySection[];
  closing: { title: string; text: string };
  faqs: { q: string; a: string }[];
  articles: { slug: string; title: string }[];
  related: { href: string; label: string }[];
  schema:
    | { type: 'Service'; serviceType: string; area: string; /** Leave out when every job is quoted. */ price?: string }
    | { type: 'Course'; name: string; price: string; url: string };
};

const SERVICES = { name: 'Services', path: '/services' };
const PROGRAMS = { name: 'Programs', path: '/programs' };

const ethicalHacking: MoneyPageData = {
  path: '/programs/ethical-hacking',
  crumb: 'Ethical Hacking',
  parent: PROGRAMS,
  title: 'Ethical Hacking Course in Nigeria: Topics, Fee and Lab',
  description:
    'Our ethical hacking course in Nigeria is weeks 5 to 8 of a live 16-week programme. See the topics, the legal practice lab and the full ₦350,000 fee.',
  badge: 'Taught in our 16-Week Professional Cybersecurity Programme',
  h1: 'Ethical Hacking Course in Nigeria',
  intro:
    'Ethical hacking is one of the four parts of our 16-week programme. You learn how systems work, attack them legally in a lab, defend them, and finish with an internship. So you leave with more than hacking tools.',
  showTeacher: true,
  facts: ['₦350,000, in 2 payments at most', '12 weeks of live classes', '4 weeks of unpaid internship experience', 'No IT degree needed'],
  next: [
    'Tell us your level, your work hours and what you want to do.',
    'We tell you which course fits, or if you should wait.',
    'If you agree, you apply, pay and join the class group.',
  ],
  action: { label: 'Apply for the 16-Week Programme', href: '/apply?program=professional' },
  whatsapp: 'Hi Elitech Hub, I want to learn ethical hacking. I have a question about the 16-week programme:',
  sections: [
    {
      kind: 'steps',
      title: 'What you learn in the 16 weeks',
      intro: 'We do not run a separate ethical hacking course. You cannot test a network you do not understand, so the hacking part starts in week 5 and the defence part follows it.',
      items: [
        { title: 'Weeks 1 to 4: foundations', text: 'How networks work, Linux and Windows security, the command line and security ethics.' },
        { title: 'Weeks 5 to 8: ethical hacking', text: 'Reconnaissance, network and web app weaknesses, Metasploit, wireless attacks and social engineering, all inside a practice lab.' },
        { title: 'Weeks 9 to 12: defending systems', text: 'Intrusion detection, SIEM basics, incident response and malware analysis. This is the daily work of many security teams.' },
        { title: 'Weeks 13 to 16: internship and projects', text: 'Unpaid internship experience on a task from a partner company, your final projects and CV preparation.' },
      ],
    },
    {
      kind: 'lists',
      panels: [
        {
          title: 'What makes hacking "ethical"',
          items: [
            'You have written permission from the owner.',
            'You test only what the permission covers.',
            'You report what you find and explain how to fix it.',
            'You never keep or share private data you saw.',
          ],
          note: "Without permission, it can be a crime, even if you meant well. Nigeria's Cybercrimes Act covers unlawful access to computers.",
        },
        {
          title: 'This programme is not for you if',
          items: [
            "You want to enter somebody's phone, WhatsApp or bank account.",
            'You want a guaranteed job at the end.',
            'You only want recorded videos. Our classes are live.',
            'You cannot give it regular time every week for 16 weeks.',
          ],
          note: 'Not sure hacking is your path? Our 6-week beginner course is a cheaper way to find out.',
        },
      ],
    },
    {
      kind: 'table',
      title: 'Fee, time and what you need',
      head: ['What', 'Details'],
      rows: [
        ['Course fee', '₦350,000 for the full 16 weeks, in a maximum of 2 payments'],
        ['Classes', 'Live and online, 3 times a week. Your class votes on the days and times'],
        ['If you miss a class', 'Classes are recorded so you can catch up'],
        ['Laptop', '16GB of RAM is best because you will run a virtual lab. You can start with 8GB'],
        ['Before you start', 'You only need to be comfortable using a computer'],
        ['Certification', 'Preparation for CEH and CompTIA Security+. You register and pay for those exams separately'],
      ],
      note: 'Payments are non-refundable, so ask us everything before you pay.',
    },
  ],
  closing: {
    title: 'Check us before you pay',
    text: 'Read what people say about us, see how our certificates are verified, and look at who will teach you. If it feels right, send us a message and tell us your level.',
  },
  faqs: [
    { q: 'Is ethical hacking legal in Nigeria?', a: "Yes, when the owner of the system gives you permission. Testing a system without permission can be an offence under Nigeria's Cybercrimes Act." },
    { q: 'Can a complete beginner learn ethical hacking?', a: 'Yes. The first 4 weeks cover networking, Linux and the command line. If you want to test your interest first, our 6-week beginner course costs ₦100,000.' },
    { q: 'Is this only an ethical hacking course?', a: 'No. The course is called the 16-Week Professional Cybersecurity Programme. Ethical hacking is weeks 5 to 8. You also learn networking, Linux, defence, incident response and malware analysis, then do the internship.' },
    { q: 'How much does it cost to learn ethical hacking with you?', a: '₦350,000 for the whole 16-week programme, in a maximum of 2 payments. We do not sell the ethical hacking weeks on their own.' },
    { q: 'Do I get a CEH certificate?', a: 'No. You get an Elitech Hub certificate that anyone can verify on our website. We prepare you for CEH, but you register for that exam and pay for it separately.' },
    { q: 'Do I need to know programming?', a: 'Not at the start. You learn shell scripting during the course. Reading a little Python helps later.' },
    { q: 'Will I get a job after the course?', a: 'We cannot promise that. You finish with projects and internship experience to show, and we help you prepare your CV and practise for interviews.' },
  ],
  articles: [
    { slug: 'nmap-for-beginners', title: 'Nmap for beginners: map your home network legally' },
    { slug: 'how-to-install-kali-linux-in-virtualbox', title: 'How to install Kali Linux in VirtualBox' },
    { slug: 'tryhackme-vs-hack-the-box-for-beginners', title: 'TryHackMe or Hack The Box: which first?' },
    { slug: 'best-cybersecurity-certifications-for-beginners', title: 'The best certifications for beginners' },
  ],
  related: [
    { href: '/programs/professional', label: 'See the full 16-week programme' },
    { href: '/ai-training', label: 'Start with the 6-week beginner course' },
    { href: '/services/penetration-testing', label: 'Need your own business tested?' },
  ],
  schema: { type: 'Course', name: '16-Week Professional Cybersecurity Programme', price: '350000', url: '/apply?program=professional' },
};

const lagos: MoneyPageData = {
  path: '/cybersecurity-training/lagos',
  crumb: 'Cybersecurity Training in Lagos',
  parent: PROGRAMS,
  title: 'Cybersecurity Training in Lagos: Live Classes From ₦100,000',
  description:
    'Cybersecurity training in Lagos without crossing the city for class. Live online lessons from ₦100,000, with labs and mentoring. Tell us your work hours first.',
  badge: 'Live online classes for people in Lagos',
  h1: 'Cybersecurity Training in Lagos',
  intro:
    'You close from work in the evening, and the training centre is on the other side of the city. That is why our classes are live and online. Join from Ikeja, Lekki, Ikorodu or Badagry, ask your questions and skip the traffic.',
  facts: ['Fees from ₦100,000', 'Your class chooses the days', 'Recorded if you miss one'],
  showStartDate: true,
  showTeacher: true,
  next: [
    'Tell us your level, your work hours and what you want to do.',
    'We tell you which course fits, or if you should wait.',
    'If you agree, you apply, pay and join the class group.',
  ],
  action: { label: 'Apply for a Course', href: '/apply' },
  whatsapp: 'Hi Elitech Hub, I live in Lagos and I want to learn cybersecurity. My work schedule is:',
  sections: [
    {
      kind: 'lists',
      panels: [
        {
          title: 'First, the honest part',
          items: [
            'We do not have a classroom in Lagos. We are based in Ibadan.',
            'Every class for individuals is live and online.',
            'You get the same teaching, labs and mentoring as every other student.',
            'For companies, we can come to your Lagos office to train your staff.',
          ],
          note: 'If you only learn well in a room with other people, a physical centre may suit you better.',
        },
        {
          title: 'Made for people who work',
          items: [
            'About 80% of the people we have taught had jobs while they learned.',
            'Students vote on the class days, and many classes choose weekends.',
            'Some shift workers have joined class during their breaks.',
            'Classes are recorded for the day you get stuck on the road.',
          ],
          note: 'Come live when you can. That is when you can ask questions.',
        },
      ],
    },
    { kind: 'courses', title: 'Which course should you join?', intro: 'All three include labs, one-to-one mentoring during the course and unpaid internship experience.' },
    {
      kind: 'table',
      title: 'A study week that fits around a Lagos job',
      intro: 'Plan for about 4 to 5 hours a week outside class. Here is one way to find them.',
      head: ['When', 'What to do', 'Time'],
      rows: [
        ['Monday to Thursday', 'Your notes, a short video or one command', '30 minutes a day'],
        ['Friday', 'Rest', 'None'],
        ['Saturday or Sunday', 'Join the live class and ask your questions', 'Class time'],
        ['One weekend block', 'Practise what the class covered on your laptop', '3 hours'],
      ],
      note: 'Your class may choose other days, so move the blocks around your own shifts.',
    },
    {
      kind: 'cards',
      title: 'What to prepare before your first class',
      items: [
        { title: 'A laptop that can run a lab', text: 'A UK-used laptop that is good enough costs about ₦300,000 to ₦400,000. If you are buying from a market, learn the seller tricks first.' },
        { title: 'Data for live classes', text: 'Plan for ₦30,000 to ₦50,000 a month. Before you pay for an unlimited plan, check that it covers your exact address.' },
        { title: 'A power plan', text: 'Charge your laptop, phone and router power bank before class, so that a power cut does not end your lesson.' },
      ],
    },
  ],
  closing: {
    title: 'Tell us your schedule, and we will tell you if it fits',
    text: 'Send us your work hours and why you want to learn. If this is not a good month for you, we will say so before you pay.',
  },
  faqs: [
    { q: 'Where can I learn cybersecurity in Lagos?', a: 'You can join our live online classes from any part of Lagos. We do not have a physical classroom there. If you prefer a classroom, ask any centre who teaches, what you will practise and what you will have built by the end.' },
    { q: 'How much is cybersecurity training in Lagos?', a: 'Our fees are the same everywhere: ₦100,000 for 6 weeks, ₦200,000 for 8 weeks and ₦350,000 for 16 weeks. You will also need a laptop and data.' },
    { q: 'Do you have weekend classes?', a: 'Many of our classes choose weekends, but the days are not fixed. Each class votes on the times that suit everyone.' },
    { q: 'Can you train our staff at our Lagos office?', a: 'Yes. We deliver corporate training on-site or online. The price depends on your team and what you need, so ask for a quote.' },
    { q: 'What certificate will I get?', a: 'You get an Elitech Hub certificate that anyone can check on our website. It is not a university degree or an exam certificate such as CompTIA Security+.' },
  ],
  articles: [
    { slug: 'learn-cybersecurity-on-weekends', title: 'Can you learn cybersecurity on weekends with a full-time job?' },
    { slug: 'laptop-seller-tricks-in-nigeria', title: '8 laptop seller tricks, and how to catch them' },
    { slug: 'cost-of-learning-cybersecurity-in-nigeria', title: 'What it really costs to learn cybersecurity' },
    { slug: 'how-to-choose-a-cybersecurity-training-in-nigeria', title: '10 questions to ask before you pay for training' },
  ],
  related: [
    { href: '/programs', label: 'Compare all our courses' },
    { href: '/programs/corporate-training', label: 'Training for companies in Lagos' },
    { href: '/coaching', label: 'One-to-one mentorship' },
  ],
  schema: { type: 'Service', serviceType: 'Online cybersecurity training', area: 'Lagos', price: '100000' },
};

const abuja: MoneyPageData = {
  path: '/cybersecurity-training/abuja',
  crumb: 'Cybersecurity Training in Abuja',
  parent: PROGRAMS,
  title: 'Cybersecurity Training in Abuja: 3 Live Courses and Prices',
  description:
    'See every price for cybersecurity training in Abuja before you call. Live online courses for ₦100,000, ₦200,000 or ₦350,000. Ask us which one fits your job.',
  badge: 'Live online classes for people in Abuja',
  h1: 'Cybersecurity Training in Abuja',
  intro:
    'If you want to know the price first, here it is: ₦100,000 for 6 weeks, ₦200,000 for 8 weeks or ₦350,000 for 16 weeks. Classes are live and online, so you can join from Garki, Kubwa, Lugbe or Gwagwalada.',
  facts: ['Every price shown', 'Live classes, also recorded', 'Two courses start from the basics'],
  showStartDate: true,
  showTeacher: true,
  next: [
    'Tell us your level, your work hours and what you want to do.',
    'We tell you which course fits, or if you should wait.',
    'If you agree, you apply, pay and join the class group.',
  ],
  action: { label: 'Apply for a Course', href: '/apply' },
  whatsapp: 'Hi Elitech Hub, I live in Abuja and I want to learn cybersecurity. My current work is:',
  sections: [
    { kind: 'courses', title: 'What each price gives you', intro: 'You pay the same fee as students in every other city.' },
    {
      kind: 'table',
      title: 'What you will spend apart from the course',
      intro: 'The course fee is not the only cost, so plan for these too.',
      head: ['Item', 'What to expect', 'Can you avoid it?'],
      rows: [
        ['Laptop', '₦300,000 to ₦400,000 for a good UK-used one', 'Yes, if yours has at least 8GB of RAM. 16GB is better'],
        ['Data', '₦30,000 to ₦50,000 a month', 'No, but compare it with an unlimited plan'],
        ['Transport', '₦0', 'You learn at home'],
        ['International exam', 'A few hundred dollars and up', 'Yes. You do not need it to start'],
      ],
      note: 'We checked these prices in December 2026. They can change.',
    },
    {
      kind: 'cards',
      title: 'Your present job may already help you',
      intro: 'Security work is not only for technical people. If you work with records, policies or audits, you are not starting from zero.',
      items: [
        { title: 'Civil service, audit and records', text: 'You already understand approvals, evidence and following a process. That is close to governance and compliance work.' },
        { title: 'Law and policy', text: 'Organisations need people who can read the data protection law and explain it. Learning the technical basics helps you do that better.' },
        { title: 'NGOs and project teams', text: 'You may handle donor and personal records. Learning to protect them is useful in the job you have now.' },
        { title: 'IT support', text: 'You already solve user problems. Networking, Linux and log analysis can move you towards security operations.' },
      ],
    },
    {
      kind: 'lists',
      panels: [
        {
          title: 'Do we have a training centre in Abuja?',
          items: [
            'No. We are based in Ibadan, and classes for individuals are online.',
            'For companies, public offices and NGOs, we can train your team on-site in Abuja.',
            'You can ask us questions on WhatsApp before you pay.',
          ],
          note: 'Our company registration number is RC 8693883, so you can check us first.',
        },
        {
          title: 'Check any training provider in 5 minutes',
          items: [
            'Is the full price written down?',
            'Who will teach you, and can you read about them?',
            'Is the class live or recorded?',
            'What will you have built by the end?',
            'What is the refund rule? Ours: payments are non-refundable.',
          ],
        },
      ],
    },
  ],
  closing: {
    title: 'Not sure which course is for you?',
    text: 'Tell us your present job and what you want to do next. We will point you to one course, or tell you to wait and use free lessons first.',
  },
  faqs: [
    { q: 'How much is cybersecurity training in Abuja?', a: 'With us, it is ₦100,000 for the 6-week beginner course, ₦200,000 for the 8-week AI security course and ₦350,000 for the 16-week programme. The 16-week fee can be paid in a maximum of 2 payments.' },
    { q: 'Where can I learn cybersecurity in Abuja?', a: 'You can join our live classes online from anywhere in the FCT. We do not have a classroom in Abuja, but we can come to your organisation for staff training.' },
    { q: 'Can I learn cybersecurity without an IT background?', a: 'Yes. The 6-week and 16-week courses start from the basics. Your background can also help, especially in law, audit, records or compliance.' },
    { q: 'Can my organisation pay for a team?', a: 'Yes. Ask us for a corporate training quote. We can deliver it on-site in Abuja or online, and shape the topics around your work.' },
    { q: 'Do you promise a job after the training?', a: 'No. You get practical work and unpaid internship experience, but nobody can honestly guarantee you a job.' },
  ],
  articles: [
    { slug: 'which-cybersecurity-career-should-you-choose-based-on-your-background', title: 'Which cybersecurity career fits your background?' },
    { slug: 'can-you-get-a-cybersecurity-job-with-an-unrelated-degree', title: 'Moving into cybersecurity with an unrelated degree' },
    { slug: '6-vs-8-vs-16-week-cybersecurity-course', title: '6, 8 or 16 weeks: which course should you take?' },
    { slug: 'ndpa-compliance-guide-for-small-businesses', title: "Nigeria's data protection law in plain English" },
  ],
  related: [
    { href: '/programs', label: 'Compare all our courses' },
    { href: '/programs/corporate-training', label: 'Training for organisations in Abuja' },
    { href: '/consultation', label: 'Book a career consultation' },
  ],
  schema: { type: 'Service', serviceType: 'Online cybersecurity training', area: 'Abuja', price: '100000' },
};

const businessWebsite: MoneyPageData = {
  path: '/services/business-website',
  crumb: 'Business Website Design',
  parent: SERVICES,
  title: 'Business Website Design in Nigeria, From ₦250,000',
  description:
    "Business website design from ₦250,000, usually ready in 2 to 4 weeks. See websites we've built and when a free one is enough. Send us your idea for a price.",
  badge: 'We build it for you',
  h1: 'Business Website Design in Nigeria',
  intro:
    'A customer hears about you and searches your name. What do they find? We design and build a website that answers their questions, works well on a phone and sends them to your WhatsApp.',
  facts: ['From ₦250,000', 'Usually ready in 2 to 4 weeks', 'Built by a cybersecurity team'],
  next: [
    'Tell us what you sell and who buys it.',
    'We send two prices: one to build it and one to run it for a year.',
    'You approve the design before we build the full website.',
  ],
  action: { label: 'See Our Work', href: '/portfolio' },
  whatsapp: 'Hi Elitech Hub, I need a website for my business. What we do:',
  sections: [
    {
      kind: 'table',
      title: 'Which website does your business need?',
      head: ['Price', 'What you get', 'Good for'],
      rows: [
        ['₦250,000', 'One page, designed for you, mobile-friendly and secured', 'A new business, an event or one service'],
        ['₦350,000', 'One dynamic page with basic interactive parts', 'A business that wants more than a plain page'],
        ['₦400,000', '1 to 3 pages, WhatsApp connection and on-page SEO', 'Most small businesses'],
        ['₦700,000', 'A website with a database, logins and full SEO', 'A business that takes bookings or keeps records'],
      ],
      note: 'You also pay for a domain and hosting every year. For a small website, that was about ₦30,000 to ₦115,000 when we checked in December 2026.',
    },
    {
      kind: 'lists',
      panels: [
        {
          title: 'Use a website builder yourself if',
          items: [
            'You are still testing the business idea.',
            'You have more time than money.',
            'You need one simple page this week.',
            'You are happy to update and fix it yourself.',
          ],
          note: 'We mean it. Do not spend your stock money on a website.',
        },
        {
          title: 'Let us build it if',
          items: [
            'Customers already ask for your website.',
            'You tried a builder and it still looks unfinished.',
            'You collect customer details and must protect them.',
            'You want someone to call when something breaks.',
          ],
          note: 'We fix faults in what we built for 1 year after launch.',
        },
      ],
    },
    {
      kind: 'work',
      title: 'Business websites we have built',
      intro: 'The website you are reading was built by us too.',
      items: [
        { name: 'Primero Solutions', type: 'Company website', image: 'primero', url: 'https://primerosolutionsllc.com/' },
        { name: "Mama DD's", type: 'Restaurant website', image: 'mamadd', url: 'https://mamadd.com/' },
      ],
    },
    {
      kind: 'steps',
      title: 'How it works',
      items: [
        { title: 'You tell us about the business', text: 'What you sell, who buys it, and what you want visitors to do.' },
        { title: 'You get two prices', text: 'One to build the website, and one to run it for a year. Then the renewal message will not surprise you.' },
        { title: 'You approve the design', text: 'We show you the look before we build the full website.' },
        { title: 'We build, test and launch', text: 'We test it on a phone, check the security and put it online.' },
      ],
    },
  ],
  closing: {
    title: 'Send us your business name and what you sell',
    text: 'We will tell you which price fits, or if a free page is enough for now.',
  },
  faqs: [
    { q: 'How much does a business website cost in Nigeria?', a: 'With us, one page starts at ₦250,000, a website of up to 3 pages is ₦400,000, and a website with a database starts at ₦700,000. Domain and hosting are paid every year.' },
    { q: 'What if something breaks after launch?', a: 'For 1 year after launch, we fix faults in what we built. Monthly maintenance is separate: it covers updates, backups, security checks and small changes.' },
    { q: 'Who buys the domain?', a: 'It is your choice. We can buy and manage it for you, which is usually easier. If you want to own it yourself, that is fine too. Just be available when we need a login code or an approval from you.' },
    { q: 'How long does it take?', a: 'A standard business website usually takes 2 to 4 weeks. Sending your text, logo and photos early makes it faster.' },
    { q: 'Will my website appear on Google?', a: 'We build with good SEO basics, so Google can read and understand it. Nobody can honestly promise you first place, because that also depends on your content and competitors.' },
    { q: 'Can you redesign my old website?', a: 'Yes. If you can give us the full source code and access, we can rebuild it. We move it to hosting we manage and remove every old login. If you do not have the code, we build a new one from scratch.' },
    { q: 'Can you fix a website someone else built?', a: 'We do not patch websites we did not build. We can check yours and give you a report of what is wrong. If it was hacked, something harmful may still be hidden inside, so a quick fix can fail the next day. A clean rebuild is safer.' },
  ],
  articles: [
    { slug: 'how-much-does-a-business-website-cost-in-nigeria', title: 'What a business website costs in Nigeria' },
    { slug: 'what-type-of-website-does-my-business-need', title: 'What type of website does your business need?' },
    { slug: 'cost-of-owning-a-website-in-nigeria', title: 'What you pay every year after it goes live' },
    { slug: 'how-to-secure-your-business-website', title: 'How to secure your business website' },
  ],
  related: [
    { href: '/services/online-store', label: 'Selling products? See online stores' },
    { href: '/services/website-maintenance', label: 'Website maintenance prices' },
    { href: '/services/web-development', label: 'All website services' },
  ],
  schema: { type: 'Service', serviceType: 'Business website design', area: 'Nigeria', price: '250000' },
};

const onlineStore: MoneyPageData = {
  path: '/services/online-store',
  crumb: 'Online Store Design',
  parent: SERVICES,
  title: 'Ecommerce Website Design in Nigeria, From ₦1.2 Million',
  description:
    'A custom store with cart, Paystack or Flutterwave checkout, stock and staff accounts, from ₦1.2 million. See if a cheaper app is enough. Then ask for a price.',
  badge: 'Custom online stores',
  h1: 'Ecommerce Website Design in Nigeria',
  intro:
    'When you answer "how much?" all day and still lose orders in your chats, you may be ready for your own store. We build one that shows your products, takes payment and tracks your stock.',
  facts: ['From ₦1,200,000', 'Paystack or Flutterwave checkout', 'Stock and staff accounts'],
  next: [
    'Tell us what you sell and how many orders you get.',
    'We say honestly if you need a store now or a cheaper app.',
    'If you need one, you get a price before any work starts.',
  ],
  action: { label: 'See Our Work', href: '/portfolio' },
  whatsapp: 'Hi Elitech Hub, I want an online store. What I sell, how many products I have and my orders in a month:',
  sections: [
    {
      kind: 'table',
      title: 'Do you need a custom store yet?',
      head: ['Where you are', 'What we suggest', 'Cost'],
      rows: [
        ['You are still testing if people want your product', 'WhatsApp and social media', 'Free, plus adverts'],
        ['You get regular orders, but not many', 'A store app you subscribe to', 'About ₦5,000 to ₦10,000 a month'],
        ['You have steady sales, staff or special needs', 'Your own online store', 'From ₦1,200,000 with us'],
      ],
      note: 'We checked store app prices in December 2026. If the smaller option is enough for you, we will tell you.',
    },
    {
      kind: 'cards',
      title: 'What is inside your store',
      items: [
        { title: 'Products and cart', text: 'Photos, sizes, colours and prices, with a cart that works well on a phone.' },
        { title: 'Real payment checks', text: 'The store confirms payment with Paystack or Flutterwave directly. A screenshot is not proof of payment.' },
        { title: 'Orders and stock', text: 'See what was paid for, what to deliver and what is running low.' },
        { title: 'Staff accounts', text: 'The person who packs orders does not need to see your total sales. Everyone sees only what they need.' },
      ],
    },
    {
      kind: 'lists',
      panels: [
        {
          title: 'What increases the price',
          items: [
            'Many products with sizes, colours and other options',
            'Delivery fees that change by state or weight',
            'Selling in more than one currency',
            'Several staff accounts with different permissions',
            'Connecting to your accounting or stock software',
          ],
        },
        {
          title: 'What you will pay after launch',
          items: [
            'Paystack takes 1.5% plus ₦100 for local payments, up to ₦2,000. The ₦100 is removed for sales below ₦2,500.',
            'Domain and hosting, every year.',
            'Maintenance, if you want it, from ₦200,000 a month for a store.',
          ],
          note: 'We checked Paystack fees in December 2026. Confirm them before you set your prices.',
        },
      ],
    },
    {
      kind: 'work',
      title: 'See an ordering website we built',
      intro: "Mama DD's sells African food, with a menu and an ordering system.",
      items: [{ name: "Mama DD's", type: 'Food ordering website', image: 'mamadd', url: 'https://mamadd.com/' }],
    },
  ],
  closing: {
    title: 'Send us four things for a price',
    text: 'What you sell, how many products you have, how you deliver, and how many orders you get in a month. With that, we can tell you if you need a store now.',
  },
  faqs: [
    { q: 'How much does an ecommerce website cost in Nigeria?', a: 'A custom online store starts at ₦1,200,000 with us. The final price depends on your products and features. Store apps cost less, at about ₦5,000 to ₦10,000 a month when we checked in December 2026.' },
    { q: 'What if something breaks after launch?', a: 'For 1 year after launch, we fix faults in what we built. Monthly maintenance is separate: it covers updates, backups, security checks and small changes.' },
    { q: 'How long does it take to build an online store?', a: 'Bigger projects with a database can take 6 to 12 weeks. It depends on your features and how quickly you send products and photos.' },
    { q: 'How will customers pay?', a: 'Through Paystack or Flutterwave. The payment choices your customers see depend on your account with that company.' },
    { q: 'Can I add products myself?', a: 'Yes. You can manage products, prices and stock, and give staff only the permissions they need.' },
    { q: 'How do you protect customer details?', a: 'We set permissions on the database, check prices on the server and test the store before launch, because it holds names, phone numbers and addresses.' },
  ],
  articles: [
    { slug: 'ecommerce-website-price-in-nigeria', title: 'What an online store really costs in Nigeria' },
    { slug: 'how-to-spot-a-fake-bank-alert-in-nigeria', title: 'How to spot a fake bank alert' },
    { slug: 'how-to-secure-your-business-website', title: 'How to secure your business website' },
  ],
  related: [
    { href: '/services/business-website', label: 'Only need a business website?' },
    { href: '/services/custom-scripts', label: 'Automate your reports and daily tasks' },
    { href: '/services/web-development', label: 'All website services' },
  ],
  schema: { type: 'Service', serviceType: 'Ecommerce website design', area: 'Nigeria', price: '1200000' },
};

const schoolWebsite: MoneyPageData = {
  path: '/services/school-website',
  crumb: 'School Website and Portal',
  parent: SERVICES,
  title: 'School Website Design in Nigeria, From ₦250,000',
  description:
    'School websites from ₦250,000 and custom portals from ₦800,000. See which one your school needs, or when to rent software. Tell us your number of pupils.',
  badge: 'For school owners and administrators',
  h1: 'School Website and Portal Design in Nigeria',
  intro:
    'A parent should be able to find your address, admission steps and official payment details without calling three people. We build school websites, and custom portals for schools that need results and records behind a login.',
  facts: ['Websites from ₦250,000', 'Custom portals from ₦800,000', 'Built by a cybersecurity team'],
  next: [
    'Tell us your number of pupils and what you need online.',
    'We tell you which option fits: website, portal or rented software.',
    'If we build it, you get a price before any work starts.',
  ],
  action: { label: 'Ask for a Quote', href: '/contact' },
  whatsapp: 'Hi Elitech Hub, I am asking for a school. Our number of pupils and what we need:',
  sections: [
    {
      kind: 'table',
      title: 'Website, custom portal or school software?',
      intro: 'Many schools ask for a portal when a website is enough. This table helps you choose.',
      head: ['Option', 'What it does', 'Cost'],
      rows: [
        ['One-page school website', 'Contacts, admission details, photos and a WhatsApp button', 'From ₦250,000'],
        ['Website of up to 3 pages', 'More space, with on-page SEO to help parents find you', '₦400,000'],
        ['Website with a custom portal', 'Logins, results, records and an admin dashboard', 'From ₦800,000'],
        ['School software you rent', 'Ready-made results, fees and attendance', 'About ₦90,000 to ₦115,000 a term for 300 pupils'],
      ],
      note: 'We checked school software prices in December 2026. We do not sell those plans.',
    },
    {
      kind: 'lists',
      panels: [
        {
          title: 'Rent school software if',
          items: ['You want results and fees working next term.', 'Your grading system is common.', 'You run a small school with one branch.'],
          note: 'For many small schools, a good website plus rented software is the sensible choice.',
        },
        {
          title: 'Build your own portal if',
          items: ['You have several branches.', 'Ready-made software cannot follow the way you work.', 'You have a good reason to keep everything under your own control.'],
          note: 'Remember maintenance, which starts at ₦200,000 a month for a custom portal.',
        },
      ],
    },
    {
      kind: 'cards',
      title: "How a portal should protect your pupils' records",
      intro: "It holds children's names, addresses and results, and their parents' phone numbers. Expect these four things from us, or from anyone else you hire.",
      items: [
        { title: 'Parents see only their own child', text: "Changing a number in the link must never open another child's result." },
        { title: 'Teachers see only their classes', text: "A class teacher does not need the whole school's records." },
        { title: 'Admin accounts have two-step login', text: 'Especially for the people who can change results or fees.' },
        { title: 'Your records can leave with you', text: 'You know where the backups are, and you can take your data if you change provider.' },
      ],
    },
    {
      kind: 'steps',
      title: 'What to prepare before we start',
      items: [
        { title: 'Your admission steps', text: 'Classes, dates, requirements and who to call.' },
        { title: 'Your official account name', text: 'Show it clearly, with a warning not to pay anybody else. It helps to protect parents from admission scams.' },
        { title: 'Real photos, with permission', text: "Get parents' permission before you publish a child's photo or name." },
        { title: 'One person to update it', text: "Choose a staff member, and keep the domain in the school's name." },
      ],
    },
  ],
  closing: {
    title: 'Tell us your number of pupils and what you need online',
    text: 'We will tell you whether to start with a website, build a portal or rent software. The right answer may be the cheaper one.',
  },
  faqs: [
    { q: 'How much does a school website cost in Nigeria?', a: 'With us, a one-page school website starts at ₦250,000, and a website of up to 3 pages is ₦400,000. A website with a custom portal starts at ₦800,000.' },
    { q: 'What if something breaks after launch?', a: 'For 1 year after launch, we fix faults in what we built. Monthly maintenance is separate: it covers updates, backups, security checks and small changes.' },
    { q: 'What is the difference between a school website and a school portal?', a: 'A website is for everybody: contacts, classes and admission details. A portal is for people with a login: results, records and attendance.' },
    { q: 'How long does it take?', a: 'A standard website usually takes 2 to 4 weeks. A custom portal can take 6 to 12 weeks.' },
    { q: 'Can our school use a .sch.ng address?', a: "Yes, schools can ask for a .sch.ng name. We saw it at about ₦9,000 in December 2026. Register it in the school's name." },
    { q: 'Can we start with a website and add a portal later?', a: 'Yes, and we often suggest it. Your website can later have a "Parent Login" button that opens your portal.' },
  ],
  articles: [
    { slug: 'cost-to-build-a-school-website-in-nigeria', title: 'What it costs to build a school website' },
    { slug: 'admission-scams-in-nigeria', title: 'Admission scams parents should know about' },
    { slug: 'ndpa-compliance-guide-for-small-businesses', title: "Nigeria's data protection law in plain English" },
  ],
  related: [
    { href: '/services/website-maintenance', label: 'Website and portal maintenance' },
    { href: '/programs/corporate-training', label: 'Train your staff on online safety' },
    { href: '/services/web-development', label: 'All website services' },
  ],
  schema: { type: 'Service', serviceType: 'School website and portal design', area: 'Nigeria', price: '250000' },
};

const portfolioWebsite: MoneyPageData = {
  path: '/services/portfolio-website',
  crumb: 'Portfolio Website Design',
  parent: SERVICES,
  title: 'Portfolio Website Design in Nigeria, From ₦250,000',
  description:
    "Show your work when people search your name, from ₦250,000. See portfolios we've built and when a free one is enough. Send us your best work for a price.",
  badge: 'For professionals and creatives',
  h1: 'Portfolio Website Design in Nigeria',
  intro:
    'Before someone hires you, invites you to speak or funds your research, they may search your name. A portfolio website helps you choose what they see.',
  facts: ['From ₦250,000', 'Usually ready in 2 to 4 weeks', 'Designed for you'],
  next: [
    'Send us your best work and a website you like.',
    'We suggest a layout and give you a price.',
    'You approve the design before we build it.',
  ],
  action: { label: 'See All Our Work', href: '/portfolio' },
  whatsapp: 'Hi Elitech Hub, I want a portfolio website. The work I do:',
  sections: [
    {
      kind: 'work',
      title: 'Portfolio websites we have built',
      intro: 'Open them on your phone and judge for yourself.',
      items: [
        { name: 'Dr. Yemi Adeyeye', type: 'Academic and professional profile', image: 'dr-yemi', url: 'https://yemiadeyeye.com/' },
        { name: 'Elijah Adeyeye', type: "Our founder's own portfolio", image: 'elijah-adeyeye', url: 'https://elijahadeyeye.vercel.app/' },
      ],
    },
    {
      kind: 'cards',
      title: 'What to show depends on your work',
      items: [
        { title: 'Designers, writers and photographers', text: 'Your best 5 or 6 pieces, not all 50. Add what the client needed and what you did.' },
        { title: 'Researchers and lecturers', text: 'Your research areas, publications, talks and how to invite you.' },
        { title: 'Consultants and coaches', text: 'The problem you solve, how you work and one clear way to book you.' },
        { title: 'Developers and security people', text: 'Two or three projects with the problem, your steps, the result and a link to the code or report.' },
      ],
    },
    {
      kind: 'lists',
      panels: [
        {
          title: 'A free portfolio is enough if',
          items: ['You are a student looking for a first role.', 'You can keep your projects on GitHub.', 'You change your work often and want to edit it all yourself.'],
          note: 'Learning cybersecurity? Read our free portfolio guide below before you pay anyone.',
        },
        {
          title: 'Pay for one if',
          items: ['Clients already pay you well, and your present page makes your work look small.', 'People find old information about you.', 'You want your own domain and a design made for you.'],
          note: 'One page starts at ₦250,000. A website of up to 3 pages is ₦400,000.',
        },
      ],
    },
  ],
  closing: {
    title: 'Send us your best work and one website you like',
    text: 'We will suggest a layout and tell you the price before you start. The website you are reading was built by us too.',
  },
  faqs: [
    { q: 'How much does a portfolio website cost in Nigeria?', a: 'With us, a one-page portfolio starts at ₦250,000, and one of up to 3 pages is ₦400,000. You also pay for a domain and hosting every year.' },
    { q: 'What if something breaks after launch?', a: 'For 1 year after launch, we fix faults in what we built. Monthly maintenance is separate: it covers updates, backups, security checks and small changes.' },
    { q: 'What should I send you?', a: 'Your best work, a short description of each piece, a clear photo, your contact details and links to websites you like.' },
    { q: 'Can I use my own name as the address?', a: 'Yes, if the name is still available. Register it with your own email and phone number so that it stays yours.' },
    { q: 'Can I add new work later?', a: 'Yes. Tell us how often you expect to update it before we start, so we can plan for it. We also offer monthly maintenance.' },
  ],
  articles: [
    { slug: 'how-to-build-a-cybersecurity-portfolio-that-employers-can-evaluate', title: 'How to build a cybersecurity portfolio' },
    { slug: 'cost-of-owning-a-website-in-nigeria', title: 'What a website costs you every year' },
  ],
  related: [
    { href: '/services/business-website', label: 'Need a business website instead?' },
    { href: '/services/website-maintenance', label: 'Website maintenance prices' },
    { href: '/services/web-development', label: 'All website services' },
  ],
  schema: { type: 'Service', serviceType: 'Portfolio website design', area: 'Nigeria', price: '250000' },
};

const websiteMaintenance: MoneyPageData = {
  path: '/services/website-maintenance',
  crumb: 'Website Maintenance',
  parent: SERVICES,
  title: 'Website Maintenance in Nigeria, From ₦50,000 a Month',
  description:
    'Website maintenance from ₦50,000 a month covers updates, backups and security checks. See if your website needs it before you pay. Send us your link to start.',
  badge: 'Looked after by a cybersecurity team',
  h1: 'Website Maintenance in Nigeria',
  intro:
    'One morning your website shows strange text, or you cannot log in. We keep websites updated, backed up and checked, to lower the chance of that and make recovery faster if it happens.',
  facts: ['From ₦50,000 a month', 'Updates and backups', 'Security checks'],
  next: [
    'Send us your website link and what is worrying you.',
    'We check what we can see from the outside.',
    'We tell you if you need monthly care, one repair or nothing yet.',
  ],
  action: { label: 'Try the Free Security Check', href: '/security-check' },
  whatsapp: 'Hi Elitech Hub, I need help with my website. The link and the problem:',
  sections: [
    {
      kind: 'table',
      title: 'Website maintenance cost',
      intro: 'The monthly price depends on what the website cost to build, because a store needs more care than one page.',
      head: ['Your website cost', 'Examples', 'Maintenance'],
      rows: [
        ['Less than ₦500,000', 'One page or a small business website', '₦50,000 a month'],
        ['From ₦500,000', 'A website with a database', 'From ₦100,000 a month'],
        ['From ₦800,000', 'A school portal or an online store', 'From ₦200,000 a month'],
      ],
      note: 'Maintenance is optional and separate from building the website. If someone else built yours, we check it first and then give you a price.',
    },
    {
      kind: 'cards',
      title: 'What we look after',
      items: [
        { title: 'Updates', text: 'For the website and its plugins, before an old version becomes a way in.' },
        { title: 'Backups', text: 'A recent copy, and proof that it can be restored.' },
        { title: 'Security checks', text: 'Admin accounts, permissions and the common gaps we find on business websites.' },
        { title: 'Small changes', text: 'Text and picture updates, with a clear limit agreed before you start.' },
      ],
    },
    {
      kind: 'lists',
      panels: [
        {
          title: 'You probably need it if',
          items: ['People log in to your website.', 'You take payments or store customer details.', 'It uses plugins.', 'Nobody knows when it was last updated.'],
        },
        {
          title: 'You may not need it if',
          items: ['It is one page that rarely changes.', 'It has no login, no form and no plugins.', 'You have someone who already checks it.'],
          note: 'In that case, a check a few times a year may be enough. Do not pay every month just because someone told you to.',
        },
      ],
    },
    {
      kind: 'steps',
      title: 'If your website has been hacked',
      intro: 'Do these first.',
      items: [
        { title: 'Do not delete everything', text: 'The files can show how the person got in.' },
        { title: 'Change passwords from a clean device', text: 'Start with your email, then your hosting, domain and admin accounts. Turn on two-step login.' },
        { title: 'Take payment pages offline', text: 'Do not let customers enter their details until the website has been checked.' },
        { title: 'Send us the link', text: 'Tell us what you saw and when it started. Never send your password in a chat.' },
      ],
    },
  ],
  closing: {
    title: 'Not sure what state your website is in?',
    text: 'Send us the link. We will tell you what we can see from the outside, and whether monthly maintenance makes sense for you.',
  },
  faqs: [
    { q: 'How much does website maintenance cost in Nigeria?', a: 'With us, it is ₦50,000 a month for websites that cost less than ₦500,000 to build, from ₦100,000 for those from ₦500,000, and from ₦200,000 for those from ₦800,000, such as portals and stores.' },
    { q: 'Can you maintain a website you did not build?', a: 'Usually not. We can check it and give you a report. To look after it properly, we need the full source code so we can rebuild it and remove every old login. After that, we can maintain it.' },
    { q: 'Does maintenance include domain and hosting?', a: 'No. You pay for those every year. We can buy and manage the domain for you, or you can keep it in your own name.' },
    { q: 'Does it include writing new articles?', a: 'No. Maintenance covers updates, backups, security and small changes. If you also want regular content or SEO work, ask us for a separate price.' },
    { q: 'Can you guarantee my website will never be hacked?', a: 'No, and be careful with anyone who does. Updates, backups and good permissions lower the risk and make recovery faster.' },
  ],
  articles: [
    { slug: 'cost-of-owning-a-website-in-nigeria', title: 'What a website costs you every year' },
    { slug: 'how-to-secure-your-business-website', title: 'How to secure your business website' },
    { slug: 'cybersecurity-checklist-for-small-businesses-in-nigeria', title: 'A security checklist for small businesses' },
  ],
  related: [
    { href: '/services/penetration-testing', label: 'Need a deeper security test?' },
    { href: '/services/business-website', label: 'Need a new website?' },
    { href: '/services/web-development', label: 'All website services' },
  ],
  schema: { type: 'Service', serviceType: 'Website maintenance', area: 'Nigeria', price: '50000' },
};

/** Not in MONEY_PAGES, because the sitemap already lists this older address. */
export const STAFF_TRAINING: MoneyPageData = {
  path: '/programs/corporate-training',
  crumb: 'Staff Training',
  parent: PROGRAMS,
  title: 'Cybersecurity Awareness Training for Staff in Nigeria',
  description:
    'Cybersecurity awareness training for staff in Nigeria, at your office or online. Your team learns to spot scams, protect accounts and report problems.',
  badge: 'For companies, schools and organisations',
  h1: 'Cybersecurity Awareness Training for Staff',
  intro:
    'One wrong click on a fake invoice, or one shared WhatsApp code, can cost a business its money or its accounts. We teach your staff to notice these tricks, in plain English and with Nigerian examples.',
  facts: ['At your office or online', 'Topics chosen for your work', 'No technical knowledge needed'],
  next: [
    'Tell us your number of staff, your location and what worries you most.',
    'We suggest the topics and the length, and send you a price.',
    'If you agree, we fix a date that does not disturb your work.',
  ],
  action: { label: 'Use the Contact Form', href: '/contact' },
  whatsapp: 'Hi Elitech Hub, I want cybersecurity training for our staff. Our number of staff and location:',
  sections: [
    {
      kind: 'cards',
      title: 'What your staff will learn',
      intro: 'You do not need every topic. We choose with you, based on the work your people do.',
      items: [
        { title: 'Spotting scams and fake messages', text: 'Phishing emails, fake bank alerts, cloned WhatsApp accounts and callers who pretend to be the boss.' },
        { title: 'Safe payments', text: 'How to confirm a changed account number or an urgent transfer before the money leaves.' },
        { title: 'Passwords and accounts', text: 'Strong passwords, two-step verification, and what to do when a phone or laptop is lost.' },
        { title: "Protecting people's data", text: 'What staff may collect, keep and share, and what the Nigeria Data Protection Act expects from your organisation.' },
        { title: 'When something goes wrong', text: 'Who to tell, what to switch off and what to keep. We practise with a pretend incident.' },
      ],
    },
    {
      kind: 'table',
      title: 'How the training works',
      head: ['What', 'Details'],
      rows: [
        ['Place', 'Your office in Lagos, Ibadan or Abuja, or live online for teams anywhere'],
        ['Length', 'Agreed with you. It depends on the topics and the time your staff can give'],
        ['Before', 'We ask about your work and check what your staff already know'],
        ['During', 'Real examples, questions and practice, not a long slide show'],
        ['After', 'We check what they remember. We can also send practice scam messages, with your permission'],
        ['Price', 'Quoted for your organisation. Number of staff, topics, length and travel change it'],
      ],
    },
    {
      kind: 'lists',
      panels: [
        {
          title: 'This is useful if',
          items: [
            'Your staff approve payments or handle customer details.',
            'Your business runs on WhatsApp, email or shared accounts.',
            'You run a school and keep records about children.',
            'Someone in your team has already been tricked.',
          ],
        },
        {
          title: 'You may need something else if',
          items: [
            'You want your website or network tested. That is penetration testing.',
            'Your website has been hacked now. Message us about that first.',
            'You want one person to become a security specialist. Our courses fit better.',
          ],
          note: 'Not sure? Tell us the problem and we will point you to the right one.',
        },
      ],
    },
  ],
  closing: {
    title: 'Tell us about your team',
    text: 'Send us your number of staff, your location and the problem you want to prevent. You will get a suggested plan and a price before you decide.',
  },
  faqs: [
    { q: 'How much does cybersecurity training for staff cost?', a: 'We quote for each organisation, because the number of staff, the topics, the length and travel all change the price. Send us those details on WhatsApp and we will give you a price before you commit.' },
    { q: 'Do you come to our office?', a: 'Yes, in Lagos, Ibadan and Abuja. We also teach live online, which works well when your staff are in different places.' },
    { q: 'Do our staff need technical knowledge?', a: 'No. The training is for everyone, including accounts, reception, teachers and managers.' },
    { q: 'Does it cover data protection?', a: 'Yes, if you want it. We explain what the Nigeria Data Protection Act expects from the people who handle personal details. It is staff training, not legal advice.' },
    { q: 'How do we know it worked?', a: 'We check what your staff know before and after the training. With your permission, we can also send practice scam messages and show you the results.' },
  ],
  articles: [
    { slug: 'business-email-compromise-in-nigeria', title: 'How fake invoice and email fraud works' },
    { slug: 'cybersecurity-checklist-for-small-businesses-in-nigeria', title: 'A security checklist for small businesses' },
  ],
  related: [
    { href: '/services/penetration-testing', label: 'Get your website or network tested' },
    { href: '/security-check', label: 'Run a free check on your domain' },
    { href: '/programs', label: 'Courses for one person' },
  ],
  schema: { type: 'Service', serviceType: 'Cybersecurity awareness training', area: 'Nigeria' },
};

export const MONEY_PAGES = {
  ethicalHacking,
  lagos,
  abuja,
  businessWebsite,
  onlineStore,
  schoolWebsite,
  portfolioWebsite,
  websiteMaintenance,
};

export const MONEY_PAGE_PATHS = Object.values(MONEY_PAGES).map((p) => p.path);
