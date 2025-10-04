// USSD string generation utilities
import { MerchantType } from '@/types';

export interface MerchantInfo {
  type: MerchantType;
  number: string;
  account: string | null;
  name?: string;
}

/**
 * Generates the correct USSD string based on merchant type
 * Paybill: *334*6*2*{paybill_number}*{account_number}*{amount}#
 * Till: *334*6*1*{till_number}*{amount}#
 * Phone: *334*1*1*{amount}*{phone_number}#
 */
export function generateUSSD(merchant: MerchantInfo, amount: number): string {
  const { type, number, account } = merchant;
  
  // Validate inputs
  if (!type) {
    throw new Error('Merchant type is required');
  }
  
  if (!number) {
    throw new Error('Merchant number is required');
  }
  
  if (!amount || amount <= 0) {
    throw new Error('Valid amount is required');
  }
  
  // Round amount to avoid decimal issues
  const roundedAmount = Math.round(amount);
  
  switch (type) {
    case 'paybill':
      if (!account) {
        throw new Error('Account number required for paybill');
      }
      return `*334*6*2*${number}*${account}*${roundedAmount}#`;
      
    case 'till':
      return `*334*6*1*${number}*${roundedAmount}#`;
      
    case 'phone':
      return `*334*1*1*${roundedAmount}*${number}#`;
      
    default:
      throw new Error(`Unknown merchant type: ${type}`);
  }
}

/**
 * Validates amount input
 * Must be between 1 and 150,000 KSh
 */
export function validateAmount(amount: string | number): { valid: boolean; error?: string } {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  if (isNaN(num)) {
    return { valid: false, error: 'Enter a valid amount' };
  }
  
  if (num <= 0) {
    return { valid: false, error: 'Amount must be greater than 0' };
  }
  
  if (num > 150000) {
    return { valid: false, error: 'Amount cannot exceed 150,000 KSh' };
  }
  
  return { valid: true };
}

/**
 * Parses M-PESA QR code URI
 * Expected format: mpesa://lipa?type=paybill|till|phone&number=XXX&account=YYY&name=ZZZ
 */
export function parseQRCode(uri: string): MerchantInfo | null {
  try {
    // Validate URI starts with mpesa://lipa
    if (!uri.startsWith('mpesa://lipa')) {
      return null;
    }
    
    const url = new URL(uri);
    const params = url.searchParams;
    
    const type = params.get('type') as MerchantType;
    const number = params.get('number');
    const account = params.get('account');
    const name = params.get('name') || undefined;
    
    // Validate required fields
    if (!type || !number) {
      return null;
    }
    
    // Validate type
    if (!['phone', 'paybill', 'till'].includes(type)) {
      return null;
    }
    
    // Paybill requires account
    if (type === 'paybill' && !account) {
      return null;
    }
    
    return {
      type,
      number,
      account: account || null,
      name,
    };
  } catch (error) {
    console.error('Error parsing QR code:', error);
    return null;
  }
}

/**
 * Generates Plexus QR code data (simple format for easy scanning)
 * Format:
 * - Phone: "0712345678"
 * - Till: "567890"
 * - Paybill: "123456|ACCOUNT"
 */
export function generateQRCodeURI(merchant: MerchantInfo): string {
  if (merchant.type === 'phone') {
    // Just the phone number
    return merchant.number;
  } else if (merchant.type === 'till') {
    // Just the till number
    return merchant.number;
  } else if (merchant.type === 'paybill') {
    // Business number | Account number
    return `${merchant.number}|${merchant.account || ''}`;
  }
  
  return merchant.number;
}

/**
 * Validates phone number format
 * Must be 10 digits starting with 07 or 01
 */
export function validatePhoneNumber(phone: string): { valid: boolean; error?: string } {
  const cleaned = phone.replace(/\s+/g, '');
  
  if (!/^\d{10}$/.test(cleaned)) {
    return { valid: false, error: 'Phone number must be 10 digits' };
  }
  
  if (!cleaned.startsWith('07') && !cleaned.startsWith('01')) {
    return { valid: false, error: 'Phone number must start with 07 or 01' };
  }
  
  return { valid: true };
}

/**
 * Validates paybill/till number
 * Must be numeric, typically 5-7 digits
 */
export function validateBusinessNumber(number: string): { valid: boolean; error?: string } {
  const cleaned = number.replace(/\s+/g, '');
  
  if (!/^\d+$/.test(cleaned)) {
    return { valid: false, error: 'Must be numeric' };
  }
  
  if (cleaned.length < 3 || cleaned.length > 10) {
    return { valid: false, error: 'Invalid number length' };
  }
  
  return { valid: true };
}
