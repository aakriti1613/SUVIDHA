import twilio from 'twilio';
import dotenv from 'dotenv';

dotenv.config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_PHONE_NUMBER;

let twilioClient: twilio.Twilio | null = null;

if (accountSid && authToken) {
  twilioClient = twilio(accountSid, authToken);
}

export const sendSMS = async (to: string, message: string): Promise<void> => {
  if (!twilioClient || !fromNumber) {
    // In development or if Twilio is not configured, just log
    if (process.env.NODE_ENV === 'development') {
      console.log(`[SMS] To: ${to}, Message: ${message}`);
    }
    return;
  }

  try {
    await twilioClient.messages.create({
      body: message,
      from: fromNumber,
      to: to,
    });
  } catch (error) {
    console.error('Twilio SMS error:', error);
    throw error;
  }
};





