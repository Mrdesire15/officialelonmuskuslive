export interface OfficialSocialPlatform {
  id: string;
  platform: 'X' | 'Telegram' | 'YouTube';
  entityName: string;
  handle: string;
  url: string;
  role: string;
  isPrimaryPersonal?: boolean;
}

export const PRIMARY_ELON_X_URL = 'https://x.com/elonmusk?s=21';
export const PRIMARY_ELON_TELEGRAM_URL = 'https://t.me/officialelonmusknow';

export const OFFICIAL_ELON_SOCIALS: OfficialSocialPlatform[] = [
  {
    id: 'elon-x',
    platform: 'X',
    entityName: 'Elon Musk (Official Personal)',
    handle: '@elonmusk',
    url: PRIMARY_ELON_X_URL,
    role: 'Primary Official Elon Musk X Profile',
    isPrimaryPersonal: true,
  },
  {
    id: 'elon-telegram',
    platform: 'Telegram',
    entityName: 'Elon Musk (Official Telegram Channel)',
    handle: '@officialelonmusknow',
    url: PRIMARY_ELON_TELEGRAM_URL,
    role: 'Primary Official Elon Musk Telegram Channel',
    isPrimaryPersonal: true,
  },
  {
    id: 'tesla-x',
    platform: 'X',
    entityName: 'Tesla',
    handle: '@Tesla',
    url: 'https://x.com/Tesla',
    role: 'Electric Vehicles, AI & Energy',
  },
  {
    id: 'spacex-x',
    platform: 'X',
    entityName: 'SpaceX',
    handle: '@SpaceX',
    url: 'https://x.com/SpaceX',
    role: 'Starship, Falcon & Orbital Missions',
  },
  {
    id: 'xai-x',
    platform: 'X',
    entityName: 'xAI',
    handle: '@xai',
    url: 'https://x.com/xai',
    role: 'Grok & Artificial Intelligence Research',
  },
  {
    id: 'neuralink-x',
    platform: 'X',
    entityName: 'Neuralink',
    handle: '@neuralink',
    url: 'https://x.com/neuralink',
    role: 'Brain-Computer Interface Engineering',
  },
  {
    id: 'starlink-x',
    platform: 'X',
    entityName: 'Starlink',
    handle: '@Starlink',
    url: 'https://x.com/Starlink',
    role: 'Global Satellite Broadband Constellation',
  },
  {
    id: 'boring-x',
    platform: 'X',
    entityName: 'The Boring Company',
    handle: '@boringcompany',
    url: 'https://x.com/boringcompany',
    role: 'Tunnel Infrastructure & Loop Transit',
  },
  {
    id: 'tesla-yt',
    platform: 'YouTube',
    entityName: 'Tesla Official',
    handle: 'youtube.com/@Tesla',
    url: 'https://www.youtube.com/@Tesla',
    role: 'Official Keynotes & Engineering Releases',
  },
  {
    id: 'spacex-yt',
    platform: 'YouTube',
    entityName: 'SpaceX Official',
    handle: 'youtube.com/@SpaceX',
    url: 'https://www.youtube.com/@SpaceX',
    role: 'Live Launch & Starship Broadcasts',
  },
];
