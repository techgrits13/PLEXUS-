// Test data seeder for development and testing
import { savePermanentQRSlot, addFavorite, addTransaction } from './storage';

// Simple ID generator for React Native
const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Seeds test data for development
 * Call this function to populate the app with sample data
 */
export async function seedTestData() {
  try {
    // Seed Personal QR
    await savePermanentQRSlot({
      slot: 'personal',
      type: 'phone',
      number: '254712345678',
      account: null,
      name: 'John Doe',
      theme: 'default',
      last_updated: new Date().toISOString(),
    });

    // Seed Business QR
    await savePermanentQRSlot({
      slot: 'business',
      type: 'paybill',
      number: '400200',
      account: 'SHOP001',
      name: 'My Shop',
      theme: 'default',
      last_updated: new Date().toISOString(),
    });

    // Seed Favorites
    const favorites = [
      {
        id: generateId(),
        name: 'Java House',
        type: 'paybill' as const,
        number: '123456',
        account: 'ACC001',
        added_date: new Date().toISOString(),
      },
      {
        id: generateId(),
        name: 'Naivas',
        type: 'till' as const,
        number: '654321',
        account: null,
        added_date: new Date().toISOString(),
      },
      {
        id: generateId(),
        name: 'Mom',
        type: 'phone' as const,
        number: '254722222222',
        account: null,
        added_date: new Date().toISOString(),
      },
    ];

    for (const fav of favorites) {
      await addFavorite(fav);
    }

    // Seed Transactions
    const transactions = [
      {
        id: `txn-${generateId()}`,
        merchant_name: 'Java House',
        merchant_type: 'paybill' as const,
        merchant_number: '123456',
        account_number: 'ACC001',
        amount: 500,
        ussd_string: '*334*6*2*123456*ACC001*500#',
        timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(), // 1 hour ago
      },
      {
        id: `txn-${generateId()}`,
        merchant_name: 'Naivas',
        merchant_type: 'till' as const,
        merchant_number: '654321',
        account_number: null,
        amount: 1200,
        ussd_string: '*334*6*1*654321*1200#',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
      },
      {
        id: `txn-${generateId()}`,
        merchant_name: 'Mom',
        merchant_type: 'phone' as const,
        merchant_number: '254722222222',
        account_number: null,
        amount: 2000,
        ussd_string: '*334*1*1*2000*254722222222#',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
      },
      {
        id: `txn-${generateId()}`,
        merchant_name: 'Carrefour',
        merchant_type: 'till' as const,
        merchant_number: '888888',
        account_number: null,
        amount: 3500,
        ussd_string: '*334*6*1*888888*3500#',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(), // 3 days ago
      },
      {
        id: `txn-${generateId()}`,
        merchant_name: 'KFC',
        merchant_type: 'paybill' as const,
        merchant_number: '777777',
        account_number: 'ORDER123',
        amount: 850,
        ussd_string: '*334*6*2*777777*ORDER123*850#',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(), // 4 days ago
      },
    ];

    for (const txn of transactions) {
      await addTransaction(txn);
    }

    console.log('✅ Test data seeded successfully');
    return true;
  } catch (error) {
    console.error('❌ Error seeding test data:', error);
    return false;
  }
}
