/**
 * Premium Status Management
 * Users get 1 week of premium access by watching rewarded ads
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const PREMIUM_KEY = '@plexus_premium_expiry';

export interface PremiumStatus {
  isPremium: boolean;
  expiryDate: number | null;
  daysRemaining: number;
}

/**
 * Check if user has premium access
 */
export async function checkPremiumStatus(): Promise<PremiumStatus> {
  try {
    const expiryString = await AsyncStorage.getItem(PREMIUM_KEY);
    
    if (!expiryString) {
      return {
        isPremium: false,
        expiryDate: null,
        daysRemaining: 0,
      };
    }

    const expiryDate = parseInt(expiryString, 10);
    const now = Date.now();

    if (now > expiryDate) {
      // Premium expired
      await AsyncStorage.removeItem(PREMIUM_KEY);
      return {
        isPremium: false,
        expiryDate: null,
        daysRemaining: 0,
      };
    }

    // Still premium
    const daysRemaining = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));

    return {
      isPremium: true,
      expiryDate,
      daysRemaining,
    };
  } catch (error) {
    console.error('Error checking premium status:', error);
    return {
      isPremium: false,
      expiryDate: null,
      daysRemaining: 0,
    };
  }
}

/**
 * Grant premium access for 7 days
 */
export async function grantPremiumAccess(): Promise<void> {
  try {
    const now = Date.now();
    const oneWeek = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds
    const expiryDate = now + oneWeek;

    await AsyncStorage.setItem(PREMIUM_KEY, expiryDate.toString());
  } catch (error) {
    console.error('Error granting premium access:', error);
  }
}

/**
 * Remove premium access
 */
export async function removePremiumAccess(): Promise<void> {
  try {
    await AsyncStorage.removeItem(PREMIUM_KEY);
  } catch (error) {
    console.error('Error removing premium access:', error);
  }
}

/**
 * Format expiry date for display
 */
export function formatExpiryDate(expiryDate: number): string {
  const date = new Date(expiryDate);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
