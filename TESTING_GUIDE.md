# 🧪 Plexus Testing Guide - Quick Reference

## 🚀 Quick Start

```bash
cd c:\Users\esir\PLEXUS\Plexus
npm start
```

Then scan QR with Expo Go app on your phone.

---

## 📱 Test Flow

### 1. First Launch
- [ ] App opens without crash
- [ ] Shows empty state (no QR, no favorites, no transactions)
- [ ] "Set Up Now" button visible

### 2. Seed Test Data
- [ ] Tap ⚙️ Settings icon
- [ ] Tap "Seed Test Data"
- [ ] Confirm action
- [ ] Success message appears
- [ ] Go back to home
- [ ] Verify data loaded:
  - Personal QR visible
  - 3 favorites in row
  - 5 transactions in list

### 3. Test Amount Validation
```
Input: 0       → Error: "Amount must be greater than 0"
Input: -10     → Error shown
Input: 150001  → Error: "Amount cannot exceed 150,000 KSh"
Input: 500     → ✅ Buttons enabled (green)
```

### 4. Test QR Scanner
- [ ] Enter amount: `500`
- [ ] Tap "Scan to Pay"
- [ ] Grant camera permission (first time)
- [ ] Camera opens with scanning frame
- [ ] Amount visible: "Amount: KSh 500"
- [ ] Scan test QR code (see below)
- [ ] Camera closes immediately
- [ ] Confirmation screen appears

### 5. Test Confirmation Screen
- [ ] Merchant details correct
- [ ] Amount correct
- [ ] Tap "Open Dialer"
- [ ] Dialer opens with USSD pre-filled
- [ ] Returns to home
- [ ] Transaction appears in history

### 6. Test Manual Entry
- [ ] Enter amount: `1000`
- [ ] Tap "Manual Entry"
- [ ] Select "Paybill"
- [ ] Enter name: "Test Shop"
- [ ] Enter number: "400200"
- [ ] Enter account: "ACC123"
- [ ] Tap "Continue"
- [ ] Confirmation screen appears
- [ ] Details correct

### 7. Test Favorites
- [ ] On confirmation screen, tap ❤️ icon
- [ ] Alert: "Added to favorites"
- [ ] Go to home
- [ ] Merchant appears in favorites row
- [ ] Try adding again
- [ ] Alert: "Merchant already in favorites"

---

## 🔍 Test QR Codes

### Generate These QR Codes
Use https://www.qr-code-generator.com/ or any QR generator:

#### 1. Paybill Test
```
mpesa://lipa?type=paybill&number=400200&account=SHOP001&name=My+Shop
```
**Expected USSD** (amount 500):
```
*334*6*2*400200*SHOP001*500#
```

#### 2. Till Test
```
mpesa://lipa?type=till&number=123456&name=Java+House
```
**Expected USSD** (amount 1200):
```
*334*6*1*123456*1200#
```

#### 3. Phone Test
```
mpesa://lipa?type=phone&number=254712345678&name=John+Doe
```
**Expected USSD** (amount 2000):
```
*334*1*1*2000*254712345678#
```

#### 4. Invalid Test
```
https://google.com
```
**Expected**: Error alert "Not a valid M-PESA QR code"

---

## ✅ Acceptance Checklist

### Chunk 1: Home Screen
- [ ] Permanent QR displays correctly
- [ ] Personal/Business toggle works
- [ ] QR code shareable (tap to share)
- [ ] Amount validation works (0, -10, 150001, 500)
- [ ] Favorites row displays
- [ ] Recent transactions display
- [ ] Dark mode works
- [ ] Data persists after app restart
- [ ] Settings accessible
- [ ] Can seed test data
- [ ] Can clear all data

### Chunk 2: Scanner + USSD
- [ ] QR scanner opens
- [ ] Camera permission handled
- [ ] Valid QR codes scan successfully
- [ ] Invalid QR codes show error
- [ ] Confirmation screen shows correct details
- [ ] USSD string generated correctly
- [ ] Dialer opens with USSD
- [ ] Transaction saved to history
- [ ] Manual entry works (Phone/Paybill/Till)
- [ ] Form validation works
- [ ] Add to favorites works
- [ ] All cancel flows work

---

## 🎯 Critical Tests

### Must Pass
1. **Valid Paybill QR → Correct USSD**
   - Scan paybill QR
   - Verify USSD: `*334*6*2*{paybill}*{account}*{amount}#`

2. **Valid Till QR → Correct USSD**
   - Scan till QR
   - Verify USSD: `*334*6*1*{till}*{amount}#`

3. **Valid Phone QR → Correct USSD**
   - Scan phone QR
   - Verify USSD: `*334*1*1*{amount}*{phone}#`

4. **Invalid QR → Error (No Crash)**
   - Scan invalid QR
   - Verify error alert shown
   - Verify app doesn't crash

5. **Manual Entry → Correct USSD**
   - Enter details manually
   - Verify same USSD generation

6. **Transaction History**
   - Complete payment
   - Verify appears in history
   - Verify details correct

---

## 🐛 Common Issues & Fixes

### Issue: Camera not opening
**Fix**: 
- Check camera permission granted
- Restart app
- Try on real device (not emulator)

### Issue: QR code not scanning
**Fix**:
- Ensure good lighting
- Hold phone steady
- QR code must be `mpesa://lipa?...` format
- Try generating QR code again

### Issue: Dialer not opening
**Fix**:
- Check device supports `tel:` URLs
- Try on real device (not emulator)
- USSD may not work on all carriers

### Issue: Data not persisting
**Fix**:
- Check AsyncStorage permissions
- Try clearing app data and reseeding
- Restart app

### Issue: Amount validation not working
**Fix**:
- Clear amount field and re-enter
- Check for leading/trailing spaces
- Ensure numeric input only

---

## 📊 Test Results Template

```
# Plexus Test Results

**Date**: [Date]
**Device**: [Android/iOS version]
**Tester**: [Name]

## Chunk 1: Home Screen
- [ ] PASS - Empty state shows correctly
- [ ] PASS - Seed data works
- [ ] PASS - QR displays and shares
- [ ] PASS - Amount validation works
- [ ] PASS - Favorites display
- [ ] PASS - Transactions display
- [ ] PASS - Dark mode works
- [ ] PASS - Data persists

## Chunk 2: Scanner + USSD
- [ ] PASS - QR scanner opens
- [ ] PASS - Paybill QR → USSD: *334*6*2*400200*SHOP001*500#
- [ ] PASS - Till QR → USSD: *334*6*1*123456*1200#
- [ ] PASS - Phone QR → USSD: *334*1*1*2000*254712345678#
- [ ] PASS - Invalid QR → Error shown
- [ ] PASS - Manual entry works
- [ ] PASS - Transaction saved
- [ ] PASS - Favorites added

## Issues Found
[List any issues]

## Overall Status
✅ PASS / ❌ FAIL

## Notes
[Any additional notes]
```

---

## 🎉 Success Criteria

### All Tests Pass When:
1. ✅ App launches without crash
2. ✅ All QR codes scan correctly
3. ✅ USSD strings match exact format
4. ✅ Dialer opens with pre-filled USSD
5. ✅ Transactions save to history
6. ✅ Manual entry works as alternative
7. ✅ Invalid input handled gracefully
8. ✅ Data persists across restarts
9. ✅ No crashes in normal use
10. ✅ Dark mode works correctly

---

## 📝 Reporting Results

### When All Tests Pass
```
Scanner ✅

Test Results:
- Paybill QR: PASS - USSD: *334*6*2*400200*SHOP001*500#
- Till QR: PASS - USSD: *334*6*1*123456*1200#
- Phone QR: PASS - USSD: *334*1*1*2000*254712345678#
- Invalid QR: PASS - Error shown, no crash
- Manual Entry: PASS - All types work correctly
- Transaction History: PASS - Saved and displayed
- Favorites: PASS - Added successfully
- Amount Validation: PASS - All cases handled
- Dark Mode: PASS - Theme adapts correctly
- Data Persistence: PASS - Survives restart

All tests passed ✅
Ready for production use 🚀
```

### If Issues Found
```
Scanner ⚠️

Test Results:
- Paybill QR: PASS
- Till QR: PASS
- Phone QR: FAIL - [Describe issue]
- [etc.]

Issues:
1. [Issue description]
2. [Issue description]

Needs fixing before production ⚠️
```

---

## 🔄 Regression Testing

After any code changes, re-run:
1. Amount validation tests
2. QR scanning tests (all 3 types)
3. Manual entry tests
4. Transaction history test
5. Data persistence test

---

## 📚 Documentation

- **QUICK_START.md** - How to run the app
- **CHUNK_1_SUMMARY.md** - Home screen features
- **CHUNK_2_SUMMARY.md** - Scanner features
- **CHUNK_2_TEST.md** - Detailed test cases
- **DATA_REFERENCE.md** - Data structures
- **TEST_CHECKLIST.md** - Acceptance tests

---

**Happy Testing! 🚀**

Report results when complete.
