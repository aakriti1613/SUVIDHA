# PayU Real-Time Integration Guide

## ✅ Changes Made

The payment system has been updated to **ALWAYS use real PayU integration** instead of mock mode.

## 🔧 Configuration Required

To enable PayU payments, you **MUST** configure the following environment variables:

### 1. Create `.env` file in `backend/services/payment-service/`

```env
# PayU Configuration (REQUIRED)
PAYU_MERCHANT_KEY=your_actual_merchant_key_from_payu_dashboard
PAYU_SALT=your_actual_salt_from_payu_dashboard
PAYU_MODE=TEST  # Use TEST for development, PRODUCTION for live payments

# Frontend URL for payment callbacks
FRONTEND_URL=http://localhost:5173
```

### 2. Get PayU Credentials

1. **Sign up** at https://www.payumoney.com/
2. **Login** to dashboard: https://dashboard.payumoney.com/
3. **Go to Test Mode** (no website approval needed!)
4. **Get credentials** from:
   - Settings → Merchant Key-Value
   - Or Integration → Merchant Details
5. **Copy**:
   - Merchant Key (e.g., `gtKFFx`)
   - Merchant Salt (e.g., `eCwWELxi`)

### 3. Update Environment Variables

Replace the placeholder values in your `.env` file:

```env
PAYU_MERCHANT_KEY=gtKFFx  # Your actual merchant key
PAYU_SALT=eCwWELxi        # Your actual salt
PAYU_MODE=TEST            # TEST or PRODUCTION
```

## 🚨 What Happens If Credentials Are Missing?

If PayU credentials are **NOT configured**, the payment will:
- ❌ **Return an error** (no mock mode fallback)
- 📝 Show clear error message with instructions
- 🔍 Log detailed information about missing credentials

## ✅ How Real PayU Integration Works

### Payment Flow:

1. **User clicks "Pay Now"**
   - Frontend sends payment request to backend
   - Backend validates PayU credentials

2. **Backend creates PayU payment**
   - Generates unique transaction ID
   - Creates PayU hash using SHA512
   - Stores payment record in database
   - Returns PayU form data

3. **Frontend submits to PayU**
   - Creates HTML form with PayU fields
   - Auto-submits form to PayU gateway
   - User redirected to PayU payment page

4. **User completes payment**
   - Enters payment details on PayU
   - PayU processes payment
   - User redirected back to success/failure page

5. **Backend verifies payment**
   - Success page calls verification endpoint
   - Backend verifies PayU hash
   - Updates payment status in database

## 🧪 Testing with PayU Test Mode

### Test Cards (PayU Test Mode):

**Success Card:**
- Card Number: `5123456789012346`
- CVV: Any 3 digits (e.g., `123`)
- Expiry: Any future date (e.g., `12/25`)
- Name: Any name

**Failure Card:**
- Card Number: `4012888888881881`
- CVV: Any 3 digits
- Expiry: Any future date

### Test Mode Features:
- ✅ No website approval needed
- ✅ Instant access to credentials
- ✅ Free testing
- ✅ Real PayU gateway (test environment)

## 📋 Required Fields

The payment controller now validates:
- ✅ `billId` - Required
- ✅ `amount` - Required
- ✅ `email` - Required (must be valid email format)
- ✅ `PAYU_MERCHANT_KEY` - Required (from .env)
- ✅ `PAYU_SALT` - Required (from .env)

## 🔍 Debugging

### Check Logs:

The payment service logs detailed information:

```
[Payment] PayU Configuration: { hasMerchantKey: true, hasSalt: true, mode: 'TEST', baseUrl: '...' }
[Payment] ✅ Using REAL PayU integration
[Payment] PayU Mode: TEST
[Payment] Generated PayU hash for transaction: TXN...
[Payment] PayU form data prepared...
```

### Common Issues:

1. **"PayU credentials not configured"**
   - Check `.env` file exists
   - Verify `PAYU_MERCHANT_KEY` and `PAYU_SALT` are set
   - Restart payment service after updating `.env`

2. **"Invalid payment hash"**
   - Check PayU credentials are correct
   - Verify hash generation matches PayU format
   - Check logs for hash comparison

3. **Payment not redirecting**
   - Check `FRONTEND_URL` is set correctly
   - Verify PayU form fields are correct
   - Check browser console for errors

## 🎯 Result

- ✅ **Real PayU integration** - No more mock mode!
- ✅ **Proper error handling** - Clear messages if not configured
- ✅ **Complete payment flow** - From creation to verification
- ✅ **Test mode support** - Works with PayU test credentials
- ✅ **Production ready** - Switch to PRODUCTION mode when ready

## 📚 Additional Resources

- See `PAYU_SETUP_GUIDE.md` for detailed setup instructions
- PayU Dashboard: https://dashboard.payumoney.com/
- PayU Documentation: https://www.payumoney.com/dev-guide/


