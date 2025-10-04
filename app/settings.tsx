import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  useColorScheme,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { clearAllData } from '@/utils/storage';
import { seedTestData } from '@/utils/testData';

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);

  const colors = {
    background: isDark ? '#000' : '#fff',
    surface: isDark ? '#1c1c1e' : '#f2f2f7',
    primary: '#00a86b',
    text: isDark ? '#fff' : '#000',
    textSecondary: isDark ? '#8e8e93' : '#6e6e73',
    border: isDark ? '#38383a' : '#c6c6c8',
    error: '#ff3b30',
  };

  const handleSeedData = async () => {
    Alert.alert(
      'Seed Test Data',
      'This will add sample QR codes, favorites, and transactions for testing.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Seed Data',
          onPress: async () => {
            setLoading(true);
            const success = await seedTestData();
            setLoading(false);
            if (success) {
              Alert.alert('Success', 'Test data added successfully', [
                { text: 'OK', onPress: () => router.back() },
              ]);
            } else {
              Alert.alert('Error', 'Failed to seed test data');
            }
          },
        },
      ]
    );
  };

  const handleClearData = async () => {
    Alert.alert(
      'Clear All Data',
      'This will delete all your QR codes, favorites, and transactions. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            const success = await clearAllData();
            setLoading(false);
            if (success) {
              Alert.alert('Success', 'All data cleared', [
                { text: 'OK', onPress: () => router.back() },
              ]);
            } else {
              Alert.alert('Error', 'Failed to clear data');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Settings</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* App Info */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>About</Text>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>App Name</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>Plexus</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Version</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>1.0.0</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Theme</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              {isDark ? 'Dark' : 'Light'}
            </Text>
          </View>
        </View>

        {/* Developer Tools */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Developer Tools</Text>
          
          <TouchableOpacity
            style={[styles.button, { borderColor: colors.border }]}
            onPress={handleSeedData}
            disabled={loading}
          >
            <Ionicons name="flask-outline" size={24} color={colors.primary} />
            <View style={styles.buttonContent}>
              <Text style={[styles.buttonTitle, { color: colors.text }]}>Seed Test Data</Text>
              <Text style={[styles.buttonSubtitle, { color: colors.textSecondary }]}>
                Add sample data for testing
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { borderColor: colors.border }]}
            onPress={handleClearData}
            disabled={loading}
          >
            <Ionicons name="trash-outline" size={24} color={colors.error} />
            <View style={styles.buttonContent}>
              <Text style={[styles.buttonTitle, { color: colors.error }]}>Clear All Data</Text>
              <Text style={[styles.buttonSubtitle, { color: colors.textSecondary }]}>
                Delete all stored data
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* QR Management */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>QR Codes</Text>
          
          <TouchableOpacity
            style={[styles.button, { borderColor: colors.border }]}
            onPress={() => router.push('/setup-qr')}
          >
            <Ionicons name="qr-code-outline" size={24} color={colors.primary} />
            <View style={styles.buttonContent}>
              <Text style={[styles.buttonTitle, { color: colors.text }]}>Setup QR Code</Text>
              <Text style={[styles.buttonSubtitle, { color: colors.textSecondary }]}>
                Create or edit your permanent QR
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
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
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 16,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  buttonContent: {
    flex: 1,
  },
  buttonTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  buttonSubtitle: {
    fontSize: 14,
    marginTop: 2,
  },
});
