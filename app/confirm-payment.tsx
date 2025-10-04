import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  Linking,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as Clipboard from 'expo-clipboard';

import { generateUSSD } from '@/utils/ussd';
import { addTransaction, addFavorite } from '@/utils/storage';
import { MerchantType } from '@/types';

// Simple UUID generator for React Native
const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export default function ConfirmPaymentScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const params = useLocalSearchParams();

  const amount = parseFloat(params.amount as string);
  const merchantType = params.merchantType as MerchantType;
  const merchantNumber = params.merchantNumber as string;
  const merchantAccount = params.merchantAccount as string;
  const merchantName = params.merchantName as string;

  const [processing, setProcessing] = useState(false);

  const colors = {
    background: isDark ? '#000' : '#fff',
    surface: isDark ? '#1c1c1e' : '#f2f2f7',
    primary: '#00a86b',
    text: isDark ? '#fff' : '#000',
    textSecondary: isDark ? '#8e8e93' : '#6e6e73',
    border: isDark ? '#38383a' : '#c6c6c8',
    error: '#ff3b30',
  };

  const handleOpenDialer = async () => {
    if (processing) return;

    setProcessing(true);

    try {
      // Generate USSD string for display/copy
      const ussdString = generateUSSD(
        {
          type: merchantType,
          number: merchantNumber,
          account: merchantAccount || null,
          name: merchantName,
        },
        amount
      );

      console.log('Generated USSD:', ussdString);

      // Save transaction to history
      const transaction = {
        id: `txn-${generateId()}`,
        merchant_name: merchantName,
        merchant_type: merchantType,
        merchant_number: merchantNumber,
        account_number: merchantAccount || null,
        amount,
        ussd_string: ussdString,
        timestamp: new Date().toISOString(),
      };

      await addTransaction(transaction);

      // Copy USSD to clipboard
      await Clipboard.setStringAsync(ussdString);

      // Show alert with instructions
      Alert.alert(
        'Details Copied ✅',
        `USSD Code: ${ussdString}\n\nCopied to clipboard!\n\nOpening M-Pesa...\nNavigate and paste the details.`,
        [
          {
            text: 'OK',
            onPress: async () => {
              try {
                // Just open M-Pesa menu (*334#)
                // USSD strings with * and # don't work reliably in tel: URLs
                await Linking.openURL('tel:*334%23');
                
                // Navigate back to home
                setTimeout(() => {
                  router.replace('/');
                }, 500);
              } catch (error) {
                console.error('Error opening M-Pesa:', error);
                Alert.alert(
                  'Manual Dial',
                  'Please dial *334# manually and paste the copied details.',
                  [{ text: 'OK', onPress: () => router.replace('/') }]
                );
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error in handleOpenDialer:', error);
      Alert.alert(
        'Error',
        `Failed to process payment. Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        [
          {
            text: 'OK',
            onPress: () => setProcessing(false),
          },
        ]
      );
    }
  };

  const handleAddToFavorites = async () => {
    try {
      const result = await addFavorite({
        id: generateId(),
        name: merchantName,
        type: merchantType,
        number: merchantNumber,
        account: merchantAccount || null,
        added_date: new Date().toISOString(),
      });

      if (result.success) {
        Alert.alert('Success', 'Added to favorites');
      } else {
        Alert.alert('Info', result.message || 'Could not add to favorites');
      }
    } catch (error) {
      console.error('Error adding to favorites:', error);
      Alert.alert('Error', 'Failed to add to favorites');
    }
  };

  const getMerchantIcon = () => {
    switch (merchantType) {
      case 'paybill':
        return 'business-outline';
      case 'till':
        return 'storefront-outline';
      case 'phone':
        return 'person-outline';
      default:
        return 'qr-code-outline';
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Confirm Payment</Text>
        <TouchableOpacity onPress={handleAddToFavorites}>
          <Ionicons name="heart-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Merchant Info Card */}
        <View style={[styles.merchantCard, { backgroundColor: colors.surface }]}>
          <View style={[styles.merchantIcon, { backgroundColor: colors.primary }]}>
            <Ionicons name={getMerchantIcon()} size={40} color="#fff" />
          </View>
          
          <Text style={[styles.merchantName, { color: colors.text }]}>
            {merchantName}
          </Text>
          
          <View style={styles.detailsContainer}>
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
                Type
              </Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {merchantType.toUpperCase()}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
                Number
              </Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {merchantNumber}
              </Text>
            </View>

            {merchantAccount && (
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
                  Account
                </Text>
                <Text style={[styles.detailValue, { color: colors.text }]}>
                  {merchantAccount}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Amount Card */}
        <View style={[styles.amountCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.amountLabel, { color: colors.textSecondary }]}>
            Amount to Pay
          </Text>
          <Text style={[styles.amountValue, { color: colors.primary }]}>
            KSh {amount.toLocaleString()}
          </Text>
        </View>

        {/* Info Box */}
        <View style={[styles.infoBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            You'll be redirected to your phone's dialer. Enter your M-PESA PIN to complete the payment.
          </Text>
        </View>

        {/* Open Dialer Button */}
        <TouchableOpacity
          style={[
            styles.dialerButton,
            { backgroundColor: processing ? colors.border : colors.primary },
          ]}
          onPress={handleOpenDialer}
          disabled={processing}
        >
          <Ionicons name="call-outline" size={24} color="#fff" />
          <Text style={styles.dialerButtonText}>
            {processing ? 'Opening Dialer...' : 'Open Dialer'}
          </Text>
        </TouchableOpacity>

        {/* Cancel Button */}
        <TouchableOpacity
          style={[styles.cancelButton, { borderColor: colors.border }]}
          onPress={() => router.back()}
          disabled={processing}
        >
          <Text style={[styles.cancelButtonText, { color: colors.text }]}>
            Cancel
          </Text>
        </TouchableOpacity>
      </ScrollView>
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
  scrollContent: {
    padding: 16,
  },
  merchantCard: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  merchantIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  merchantName: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 24,
    textAlign: 'center',
  },
  detailsContainer: {
    width: '100%',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  detailLabel: {
    fontSize: 16,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  amountCard: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  amountLabel: {
    fontSize: 16,
    marginBottom: 8,
  },
  amountValue: {
    fontSize: 36,
    fontWeight: 'bold',
  },
  infoBox: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  dialerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderRadius: 12,
    marginBottom: 12,
    gap: 8,
  },
  dialerButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  cancelButton: {
    height: 56,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
