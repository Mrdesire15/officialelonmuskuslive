import { PageDefinition } from '../types';

export const PAGES_CONFIG: PageDefinition[] = [
  {
    id: 'christmas-gifts',
    index: 0,
    numberStr: '01',
    name: 'Christmas Fan Gifts & Spin-to-Win',
    shortLabel: 'Christmas Gifts',
    commandTitle: 'Christmas Gift Wheel',
    commandDesc: 'Hidden holiday mystery gifts revealed only when you win · Spin Coin recharge via Site Wallet & Gift Card',
    primaryActionLabel: 'Open Gift Wheel',
    iconName: 'gift'
  },
  {
    id: 'executive',
    index: 1,
    numberStr: '02',
    name: 'Executive Command & Brief',
    shortLabel: 'Executive Brief',
    commandTitle: 'Executive Brief',
    commandDesc: 'Leadership brief, key principles & VIP greet access',
    primaryActionLabel: 'Reserve VIP Plaque Pass',
    iconName: 'sparkles'
  },
  {
    id: 'enterprises',
    index: 2,
    numberStr: '03',
    name: 'Global Enterprise Grid',
    shortLabel: 'Enterprises',
    commandTitle: 'Frontier Ventures',
    commandDesc: 'SpaceX, Tesla, xAI, Neuralink, The Boring Company & Starlink',
    primaryActionLabel: 'Inspect Frontier Ventures',
    iconName: 'rocket'
  },
  {
    id: 'flying-roadster',
    index: 3,
    numberStr: '04',
    name: 'Tesla Flying Roadster Flight Lab',
    shortLabel: 'Flying Roadster',
    commandTitle: 'Flying Car Flight Lab',
    commandDesc: 'SpaceX cold gas thrusters, <1s 0-60, hover mode & $10k pre-order',
    primaryActionLabel: 'Pre-Order Flying Car ($10k+)',
    iconName: 'wind'
  },
  {
    id: 'showroom',
    index: 4,
    numberStr: '05',
    name: 'Tesla Vehicle Fleet Showroom',
    shortLabel: 'Tesla Fleet',
    commandTitle: 'Tesla Fleet Store',
    commandDesc: 'Model S Plaid, Cybertruck Cyberbeast, Model X, 3 & Y direct ordering',
    primaryActionLabel: 'Order Tesla Vehicle',
    iconName: 'car'
  },
  {
    id: 'shares',
    index: 5,
    numberStr: '06',
    name: 'Tesla Direct Equity & Share Allocation Desk',
    shortLabel: 'Tesla Shares',
    commandTitle: 'Treasury Equity Desk',
    commandDesc: 'NASDAQ: TSLA direct treasury shares, institutional blocks & DRS registry',
    primaryActionLabel: 'Acquire Tesla Shares',
    iconName: 'trending-up'
  },
  {
    id: 'gallery',
    index: 6,
    numberStr: '07',
    name: 'Official Photo Archive',
    shortLabel: 'Photo Archive',
    commandTitle: 'Curated HD Gallery',
    commandDesc: 'Curated historic captures, keynote moments and custom captions',
    primaryActionLabel: 'Launch Fullscreen Gallery',
    iconName: 'camera'
  }
];
