/**
 * NFC Utilities
 * Write and read NFC tags with payment data
 * Fully offline, no backend
 */

import NfcManager, { NfcTech, Ndef } from 'react-native-nfc-manager';
import { MerchantInfo } from './ussd';

/**
 * Initialize NFC Manager
 */
export async function initNFC(): Promise<boolean> {
  try {
    // Check if NfcManager is available (not in Expo Go)
    if (!NfcManager || typeof NfcManager.start !== 'function') {
      console.log('NFC not available in Expo Go');
      return false;
    }
    
    await NfcManager.start();
    return true;
  } catch (error) {
    console.error('NFC init error:', error);
    return false;
  }
}

/**
 * Check if NFC is supported and enabled
 */
export async function isNFCAvailable(): Promise<boolean> {
  try {
    // Check if NfcManager is available (not in Expo Go)
    if (!NfcManager || typeof NfcManager.isSupported !== 'function') {
      console.log('NFC not available - requires native build (EAS Build)');
      return false;
    }
    
    const supported = await NfcManager.isSupported();
    if (!supported) return false;
    
    const enabled = await NfcManager.isEnabled();
    return enabled;
  } catch (error) {
    console.error('NFC check error:', error);
    return false;
  }
}

/**
 * Generate NFC payload from merchant info
 * Simple JSON format for easy parsing
 */
export function generateNFCPayload(merchant: MerchantInfo): string {
  if (merchant.type === 'phone') {
    return merchant.number;
  } else if (merchant.type === 'till') {
    return merchant.number;
  } else if (merchant.type === 'paybill') {
    return `${merchant.number}|${merchant.account || ''}`;
  }
  return merchant.number;
}

/**
 * Write payment data to NFC tag
 */
export async function writeNFCTag(merchant: MerchantInfo): Promise<{ success: boolean; error?: string }> {
  try {
    // Request NFC tech
    await NfcManager.requestTechnology(NfcTech.Ndef);

    // Generate payload
    const payload = generateNFCPayload(merchant);
    
    // Create NDEF message
    const bytes = Ndef.encodeMessage([
      Ndef.textRecord(payload),
    ]);

    if (!bytes) {
      throw new Error('Failed to encode NDEF message');
    }

    // Write to tag
    await NfcManager.ndefHandler.writeNdefMessage(bytes);

    // Clean up
    await NfcManager.cancelTechnologyRequest();

    return { success: true };
  } catch (error) {
    console.error('NFC write error:', error);
    await NfcManager.cancelTechnologyRequest().catch(() => {});
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to write NFC tag' 
    };
  }
}

/**
 * Read payment data from NFC tag
 */
export async function readNFCTag(): Promise<{ success: boolean; data?: string; error?: string }> {
  try {
    // Request NFC tech
    await NfcManager.requestTechnology(NfcTech.Ndef);

    // Read tag
    const tag = await NfcManager.getTag();
    
    if (!tag || !tag.ndefMessage || tag.ndefMessage.length === 0) {
      throw new Error('No NDEF data found on tag');
    }

    // Parse NDEF message
    const ndefRecord = tag.ndefMessage[0];
    const payload = ndefRecord.payload;

    // Decode text record (skip language code byte)
    const text = Ndef.text.decodePayload(new Uint8Array(payload));

    // Clean up
    await NfcManager.cancelTechnologyRequest();

    return { success: true, data: text };
  } catch (error) {
    console.error('NFC read error:', error);
    await NfcManager.cancelTechnologyRequest().catch(() => {});
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to read NFC tag' 
    };
  }
}

/**
 * Start listening for NFC tags (background mode)
 */
export async function startNFCListener(
  onTagDetected: (data: string) => void
): Promise<boolean> {
  try {
    await NfcManager.registerTagEvent();
    
    // Set up listener for tag discovery
    const checkTag = async () => {
      const result = await readNFCTag();
      if (result.success && result.data) {
        onTagDetected(result.data);
      }
    };

    // Poll for tags (simple approach)
    const interval = setInterval(checkTag, 1000);
    
    // Store interval for cleanup
    (NfcManager as any)._listenerInterval = interval;

    return true;
  } catch (error) {
    console.error('NFC listener error:', error);
    return false;
  }
}

/**
 * Stop listening for NFC tags
 */
export async function stopNFCListener(): Promise<void> {
  try {
    await NfcManager.unregisterTagEvent();
  } catch (error) {
    console.error('NFC stop listener error:', error);
  }
}

/**
 * Clean up NFC resources
 */
export async function cleanupNFC(): Promise<void> {
  try {
    await NfcManager.cancelTechnologyRequest();
    await NfcManager.unregisterTagEvent();
  } catch (error) {
    // Ignore cleanup errors
  }
}

/**
 * Phone-to-Phone NFC Sharing
 * Share payment details by touching phones together
 */

export interface NFCPaymentData {
  type: 'phone' | 'till' | 'paybill';
  id: string;
  account?: string;
  name?: string;
  source: 'PlexusNFC';
}

/**
 * Start NFC sharing mode (Phone A - Sender)
 * Enables phone to share payment details via NFC
 */
export async function startNFCSharing(
  merchant: MerchantInfo,
  onSuccess: () => void,
  onError: (error: string) => void
): Promise<void> {
  try {
    // Check if NfcManager is available
    if (!NfcManager || typeof NfcManager.requestTechnology !== 'function') {
      onError('NFC not available - requires native build');
      return;
    }

    // Prepare payment data
    const paymentData: NFCPaymentData = {
      type: merchant.type,
      id: merchant.number,
      account: merchant.account || undefined,
      name: merchant.name || undefined,
      source: 'PlexusNFC',
    };

    // Convert to JSON string
    const jsonString = JSON.stringify(paymentData);
    
    // Check size (must be < 240 bytes for NTAG213)
    if (jsonString.length > 240) {
      onError('Payment data too large');
      return;
    }

    // Request NFC tech
    await NfcManager.requestTechnology(NfcTech.Ndef);

    // Create NDEF message
    const bytes = Ndef.encodeMessage([
      Ndef.textRecord(jsonString),
    ]);

    if (!bytes) {
      throw new Error('Failed to encode NDEF message');
    }

    // Write to tag/phone
    await NfcManager.ndefHandler.writeNdefMessage(bytes);

    // Success!
    onSuccess();

    // Clean up
    await NfcManager.cancelTechnologyRequest();
  } catch (error) {
    console.error('NFC sharing error:', error);
    await NfcManager.cancelTechnologyRequest().catch(() => {});
    onError(error instanceof Error ? error.message : 'Failed to share via NFC');
  }
}

/**
 * Start NFC listening mode (Phone B - Receiver)
 * Listens for incoming payment details from other phones
 */
export async function startNFCListening(
  onReceive: (data: NFCPaymentData) => void,
  onError: (error: string) => void
): Promise<boolean> {
  try {
    // Check if NfcManager is available
    if (!NfcManager || typeof NfcManager.registerTagEvent !== 'function') {
      console.log('NFC not available - requires native build');
      return false;
    }

    // Register for tag events
    await NfcManager.registerTagEvent();

    // Set up continuous listener
    const checkInterval = setInterval(async () => {
      try {
        const tag = await NfcManager.getTag();
        
        if (tag && tag.ndefMessage && tag.ndefMessage.length > 0) {
          // Parse NDEF message
          const ndefRecord = tag.ndefMessage[0];
          const payload = ndefRecord.payload;

          // Decode text record
          const text = Ndef.text.decodePayload(new Uint8Array(payload));

          // Try to parse as JSON
          try {
            const paymentData: NFCPaymentData = JSON.parse(text);
            
            // Validate it's from Plexus
            if (paymentData.source === 'PlexusNFC') {
              onReceive(paymentData);
              clearInterval(checkInterval);
            }
          } catch (parseError) {
            console.log('Not a Plexus NFC payload');
          }
        }
      } catch (error) {
        // Continue listening
      }
    }, 500); // Check every 500ms

    // Store interval for cleanup
    (NfcManager as any)._listenerInterval = checkInterval;

    return true;
  } catch (error) {
    console.error('NFC listening error:', error);
    onError(error instanceof Error ? error.message : 'Failed to start NFC listening');
    return false;
  }
}

/**
 * Stop NFC listening mode
 */
export async function stopNFCListening(): Promise<void> {
  try {
    // Clear interval if exists
    const interval = (NfcManager as any)._listenerInterval;
    if (interval) {
      clearInterval(interval);
      (NfcManager as any)._listenerInterval = null;
    }

    await NfcManager.unregisterTagEvent();
  } catch (error) {
    console.error('Stop NFC listening error:', error);
  }
}
