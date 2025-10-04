/**
 * Gamified Badge System
 * Purely UI-based, stored locally
 * No backend or reward logic
 */

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement: number;
  type: 'scans' | 'payments' | 'copies' | 'speed';
}

export const BADGES: Badge[] = [
  {
    id: 'speedster',
    name: 'Speedster ⚡',
    description: 'Complete 10 payments',
    icon: '⚡',
    requirement: 10,
    type: 'payments',
  },
  {
    id: 'clipboard_king',
    name: 'Clipboard King 📋',
    description: 'Copy 25 times',
    icon: '📋',
    requirement: 25,
    type: 'copies',
  },
  {
    id: 'scanner_pro',
    name: 'Scanner Pro 📸',
    description: 'Scan 50 QR codes',
    icon: '📸',
    requirement: 50,
    type: 'scans',
  },
  {
    id: 'lightning_fast',
    name: 'Lightning Fast 🔥',
    description: 'Complete payment in under 5s',
    icon: '🔥',
    requirement: 1,
    type: 'speed',
  },
  {
    id: 'power_user',
    name: 'Power User 💪',
    description: 'Complete 100 payments',
    icon: '💪',
    requirement: 100,
    type: 'payments',
  },
  {
    id: 'qr_master',
    name: 'QR Master 🎯',
    description: 'Scan 100 QR codes',
    icon: '🎯',
    requirement: 100,
    type: 'scans',
  },
  {
    id: 'copy_ninja',
    name: 'Copy Ninja 🥷',
    description: 'Copy 100 times',
    icon: '🥷',
    requirement: 100,
    type: 'copies',
  },
  {
    id: 'plexus_legend',
    name: 'Plexus Legend 👑',
    description: 'Complete 500 payments',
    icon: '👑',
    requirement: 500,
    type: 'payments',
  },
];

export interface UserProgress {
  scans: number;
  payments: number;
  copies: number;
  fastestPayment: number; // in seconds
}

export const PROGRESS_STORAGE_KEY = '@plexus_progress';

/**
 * Check which badges are earned
 */
export function getEarnedBadges(progress: UserProgress): Badge[] {
  return BADGES.filter(badge => {
    switch (badge.type) {
      case 'scans':
        return progress.scans >= badge.requirement;
      case 'payments':
        return progress.payments >= badge.requirement;
      case 'copies':
        return progress.copies >= badge.requirement;
      case 'speed':
        return progress.fastestPayment > 0 && progress.fastestPayment <= 5;
      default:
        return false;
    }
  });
}

/**
 * Get next badge to unlock
 */
export function getNextBadge(progress: UserProgress): Badge | null {
  const unearnedBadges = BADGES.filter(badge => {
    switch (badge.type) {
      case 'scans':
        return progress.scans < badge.requirement;
      case 'payments':
        return progress.payments < badge.requirement;
      case 'copies':
        return progress.copies < badge.requirement;
      case 'speed':
        return !(progress.fastestPayment > 0 && progress.fastestPayment <= 5);
      default:
        return true;
    }
  });

  // Return the badge with lowest requirement
  return unearnedBadges.sort((a, b) => a.requirement - b.requirement)[0] || null;
}

/**
 * Get progress percentage for a badge
 */
export function getBadgeProgress(badge: Badge, progress: UserProgress): number {
  let current = 0;
  
  switch (badge.type) {
    case 'scans':
      current = progress.scans;
      break;
    case 'payments':
      current = progress.payments;
      break;
    case 'copies':
      current = progress.copies;
      break;
    case 'speed':
      return progress.fastestPayment > 0 && progress.fastestPayment <= 5 ? 100 : 0;
  }

  return Math.min((current / badge.requirement) * 100, 100);
}
