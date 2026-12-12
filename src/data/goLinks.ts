// Outbound product links used in blog posts, served as /go/<slug>.
//
// Posts always link to /go/<slug>, never to the product directly. Until a
// programme approves us, `url` is the product's official page. When an
// affiliate link arrives, paste it into `url` and set `affiliate: true`:
// every post that mentions the product starts earning, with no post edits.
//
// When the first link becomes an affiliate link, posts that use it need
// rel="sponsored" on the link and an affiliate disclosure line.

export type GoLink = {
  /** Where /go/<slug> sends the reader. Official page, or affiliate link once approved. */
  url: string;
  /** True once `url` is an affiliate/referral link that pays us. */
  affiliate: boolean;
  /** Human note: which programme to apply to, and its status. */
  note?: string;
};

export const GO_LINKS: Record<string, GoLink> = {
  // Learning platforms
  tryhackme: { url: 'https://tryhackme.com/', affiliate: false, note: 'TryHackMe affiliate (Impact)' },
  hackthebox: { url: 'https://www.hackthebox.com/', affiliate: false, note: 'Hack The Box affiliate programme' },
  'htb-academy': { url: 'https://academy.hackthebox.com/', affiliate: false, note: 'Hack The Box affiliate programme' },
  letsdefend: { url: 'https://letsdefend.io/', affiliate: false },
  coursera: { url: 'https://www.coursera.org/', affiliate: false, note: 'Coursera affiliate programme' },
  'google-cybersecurity-certificate': {
    url: 'https://www.coursera.org/professional-certificates/google-cybersecurity',
    affiliate: false,
    note: 'Coursera affiliate programme',
  },
  udemy: { url: 'https://www.udemy.com/', affiliate: false, note: 'Udemy affiliate programme' },
  'comptia-security-plus': { url: 'https://www.comptia.org/certifications/security', affiliate: false },

  // Privacy and security tools
  bitwarden: { url: 'https://bitwarden.com/', affiliate: false, note: 'Bitwarden affiliate/referral programme' },
  '1password': { url: 'https://1password.com/', affiliate: false, note: '1Password affiliate programme' },
  protonvpn: { url: 'https://protonvpn.com/', affiliate: false, note: 'Proton affiliate programme' },
  'proton-mail': { url: 'https://proton.me/mail', affiliate: false, note: 'Proton affiliate programme' },
  'proton-pass': { url: 'https://proton.me/pass', affiliate: false, note: 'Proton affiliate programme' },
  nordvpn: { url: 'https://nordvpn.com/', affiliate: false, note: 'NordVPN affiliate programme' },
  firefox: { url: 'https://www.mozilla.org/firefox/', affiliate: false },
  yubikey: { url: 'https://www.yubico.com/', affiliate: false, note: 'Yubico affiliate programme' },

  // Remote work payments
  payoneer: { url: 'https://www.payoneer.com/', affiliate: false, note: 'Payoneer referral programme' },
  deel: { url: 'https://www.deel.com/', affiliate: false, note: 'Deel referral programme' },

  // Hardware and power (Nigeria)
  'jumia-laptops': { url: 'https://www.jumia.com.ng/laptops/', affiliate: false, note: 'Jumia KOL affiliate programme' },
  ecoflow: { url: 'https://www.ecoflow.com/', affiliate: false, note: 'EcoFlow affiliate programme' },
};
