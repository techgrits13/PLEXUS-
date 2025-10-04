import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  Alert,
  ActivityIndicator,
  Linking,
  Animated,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';

export default function ScanQRScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [scanning, setScanning] = useState(true);
  const [clipboardPreview, setClipboardPreview] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const fadeAnim = useState(new Animated.Value(0))[0];
  
  // Confirmation screen state
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [detectedType, setDetectedType] = useState('');
  const [detectedValue, setDetectedValue] = useState('');
  const [detectedIcon, setDetectedIcon] = useState('');
  const [amount, setAmount] = useState('');
  const slideAnim = useState(new Animated.Value(300))[0];

  const colors = {
    background: isDark ? '#000' : '#fff',
    surface: isDark ? '#1c1c1e' : '#f2f2f7',
    primary: '#00a86b',
    text: isDark ? '#fff' : '#000',
    textSecondary: isDark ? '#8e8e93' : '#6e6e73',
    border: isDark ? '#38383a' : '#c6c6c8',
    error: '#ff3b30',
  };

  // Request permission on mount
  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, []);

  const handleCopyAgain = async () => {
    try {
      await Clipboard.setStringAsync(detectedValue);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showClipboardPreview(`${detectedIcon} Copied again!`, detectedIcon);
    } catch (error) {
      console.error('Copy error:', error);
    }
  };

  const handleOpenMPesa = async () => {
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await Linking.openURL("tel:*334%23");
      
      // Return to home after opening
      setTimeout(() => {
        router.replace('/');
      }, 500);
    } catch (error) {
      console.error('Error opening M-Pesa:', error);
      Alert.alert('Manual Dial', 'Please dial *334# manually and paste the copied details.');
    }
  };

  const handleCancel = () => {
    Animated.timing(slideAnim, {
      toValue: 300,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setShowConfirmation(false);
      setScanned(false);
      setScanning(true);
    });
  };

  const showClipboardPreview = (text: string, icon: string) => {
    setClipboardPreview(`${icon} ${text}`);
    setShowPreview(true);
    
    // Fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    // Auto hide after 2 seconds
    setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setShowPreview(false));
    }, 2000);
  };

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    if (scanned) return;

    setScanned(true);
    setScanning(false);

    try {
      // Step 1: Normalize value
      const value = data.trim();
      
      // Debug: Log what was scanned
      console.log('QR Scanned:', value);
      console.log('QR Length:', value.length);

      let copyText = "";
      let previewMessage = "";
      let icon = "📋";

      // Step 2: Detect type - Offline detection
      
      // Phone number
      if (/^(?:\+?254|0)?(7|1)\d{8}$/.test(value.replace(/[\s\-]/g, ''))) {
        const cleanNumber = value.replace(/[\s\-]/g, '');
        copyText = cleanNumber.startsWith('254') ? cleanNumber : cleanNumber.startsWith('0') ? cleanNumber : '0' + cleanNumber;
        previewMessage = `Phone: ${copyText}`;
        icon = "📱";
      } 
      // Till number
      else if (/^\d{5,7}$/.test(value)) {
        copyText = value;
        previewMessage = `Till: ${value}`;
        icon = "🏪";
      } 
      // Paybill with account
      else if (/^\d{5,}\s*[\|\-\/,]\s*.+$/i.test(value)) {
        const parts = value.split(/[\|\-\/,]/);
        const businessNumber = parts[0].trim();
        const accountNumber = parts[1].trim();
        copyText = `${businessNumber}\n${accountNumber}`;
        previewMessage = `Paybill: ${businessNumber} | ${accountNumber}`;
        icon = "🏢";
      }
      // Paybill without account
      else if (/^\d{6,}$/.test(value)) {
        copyText = value;
        previewMessage = `Paybill: ${value}`;
        icon = "🏢";
      }
      // Unknown - still copy
      else if (value.length > 0) {
        copyText = value;
        previewMessage = `Copied: ${value.substring(0, 20)}${value.length > 20 ? '...' : ''}`;
        icon = "📋";
      } else {
        // Invalid QR
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert("Invalid QR", "Empty or invalid QR code.", [
          {
            text: 'Try Again',
            onPress: () => {
              setScanned(false);
              setScanning(true);
            },
          },
          {
            text: 'Cancel',
            onPress: () => router.back(),
            style: 'cancel',
          },
        ]);
        return;
      }

      // Step 3: Copy to clipboard (OFFLINE)
      await Clipboard.setStringAsync(copyText);

      // Step 4: Haptic feedback (SUCCESS)
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Step 5: Show floating preview
      showClipboardPreview(previewMessage, icon);

      // Step 6: Store detected info and show confirmation screen
      setDetectedType(previewMessage);
      setDetectedValue(copyText);
      setDetectedIcon(icon);
      
      // Wait for preview to show, then slide in confirmation
      setTimeout(() => {
        setShowConfirmation(true);
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 50,
          friction: 8,
        }).start();
      }, 1500);

    } catch (error) {
      console.error('QR Handling Error:', error);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Error', 'Something went wrong processing this QR.', [
        {
          text: 'Try Again',
          onPress: () => {
            setScanned(false);
            setScanning(true);
          },
        },
        {
          text: 'Cancel',
          onPress: () => router.back(),
          style: 'cancel',
        },
      ]);
    }
  };

  // Handle permission states
  if (!permission) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.messageText, { color: colors.text }]}>
            Requesting camera permission...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="close" size={28} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Scan QR Code</Text>
          <View style={{ width: 28 }} />
        </View>

        <View style={styles.centerContent}>
          <Ionicons name="camera-outline" size={80} color={colors.textSecondary} />
          <Text style={[styles.messageTitle, { color: colors.text }]}>
            Camera Permission Required
          </Text>
          <Text style={[styles.messageText, { color: colors.textSecondary }]}>
            Plexus needs camera access to scan QR codes for payments.
          </Text>
          <TouchableOpacity
            style={[styles.permissionButton, { backgroundColor: colors.primary }]}
            onPress={requestPermission}
          >
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Scan QR Code</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Camera View */}
      <View style={styles.cameraContainer}>
        <CameraView
          style={styles.camera}
          facing="back"
          onBarcodeScanned={scanning ? handleBarCodeScanned : undefined}
          barcodeScannerSettings={{
            barcodeTypes: ['qr'],
          }}
        />
        
        {/* Overlay - positioned absolutely on top of camera */}
        <View style={styles.overlay}>
          {/* Top overlay */}
          <View style={styles.overlayTop} />

          {/* Middle with scanning frame */}
          <View style={styles.overlayMiddle}>
            <View style={styles.overlaySide} />
            <View style={styles.scanFrame}>
              {/* Corner indicators */}
              <View style={[styles.corner, styles.cornerTopLeft, { borderColor: colors.primary }]} />
              <View style={[styles.corner, styles.cornerTopRight, { borderColor: colors.primary }]} />
              <View style={[styles.corner, styles.cornerBottomLeft, { borderColor: colors.primary }]} />
              <View style={[styles.corner, styles.cornerBottomRight, { borderColor: colors.primary }]} />
            </View>
            <View style={styles.overlaySide} />
          </View>

          {/* Bottom overlay with instructions */}
          <View style={styles.overlayBottom}>
            <View style={[styles.instructionBox, { backgroundColor: 'rgba(0,0,0,0.7)' }]}>
              <Text style={styles.instructionText}>
                Scan M-PESA QR Code
              </Text>
              <Text style={[styles.amountText, { color: colors.primary }]}>
                Phone • Till • Paybill
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Floating Clipboard Preview */}
      {showPreview && (
        <Animated.View
          style={[
            styles.clipboardPreview,
            {
              opacity: fadeAnim,
              transform: [
                {
                  translateY: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.clipboardText}>{clipboardPreview}</Text>
        </Animated.View>
      )}

      {/* Confirmation Screen */}
      {showConfirmation && (
        <Animated.View
          style={[
            styles.confirmationOverlay,
            {
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={[styles.confirmationCard, { backgroundColor: colors.surface }]}>
            {/* Header */}
            <View style={styles.confirmationHeader}>
              <Text style={styles.confirmationIcon}>{detectedIcon}</Text>
              <Text style={[styles.confirmationTitle, { color: colors.text }]}>
                Payment Details Copied
              </Text>
            </View>

            {/* Details */}
            <View style={styles.confirmationDetails}>
              <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
                Detected Type
              </Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {detectedType}
              </Text>

              <Text style={[styles.detailLabel, { color: colors.textSecondary, marginTop: 16 }]}>
                Copied to Clipboard
              </Text>
              <View style={[styles.copiedBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
                <Text style={[styles.copiedText, { color: colors.text }]}>
                  {detectedValue}
                </Text>
              </View>

              {/* Smart M-Pesa Guide */}
              <View style={[styles.guideCard, { backgroundColor: colors.background, borderColor: colors.primary }]}>
                <Text style={[styles.guideTitle, { color: colors.primary }]}>
                  📱 M-Pesa Guide
                </Text>
                {detectedType.includes('Phone') && (
                  <Text style={[styles.guideSteps, { color: colors.text }]}>
                    1. M-Pesa will open{'\n'}
                    2. Select "Send Money"{'\n'}
                    3. Select "Enter Phone Number"{'\n'}
                    4. <Text style={{ fontWeight: '700', color: colors.primary }}>Paste: {detectedValue}</Text>{'\n'}
                    5. Enter amount & PIN
                  </Text>
                )}
                {detectedType.includes('Till') && (
                  <Text style={[styles.guideSteps, { color: colors.text }]}>
                    1. M-Pesa will open{'\n'}
                    2. Select "Lipa na M-Pesa"{'\n'}
                    3. Select "Buy Goods and Services"{'\n'}
                    4. Select "Enter Till Number"{'\n'}
                    5. <Text style={{ fontWeight: '700', color: colors.primary }}>Paste: {detectedValue}</Text>{'\n'}
                    6. Enter amount & PIN
                  </Text>
                )}
                {detectedType.includes('Paybill') && (
                  <Text style={[styles.guideSteps, { color: colors.text }]}>
                    1. M-Pesa will open{'\n'}
                    2. Select "Lipa na M-Pesa"{'\n'}
                    3. Select "Pay Bill"{'\n'}
                    4. Select "Enter Business Number"{'\n'}
                    5. <Text style={{ fontWeight: '700', color: colors.primary }}>Paste business number</Text>{'\n'}
                    6. <Text style={{ fontWeight: '700', color: colors.primary }}>Paste account number</Text>{'\n'}
                    7. Enter amount & PIN
                  </Text>
                )}
              </View>

              <Text style={[styles.instructionText2, { color: colors.textSecondary }]}>
                ✅ Details copied to clipboard{'\n'}
                📋 Just paste when M-Pesa asks
              </Text>
            </View>

            {/* Actions */}
            <View style={styles.confirmationActions}>
              <TouchableOpacity
                style={[styles.copyAgainButton, { borderColor: colors.border }]}
                onPress={handleCopyAgain}
              >
                <Ionicons name="copy-outline" size={20} color={colors.primary} />
                <Text style={[styles.copyAgainText, { color: colors.primary }]}>
                  Copy Again
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.openMPesaButton, { backgroundColor: colors.primary }]}
                onPress={handleOpenMPesa}
              >
                <Text style={styles.openMPesaText}>Open M-Pesa</Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* Cancel */}
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCancel}
            >
              <Text style={[styles.cancelText, { color: colors.textSecondary }]}>
                Cancel & Rescan
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}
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
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    flex: 1,
  },
  overlayTop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  overlayMiddle: {
    flexDirection: 'row',
    height: 300,
  },
  overlaySide: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  scanFrame: {
    width: 300,
    height: 300,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderWidth: 4,
  },
  cornerTopLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  cornerTopRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  overlayBottom: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionBox: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  instructionText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 8,
  },
  amountText: {
    fontSize: 20,
    fontWeight: '600',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  messageTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  messageText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  permissionButton: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  permissionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  clipboardPreview: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'center',
    backgroundColor: '#222',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  clipboardText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmationOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '70%',
  },
  confirmationCard: {
    flex: 1,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 12,
  },
  confirmationHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  confirmationIcon: {
    fontSize: 64,
    marginBottom: 12,
  },
  confirmationTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  confirmationDetails: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  detailValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  copiedBox: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 8,
  },
  copiedText: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'monospace',
  },
  instructionText2: {
    fontSize: 14,
    lineHeight: 22,
    marginTop: 20,
    textAlign: 'center',
  },
  guideCard: {
    marginTop: 20,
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
  confirmationActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  copyAgainButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    gap: 8,
  },
  copyAgainText: {
    fontSize: 16,
    fontWeight: '600',
  },
  openMPesaButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  openMPesaText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
