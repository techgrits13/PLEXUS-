import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Share,
  Alert,
  useColorScheme,
  Pressable,
  FlatList,
  Animated,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView, Swipeable } from 'react-native-gesture-handler';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';

import {
  getPermanentQRSlot,
  savePermanentQRSlot,
  getFavorites,
  addFavorite,
  removeFavorite,
  getRecentTransactions,
} from '@/utils/storage';
import { generateQRCodeURI, validateAmount } from '@/utils/ussd';
import { initNFC, isNFCAvailable, writeNFCTag } from '@/utils/nfc';
import { PermanentQRSlot, Favorite, Transaction } from '@/types';

// Simple ID generator
const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Animation refs
  const titleGlow = useRef(new Animated.Value(0)).current;
  const cardGlow = useRef(new Animated.Value(0)).current;

  // State
  const [amount, setAmount] = useState('');
  const [amountError, setAmountError] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<'personal' | 'business'>('personal');
  const [permanentQR, setPermanentQR] = useState<PermanentQRSlot | null>(null);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);

  // Load data
  const loadData = async () => {
    try {
      const [qr, favs, txns] = await Promise.all([
        getPermanentQRSlot(selectedSlot),
        getFavorites(),
        getRecentTransactions(5),
      ]);

      setPermanentQR(qr);
      setFavorites(favs);
      setRecentTransactions(txns);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  // Load data on screen focus
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [selectedSlot])
  );

  // Start glow animations on mount
  useEffect(() => {
    // Title glow animation - rhythmic pulsing
    Animated.loop(
      Animated.sequence([
        Animated.timing(titleGlow, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(titleGlow, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Card glow animation - slower, more subtle
    Animated.loop(
      Animated.sequence([
        Animated.timing(cardGlow, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(cardGlow, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Validate amount on change
  const handleAmountChange = (text: string) => {
    setAmount(text);
    
    if (!text) {
      setAmountError('');
      return;
    }

    const validation = validateAmount(text);
    setAmountError(validation.valid ? '' : validation.error || '');
  };

  // Check if scan button should be enabled
  const isScanEnabled = amount && !amountError && parseFloat(amount) > 0;

  // Handle QR share
  const handleShareQR = async () => {
    if (!permanentQR) return;

    try {
      const uri = generateQRCodeURI({
        type: permanentQR.type,
        number: permanentQR.number,
        account: permanentQR.account,
        name: permanentQR.name,
      });

      await Share.share({
        message: `Pay ${permanentQR.name} via M-PESA:\n${uri}`,
        title: 'My M-PESA QR Code',
      });
    } catch (error) {
      console.error('Error sharing QR:', error);
    }
  };

  // Handle scan to pay - no amount needed anymore
  const handleScanToPay = () => {
    router.push('/scan-qr');
  };

  // Handle NFC tag writing
  const handleWriteNFC = async () => {
    if (!permanentQR) return;

    try {
      // Check NFC availability
      const available = await isNFCAvailable();
      if (!available) {
        Alert.alert(
          'NFC Not Available',
          'NFC requires a native build (not available in Expo Go).\n\nTo use NFC:\n1. Build with EAS Build\n2. Install on device\n3. Enable NFC in device settings\n\nFor now, use QR codes instead!',
          [{ text: 'OK' }]
        );
        return;
      }

      // Show instructions
      Alert.alert(
        'Write to NFC Tag',
        'Hold your phone near an NFC tag to write your payment details.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Start Writing',
            onPress: async () => {
              try {
                const result = await writeNFCTag({
                  type: permanentQR.type,
                  number: permanentQR.number,
                  account: permanentQR.account,
                  name: permanentQR.name,
                });

                if (result.success) {
                  Alert.alert(
                    'Success! ✅',
                    'Payment details written to NFC tag. Customers can now tap to pay!',
                    [{ text: 'OK' }]
                  );
                } else {
                  Alert.alert(
                    'Write Failed',
                    result.error || 'Could not write to NFC tag. Please try again.',
                    [{ text: 'OK' }]
                  );
                }
              } catch (error) {
                Alert.alert('Error', 'Failed to write NFC tag. Please try again.');
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error('NFC write error:', error);
      Alert.alert('Error', 'Could not access NFC. Please check your device settings.');
    }
  };

  // Handle favorite tap - prefill payment flow
  const handleFavoriteTap = (favorite: Favorite) => {
    if (!amount || amountError) {
      Alert.alert('Enter Amount', 'Please enter a valid amount first');
      return;
    }

    // Navigate to confirmation with favorite details
    router.push({
      pathname: '/confirm-payment',
      params: {
        amount,
        merchantType: favorite.type,
        merchantNumber: favorite.number,
        merchantAccount: favorite.account || '',
        merchantName: favorite.name,
      },
    });
  };

  // Handle add transaction to favorites
  const handleAddTransactionToFavorites = async (transaction: Transaction) => {
    try {
      const result = await addFavorite({
        id: generateId(),
        name: transaction.merchant_name,
        type: transaction.merchant_type,
        number: transaction.merchant_number,
        account: transaction.account_number,
        added_date: new Date().toISOString(),
      });

      if (result.success) {
        Alert.alert('Success', 'Added to favorites');
        loadData(); // Reload to show new favorite
      } else {
        Alert.alert('Info', result.message || 'Could not add to favorites');
      }
    } catch (error) {
      console.error('Error adding to favorites:', error);
      Alert.alert('Error', 'Failed to add to favorites');
    }
  };

  // Handle remove favorite
  const handleRemoveFavorite = async (favoriteId: string) => {
    Alert.alert(
      'Remove Favorite',
      'Are you sure you want to remove this favorite?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            const success = await removeFavorite(favoriteId);
            if (success) {
              loadData(); // Reload favorites
            }
          },
        },
      ]
    );
  };

  // Colors
  const colors = {
    background: isDark ? '#000' : '#fff',
    surface: isDark ? '#1c1c1e' : '#f2f2f7',
    primary: '#00a86b',
    text: isDark ? '#fff' : '#000',
    textSecondary: isDark ? '#8e8e93' : '#6e6e73',
    border: isDark ? '#38383a' : '#c6c6c8',
    error: '#ff3b30',
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Plexus</Text>
            <Animated.View 
              style={[
                StyleSheet.absoluteFill,
                {
                  opacity: titleGlow,
                }
              ]}
            >
              <Text 
                style={[
                  styles.headerTitle, 
                  { 
                    color: colors.primary,
                    textShadowColor: colors.primary,
                    textShadowRadius: 15,
                    textShadowOffset: { width: 0, height: 0 },
                  }
                ]}
              >
                Plexus
              </Text>
            </Animated.View>
          </View>
          <TouchableOpacity onPress={() => router.push('/settings')}>
            <Ionicons name="settings-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Permanent QR Section */}
        <View style={[styles.qrSection, { backgroundColor: colors.surface }]}>
          {/* Glowing border effect */}
          <Animated.View 
            style={[
              StyleSheet.absoluteFill,
              {
                borderRadius: 16,
                borderWidth: 2,
                borderColor: '#ff3b30',
                opacity: cardGlow.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.2, 0.8],
                }),
              }
            ]}
          />
          
          {/* Card content */}
          <View style={{ position: 'relative', zIndex: 1 }}>
          {/* Toggle */}
          <View style={styles.qrToggle}>
            <Pressable
              style={[
                styles.toggleButton,
                selectedSlot === 'personal' && { backgroundColor: colors.primary },
              ]}
              onPress={() => setSelectedSlot('personal')}
            >
              <Text
                style={[
                  styles.toggleText,
                  { color: selectedSlot === 'personal' ? '#fff' : colors.textSecondary },
                ]}
              >
                Personal
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.toggleButton,
                selectedSlot === 'business' && { backgroundColor: colors.primary },
              ]}
              onPress={() => setSelectedSlot('business')}
            >
              <Text
                style={[
                  styles.toggleText,
                  { color: selectedSlot === 'business' ? '#fff' : colors.textSecondary },
                ]}
              >
                Business
              </Text>
            </Pressable>
          </View>

          {/* QR Code Display */}
          {permanentQR ? (
            <TouchableOpacity style={styles.qrContainer} onPress={handleShareQR}>
              <View style={styles.qrWrapper}>
                <QRCode
                  value={generateQRCodeURI({
                    type: permanentQR.type,
                    number: permanentQR.number,
                    account: permanentQR.account,
                    name: permanentQR.name,
                  })}
                  size={200}
                  backgroundColor="white"
                  color="black"
                />
                {/* Premium icon */}
                <View style={styles.crownIcon}>
                  <Ionicons name="star" size={20} color="#ffd700" />
                </View>
              </View>
              <Text style={[styles.qrName, { color: colors.text }]}>{permanentQR.name}</Text>
              <Text style={[styles.qrNumber, { color: colors.textSecondary }]}>
                {permanentQR.type.toUpperCase()}: {permanentQR.number}
              </Text>
              <Text style={[styles.qrHint, { color: colors.textSecondary }]}>
                Tap to share
              </Text>
              
              {/* NFC Buttons */}
              <View style={styles.nfcButtons}>
                <TouchableOpacity
                  style={[styles.nfcButton, { backgroundColor: colors.primary, flex: 1 }]}
                  onPress={() => router.push({
                    pathname: '/nfc-share',
                    params: {
                      type: permanentQR.type,
                      number: permanentQR.number,
                      account: permanentQR.account || '',
                      name: permanentQR.name,
                    },
                  })}
                >
                  <Ionicons name="phone-portrait" size={20} color="#fff" />
                  <Text style={styles.nfcButtonText}>Share P2P</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.nfcButton, { backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.primary, flex: 1 }]}
                  onPress={handleWriteNFC}
                >
                  <Ionicons name="pricetag" size={20} color={colors.primary} />
                  <Text style={[styles.nfcButtonText, { color: colors.primary }]}>Write Tag</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ) : (
            <View style={styles.qrPlaceholder}>
              <Ionicons name="qr-code-outline" size={80} color={colors.textSecondary} />
              <Text style={[styles.placeholderText, { color: colors.text }]}>
                Set up your permanent QR
              </Text>
              <TouchableOpacity 
                style={[styles.setupButton, { backgroundColor: colors.primary }]}
                onPress={() => router.push('/setup-qr')}
              >
                <Text style={styles.setupButtonText}>Set Up Now</Text>
              </TouchableOpacity>
            </View>
          )}
          </View>
        </View>

        {/* Quick Actions Section */}
        <View style={styles.actionsSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>
          
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.primary }]}
            onPress={handleScanToPay}
          >
            <Ionicons name="qr-code-outline" size={28} color="#fff" />
            <View style={styles.actionButtonContent}>
              <Text style={styles.actionButtonTitle}>Scan QR Code</Text>
              <Text style={styles.actionButtonSubtitle}>Scan to pay instantly</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.primary }]}
            onPress={() => router.push('/nfc-receive')}
          >
            <Ionicons name="wifi" size={28} color={colors.primary} />
            <View style={styles.actionButtonContent}>
              <Text style={[styles.actionButtonTitle, { color: colors.text }]}>Receive via NFC</Text>
              <Text style={[styles.actionButtonSubtitle, { color: colors.textSecondary }]}>Tap phones together</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.primary }]}
            onPress={async () => {
              try {
                await Linking.openURL('tel:*334%23');
              } catch (error) {
                console.error('Error opening M-Pesa:', error);
                Alert.alert('Error', 'Could not open M-Pesa. Please dial *334# manually.');
              }
            }}
          >
            <Ionicons name="create-outline" size={28} color={colors.primary} />
            <View style={styles.actionButtonContent}>
              <Text style={[styles.actionButtonTitle, { color: colors.text }]}>Manual Entry</Text>
              <Text style={[styles.actionButtonSubtitle, { color: colors.textSecondary }]}>Open M-Pesa directly</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Favorites Section */}
        {favorites.length > 0 && (
          <View style={styles.favoritesSection}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Favorites</Text>
              <Text style={[styles.sectionCount, { color: colors.textSecondary }]}>
                {favorites.length}/10
              </Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {favorites.map((fav) => (
                <TouchableOpacity
                  key={fav.id}
                  style={[styles.favoriteCard, { backgroundColor: colors.surface }]}
                  onPress={() => handleFavoriteTap(fav)}
                  onLongPress={() => handleRemoveFavorite(fav.id)}
                >
                  <View style={[styles.favoriteIcon, { backgroundColor: colors.primary }]}>
                    <Ionicons 
                      name={fav.type === 'phone' ? 'person-outline' : fav.type === 'till' ? 'storefront-outline' : 'business-outline'} 
                      size={24} 
                      color="#fff" 
                    />
                  </View>
                  <Text style={[styles.favoriteName, { color: colors.text }]} numberOfLines={1}>
                    {fav.name}
                  </Text>
                  <Text style={[styles.favoriteType, { color: colors.textSecondary }]}>
                    {fav.type.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Recent Transactions */}
        {recentTransactions.length > 0 && (
          <View style={styles.transactionsSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Transactions</Text>
            {recentTransactions.map((txn) => (
              <Swipeable
                key={txn.id}
                renderRightActions={() => (
                  <TouchableOpacity
                    style={[styles.swipeAction, { backgroundColor: colors.primary }]}
                    onPress={() => handleAddTransactionToFavorites(txn)}
                  >
                    <Ionicons name="heart-outline" size={24} color="#fff" />
                    <Text style={styles.swipeActionText}>Favorite</Text>
                  </TouchableOpacity>
                )}
              >
                <View
                  style={[styles.transactionCard, { backgroundColor: colors.surface }]}
                >
                  <View style={styles.transactionLeft}>
                    <Text style={[styles.transactionName, { color: colors.text }]}>
                      {txn.merchant_name}
                    </Text>
                    <Text style={[styles.transactionDate, { color: colors.textSecondary }]}>
                      {new Date(txn.timestamp).toLocaleDateString()}
                    </Text>
                  </View>
                  <Text style={[styles.transactionAmount, { color: colors.text }]}>
                    KSh {txn.amount.toLocaleString()}
                  </Text>
                </View>
              </Swipeable>
            ))}
          </View>
        )}

        {/* Banner Ad Placeholder */}
        <View style={[styles.bannerAd, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.bannerText, { color: colors.textSecondary }]}>
            Support Plexus — unlock QR themes when online
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  qrSection: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    alignItems: 'center',
  },
  qrToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 8,
    padding: 4,
    marginBottom: 20,
  },
  toggleButton: {
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 6,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
  },
  qrContainer: {
    alignItems: 'center',
  },
  qrWrapper: {
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    position: 'relative',
  },
  crownIcon: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
  qrName: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 12,
  },
  qrNumber: {
    fontSize: 14,
    marginTop: 4,
  },
  qrHint: {
    fontSize: 12,
    marginTop: 8,
  },
  nfcButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    width: '100%',
  },
  nfcButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
  },
  nfcButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  qrPlaceholder: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  placeholderText: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 16,
    marginBottom: 16,
  },
  setupButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  setupButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  actionsSection: {
    marginBottom: 24,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 16,
    marginBottom: 12,
    gap: 16,
  },
  actionButtonContent: {
    flex: 1,
  },
  actionButtonTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  actionButtonSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.8)',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionCount: {
    fontSize: 14,
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
  },
  currencyLabel: {
    fontSize: 18,
    fontWeight: '600',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 14,
    marginTop: 8,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderRadius: 12,
    marginTop: 16,
    gap: 8,
  },
  scanButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  manualButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderRadius: 12,
    marginTop: 12,
    borderWidth: 2,
    gap: 8,
  },
  manualButtonText: {
    fontSize: 18,
    fontWeight: '600',
  },
  favoritesSection: {
    marginBottom: 24,
  },
  favoriteCard: {
    width: 100,
    padding: 12,
    borderRadius: 12,
    marginRight: 12,
    alignItems: 'center',
  },
  favoriteIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  favoriteName: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  favoriteType: {
    fontSize: 11,
    marginTop: 2,
  },
  transactionsSection: {
    marginBottom: 24,
  },
  transactionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  transactionLeft: {
    flex: 1,
  },
  transactionName: {
    fontSize: 16,
    fontWeight: '600',
  },
  transactionDate: {
    fontSize: 14,
    marginTop: 4,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  swipeAction: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 100,
    borderRadius: 12,
    marginBottom: 8,
  },
  swipeActionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  bannerAd: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 16,
  },
  bannerText: {
    fontSize: 14,
    textAlign: 'center',
  },
});
