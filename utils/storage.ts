// AsyncStorage utilities for Plexus
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PermanentQRSlot, Favorite, Transaction } from '@/types';

// Storage keys
const KEYS = {
  PERMANENT_QR_SLOTS: 'permanent_qr_slots',
  FAVORITES: 'favorites',
  TRANSACTIONS: 'transactions',
};

// Maximum limits for scalability (4M+ users)
const LIMITS = {
  MAX_TRANSACTIONS: 100,
  MAX_FAVORITES: 10,
  TRANSACTION_RETENTION_DAYS: 180, // 6 months
};

// ==================== Permanent QR Slots ====================

export async function getPermanentQRSlots(): Promise<PermanentQRSlot[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.PERMANENT_QR_SLOTS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading permanent QR slots:', error);
    return [];
  }
}

export async function savePermanentQRSlot(slot: PermanentQRSlot): Promise<boolean> {
  try {
    const slots = await getPermanentQRSlots();
    const existingIndex = slots.findIndex((s) => s.slot === slot.slot);
    
    if (existingIndex >= 0) {
      slots[existingIndex] = slot;
    } else {
      slots.push(slot);
    }
    
    await AsyncStorage.setItem(KEYS.PERMANENT_QR_SLOTS, JSON.stringify(slots));
    return true;
  } catch (error) {
    console.error('Error saving permanent QR slot:', error);
    return false;
  }
}

export async function getPermanentQRSlot(slotType: 'personal' | 'business'): Promise<PermanentQRSlot | null> {
  try {
    const slots = await getPermanentQRSlots();
    return slots.find((s) => s.slot === slotType) || null;
  } catch (error) {
    console.error('Error getting permanent QR slot:', error);
    return null;
  }
}

// ==================== Favorites ====================

export async function getFavorites(): Promise<Favorite[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.FAVORITES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading favorites:', error);
    return [];
  }
}

export async function addFavorite(favorite: Favorite): Promise<{ success: boolean; message?: string }> {
  try {
    const favorites = await getFavorites();
    
    // Check for duplicates
    const isDuplicate = favorites.some(
      (f) => f.type === favorite.type && f.number === favorite.number
    );
    
    if (isDuplicate) {
      return { success: false, message: 'Merchant already in favorites' };
    }
    
    // Check limit
    if (favorites.length >= LIMITS.MAX_FAVORITES) {
      return { success: false, message: `Maximum ${LIMITS.MAX_FAVORITES} favorites allowed` };
    }
    
    favorites.unshift(favorite); // Add to beginning
    await AsyncStorage.setItem(KEYS.FAVORITES, JSON.stringify(favorites));
    return { success: true };
  } catch (error) {
    console.error('Error adding favorite:', error);
    return { success: false, message: 'Failed to add favorite' };
  }
}

export async function removeFavorite(id: string): Promise<boolean> {
  try {
    const favorites = await getFavorites();
    const filtered = favorites.filter((f) => f.id !== id);
    await AsyncStorage.setItem(KEYS.FAVORITES, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error removing favorite:', error);
    return false;
  }
}

// ==================== Transactions ====================

export async function getTransactions(): Promise<Transaction[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
    const transactions: Transaction[] = data ? JSON.parse(data) : [];
    
    // Clean old transactions (older than 6 months)
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - LIMITS.TRANSACTION_RETENTION_DAYS);
    
    const filtered = transactions.filter((t) => {
      const txDate = new Date(t.timestamp);
      return txDate >= cutoffDate;
    });
    
    // If we cleaned any, save back
    if (filtered.length !== transactions.length) {
      await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(filtered));
    }
    
    return filtered;
  } catch (error) {
    console.error('Error reading transactions:', error);
    return [];
  }
}

export async function addTransaction(transaction: Transaction): Promise<boolean> {
  try {
    let transactions = await getTransactions();
    
    // Add new transaction at the beginning
    transactions.unshift(transaction);
    
    // Keep only last MAX_TRANSACTIONS
    if (transactions.length > LIMITS.MAX_TRANSACTIONS) {
      transactions = transactions.slice(0, LIMITS.MAX_TRANSACTIONS);
    }
    
    await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));
    return true;
  } catch (error) {
    console.error('Error adding transaction:', error);
    return false;
  }
}

export async function getRecentTransactions(limit: number = 5): Promise<Transaction[]> {
  try {
    const transactions = await getTransactions();
    return transactions.slice(0, limit);
  } catch (error) {
    console.error('Error getting recent transactions:', error);
    return [];
  }
}

// ==================== Utility Functions ====================

export async function clearAllData(): Promise<boolean> {
  try {
    await AsyncStorage.multiRemove([
      KEYS.PERMANENT_QR_SLOTS,
      KEYS.FAVORITES,
      KEYS.TRANSACTIONS,
    ]);
    return true;
  } catch (error) {
    console.error('Error clearing data:', error);
    return false;
  }
}
