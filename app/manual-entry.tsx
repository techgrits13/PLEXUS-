import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  useColorScheme,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';

import { validatePhoneNumber, validateBusinessNumber } from '@/utils/ussd';
import { MerchantType } from '@/types';

export default function ManualEntryScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const params = useLocalSearchParams();
  const amount = params.amount as string;

  const [merchantType, setMerchantType] = useState<MerchantType>('phone');
  const [merchantName, setMerchantName] = useState('');
  const [number, setNumber] = useState('');
  const [account, setAccount] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const colors = {
    background: isDark ? '#000' : '#fff',
    surface: isDark ? '#1c1c1e' : '#f2f2f7',
    primary: '#00a86b',
    text: isDark ? '#fff' : '#000',
    textSecondary: isDark ? '#8e8e93' : '#6e6e73',
    border: isDark ? '#38383a' : '#c6c6c8',
    error: '#ff3b30',
  };

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    // Merchant name is optional - will use number if not provided

    if (!number.trim()) {
      newErrors.number = 'Number is required';
    } else {
      if (merchantType === 'phone') {
        const validation = validatePhoneNumber(number);
        if (!validation.valid) {
          newErrors.number = validation.error || 'Invalid phone number';
        }
      } else {
        const validation = validateBusinessNumber(number);
        if (!validation.valid) {
          newErrors.number = validation.error || 'Invalid number';
        }
      }
    }

    if (merchantType === 'paybill' && !account.trim()) {
      newErrors.account = 'Account number is required for paybill';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = () => {
    if (!validateForm()) return;

    // Use merchant name if provided, otherwise use number as fallback
    const displayName = merchantName.trim() || number.trim();

    // Navigate to confirmation screen
    router.push({
      pathname: '/confirm-payment',
      params: {
        amount,
        merchantType,
        merchantNumber: number.trim(),
        merchantAccount: merchantType === 'paybill' ? account.trim() : '',
        merchantName: displayName,
      },
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Manual Entry</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Amount Display */}
        <View style={[styles.amountBox, { backgroundColor: colors.surface }]}>
          <Text style={[styles.amountLabel, { color: colors.textSecondary }]}>
            Amount to Pay
          </Text>
          <Text style={[styles.amountValue, { color: colors.primary }]}>
            KSh {parseFloat(amount).toLocaleString()}
          </Text>
        </View>

        {/* Payment Type Selection */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>Payment Method</Text>
          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={[
                styles.optionButton,
                { borderColor: colors.border },
                merchantType === 'phone' && { backgroundColor: colors.primary, borderColor: colors.primary },
              ]}
              onPress={() => setMerchantType('phone')}
            >
              <Ionicons 
                name="person-outline" 
                size={20} 
                color={merchantType === 'phone' ? '#fff' : colors.text} 
              />
              <Text
                style={[
                  styles.optionText,
                  { color: merchantType === 'phone' ? '#fff' : colors.text },
                ]}
              >
                Phone
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.optionButton,
                { borderColor: colors.border },
                merchantType === 'paybill' && { backgroundColor: colors.primary, borderColor: colors.primary },
              ]}
              onPress={() => setMerchantType('paybill')}
            >
              <Ionicons 
                name="business-outline" 
                size={20} 
                color={merchantType === 'paybill' ? '#fff' : colors.text} 
              />
              <Text
                style={[
                  styles.optionText,
                  { color: merchantType === 'paybill' ? '#fff' : colors.text },
                ]}
              >
                Paybill
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.optionButton,
                { borderColor: colors.border },
                merchantType === 'till' && { backgroundColor: colors.primary, borderColor: colors.primary },
              ]}
              onPress={() => setMerchantType('till')}
            >
              <Ionicons 
                name="storefront-outline" 
                size={20} 
                color={merchantType === 'till' ? '#fff' : colors.text} 
              />
              <Text
                style={[
                  styles.optionText,
                  { color: merchantType === 'till' ? '#fff' : colors.text },
                ]}
              >
                Till
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Merchant Name (Optional) */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>
            Merchant Name <Text style={[styles.optionalLabel, { color: colors.textSecondary }]}>(Optional)</Text>
          </Text>
          <TextInput
            style={[
              styles.input,
              { color: colors.text, borderColor: colors.border },
            ]}
            placeholder="Enter merchant name (optional)"
            placeholderTextColor={colors.textSecondary}
            value={merchantName}
            onChangeText={setMerchantName}
          />
        </View>

        {/* Number Input */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>
            {merchantType === 'phone' ? 'Phone Number' : merchantType === 'paybill' ? 'Paybill Number' : 'Till Number'}
          </Text>
          <TextInput
            style={[
              styles.input,
              { color: colors.text, borderColor: errors.number ? colors.error : colors.border },
            ]}
            placeholder={
              merchantType === 'phone' ? '0712345678' : merchantType === 'paybill' ? '400200' : '123456'
            }
            placeholderTextColor={colors.textSecondary}
            keyboardType="numeric"
            value={number}
            onChangeText={setNumber}
          />
          {errors.number && <Text style={[styles.errorText, { color: colors.error }]}>{errors.number}</Text>}
        </View>

        {/* Account Input (only for paybill) */}
        {merchantType === 'paybill' && (
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>Account Number</Text>
            <TextInput
              style={[
                styles.input,
                { color: colors.text, borderColor: errors.account ? colors.error : colors.border },
              ]}
              placeholder="Enter account number"
              placeholderTextColor={colors.textSecondary}
              value={account}
              onChangeText={setAccount}
            />
            {errors.account && <Text style={[styles.errorText, { color: colors.error }]}>{errors.account}</Text>}
          </View>
        )}

        {/* Continue Button */}
        <TouchableOpacity
          style={[styles.continueButton, { backgroundColor: colors.primary }]}
          onPress={handleContinue}
        >
          <Text style={styles.continueButtonText}>Continue</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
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
    fontSize: 20,
    fontWeight: '600',
  },
  amountBox: {
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
  },
  amountLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  amountValue: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  optionalLabel: {
    fontSize: 14,
    fontWeight: '400',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  optionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    gap: 6,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    height: 48,
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  errorText: {
    fontSize: 14,
    marginTop: 4,
  },
  continueButton: {
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
