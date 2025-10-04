// Data models for Plexus

export type MerchantType = 'phone' | 'paybill' | 'till';

export interface PermanentQRSlot {
  slot: 'personal' | 'business';
  type: MerchantType;
  number: string;
  account: string | null;
  name: string;
  theme: string;
  last_updated: string;
}

export interface Favorite {
  id: string;
  name: string;
  type: MerchantType;
  number: string;
  account: string | null;
  added_date: string;
}

export interface Transaction {
  id: string;
  merchant_name: string;
  merchant_type: MerchantType;
  merchant_number: string;
  account_number: string | null;
  amount: number;
  ussd_string: string;
  timestamp: string;
}
