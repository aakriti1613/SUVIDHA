import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const MSG91_AUTH_KEY = process.env.MSG91_AUTH_KEY;
const MSG91_SENDER_ID = process.env.MSG91_SENDER_ID || 'SUVIDHA';
const MSG91_ROUTE = process.env.MSG91_ROUTE || '4'; // 4 for transactional SMS

/**
 * Send SMS using MSG91 API
 * @param to Phone number (with country code, e.g., +919876543210)
 * @param message SMS message content
 */
export const sendSMS = async (to: string, message: string): Promise<void> => {
  // Remove + sign and spaces from phone number for MSG91
  const phoneNumber = to.replace(/\+|\s/g, '');
  
  // If MSG91 is not configured, log to console (development mode)
  if (!MSG91_AUTH_KEY) {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[SMS] To: ${to}, Message: ${message}`);
    }
    return;
  }

  try {
    // MSG91 Send SMS API
    const url = 'https://control.msg91.com/api/sendhttp.php';
    const params = new URLSearchParams({
      authkey: MSG91_AUTH_KEY,
      mobiles: phoneNumber,
      message: message,
      sender: MSG91_SENDER_ID,
      route: MSG91_ROUTE,
      country: '91', // India country code
    });
    
    // Add timeout to prevent hanging
    const response = await axios.get(`${url}?${params.toString()}`, {
      timeout: 5000, // 5 seconds timeout
    });
    
    // MSG91 returns a string response (request ID on success, error message on failure)
    if (typeof response.data === 'string' && response.data.length > 0 && !response.data.toLowerCase().includes('error')) {
      console.log(`SMS sent successfully via MSG91 to ${to}. Request ID: ${response.data}`);
    } else {
      console.error('MSG91 SMS error:', response.data);
      throw new Error(`Failed to send SMS via MSG91: ${response.data}`);
    }
  } catch (error: any) {
    console.error('MSG91 SMS error:', error.response?.data || error.message);
    
    // Fallback: log OTP in development (don't throw error, just log)
    if (process.env.NODE_ENV === 'development') {
      console.log(`[SMS Failed] To: ${to}, Message: ${message}`);
      console.log('Error details:', error.response?.data || error.message);
      // Don't throw in development - allow request to continue
      return;
    }
    
    // In production, log but don't block the request
    console.warn('SMS sending failed, but continuing with OTP generation');
  }
};
