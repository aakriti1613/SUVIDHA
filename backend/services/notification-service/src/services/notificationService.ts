import sgMail from '@sendgrid/mail';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

// Configure SendGrid
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

// MSG91 Configuration
const MSG91_AUTH_KEY = process.env.MSG91_AUTH_KEY;
const MSG91_SENDER_ID = process.env.MSG91_SENDER_ID || 'SUVIDHA';

export const sendEmail = async (to: string, subject: string, text: string, html?: string) => {
  if (!process.env.SENDGRID_API_KEY) {
    console.log(`[Email] To: ${to}, Subject: ${subject}, Text: ${text}`);
    return;
  }

  try {
    await sgMail.send({
      to,
      from: process.env.SENDGRID_FROM_EMAIL || 'noreply@suvidha.gov.in',
      subject,
      text,
      html: html || text,
    });
  } catch (error) {
    console.error('SendGrid error:', error);
    throw error;
  }
};

export const sendSMS = async (to: string, message: string) => {
  // Remove + sign and spaces from phone number for MSG91
  const phoneNumber = to.replace(/\+|\s/g, '');
  
  // If MSG91 is not configured, log to console (development mode)
  if (!MSG91_AUTH_KEY) {
    console.log(`[SMS] To: ${to}, Message: ${message}`);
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
      route: process.env.MSG91_ROUTE || '4', // 4 for transactional SMS
      country: '91', // India country code
    });
    
    const response = await axios.get(`${url}?${params.toString()}`);
    
    // MSG91 returns a string response (request ID on success, error message on failure)
    if (typeof response.data === 'string' && response.data.length > 0 && !response.data.includes('error')) {
      console.log(`SMS sent successfully via MSG91 to ${to}. Request ID: ${response.data}`);
    } else {
      console.error('MSG91 SMS error:', response.data);
      throw new Error(`Failed to send SMS via MSG91: ${response.data}`);
    }
  } catch (error: any) {
    console.error('MSG91 SMS error:', error.response?.data || error.message);
    // Fallback: log in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[SMS Failed] To: ${to}, Message: ${message}`);
    }
    throw error;
  }
};



