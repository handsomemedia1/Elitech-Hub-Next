/**
 * Elitech Hub's public channels. Change a link here and every join box,
 * bar, footer icon, the /community page and the structured data update.
 *
 * WHATSAPP_CHANNEL_URL: paste the channel's invite link
 * (https://whatsapp.com/channel/...) once the channel exists. While it is
 * empty, the site shows the Telegram channel only.
 */
export const COMMUNITY = Object.freeze({
  TELEGRAM_CHANNEL_URL: 'https://t.me/Elitechub',
  TELEGRAM_HANDLE: '@Elitechub',
  WHATSAPP_CHANNEL_URL: 'https://whatsapp.com/channel/0029VaPC3IhISTkBgIlKzE06',
  PAGE_PATH: '/community',
});

export type ChannelKey = 'whatsapp' | 'telegram';

export type Channel = { key: ChannelKey; name: string; url: string };

/** Channels that have a link, WhatsApp first (most Nigerian readers use it). */
export function activeChannels(): Channel[] {
  const list: Channel[] = [];
  if (COMMUNITY.WHATSAPP_CHANNEL_URL) {
    list.push({ key: 'whatsapp', name: 'WhatsApp', url: COMMUNITY.WHATSAPP_CHANNEL_URL });
  }
  list.push({ key: 'telegram', name: 'Telegram', url: COMMUNITY.TELEGRAM_CHANNEL_URL });
  return list;
}

/** Records a channel-join click (dataLayer is only filled after analytics consent). */
export function trackChannelClick(channel: ChannelKey, source: string) {
  if (typeof window === 'undefined') return;
  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer?.push({ event: 'channel_join_click', channel, source, page: window.location.pathname });
}
