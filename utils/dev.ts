import * as Application from 'expo-application';

/**
 * Checks if the app is running in a development client (native build) or Expo Go.
 * AdMob and other native modules will only work in a development client.
 */
export const isDevClient = (): boolean => {
  // In a development client, the application ID will be our custom one.
  // In Expo Go, it will be 'host.exp.exponent'.
  const appId = Application.applicationId;
  return !!appId && !appId.includes('host.exp.exponent');
};
