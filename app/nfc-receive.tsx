import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  Animated,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';

import { startNFCListening, stopNFCListening, NFCPaymentData } from '@/utils/nfc';

export default function NFCReceiveScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [listening, setListening] = useState(false);
  const [received, setReceived] = useState(false);
  const [paymentData, setPaymentData] = useState<NFCPaymentData | null>(null);

  // Pulse animation
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const colors = {
    background: isDark ? '#000' : '#fff',
    surface: isDark ? '#1c1c1e' : '#f2f2f7',
    primary: '#00a86b',
    text: isDark ? '#fff' : '#000',
    textSecondary: isDark ? '#8e8e93' : '#6e6e73',
    border: isDark ? '#38383a' : '#c6c6c8',
  };

  useEffect(() => {
    startListening();
    return () => {
      stopNFCListening();
    };
  }, []);

  useEffect(() => {
    if (listening && !received) {
      startPulseAnimation();
    }
  }, [listening, received]);

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const startListening = async () => {
    setListening(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const success = await startNFCListening(
      (data) => {
        // Received payment data!
        handlePaymentReceived(data);
      },
      (error) => {
        setListening(false);
        Alert.alert('Listening Failed', error);
      }
    );

    if (!success) {
      Alert.alert(
        'NFC Not Available',
        'NFC requires a native build. Use QR codes instead!',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    }
  };

  const handlePaymentReceived = async (data: NFCPaymentData) => {
    setReceived(true);
    setPaymentData(data);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Copy to clipboard
    let copyText = '';
    if (data.type === 'phone') {
      copyText = data.id;
    } else if (data.type === 'till') {
      copyText = data.id;
    } else if (data.type === 'paybill') {
      copyText = `${data.id}\n${data.account || ''}`;
    }

    await Clipboard.setStringAsync(copyText);
  };

  const handleOpenMPesa = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await Linking.openURL('tel:*334%23');
      setTimeout(() => {
        router.replace('/');
      }, 500);
    } catch (error) {
      Alert.alert('Error', 'Could not open M-Pesa. Please dial *334# manually.');
    }
  };

  const handleCopyAgain = async () => {
    if (!paymentData) return;

    let copyText = '';
    if (paymentData.type === 'phone') {
      copyText = paymentData.id;
    } else if (paymentData.type === 'till') {
      copyText = paymentData.id;
    } else if (paymentData.type === 'paybill') {
      copyText = `${paymentData.id}\n${paymentData.account || ''}`;
    }

    await Clipboard.setStringAsync(copyText);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Copied!', 'Payment details copied to clipboard.');
  };

  const getIcon = () => {
    if (!paymentData) return 'wifi';
    if (paymentData.type === 'phone') return 'call';
    if (paymentData.type === 'till') return 'storefront';
    return 'business';
  };

  const getTypeLabel = () => {
    if (!paymentData) return '';
    return paymentData.type.toUpperCase();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Receive via NFC</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.content}>
        {/* NFC Icon with Pulse */}
        <Animated.View
          style={[
            styles.nfcIcon,
            {
              backgroundColor: received ? colors.primary : colors.surface,
              transform: [{ scale: received ? 1 : pulseAnim }],
            },
          ]}
        >
          <Ionicons
            name={received ? getIcon() : 'wifi'}
            size={80}
            color={received ? '#fff' : colors.primary}
          />
        </Animated.View>

        {/* Status Text */}
        <Text style={[styles.title, { color: colors.text }]}>
          {!received && 'Listening for NFC...'}
          {received && 'Payment Details Received! 📲'}
        </Text>

        <Text style={[styles.description, { color: colors.textSecondary }]}>
          {!received && 'Hold your phone near another phone to receive payment details'}
          {received && 'Details copied to clipboard. Ready to pay!'}
        </Text>

        {/* Payment Info (when received) */}
        {received && paymentData && (
          <>
            <View style={[styles.infoCard, { backgroundColor: colors.surface }]}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
                {getTypeLabel()}
              </Text>
              {paymentData.name && (
                <Text style={[styles.infoValue, { color: colors.text }]}>
                  {paymentData.name}
                </Text>
              )}
              <Text style={[styles.infoDetail, { color: colors.text }]}>
                {paymentData.id}
              </Text>
              {paymentData.account && (
                <Text style={[styles.infoDetail, { color: colors.textSecondary }]}>
                  Account: {paymentData.account}
                </Text>
              )}
            </View>

            {/* Smart M-Pesa Guide */}
            <View style={[styles.guideCard, { backgroundColor: colors.background, borderColor: colors.primary }]}>
              <Text style={[styles.guideTitle, { color: colors.primary }]}>
                📱 M-Pesa Guide
              </Text>
              {paymentData.type === 'phone' && (
                <Text style={[styles.guideSteps, { color: colors.text }]}>
                  1. Tap "Open M-Pesa" below{'\n'}
                  2. Select "Send Money"{'\n'}
                  3. Select "Enter Phone Number"{'\n'}
                  4. <Text style={{ fontWeight: '700', color: colors.primary }}>Paste: {paymentData.id}</Text>{'\n'}
                  5. Enter amount & PIN
                </Text>
              )}
              {paymentData.type === 'till' && (
                <Text style={[styles.guideSteps, { color: colors.text }]}>
                  1. Tap "Open M-Pesa" below{'\n'}
                  2. Select "Lipa na M-Pesa"{'\n'}
                  3. Select "Buy Goods and Services"{'\n'}
                  4. Select "Enter Till Number"{'\n'}
                  5. <Text style={{ fontWeight: '700', color: colors.primary }}>Paste: {paymentData.id}</Text>{'\n'}
                  6. Enter amount & PIN
                </Text>
              )}
              {paymentData.type === 'paybill' && (
                <Text style={[styles.guideSteps, { color: colors.text }]}>
                  1. Tap "Open M-Pesa" below{'\n'}
                  2. Select "Lipa na M-Pesa"{'\n'}
                  3. Select "Pay Bill"{'\n'}
                  4. Select "Enter Business Number"{'\n'}
                  5. <Text style={{ fontWeight: '700', color: colors.primary }}>Paste business: {paymentData.id}</Text>{'\n'}
                  6. <Text style={{ fontWeight: '700', color: colors.primary }}>Paste account: {paymentData.account}</Text>{'\n'}
                  7. Enter amount & PIN
                </Text>
              )}
            </View>
          </>
        )}

        {/* Actions (when received) */}
        {received && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.button, { backgroundColor: colors.primary }]}
              onPress={handleOpenMPesa}
            >
              <Text style={styles.buttonText}>Open M-Pesa</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.copyButton, { borderColor: colors.border }]}
              onPress={handleCopyAgain}
            >
              <Ionicons name="copy-outline" size={20} color={colors.primary} />
              <Text style={[styles.copyButtonText, { color: colors.primary }]}>
                Copy Again
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Waiting message */}
        {!received && (
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            💡 Tip: Make sure NFC is enabled in your device settings
          </Text>
        )}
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
  nfcIcon: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 16,
  },
  infoCard: {
    width: '100%',
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  infoValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  infoDetail: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  actions: {
    width: '100%',
    gap: 12,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    gap: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 2,
    gap: 8,
  },
  copyButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  hint: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 24,
  },
  guideCard: {
    width: '100%',
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  guideTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  guideSteps: {
    fontSize: 14,
    lineHeight: 24,
  },
});
