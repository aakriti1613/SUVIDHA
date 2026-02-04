# MSG91 Setup Guide for SUVIDHA

## Overview

MSG91 is integrated as the SMS provider for sending OTP and notifications. This guide will help you set up MSG91 for your project.

---

## Step 1: Sign Up for MSG91

1. **Go to MSG91**: https://msg91.com/
2. **Click "Sign Up"** or "Get Started"
3. **Fill in your details**:
   - Email address
   - Company name
   - Phone number
4. **Verify your email** and phone number
5. **Complete profile setup**

---

## Step 2: Get Your Credentials

### 2.1 Auth Key (API Key)

1. Login to MSG91 Dashboard: https://control.msg91.com/
2. Go to **Settings** → **API** → **Auth Key**
3. **Copy your Auth Key** (it looks like: `1234567890abcdef1234567890abcdef`)
4. If you don't see an Auth Key, click **"Generate Auth Key"**

### 2.2 Sender ID

1. Go to **Settings** → **Sender ID**
2. **Request a Sender ID** (e.g., "SUVIDHA")
   - Sender ID can be 6 characters (alphanumeric)
   - It will be approved by MSG91 (usually instant for free tier)
3. **Note your Sender ID** (default: "SUVIDHA" if not set)

### 2.3 Route (Optional)

- **Route 4**: Transactional SMS (recommended for OTP)
- **Route 1**: Promotional SMS
- Default is Route 4 (already configured)

---

## Step 3: Configure Environment Variables

Add these to your `.env` file:

```env
# MSG91 Configuration
MSG91_AUTH_KEY=your_auth_key_here
MSG91_SENDER_ID=SUVIDHA
MSG91_ROUTE=4
MSG91_TEMPLATE_ID=  # Optional: leave empty if not using templates
```

### Example:

```env
MSG91_AUTH_KEY=1234567890abcdef1234567890abcdef
MSG91_SENDER_ID=SUVIDHA
MSG91_ROUTE=4
```

---

## Step 4: Test Your Setup

1. **Start your backend**:
   ```bash
   cd backend
   npm run dev
   ```

2. **Test OTP sending**:
   - Open frontend: http://localhost:5173
   - Enter a phone number (format: +919876543210)
   - Click "Send OTP"
   - Check your phone for SMS

3. **Check backend logs**:
   - If SMS fails, check console for error messages
   - In development mode, OTP is also logged to console

---

## MSG91 Free Tier Limits

- **100 SMS per day** (free)
- **No credit card required** initially
- **Perfect for development and testing**

---

## Phone Number Format

**Important**: MSG91 requires phone numbers without `+` sign and spaces.

- ✅ **Correct**: `919876543210` (in API call)
- ❌ **Wrong**: `+919876543210` or `+91 9876543210`

**Note**: The code automatically removes `+` and spaces, so you can use `+919876543210` in your frontend - it will be converted automatically.

---

## Troubleshooting

### Issue: SMS not received

**Solutions**:
1. **Check Auth Key**: Verify `MSG91_AUTH_KEY` in `.env` is correct
2. **Check Sender ID**: Ensure `MSG91_SENDER_ID` is approved in MSG91 dashboard
3. **Check Phone Format**: Ensure phone number includes country code (91 for India)
4. **Check Credits**: Verify you have SMS credits in MSG91 dashboard
5. **Check Logs**: Look at backend console for error messages

### Issue: "Invalid Auth Key"

**Solution**:
- Go to MSG91 Dashboard → Settings → API → Auth Key
- Copy the correct Auth Key
- Update `.env` file
- Restart backend server

### Issue: "Sender ID not approved"

**Solution**:
- Go to MSG91 Dashboard → Settings → Sender ID
- Request approval for your Sender ID
- Wait for approval (usually instant)
- Or use default sender ID provided by MSG91

### Issue: "Insufficient Credits"

**Solution**:
- Check MSG91 Dashboard → Credits
- Free tier: 100 SMS/day
- If exceeded, wait for next day or upgrade plan

---

## MSG91 Dashboard Links

- **Dashboard**: https://control.msg91.com/
- **API Documentation**: https://docs.msg91.com/
- **Sender ID Management**: https://control.msg91.com/settings/sender-id
- **API Settings**: https://control.msg91.com/settings/api
- **SMS Credits**: https://control.msg91.com/credits

---

## API Documentation

For advanced usage, refer to MSG91 API docs:
- **Send SMS API**: https://docs.msg91.com/api/send-sms
- **Flow API**: https://docs.msg91.com/api/flow-api

---

## Quick Setup Checklist

- [ ] Sign up for MSG91 account
- [ ] Get Auth Key from dashboard
- [ ] Request/Approve Sender ID
- [ ] Add credentials to `.env` file
- [ ] Test OTP sending
- [ ] Verify SMS received on phone

---

## Cost Information

- **Free Tier**: 100 SMS/day
- **After Free Tier**: ~₹0.20 per SMS (pay-as-you-go)
- **No monthly charges** for free tier
- **No credit card required** initially

---

## Support

- **MSG91 Support**: https://msg91.com/support
- **Documentation**: https://docs.msg91.com/
- **Email**: support@msg91.com

---

**Your MSG91 integration is ready! 🎉**

