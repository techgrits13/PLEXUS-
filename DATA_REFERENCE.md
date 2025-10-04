# Plexus Data Reference

## AsyncStorage Keys & Data Structures

### 1. `permanent_qr_slots`

Stores both Personal and Business QR codes.

```json
[
  {
    "slot": "personal",
    "type": "phone",
    "number": "254712345678",
    "account": null,
    "name": "John Doe",
    "theme": "default",
    "last_updated": "2025-10-04T06:00:00.000Z"
  },
  {
    "slot": "business",
    "type": "paybill",
    "number": "400200",
    "account": "SHOP001",
    "name": "My Shop",
    "theme": "default",
    "last_updated": "2025-10-04T06:00:00.000Z"
  }
]
```

**Fields**:
- `slot`: `"personal"` | `"business"`
- `type`: `"phone"` | `"paybill"` | `"till"`
- `number`: String (phone or business number)
- `account`: String | `null` (required for paybill, null otherwise)
- `name`: String (display name)
- `theme`: String (for future QR customization)
- `last_updated`: ISO 8601 timestamp

---

### 2. `favorites`

Stores up to 50 favorite merchants.

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Java House",
    "type": "paybill",
    "number": "123456",
    "account": "ACC001",
    "added_date": "2025-10-04T06:00:00.000Z"
  },
  {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "name": "Naivas",
    "type": "till",
    "number": "654321",
    "account": null,
    "added_date": "2025-10-04T06:00:00.000Z"
  },
  {
    "id": "550e8400-e29b-41d4-a716-446655440002",
    "name": "Mom",
    "type": "phone",
    "number": "254722222222",
    "account": null,
    "added_date": "2025-10-04T06:00:00.000Z"
  }
]
```

**Fields**:
- `id`: UUID v4 string (unique identifier)
- `name`: String (merchant display name)
- `type`: `"phone"` | `"paybill"` | `"till"`
- `number`: String (phone or business number)
- `account`: String | `null` (for paybill only)
- `added_date`: ISO 8601 timestamp

**Limits**:
- Maximum 50 favorites
- Duplicates prevented (same type + number)

---

### 3. `transactions`

Stores last 100 transactions (auto-pruned after 6 months).

```json
[
  {
    "id": "txn-550e8400-e29b-41d4-a716-446655440000",
    "merchant_name": "Java House",
    "merchant_type": "paybill",
    "merchant_number": "123456",
    "account_number": "ACC001",
    "amount": 500,
    "ussd_string": "*334*6*2*123456*ACC001*500#",
    "timestamp": "2025-10-04T05:00:00.000Z"
  },
  {
    "id": "txn-550e8400-e29b-41d4-a716-446655440001",
    "merchant_name": "Naivas",
    "merchant_type": "till",
    "merchant_number": "654321",
    "account_number": null,
    "amount": 1200,
    "ussd_string": "*334*6*1*654321*1200#",
    "timestamp": "2025-10-03T05:00:00.000Z"
  },
  {
    "id": "txn-550e8400-e29b-41d4-a716-446655440002",
    "merchant_name": "Mom",
    "merchant_type": "phone",
    "merchant_number": "254722222222",
    "account_number": null,
    "amount": 2000,
    "ussd_string": "*334*1*1*2000*254722222222#",
    "timestamp": "2025-10-02T05:00:00.000Z"
  }
]
```

**Fields**:
- `id`: UUID v4 string with "txn-" prefix
- `merchant_name`: String (merchant display name)
- `merchant_type`: `"phone"` | `"paybill"` | `"till"`
- `merchant_number`: String (phone or business number)
- `account_number`: String | `null` (for paybill only)
- `amount`: Number (in KSh, 1-150000)
- `ussd_string`: String (the exact USSD code used)
- `timestamp`: ISO 8601 timestamp

**Limits**:
- Maximum 100 transactions
- Auto-delete after 180 days (6 months)
- Newest first (array index 0 = most recent)

---

## QR Code URI Format

### Schema
```
mpesa://lipa?type={TYPE}&number={NUMBER}&account={ACCOUNT}&name={NAME}
```

### Examples

#### Phone Payment
```
mpesa://lipa?type=phone&number=254712345678&name=John+Doe
```

#### Paybill Payment
```
mpesa://lipa?type=paybill&number=400200&account=SHOP001&name=My+Shop
```

#### Till Payment
```
mpesa://lipa?type=till&number=123456&name=Java+House
```

### Parameters
- `type` (required): `phone` | `paybill` | `till`
- `number` (required): Phone or business number
- `account` (optional): Account number (required for paybill)
- `name` (optional): Display name

---

## USSD String Formats

### Paybill
```
*334*6*2*{paybill_number}*{account_number}*{amount}#
```
**Example**: `*334*6*2*400200*SHOP001*500#`

### Till
```
*334*6*1*{till_number}*{amount}#
```
**Example**: `*334*6*1*123456*500#`

### Phone (Send Money)
```
*334*1*1*{amount}*{phone_number}#
```
**Example**: `*334*1*1*500*254712345678#`

---

## Validation Rules

### Amount
- **Type**: Number
- **Min**: 1 KSh
- **Max**: 150,000 KSh
- **Format**: Integer or decimal

### Phone Number
- **Length**: 10 digits
- **Prefix**: Must start with `07` or `01`
- **Format**: Numeric only
- **Example**: `0712345678`

### Paybill Number
- **Length**: 3-10 digits
- **Format**: Numeric only
- **Example**: `400200`

### Till Number
- **Length**: 3-10 digits
- **Format**: Numeric only
- **Example**: `123456`

### Account Number
- **Length**: 1-50 characters
- **Format**: Alphanumeric
- **Required**: Only for paybill
- **Example**: `SHOP001`, `ACC12345`

---

## Storage Utilities API

### Get Permanent QR Slot
```typescript
import { getPermanentQRSlot } from '@/utils/storage';

const qr = await getPermanentQRSlot('personal');
// Returns: PermanentQRSlot | null
```

### Save Permanent QR Slot
```typescript
import { savePermanentQRSlot } from '@/utils/storage';

const success = await savePermanentQRSlot({
  slot: 'personal',
  type: 'phone',
  number: '0712345678',
  account: null,
  name: 'John Doe',
  theme: 'default',
  last_updated: new Date().toISOString(),
});
// Returns: boolean
```

### Get Favorites
```typescript
import { getFavorites } from '@/utils/storage';

const favorites = await getFavorites();
// Returns: Favorite[]
```

### Add Favorite
```typescript
import { addFavorite } from '@/utils/storage';
import { v4 as uuidv4 } from 'uuid';

const result = await addFavorite({
  id: uuidv4(),
  name: 'Java House',
  type: 'paybill',
  number: '123456',
  account: 'ACC001',
  added_date: new Date().toISOString(),
});
// Returns: { success: boolean; message?: string }
```

### Remove Favorite
```typescript
import { removeFavorite } from '@/utils/storage';

const success = await removeFavorite('favorite-id-here');
// Returns: boolean
```

### Get Recent Transactions
```typescript
import { getRecentTransactions } from '@/utils/storage';

const recent = await getRecentTransactions(5);
// Returns: Transaction[] (last 5)
```

### Add Transaction
```typescript
import { addTransaction } from '@/utils/storage';
import { v4 as uuidv4 } from 'uuid';

const success = await addTransaction({
  id: `txn-${uuidv4()}`,
  merchant_name: 'Java House',
  merchant_type: 'paybill',
  merchant_number: '123456',
  account_number: 'ACC001',
  amount: 500,
  ussd_string: '*334*6*2*123456*ACC001*500#',
  timestamp: new Date().toISOString(),
});
// Returns: boolean
```

### Clear All Data
```typescript
import { clearAllData } from '@/utils/storage';

const success = await clearAllData();
// Returns: boolean
```

---

## USSD Utilities API

### Generate USSD String
```typescript
import { generateUSSD } from '@/utils/ussd';

const ussd = generateUSSD(
  {
    type: 'paybill',
    number: '400200',
    account: 'SHOP001',
  },
  500
);
// Returns: "*334*6*2*400200*SHOP001*500#"
```

### Validate Amount
```typescript
import { validateAmount } from '@/utils/ussd';

const result = validateAmount('500');
// Returns: { valid: true } or { valid: false, error: "..." }
```

### Parse QR Code
```typescript
import { parseQRCode } from '@/utils/ussd';

const merchant = parseQRCode('mpesa://lipa?type=paybill&number=400200&account=SHOP001');
// Returns: MerchantInfo | null
```

### Generate QR Code URI
```typescript
import { generateQRCodeURI } from '@/utils/ussd';

const uri = generateQRCodeURI({
  type: 'paybill',
  number: '400200',
  account: 'SHOP001',
  name: 'My Shop',
});
// Returns: "mpesa://lipa?type=paybill&number=400200&account=SHOP001&name=My+Shop"
```

### Validate Phone Number
```typescript
import { validatePhoneNumber } from '@/utils/ussd';

const result = validatePhoneNumber('0712345678');
// Returns: { valid: true } or { valid: false, error: "..." }
```

### Validate Business Number
```typescript
import { validateBusinessNumber } from '@/utils/ussd';

const result = validateBusinessNumber('400200');
// Returns: { valid: true } or { valid: false, error: "..." }
```

---

## Error Handling

All storage operations return safe defaults on error:
- `getPermanentQRSlot()` → `null`
- `getFavorites()` → `[]`
- `getTransactions()` → `[]`
- `savePermanentQRSlot()` → `false`
- `addFavorite()` → `{ success: false, message: "..." }`
- `addTransaction()` → `false`

All errors are logged to console but never crash the app.

---

## Testing Data

Use the test data seeder to populate the app:

```typescript
import { seedTestData } from '@/utils/testData';

await seedTestData();
```

This creates:
- 2 QR codes (Personal + Business)
- 3 favorites
- 5 transactions

---

**Last Updated**: 2025-10-04
**Version**: Chunk 1 Complete
