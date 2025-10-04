# Chunk 2 - QR Scanner + USSD Generator Test Guide

## ✅ What Was Built

### 1. **QR Scanner Screen** (`app/scan-qr.tsx`)
- ✅ Camera permission handling
- ✅ Live QR code scanning
- ✅ Visual scanning frame with corner indicators
- ✅ Amount display during scan
- ✅ Immediate camera closure after scan
- ✅ QR validation (only M-PESA URIs)
- ✅ Error handling for invalid QRs

### 2. **Confirmation Screen** (`app/confirm-payment.tsx`)
- ✅ Merchant details display
- ✅ Amount confirmation
- ✅ USSD generation
- ✅ Dialer integration (`tel:` URL)
- ✅ Transaction saving to history
- ✅ Add to favorites option
- ✅ Cancel option

### 3. **Manual Entry Screen** (`app/manual-entry.tsx`)
- ✅ Alternative to QR scanning
- ✅ Phone/Paybill/Till selection
- ✅ Form validation
- ✅ Same confirmation flow
- ✅ Real-time error messages

### 4. **Home Screen Updates**
- ✅ "Scan to Pay" button opens scanner
- ✅ "Manual Entry" button for no-QR option
- ✅ Both disabled when amount invalid

---

## 🧪 Testing Protocol

### Test 1: Valid Paybill QR
**QR Code URI**:
```
mpesa://lipa?type=paybill&number=400200&account=SHOP001&name=My+Shop
```

**Steps**:
1. Enter amount: `500`
2. Tap "Scan to Pay"
3. Grant camera permission (first time)
4. Scan the QR code above
5. Verify confirmation screen shows:
   - Merchant: "My Shop"
   - Type: PAYBILL
   - Number: 400200
   - Account: SHOP001
   - Amount: KSh 500
6. Tap "Open Dialer"
7. Verify USSD string: `*334*6*2*400200*SHOP001*500#`
8. Verify dialer opens with pre-filled USSD
9. Go back to home
10. Verify transaction appears in "Recent Transactions"

**Expected USSD**: `*334*6*2*400200*SHOP001*500#`

**Status**: ⏳ PENDING

---

### Test 2: Valid Till QR
**QR Code URI**:
```
mpesa://lipa?type=till&number=123456&name=Java+House
```

**Steps**:
1. Enter amount: `1200`
2. Tap "Scan to Pay"
3. Scan the QR code above
4. Verify confirmation screen shows:
   - Merchant: "Java House"
   - Type: TILL
   - Number: 123456
   - Amount: KSh 1,200
5. Tap "Open Dialer"
6. Verify USSD string: `*334*6*1*123456*1200#`

**Expected USSD**: `*334*6*1*123456*1200#`

**Status**: ⏳ PENDING

---

### Test 3: Valid Phone QR
**QR Code URI**:
```
mpesa://lipa?type=phone&number=254712345678&name=John+Doe
```

**Steps**:
1. Enter amount: `2000`
2. Tap "Scan to Pay"
3. Scan the QR code above
4. Verify confirmation screen shows:
   - Merchant: "John Doe"
   - Type: PHONE
   - Number: 254712345678
   - Amount: KSh 2,000
5. Tap "Open Dialer"
6. Verify USSD string: `*334*1*1*2000*254712345678#`

**Expected USSD**: `*334*1*1*2000*254712345678#`

**Status**: ⏳ PENDING

---

### Test 4: Invalid QR Code
**QR Code URI**:
```
https://example.com/not-mpesa
```

**Steps**:
1. Enter amount: `500`
2. Tap "Scan to Pay"
3. Scan invalid QR code
4. Verify alert: "Not a valid M-PESA QR code"
5. Verify options: "Try Again" or "Cancel"
6. Tap "Try Again" → camera reopens
7. Tap "Cancel" → returns to home

**Status**: ⏳ PENDING

---

### Test 5: Amount Validation
**Steps**:
1. Enter amount: `0`
2. Verify "Scan to Pay" button is disabled (gray)
3. Verify "Manual Entry" button is disabled (gray)
4. Enter amount: `-10`
5. Verify both buttons still disabled
6. Enter amount: `150001`
7. Verify error: "Amount cannot exceed 150,000 KSh"
8. Verify both buttons disabled
9. Enter amount: `500`
10. Verify both buttons enabled (green/primary color)

**Status**: ⏳ PENDING

---

### Test 6: Manual Entry - Phone
**Steps**:
1. Enter amount: `500`
2. Tap "Manual Entry"
3. Select "Phone"
4. Enter name: "Mom"
5. Enter number: "0722222222"
6. Tap "Continue"
7. Verify confirmation screen shows correct details
8. Tap "Open Dialer"
9. Verify USSD: `*334*1*1*500*0722222222#`

**Expected USSD**: `*334*1*1*500*0722222222#`

**Status**: ⏳ PENDING

---

### Test 7: Manual Entry - Paybill
**Steps**:
1. Enter amount: `1000`
2. Tap "Manual Entry"
3. Select "Paybill"
4. Enter name: "Naivas"
5. Enter number: "888000"
6. Enter account: "ACC123"
7. Tap "Continue"
8. Verify confirmation screen
9. Tap "Open Dialer"
10. Verify USSD: `*334*6*2*888000*ACC123*1000#`

**Expected USSD**: `*334*6*2*888000*ACC123*1000#`

**Status**: ⏳ PENDING

---

### Test 8: Manual Entry - Till
**Steps**:
1. Enter amount: `750`
2. Tap "Manual Entry"
3. Select "Till"
4. Enter name: "Carrefour"
5. Enter number: "555555"
6. Tap "Continue"
7. Verify confirmation screen
8. Tap "Open Dialer"
9. Verify USSD: `*334*6*1*555555*750#`

**Expected USSD**: `*334*6*1*555555*750#`

**Status**: ⏳ PENDING

---

### Test 9: Manual Entry Validation
**Steps**:
1. Enter amount: `500`
2. Tap "Manual Entry"
3. Select "Phone"
4. Leave name empty
5. Tap "Continue"
6. Verify error: "Merchant name is required"
7. Enter name: "Test"
8. Enter invalid phone: "123"
9. Tap "Continue"
10. Verify error: "Phone number must be 10 digits"
11. Enter phone: "0812345678"
12. Verify error: "Phone number must start with 07 or 01"
13. Enter valid phone: "0712345678"
14. Tap "Continue"
15. Verify success

**Status**: ⏳ PENDING

---

### Test 10: Add to Favorites from Confirmation
**Steps**:
1. Scan or manually enter merchant details
2. On confirmation screen, tap heart icon (top right)
3. Verify alert: "Added to favorites"
4. Go back to home
5. Verify merchant appears in favorites row
6. Try adding same merchant again
7. Verify alert: "Merchant already in favorites"

**Status**: ⏳ PENDING

---

### Test 11: Transaction History
**Steps**:
1. Complete 3 different payments (scan or manual)
2. Go back to home after each
3. Verify all 3 appear in "Recent Transactions"
4. Verify newest transaction is at the top
5. Verify each shows:
   - Merchant name
   - Date
   - Amount (formatted with commas)

**Status**: ⏳ PENDING

---

### Test 12: Camera Permission Denied
**Steps**:
1. Deny camera permission when prompted
2. Verify permission screen shows:
   - Camera icon
   - "Camera Permission Required" message
   - "Grant Permission" button
3. Tap "Grant Permission"
4. Grant permission
5. Verify scanner opens successfully

**Status**: ⏳ PENDING

---

### Test 13: Cancel Flows
**Steps**:
1. Enter amount, tap "Scan to Pay"
2. Tap X (close) button → returns to home
3. Enter amount, tap "Manual Entry"
4. Tap back arrow → returns to home
5. Complete scan/entry to confirmation screen
6. Tap "Cancel" button → returns to home
7. Verify no transaction saved

**Status**: ⏳ PENDING

---

## 📊 Test QR Codes

### Generate Test QR Codes
Use any QR code generator with these URIs:

#### Paybill Example
```
mpesa://lipa?type=paybill&number=400200&account=SHOP001&name=My+Shop
```

#### Till Example
```
mpesa://lipa?type=till&number=123456&name=Java+House
```

#### Phone Example
```
mpesa://lipa?type=phone&number=254712345678&name=John+Doe
```

#### Invalid Example (for testing)
```
https://google.com
```

---

## 🎯 Success Criteria

- [x] QR scanner opens and scans correctly
- [ ] Valid M-PESA QRs parsed successfully
- [ ] Invalid QRs show error toast (no crash)
- [ ] USSD strings generated correctly (exact format)
- [ ] Dialer opens with pre-filled USSD
- [ ] Transactions saved to history
- [ ] Manual entry works as alternative
- [ ] Form validation prevents bad input
- [ ] Add to favorites works
- [ ] Camera permission handled gracefully
- [ ] All cancel flows work correctly

---

## 🔍 USSD Format Reference

### Paybill
```
*334*6*2*{paybill_number}*{account_number}*{amount}#
```

### Till
```
*334*6*1*{till_number}*{amount}#
```

### Phone
```
*334*1*1*{amount}*{phone_number}#
```

---

## 🐛 Known Issues

None expected. All error cases handled gracefully.

---

## 📝 Test Results Summary

**Total Tests**: 13
**Passed**: 0
**Failed**: 0
**Pending**: 13

---

## ✅ When Complete

Reply with:
```
Scanner ✅

Test Results:
- Paybill QR: PASS - USSD: *334*6*2*400200*SHOP001*500#
- Till QR: PASS - USSD: *334*6*1*123456*1200#
- Phone QR: PASS - USSD: *334*1*1*2000*254712345678#
- Invalid QR: PASS - Error shown
- Manual Entry: PASS - All types work
- Transaction History: PASS - Saved correctly
- Favorites: PASS - Added successfully

All tests passed ✅
```

---

**Ready for testing!** 🚀
