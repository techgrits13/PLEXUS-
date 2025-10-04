import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  Animated,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { startNFCSharing, stopNFCListening } from '@/utils/nfc';
import { MerchantType } from '@/types';

export default function NFCShareScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const params = useLocalSearchParams();

  const [sharing, setSharing] = useState(false);
  const [success, setSuccess] = useState(false);

  // Ripple animation
  const ripple1 = useRef(new Animated.Value(0)).current;
  const ripple2 = useRef(new Animated.Value(0)).current;
  const ripple3 = useRef(new Animated.Value(0)).current;

  const colors = {
    background: isDark ? '#000' : '#fff',
    surface: isDark ? '#1c1c1e' : '#f2f2f7',
    primary: '#00a86b',
    text: isDark ? '#fff' : '#000',
    textSecondary: isDark ? '#8e8e93' : '#6e6e73',
  };

  useEffect(() => {
    if (sharing) {
      startRippleAnimation();
    }
  }, [sharing]);

  const startRippleAnimation = () => {
    const createRipple = (ripple: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(ripple, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(ripple, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    createRipple(ripple1, 0);
    createRipple(ripple2, 666);
    createRipple(ripple3, 1333);
  };

  const handleStartSharing = async () => {
    setSharing(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const merchant = {
      type: params.type as MerchantType,
      number: params.number as string,
      account: params.account as string | null,
      name: params.name as string,
    };

    startNFCSharing(
      merchant,
      () => {
        // Success!
        setSuccess(true);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        
        setTimeout(() => {
          router.back();
        }, 2000);
      },
      (error) => {
        // Error
        setSharing(false);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert('Sharing Failed', error);
      }
    );
  };

  const handleCancel = () => {
    stopNFCListening();
    router.back();
  };

  const getRippleStyle = (ripple: Animated.Value) => ({
    transform: [
      {
        scale: ripple.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 2.5],
        }),
      },
    ],
    opacity: ripple.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [0.6, 0.3, 0],
    }),
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Share via NFC</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.content}>
        {/* NFC Icon with Ripples */}
        <View style={styles.nfcContainer}>
          {sharing && !success && (
            <>
              <Animated.View
                style={[
                  styles.ripple,
                  { borderColor: colors.primary },
                  getRippleStyle(ripple1),
                ]}
              />
              <Animated.View
                style={[
                  styles.ripple,
                  { borderColor: colors.primary },
                  getRippleStyle(ripple2),
                ]}
              />
              <Animated.View
                style={[
                  styles.ripple,
                  { borderColor: colors.primary },
                  getRippleStyle(ripple3),
                ]}
              />
            </>
          )}

          <View style={[styles.nfcIcon, { backgroundColor: success ? colors.primary : colors.surface }]}>
            <Ionicons
              name={success ? 'checkmark' : 'wifi'}
              size={80}
              color={success ? '#fff' : colors.primary}
            />
          </View>
        </View>

        {/* Status Text */}
        <Text style={[styles.title, { color: colors.text }]}>
          {!sharing && 'Ready to Share'}
          {sharing && !success && 'Hold Phones Together'}
          {success && 'Shared Successfully! ✅'}
        </Text>

        <Text style={[styles.description, { color: colors.textSecondary }]}>
          {!sharing && 'Tap below to start NFC sharing mode'}
          {sharing && !success && 'Touch the back of your phones together (2-4cm range)'}
          {success && 'Payment details transferred!'}
        </Text>

        {/* Payment Info */}
        <View style={[styles.infoCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Sharing</Text>
          <Text style={[styles.infoValue, { color: colors.text }]}>
            {params.name}
          </Text>
          <Text style={[styles.infoDetail, { color: colors.textSecondary }]}>
            {(params.type as string).toUpperCase()}: {params.number}
          </Text>
        </View>

        {/* Action Button */}
        {!sharing && (
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={handleStartSharing}
          >
            <Ionicons name="wifi" size={24} color="#fff" />
            <Text style={styles.buttonText}>Start Sharing</Text>
          </TouchableOpacity>
        )}

        {sharing && !success && (
          <TouchableOpacity
            style={[styles.cancelButton, { borderColor: colors.textSecondary }]}
            onPress={handleCancel}
          >
            <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>
              Cancel
            </Text>
          </TouchableOpacity>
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
  nfcContainer: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  ripple: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 3,
  },
  nfcIcon: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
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
    marginBottom: 32,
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
    marginBottom: 4,
  },
  infoDetail: {
    fontSize: 14,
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
  cancelButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
    borderWidth: 2,
    width: '100%',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
