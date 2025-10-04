import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { isDevClient } from '@/utils/dev';

import { getRecentTransactions } from '@/utils/storage';
import { checkPremiumStatus, PremiumStatus } from '@/utils/premium';
import { AD_UNITS } from '@/constants/ads';
import { Transaction } from '@/types';
import { router } from 'expo-router';

export default function TransactionsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [premiumStatus, setPremiumStatus] = useState<PremiumStatus>({
    isPremium: false,
    expiryDate: null,
    daysRemaining: 0,
  });
  const [loading, setLoading] = useState(true);

  const colors = {
    background: isDark ? '#000' : '#fff',
    surface: isDark ? '#1c1c1e' : '#f2f2f7',
    primary: '#00a86b',
    text: isDark ? '#fff' : '#000',
    textSecondary: isDark ? '#8e8e93' : '#6e6e73',
    border: isDark ? '#38383a' : '#c6c6c8',
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [txns, premium] = await Promise.all([
        getRecentTransactions(),
        checkPremiumStatus(),
      ]);
      setTransactions(txns);
      setPremiumStatus(premium);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgradeToPremium = () => {
    router.push('/premium-upgrade');
  };

  const getTypeIcon = (type: string) => {
    if (type === 'phone') return 'call';
    if (type === 'till') return 'storefront';
    return 'business';
  };

  const getTypeColor = (type: string) => {
    if (type === 'phone') return '#007aff';
    if (type === 'till') return '#00a86b';
    return '#ff9500';
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Transactions</Text>
        {premiumStatus.isPremium && (
          <View style={[styles.premiumBadge, { backgroundColor: colors.primary }]}>
            <Ionicons name="star" size={16} color="#fff" />
            <Text style={styles.premiumText}>Premium</Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Premium Status Card */}
        {!premiumStatus.isPremium ? (
          <View style={[styles.premiumCard, { backgroundColor: colors.surface }]}>
            <View style={styles.premiumCardHeader}>
              <Ionicons name="lock-closed" size={32} color={colors.primary} />
              <Text style={[styles.premiumCardTitle, { color: colors.text }]}>
                Unlock Premium
              </Text>
            </View>
            <Text style={[styles.premiumCardDesc, { color: colors.textSecondary }]}>
              Watch a short ad to get 7 days of premium access!
            </Text>
            <TouchableOpacity
              style={[styles.upgradeButton, { backgroundColor: colors.primary }]}
              onPress={handleUpgradeToPremium}
            >
              <Ionicons name="play-circle" size={20} color="#fff" />
              <Text style={styles.upgradeButtonText}>Watch Ad & Unlock</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.premiumCard, { backgroundColor: colors.primary }]}>
            <View style={styles.premiumCardHeader}>
              <Ionicons name="checkmark-circle" size={32} color="#fff" />
              <Text style={[styles.premiumCardTitle, { color: '#fff' }]}>
                Premium Active
              </Text>
            </View>
            <Text style={[styles.premiumCardDesc, { color: 'rgba(255,255,255,0.9)' }]}>
              {premiumStatus.daysRemaining} days remaining
            </Text>
          </View>
        )}

        {/* Banner Ad (only for non-premium users) */}
        {!premiumStatus.isPremium && isDevClient() && AD_UNITS.banner && (
          <View style={styles.adContainer}>
            <BannerAd
              unitId={AD_UNITS.banner}
              size={BannerAdSize.BANNER}
              requestOptions={{
                requestNonPersonalizedAdsOnly: false,
              }}
            />
          </View>
        )}

        {/* Transactions List */}
        <View style={styles.transactionsSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Recent Transactions
          </Text>

          {transactions.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={64} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No transactions yet
              </Text>
              <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                Your payment history will appear here
              </Text>
            </View>
          ) : (
            transactions.map((transaction, index) => (
              <View key={transaction.id}>
                <View style={[styles.transactionCard, { backgroundColor: colors.surface }]}>
                  <View
                    style={[
                      styles.transactionIcon,
                      { backgroundColor: getTypeColor(transaction.merchant_type) + '20' },
                    ]}
                  >
                    <Ionicons
                      name={getTypeIcon(transaction.merchant_type)}
                      size={24}
                      color={getTypeColor(transaction.merchant_type)}
                    />
                  </View>

                  <View style={styles.transactionInfo}>
                    <Text style={[styles.transactionName, { color: colors.text }]}>
                      {transaction.merchant_name || 'Payment'}
                    </Text>
                    <Text style={[styles.transactionDetail, { color: colors.textSecondary }]}>
                      {transaction.merchant_type.toUpperCase()}: {transaction.merchant_number}
                    </Text>
                    <Text style={[styles.transactionDate, { color: colors.textSecondary }]}>
                      {new Date(transaction.timestamp).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  </View>

                  <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                </View>

                {/* Banner Ad every 3 transactions (only for non-premium) */}
                {!premiumStatus.isPremium && isDevClient() && (index + 1) % 3 === 0 && AD_UNITS.banner && (
                  <View style={styles.adContainer}>
                    <BannerAd
                      unitId={AD_UNITS.banner}
                      size={BannerAdSize.MEDIUM_RECTANGLE}
                      requestOptions={{
                        requestNonPersonalizedAdsOnly: false,
                      }}
                    />
                  </View>
                )}
              </View>
            ))
          )}
        </View>

        {/* Bottom spacing */}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  premiumText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  scrollView: {
    flex: 1,
  },
  premiumCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 16,
  },
  premiumCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  premiumCardTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  premiumCardDesc: {
    fontSize: 14,
    marginBottom: 16,
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  upgradeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  adContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  transactionsSection: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
  },
  transactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  transactionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  transactionDetail: {
    fontSize: 14,
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 12,
  },
});
