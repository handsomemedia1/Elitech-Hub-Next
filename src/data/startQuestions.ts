/**
 * The questions people really ask us, each with a short answer taken from the
 * article it links to. Shown on /blog and /resources. Keep each answer true to
 * its article, and only link to articles that are already live.
 */
export type StartQuestion = { q: string; a: string; slug: string };
export type QuestionGroup = { id: string; title: string; items: StartQuestion[] };

export const QUESTION_GROUPS: QuestionGroup[] = [
  {
    id: 'start',
    title: 'Starting cybersecurity',
    items: [
      {
        q: 'How do I start learning cybersecurity?',
        a: 'Read about the field first, learn how the computer works, then pick one skill. Don’t start by buying a course.',
        slug: 'how-to-start-learning-cybersecurity',
      },
      {
        q: 'How much does it cost to learn cybersecurity in Nigeria?',
        a: 'Expect a careful first year to cost from about ₦660,000, including a laptop and data. You don’t pay for everything on day one.',
        slug: 'cost-of-learning-cybersecurity-in-nigeria',
      },
      {
        q: 'Can I learn cybersecurity on weekends with a full-time job?',
        a: 'Yes. About 80% of the people Elijah has taught were working while they learned. It isn’t easy, but it’s normal.',
        slug: 'learn-cybersecurity-on-weekends',
      },
    ],
  },
  {
    id: 'laptops',
    title: 'Laptops for cybersecurity',
    items: [
      {
        q: 'What laptop do I need to learn cybersecurity?',
        a: 'Not the most expensive one. You need enough memory to run virtual machines: 8GB of RAM to start, and 16GB if you can.',
        slug: 'what-laptop-do-i-need-to-learn-cybersecurity',
      },
      {
        q: 'Can I learn cybersecurity on a cheap laptop?',
        a: 'You can start. Elijah learned PowerShell and Python on a laptop with less than 4GB of RAM, but there are limits.',
        slug: 'can-you-learn-cybersecurity-on-a-cheap-laptop',
      },
      {
        q: 'Is a MacBook good for cybersecurity?',
        a: 'It can work, but it adds friction for a beginner on a course that uses a lot of Windows.',
        slug: 'is-a-macbook-good-for-cybersecurity',
      },
    ],
  },
  {
    id: 'scams',
    title: 'Scams and hacked accounts',
    items: [
      {
        q: 'Can my bank account be hacked in Nigeria?',
        a: 'Most cases are fraud, not hacking: SIM swaps, fake calls and phishing links. What you do in the first hour matters most.',
        slug: 'bank-account-hacking-in-nigeria-what-is-really-happening-and-how-to-stay-safe',
      },
      {
        q: 'My WhatsApp was hijacked. How do I get it back?',
        a: 'It usually starts with someone asking for a six-digit code. This is how Elijah recovered his mother’s account, step by step.',
        slug: 'whatsapp-account-hijacked-how-to-recover',
      },
      {
        q: 'How do I know if my email has been leaked?',
        a: 'If your email is a few years old, it probably has been. You can check in about 60 seconds, then follow five steps.',
        slug: 'has-my-email-been-leaked',
      },
    ],
  },
  {
    id: 'practice',
    title: 'Practice and jobs',
    items: [
      {
        q: 'How do I build a cybersecurity lab at home for free?',
        a: 'Use VirtualBox and Linux on the computer you already have. You don’t need an IT background.',
        slug: 'how-to-set-up-your-first-cybersecurity-lab-at-home-even-with-zero-it-experience',
      },
      {
        q: 'Which cybersecurity projects should a beginner do?',
        a: 'Ten, in order. Each one teaches something real and becomes evidence you can show an employer.',
        slug: 'cybersecurity-projects-for-beginners',
      },
      {
        q: 'How much do cybersecurity jobs pay in Nigeria?',
        a: 'What is posted online and what people really earn are often different. See entry, mid and senior figures.',
        slug: 'cybersecurity-salary-in-nigeria',
      },
    ],
  },
];
