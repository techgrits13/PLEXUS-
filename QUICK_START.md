# 🚀 Plexus Quick Start Guide

## Prerequisites
- Node.js installed
- npm or yarn
- Expo Go app on your phone (Android/iOS)
- OR Android Studio / Xcode for emulator

---

## 1. Start the Development Server

```bash
cd c:\Users\esir\PLEXUS\Plexus
npm start
```

This will open the Expo Dev Tools in your browser.

---

## 2. Run on Your Device

### Option A: Physical Device (Recommended)
1. Install **Expo Go** from Play Store (Android) or App Store (iOS)
2. Scan the QR code shown in terminal/browser
3. App will load on your phone

### Option B: Android Emulator
```bash
npm run android
```

### Option C: iOS Simulator (Mac only)
```bash
npm run ios
```

---

## 3. First Time Setup

When the app launches for the first time:

### Step 1: Seed Test Data
1. Tap the **⚙️ Settings** icon (top right)
2. Tap **"Seed Test Data"**
3. Confirm the action
4. Wait for success message
5. Go back to home screen

**What this does**:
- Creates Personal QR (John Doe - Phone)
- Creates Business QR (My Shop - Paybill)
- Adds 3 favorites (Java House, Naivas, Mom)
- Adds 5 sample transactions

### Step 2: Explore Features
- Toggle between **Personal** and **Business** QR
- Tap QR code to **share** it
- Enter an **amount** (e.g., 500)
- See the **"Scan to Pay"** button enable
- Scroll through **Favorites**
- View **Recent Transactions**

---

## 4. Testing Amount Validation

Try these inputs to see validation in action:

| Input | Expected Result |
|-------|----------------|
| `500` | ✅ Valid - Button enabled |
| `0` | ❌ Error: "Amount must be greater than 0" |
| `-10` | ❌ Error shown |
| `150001` | ❌ Error: "Amount cannot exceed 150,000 KSh" |
| (empty) | ⚠️ No error, button disabled |

---

## 5. Create Your Own QR Code

### From Empty State
1. Tap **"Set Up Now"** button

### From Settings
1. Tap **⚙️ Settings** icon
2. Tap **"Setup QR Code"**

### Fill the Form
1. Choose **Personal** or **Business**
2. Select payment type:
   - **Phone**: For receiving money to your number
   - **Paybill**: For business with paybill + account
   - **Till**: For business with till number
3. Enter your details
4. Tap **"Save QR Code"**

### Example: Personal Phone QR
- **QR Type**: Personal
- **Payment Method**: Phone
- **Name**: Your Name
- **Phone Number**: 0712345678

### Example: Business Paybill QR
- **QR Type**: Business
- **Payment Method**: Paybill
- **Name**: My Shop
- **Paybill Number**: 400200
- **Account Number**: SHOP001

---

## 6. Dark Mode Testing

### Android
1. Go to device Settings
2. Display → Dark theme
3. Toggle on/off
4. Return to Plexus
5. See theme change automatically

### iOS
1. Go to device Settings
2. Display & Brightness
3. Toggle Dark/Light
4. Return to Plexus
5. See theme change automatically

---

## 7. Testing Data Persistence

1. Seed test data (if not already done)
2. Note the QR code details
3. Force close the app (swipe away)
4. Reopen the app
5. ✅ Verify all data is still there:
   - QR codes
   - Favorites
   - Transactions

---

## 8. Clear All Data (Reset)

To start fresh:

1. Tap **⚙️ Settings**
2. Tap **"Clear All Data"**
3. Confirm action
4. All QR codes, favorites, and transactions deleted
5. App returns to empty state

---

## 9. Common Issues & Solutions

### Issue: App won't start
**Solution**: 
```bash
npm install
npm start
```

### Issue: QR code not displaying
**Solution**: Make sure you've set up a QR code or seeded test data

### Issue: "Scan to Pay" button disabled
**Solution**: Enter a valid amount (1-150000)

### Issue: Can't see favorites/transactions
**Solution**: Seed test data from Settings

### Issue: Dark mode not working
**Solution**: Restart the app after changing device theme

---

## 10. Development Commands

```bash
# Start development server
npm start

# Run on Android
npm run android

# Run on iOS (Mac only)
npm run ios

# Run on web
npm run web

# Check for issues
npx expo-doctor

# Clear cache and restart
npm start -- --clear
```

---

## 11. Project Structure Overview

```
Plexus/
├── app/
│   ├── (tabs)/
│   │   └── index.tsx          # 🏠 Home Screen
│   ├── setup-qr.tsx           # ⚙️ QR Setup
│   └── settings.tsx           # 🔧 Settings
├── utils/
│   ├── storage.ts             # 💾 Data persistence
│   ├── ussd.ts                # 📱 USSD generation
│   └── testData.ts            # 🧪 Test data
└── types/
    └── index.ts               # 📝 TypeScript types
```

---

## 12. What Works in Chunk 1

✅ **Permanent QR Codes**
- Create Personal/Business QR
- Toggle between slots
- Share QR codes
- Display with crown icon

✅ **Amount Input**
- Real-time validation
- Error messages
- Enable/disable scan button

✅ **Favorites**
- Display favorite merchants
- Horizontal scroll
- Icons and labels

✅ **Transactions**
- Show last 5 transactions
- Formatted amounts
- Readable dates

✅ **Settings**
- Seed test data
- Clear all data
- Quick QR setup

✅ **Dark Mode**
- Automatic detection
- Full theme support

✅ **Data Persistence**
- AsyncStorage
- Survives app restart
- Auto-pruning old data

---

## 13. What's Coming in Chunk 2

🔜 **QR Scanner**
- Camera integration
- Scan merchant QR codes
- Parse QR data

🔜 **USSD Generator**
- Generate correct USSD strings
- Show confirmation screen
- Open dialer

🔜 **Manual Entry**
- Enter phone/paybill/till manually
- Alternative to scanning
- Same USSD flow

🔜 **Enhanced Favorites**
- Add from scan/manual entry
- Delete favorites
- Tap to quick-pay

---

## 14. Need Help?

### Documentation
- `CHUNK_1_SUMMARY.md` - Complete feature list
- `DATA_REFERENCE.md` - Data structures & API
- `TEST_CHECKLIST.md` - Acceptance tests

### Logs
Check terminal for errors:
```bash
# Look for red error messages
# Check for warnings (yellow)
```

### Reset Everything
```bash
# Clear cache
npm start -- --clear

# Reinstall dependencies
rm -rf node_modules
npm install
```

---

## 15. Testing Checklist

Before reporting "Home done":

- [ ] App starts without crashes
- [ ] Can seed test data successfully
- [ ] QR codes display correctly
- [ ] Personal/Business toggle works
- [ ] Amount validation works (test 0, -10, 150001, 500)
- [ ] Favorites row appears
- [ ] Transactions list appears
- [ ] Can share QR code
- [ ] Can create new QR code
- [ ] Dark mode works
- [ ] Data persists after restart
- [ ] Settings screen accessible
- [ ] Can clear all data

---

## 🎉 You're Ready!

Run `npm start` and start testing Plexus Chunk 1.

**Next**: After testing, report "Home done" with:
1. Screenshot of home screen
2. JSON of `permanent_qr_slots` (from AsyncStorage)
3. Test results (PASS/FAIL)

---

**Happy Testing! 🚀**
