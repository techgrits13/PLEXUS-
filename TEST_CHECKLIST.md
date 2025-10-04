# Chunk 1 - Home Screen Test Checklist

## Test Environment
- **Date**: 2025-10-03
- **Platform**: Android/iOS
- **Status**: Ready for Testing

---

## Acceptance Tests

### ✅ Test 1: Empty Install
**Expected**: Shows CTA "Set up your permanent QR"
- [ ] Launch app for first time
- [ ] Verify QR placeholder is shown
- [ ] Verify "Set Up Now" button is visible
- [ ] Verify no favorites or transactions shown

**Status**: ⏳ PENDING

---

### ✅ Test 2: Add Personal QR
**Expected**: QR displayed and sharable
- [ ] Tap "Set Up Now" button
- [ ] Select "Personal" slot
- [ ] Select "Phone" type
- [ ] Enter name: "John Doe"
- [ ] Enter number: "0712345678"
- [ ] Tap "Save QR Code"
- [ ] Verify QR code is displayed on home screen
- [ ] Tap QR code to share
- [ ] Verify share dialog opens with correct URI

**Status**: ⏳ PENDING

---

### ✅ Test 3: Invalid Amount Validation
**Expected**: Error shown, Scan button disabled

#### Test 3a: Zero Amount
- [ ] Enter amount: "0"
- [ ] Verify error: "Amount must be greater than 0"
- [ ] Verify "Scan to Pay" button is disabled (gray)

#### Test 3b: Negative Amount
- [ ] Enter amount: "-10"
- [ ] Verify error shown
- [ ] Verify "Scan to Pay" button is disabled

#### Test 3c: Exceeds Maximum
- [ ] Enter amount: "150001"
- [ ] Verify error: "Amount cannot exceed 150,000 KSh"
- [ ] Verify "Scan to Pay" button is disabled

#### Test 3d: Empty Amount
- [ ] Clear amount field
- [ ] Verify no error shown
- [ ] Verify "Scan to Pay" button is disabled

**Status**: ⏳ PENDING

---

### ✅ Test 4: Valid Amount
**Expected**: Scan button enabled
- [ ] Enter amount: "500"
- [ ] Verify no error shown
- [ ] Verify "Scan to Pay" button is enabled (green)
- [ ] Tap "Scan to Pay"
- [ ] Verify alert shows "QR Scanner will be implemented in Chunk 2"

**Status**: ⏳ PENDING

---

### ✅ Test 5: Add Favorites
**Expected**: Shows in favorites row, duplicate prevention

#### Test 5a: Seed Test Data
- [ ] Tap settings icon (top right)
- [ ] Tap "Seed Test Data"
- [ ] Confirm action
- [ ] Verify success message
- [ ] Go back to home screen
- [ ] Verify favorites row appears
- [ ] Verify 3 favorites shown: Java House, Naivas, Mom

#### Test 5b: Duplicate Prevention
- [ ] Try to add existing favorite (via future feature)
- [ ] Verify error: "Merchant already in favorites"

**Status**: ⏳ PENDING

---

### ✅ Test 6: Offline Banner
**Expected**: Shows placeholder text
- [ ] Turn off internet/WiFi
- [ ] Verify banner shows: "Support Plexus — unlock QR themes when online"
- [ ] Turn on internet
- [ ] Verify banner still shows (AdMob not implemented yet)

**Status**: ⏳ PENDING

---

### ✅ Test 7: Data Persistence
**Expected**: All data survives app restart
- [ ] Ensure test data is seeded
- [ ] Note current QR code details
- [ ] Note favorites count
- [ ] Note transactions count
- [ ] Force close app
- [ ] Reopen app
- [ ] Verify QR code still displayed
- [ ] Verify favorites still present
- [ ] Verify transactions still present

**Status**: ⏳ PENDING

---

### ✅ Test 8: Personal/Business Toggle
**Expected**: Switches between QR slots
- [ ] Verify "Personal" is selected by default
- [ ] Verify personal QR is shown
- [ ] Tap "Business" toggle
- [ ] Verify business QR is shown (if set up)
- [ ] Tap "Personal" toggle
- [ ] Verify personal QR is shown again

**Status**: ⏳ PENDING

---

### ✅ Test 9: Recent Transactions Display
**Expected**: Shows last 5 transactions
- [ ] Verify "Recent Transactions" section appears
- [ ] Verify 5 transactions are shown
- [ ] Verify each shows: merchant name, date, amount
- [ ] Verify amounts formatted with commas (e.g., "1,200")
- [ ] Verify dates are readable

**Status**: ⏳ PENDING

---

### ✅ Test 10: Dark Mode Support
**Expected**: UI adapts correctly
- [ ] Enable dark mode in device settings
- [ ] Verify background is black
- [ ] Verify text is white
- [ ] Verify surfaces are dark gray
- [ ] Verify primary color (green) unchanged
- [ ] Switch to light mode
- [ ] Verify background is white
- [ ] Verify text is black
- [ ] Verify surfaces are light gray

**Status**: ⏳ PENDING

---

## Additional Validation Tests

### ✅ Test 11: QR Setup Validation
**Expected**: Form validation works correctly

#### Test 11a: Phone Number Validation
- [ ] Go to Setup QR screen
- [ ] Select "Phone" type
- [ ] Enter invalid phone: "123"
- [ ] Tap Save
- [ ] Verify error: "Phone number must be 10 digits"
- [ ] Enter invalid phone: "0812345678" (wrong prefix)
- [ ] Verify error: "Phone number must start with 07 or 01"
- [ ] Enter valid phone: "0712345678"
- [ ] Verify no error

#### Test 11b: Paybill Validation
- [ ] Select "Paybill" type
- [ ] Leave account number empty
- [ ] Tap Save
- [ ] Verify error: "Account number is required for paybill"
- [ ] Enter account number
- [ ] Verify no error

#### Test 11c: Till Validation
- [ ] Select "Till" type
- [ ] Enter till number: "12345"
- [ ] Verify no account field shown
- [ ] Tap Save
- [ ] Verify saves successfully

**Status**: ⏳ PENDING

---

## Performance Tests

### ✅ Test 12: Large Data Handling
**Expected**: App remains responsive
- [ ] Seed test data multiple times (if possible)
- [ ] Verify favorites list scrolls smoothly
- [ ] Verify transactions list displays correctly
- [ ] Verify no lag when switching QR slots
- [ ] Verify amount input responds instantly

**Status**: ⏳ PENDING

---

## Summary

**Total Tests**: 12
**Passed**: 0
**Failed**: 0
**Pending**: 12

---

## Known Limitations (Expected)
1. ✅ QR Scanner not implemented (Chunk 2)
2. ✅ Manual entry not implemented (Chunk 2)
3. ✅ AdMob integration not complete (shows placeholder)
4. ✅ Cannot add favorites from UI yet (only via seed data)
5. ✅ Cannot delete favorites from UI yet

---

## Critical Success Criteria
- [x] Home screen renders without crashes
- [ ] Amount validation works correctly
- [ ] QR codes can be created and displayed
- [ ] Data persists across app restarts
- [ ] Dark mode works correctly
- [ ] All AsyncStorage operations succeed

---

## Next Steps (Chunk 2)
1. Implement QR Scanner
2. Implement USSD Generator
3. Implement Manual Entry option
4. Add ability to save favorites from scan
5. Add ability to delete favorites
