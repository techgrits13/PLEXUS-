import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCameraPermissions } from 'expo-camera';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';

import { initNFC, isNFCAvailable } from '@/utils/nfc';

const ONBOARDING_KEY = '@plexus_onboarding_complete';

export default function OnboardingScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [currentStep, setCurrentStep] = useState(0);

  const colors = {
    background: isDark ? '#000' : '#fff',
    surface: isDark ? '#1c1c1e' : '#f2f2f7',
    primary: '#00a86b',
    text: isDark ? '#fff' : '#000',
    textSecondary: isDark ? '#8e8e93' : '#6e6e73',
  };

  const steps = [
    {
      icon: 'hand-right',
      title: 'Karibu Plexus! 👋',
      description: 'Fast, offline M-Pesa payments.\nScan QR codes or tap NFC tags to pay instantly.',
      action: 'Get Started',
    },
    {
      icon: 'camera',
      title: 'Camera Access 📸',
      description: 'We need camera access to scan QR codes for payments.',
      action: 'Enable Camera',
      permission: 'camera',
    },
    {
      icon: 'wifi',
      title: 'NFC (Optional) 📡',
      description: 'Enable NFC to tap-to-pay with NFC tags. You can skip this and use QR codes only.',
      action: 'Enable NFC',
      permission: 'nfc',
      optional: true,
    },
    {
      icon: 'checkmark-circle',
      title: 'All Set! 🎉',
      description: 'You\'re ready to make fast M-Pesa payments. Safi kabisa!',
      action: 'Start Using Plexus',
    },
  ];

  const currentStepData = steps[currentStep];

  const handleNext = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Handle permission requests
    if (currentStepData.permission === 'camera') {
      const result = await requestCameraPermission();
      if (!result.granted) {
        Alert.alert(
          'Camera Required',
          'Camera access is required to scan QR codes. Please enable it in settings.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]
        );
        return;
      }
    }

    if (currentStepData.permission === 'nfc') {
      try {
        const available = await isNFCAvailable();
        if (!available) {
          Alert.alert(
            'NFC Not Available',
            'NFC is not supported or disabled. You can still use QR codes!',
            [
              { text: 'Skip NFC', onPress: () => moveToNextStep() },
              { text: 'Open Settings', onPress: () => Linking.openSettings() },
            ]
          );
          return;
        }
        await initNFC();
      } catch (error) {
        // NFC not available - that's okay, skip it
        console.log('NFC not available, skipping');
      }
    }

    moveToNextStep();
  };

  const moveToNextStep = async () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete onboarding
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace('/');
    }
  };

  const handleSkip = async () => {
    if (currentStepData.optional) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      moveToNextStep();
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          {steps.map((_, index) => (
            <View
              key={index}
              style={[
                styles.progressDot,
                {
                  backgroundColor: index <= currentStep ? colors.primary : colors.surface,
                },
              ]}
            />
          ))}
        </View>

        {/* Icon */}
        <View style={[styles.iconContainer, { backgroundColor: colors.surface }]}>
          <Ionicons name={currentStepData.icon as any} size={80} color={colors.primary} />
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: colors.text }]}>
          {currentStepData.title}
        </Text>

        {/* Description */}
        <Text style={[styles.description, { color: colors.textSecondary }]}>
          {currentStepData.description}
        </Text>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={handleNext}
          >
            <Text style={styles.buttonText}>{currentStepData.action}</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </TouchableOpacity>

          {currentStepData.optional && (
            <TouchableOpacity
              style={[styles.skipButton]}
              onPress={handleSkip}
            >
              <Text style={[styles.skipText, { color: colors.textSecondary }]}>
                Skip for now
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 40,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  iconContainer: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 48,
    paddingHorizontal: 16,
  },
  actions: {
    width: '100%',
    gap: 16,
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
  skipButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  skipText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
