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
import { router } from 'expo-router';

import { savePermanentQRSlot } from '@/utils/storage';
import { validatePhoneNumber, validateBusinessNumber } from '@/utils/ussd';
import { MerchantType } from '@/types';

export default function SetupQRScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [slotType, setSlotType] = useState<'personal' | 'business'>('personal');
  const [merchantType, setMerchantType] = useState<MerchantType>('phone');
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [account, setAccount] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [saving, setSaving] = useState(false);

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

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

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

  const handleSave = async () => {
    if (!validateForm()) return;

    setSaving(true);
    try {
      const success = await savePermanentQRSlot({
        slot: slotType,
        type: merchantType,
        number: number.trim(),
        account: merchantType === 'paybill' ? account.trim() : null,
        name: name.trim(),
        theme: 'default',
        last_updated: new Date().toISOString(),
      });

      if (success) {
        Alert.alert('Success', 'QR code saved successfully', [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]);
      } else {
        Alert.alert('Error', 'Failed to save QR code');
      }
    } catch (error) {
      console.error('Error saving QR:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Setup QR Code</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Slot Type Selection */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>QR Type</Text>
          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={[
                styles.optionButton,
                { borderColor: colors.border },
                slotType === 'personal' && { backgroundColor: colors.primary, borderColor: colors.primary },
              ]}
              onPress={() => setSlotType('personal')}
            >
              <Text
                style={[
                  styles.optionText,
                  { color: slotType === 'personal' ? '#fff' : colors.text },
                ]}
              >
                Personal
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.optionButton,
                { borderColor: colors.border },
                slotType === 'business' && { backgroundColor: colors.primary, borderColor: colors.primary },
              ]}
              onPress={() => setSlotType('business')}
            >
              <Text
                style={[
                  styles.optionText,
                  { color: slotType === 'business' ? '#fff' : colors.text },
                ]}
              >
                Business
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Merchant Type Selection */}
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

        {/* Name Input */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>Name</Text>
          <TextInput
            style={[
              styles.input,
              { color: colors.text, borderColor: errors.name ? colors.error : colors.border },
            ]}
            placeholder="Enter your name or business name"
            placeholderTextColor={colors.textSecondary}
            value={name}
            onChangeText={setName}
          />
          {errors.name && <Text style={[styles.errorText, { color: colors.error }]}>{errors.name}</Text>}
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

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: colors.primary }]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save QR Code'}</Text>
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
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  optionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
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
  saveButton: {
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
