import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { RewardedAd, RewardedAdEventType, AdEventType, TestIds } from 'react-native-google-mobile-ads';
import { isDevClient } from '@/utils/dev';
import * as Haptics from 'expo-haptics';

import { grantPremiumAccess } from '@/utils/premium';
import { AD_UNITS } from '@/constants/ads';

const rewardedAd = isDevClient() ? RewardedAd.createForAdRequest(AD_UNITS.rewarded || TestIds.REWARDED) : null;

export default function PremiumUpgradeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [adLoaded, setAdLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showingAd, setShowingAd] = useState(false);

  const colors = {
    background: isDark ? '#000' : '#fff',
    surface: isDark ? '#1c1c1e' : '#f2f2f7',
    primary: '#00a86b',
    text: isDark ? '#fff' : '#000',
    textSecondary: isDark ? '#8e8e93' : '#6e6e73',
  };

  useEffect(() => {
    // Load the rewarded ad
    const unsubscribeLoaded = rewardedAd?.addAdEventListener(RewardedAdEventType.LOADED, () => {
      setAdLoaded(true);
      setLoading(false);
    });

    const unsubscribeEarned = rewardedAd?.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      async (reward) => {
        // User watched the ad, grant premium access
        await handleRewardEarned();
      }
    );

    const unsubscribeClosed = rewardedAd?.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        setShowingAd(false);
      }
    );

    // Load the ad
    if (rewardedAd) {
      rewardedAd.load();
    }

    return () => {
      unsubscribeLoaded?.();
      unsubscribeEarned?.();
      unsubscribeClosed?.();
    };
  }, []);

  const handleRewardEarned = async () => {
    try {
      await grantPremiumAccess();
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      Alert.alert(
        'Premium Unlocked! 🎉',
        'You now have 7 days of premium access!\n\n✅ No ads\n✅ Unlimited transactions\n✅ Priority support',
        [
          {
            text: 'Awesome!',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      console.error('Error granting premium:', error);
      Alert.alert('Error', 'Failed to unlock premium. Please try again.');
    }
  };

  const handleWatchAd = async () => {
    if (!adLoaded || !rewardedAd) {
      Alert.alert('Loading', 'Ad is still loading. Please wait...');
      return;
    }

    try {
      setShowingAd(true);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      rewardedAd?.show();
    } catch (error) {
      console.error('Error showing ad:', error);
      setShowingAd(false);
      Alert.alert('Error', 'Failed to show ad. Please try again.');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Unlock Premium</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.content}>
        {/* Premium Icon */}
        <View style={[styles.iconContainer, { backgroundColor: colors.primary }]}>
          <Ionicons name="star" size={80} color="#fff" />
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: colors.text }]}>
          Get 7 Days Premium Free!
        </Text>

        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Watch a short ad to unlock premium features
        </Text>

        {/* Features */}
        <View style={styles.features}>
          <View style={styles.feature}>
            <Ionicons name="close-circle" size={24} color={colors.primary} />
            <Text style={[styles.featureText, { color: colors.text }]}>
              No banner ads
            </Text>
          </View>

          <View style={styles.feature}>
            <Ionicons name="infinite" size={24} color={colors.primary} />
            <Text style={[styles.featureText, { color: colors.text }]}>
              Unlimited transactions
            </Text>
          </View>

          <View style={styles.feature}>
            <Ionicons name="flash" size={24} color={colors.primary} />
            <Text style={[styles.featureText, { color: colors.text }]}>
              Priority support
            </Text>
          </View>

          <View style={styles.feature}>
            <Ionicons name="shield-checkmark" size={24} color={colors.primary} />
            <Text style={[styles.featureText, { color: colors.text }]}>
              Enhanced security
            </Text>
          </View>
        </View>

        {/* Watch Ad Button */}
        {loading ? (
          <View style={[styles.button, { backgroundColor: colors.surface }]}>
            <ActivityIndicator color={colors.primary} />
            <Text style={[styles.buttonText, { color: colors.textSecondary }]}>
              Loading ad...
            </Text>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={handleWatchAd}
            disabled={showingAd}
          >
            <Ionicons name="play-circle" size={24} color="#fff" />
            <Text style={styles.buttonText}>
              {showingAd ? 'Showing ad...' : 'Watch Ad & Unlock'}
            </Text>
          </TouchableOpacity>
        )}

        {/* Info */}
        <Text style={[styles.info, { color: colors.textSecondary }]}>
          💡 You can renew premium anytime by watching another ad
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
  },
  features: {
    width: '100%',
    marginBottom: 40,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 16,
  },
  featureText: {
    fontSize: 16,
    fontWeight: '500',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 16,
    gap: 12,
    width: '100%',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  info: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 24,
  },
});
