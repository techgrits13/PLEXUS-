/**
 * AdMob Configuration
 * Ad Unit IDs for banner and rewarded ads
 */

import { Platform } from 'react-native';

// Test Ad Unit IDs (for development)
// Replace with your real Ad Unit IDs before publishing
export const AD_UNITS = {
  // Banner Ad (shown in transactions tab)
  banner: __DEV__ 
    ? 'ca-app-pub-3940256099942544/6300978111' // Test banner
    : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX', // Your real banner ID

  // Rewarded Ad (for premium access)
  rewarded: __DEV__
    ? 'ca-app-pub-3940256099942544/5224354917' // Test rewarded
    : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX', // Your real rewarded ID
};

/**
 * AdMob App ID
 * Get this from your AdMob account
 */
export const ADMOB_APP_ID = __DEV__
  ? 'ca-app-pub-3940256099942544~3347511713' // Test app ID
  : 'ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX'; // Your real app ID

/**
 * Instructions to get your Ad Unit IDs:
 * 
 * 1. Go to https://apps.admob.com/
 * 2. Create an account or sign in
 * 3. Click "Apps" → "Add App"
 * 4. Add your app (select Android)
 * 5. Click "Ad units" → "Add Ad Unit"
 * 6. Create:
 *    - Banner ad unit (for transactions tab)
 *    - Rewarded ad unit (for premium access)
 * 7. Copy the Ad Unit IDs and replace above
 * 8. Copy the App ID and replace above
 * 9. Download google-services.json and place in root folder
 */
