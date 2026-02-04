import { Request, Response } from 'express';
import crypto from 'crypto';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import { pool } from '../config/database';
import { Readable } from 'stream';

interface AuthRequest extends Request {
  user?: {
    id: string;
    phoneNumber: string;
  };
}

// Don't read env vars at module load - read them at runtime
// This ensures dotenv.config() has already run in index.ts
const getPayUConfig = () => {
  return {
    PAYU_MERCHANT_KEY: process.env.PAYU_MERCHANT_KEY || '',
    PAYU_SALT: process.env.PAYU_SALT || '',
    PAYU_MODE: process.env.PAYU_MODE || 'TEST',
    PAYU_BASE_URL: (process.env.PAYU_MODE || 'TEST') === 'PRODUCTION' 
      ? 'https://secure.payu.in/_payment' 
      : 'https://test.payu.in/_payment',
  };
};

/**
 * Generate PayU hash for payment creation
 * Format: key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5|udf6|udf7|udf8|udf9|udf10|salt
 */
const generatePayUHash = (params: {
  key: string;
  txnid: string;
  amount: string;
  productinfo: string;
  firstname: string;
  email: string;
  phone?: string;
  salt: string;
}): string => {
  const hashString = `${params.key}|${params.txnid}|${params.amount}|${params.productinfo}|${params.firstname}|${params.email}|||||||||||${params.salt}`;
  return crypto.createHash('sha512').update(hashString).digest('hex');
};

export const createPayment = async (req: AuthRequest, res: Response) => {
  try {
    // Get PayU config at runtime (after dotenv has loaded)
    const payuConfig = getPayUConfig();
    
    // Extract user ID from request (could be from auth middleware or request body)
    const userId = req.user?.id || req.body.userId;
    const { billId, amount, serviceType, firstName, email, phone } = req.body;

    console.log('[Payment] Create payment request:', {
      userId,
      billId,
      amount,
      serviceType,
      hasUser: !!req.user,
    });

    // Validate required fields
    if (!billId || !amount) {
      console.error('[Payment] Missing required fields:', { billId, amount });
      return res.status(400).json({ 
        message: 'Missing required fields: billId and amount are required',
        received: { billId, amount, userId }
      });
    }

    // If no userId from auth, generate a temporary one for testing
    let finalUserId = userId;
    if (!finalUserId) {
      console.warn('[Payment] No userId found, generating temporary ID for testing');
      finalUserId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Check if PayU credentials are configured - more detailed check
    const hasPayUCredentials = payuConfig.PAYU_MERCHANT_KEY && payuConfig.PAYU_SALT && 
                               payuConfig.PAYU_MERCHANT_KEY.trim().length > 0 && 
                               payuConfig.PAYU_SALT.trim().length > 0 &&
                               payuConfig.PAYU_MERCHANT_KEY !== 'your_merchant_key_here' && 
                               payuConfig.PAYU_SALT !== 'your_salt_here' &&
                               payuConfig.PAYU_MERCHANT_KEY !== 'your_merchant_key' &&
                               payuConfig.PAYU_SALT !== 'your_salt';
    
    console.log('[Payment] Credential check:', {
      hasMerchantKey: !!payuConfig.PAYU_MERCHANT_KEY && payuConfig.PAYU_MERCHANT_KEY.trim().length > 0,
      hasSalt: !!payuConfig.PAYU_SALT && payuConfig.PAYU_SALT.trim().length > 0,
      merchantKeyLength: payuConfig.PAYU_MERCHANT_KEY?.length || 0,
      saltLength: payuConfig.PAYU_SALT?.length || 0,
      hasPayUCredentials,
      merchantKeyPreview: payuConfig.PAYU_MERCHANT_KEY ? payuConfig.PAYU_MERCHANT_KEY.substring(0, 3) + '...' + payuConfig.PAYU_MERCHANT_KEY.slice(-3) : 'NOT SET',
      saltPreview: payuConfig.PAYU_SALT ? payuConfig.PAYU_SALT.substring(0, 3) + '...' + payuConfig.PAYU_SALT.slice(-3) : 'NOT SET',
    });
    
    if (!hasPayUCredentials) {
      console.error('[Payment] ⚠️ PayU credentials not configured!');
      console.error('[Payment] Please set PAYU_MERCHANT_KEY and PAYU_SALT in your .env file');
      console.error('[Payment] Current values:', {
        PAYU_MERCHANT_KEY: payuConfig.PAYU_MERCHANT_KEY ? '***' + payuConfig.PAYU_MERCHANT_KEY.slice(-4) + ' (length: ' + payuConfig.PAYU_MERCHANT_KEY.length + ')' : 'NOT SET',
        PAYU_SALT: payuConfig.PAYU_SALT ? '***' + payuConfig.PAYU_SALT.slice(-4) + ' (length: ' + payuConfig.PAYU_SALT.length + ')' : 'NOT SET',
      });
      return res.status(500).json({ 
        message: 'PayU payment gateway is not configured. Please contact administrator.',
        error: 'PayU credentials missing. Set PAYU_MERCHANT_KEY and PAYU_SALT in environment variables.',
        instructions: 'Add PAYU_MERCHANT_KEY and PAYU_SALT to your .env file. See PAYU_SETUP_GUIDE.md for details.',
        debug: {
          merchantKeySet: !!payuConfig.PAYU_MERCHANT_KEY,
          saltSet: !!payuConfig.PAYU_SALT,
          merchantKeyLength: payuConfig.PAYU_MERCHANT_KEY?.length || 0,
          saltLength: payuConfig.PAYU_SALT?.length || 0,
        }
      });
    }

    console.log('[Payment] ✅ Using REAL PayU integration');
    console.log('[Payment] PayU Mode:', payuConfig.PAYU_MODE);
    console.log('[Payment] PayU URL:', payuConfig.PAYU_BASE_URL);

    // Generate unique transaction ID
    const txnId = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    const productInfo = `Bill Payment - ${serviceType || 'Utility'}`;
    
    // Get user info
    const firstname = firstName || 'Customer';
    const userEmail = email || `${finalUserId}@suvidha.gov.in`;
    const userPhone = phone || req.user?.phoneNumber || '';

    // Validate email format (PayU requires valid email)
    if (!userEmail || !userEmail.includes('@')) {
      return res.status(400).json({ 
        message: 'Valid email address is required for payment',
      });
    }

    // Generate hash for PayU
    const hash = generatePayUHash({
      key: payuConfig.PAYU_MERCHANT_KEY,
      txnid: txnId,
      amount: amount.toString(),
      productinfo: productInfo,
      firstname,
      email: userEmail,
      phone: userPhone,
      salt: payuConfig.PAYU_SALT,
    });

    console.log('[Payment] Generated PayU hash for transaction:', txnId);

    // Store payment record
    let paymentRecord;
    try {
      const result = await pool.query(
        'INSERT INTO payments (user_id, bill_id, amount, razorpay_order_id, status, payment_method) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
        [finalUserId, billId, amount, txnId, 'pending', 'PayU']
      );
      paymentRecord = result.rows[0];
      console.log('[Payment] Payment record created:', paymentRecord.id);
    } catch (dbError: any) {
      console.error('[Payment] Database error:', dbError);
      // Continue even if DB fails - payment can still be processed
      paymentRecord = { id: 'temp_' + Date.now() };
      console.warn('[Payment] Using temporary payment ID');
    }

    // Success and failure URLs
    const surl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment-success`;
    const furl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment-failure`;

    const payuFormData = {
      key: payuConfig.PAYU_MERCHANT_KEY,
      txnid: txnId,
      amount: amount.toString(),
      productinfo: productInfo,
      firstname,
      email: userEmail,
      phone: userPhone,
      surl,
      furl,
      hash,
      action: payuConfig.PAYU_BASE_URL,
    };

    console.log('[Payment] PayU form data prepared (without sensitive info):', {
      txnid: payuFormData.txnid,
      amount: payuFormData.amount,
      productinfo: payuFormData.productinfo,
      firstname: payuFormData.firstname,
      email: payuFormData.email,
      action: payuFormData.action,
    });

    res.json({
      success: true,
      payuForm: payuFormData,
      paymentId: paymentRecord.id,
      mode: payuConfig.PAYU_MODE,
    });
  } catch (error: any) {
    console.error('[Payment] Create payment error:', error);
    res.status(500).json({ 
      message: 'Failed to create payment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Verify PayU payment response
 * Format: salt|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key
 */
export const verifyPayment = async (req: AuthRequest, res: Response) => {
  try {
    // Get PayU config at runtime
    const payuConfig = getPayUConfig();
    
    const userId = req.user?.id || req.body.userId;
    const { 
      mihpayid, 
      status, 
      txnid, 
      amount, 
      hash, 
      productinfo, 
      firstname, 
      email,
      phone 
    } = req.body;

    console.log('[Payment] Verify payment request:', {
      txnid,
      status,
      mihpayid,
      hasHash: !!hash,
    });

    if (!txnid || !status) {
      return res.status(400).json({ message: 'Missing required fields: txnid and status are required' });
    }

    // Verify hash - PayU sends hash in response
    // Format: salt|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key
    const hashString = `${payuConfig.PAYU_SALT}|${status}|||||||||||${email || ''}|${firstname || ''}|${productinfo || ''}|${amount}|${txnid}|${payuConfig.PAYU_MERCHANT_KEY}`;
    const calculatedHash = crypto.createHash('sha512').update(hashString).digest('hex');

    console.log('[Payment] Hash verification:', {
      received: hash ? hash.substring(0, 20) + '...' : 'none',
      calculated: calculatedHash.substring(0, 20) + '...',
      match: calculatedHash === hash,
    });

    if (calculatedHash !== hash) {
      console.error('[Payment] PayU hash mismatch!');
      console.error('[Payment] Received hash:', hash);
      console.error('[Payment] Calculated hash:', calculatedHash);
      console.error('[Payment] Hash string:', hashString);
      return res.status(400).json({ message: 'Invalid payment hash - payment verification failed' });
    }

    // Update payment status
    const paymentStatus = status === 'success' ? 'completed' : 'failed';
    console.log('[Payment] Updating payment status to:', paymentStatus);
    
    const result = await pool.query(
      'UPDATE payments SET status = $1, transaction_id = $2 WHERE razorpay_order_id = $3 RETURNING *',
      [paymentStatus, mihpayid || txnid, txnid]
    );

    if (result.rows.length === 0) {
      console.warn('[Payment] Payment record not found for txnid:', txnid);
      return res.json({ 
        success: true,
        message: paymentStatus === 'completed' ? 'Payment verified successfully' : 'Payment failed',
        warning: 'Payment record not found in database',
      });
    }

    console.log('[Payment] Payment verified successfully:', result.rows[0].id);

    res.json({ 
      success: true,
      message: paymentStatus === 'completed' ? 'Payment verified successfully' : 'Payment failed',
      payment: result.rows[0] 
    });
  } catch (error: any) {
    console.error('[Payment] Verify payment error:', error);
    res.status(500).json({ 
      message: 'Failed to verify payment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export const generateReceipt = async (req: AuthRequest, res: Response) => {
  try {
    const { paymentId } = req.params;
    const userId = req.user?.id || req.body.userId;

    const result = await pool.query(
      'SELECT * FROM payments WHERE id = $1',
      [paymentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    const payment = result.rows[0];

    // Generate QR code
    const qrCodeData = JSON.stringify({
      paymentId: payment.id,
      amount: payment.amount,
      transactionId: payment.transaction_id,
    });
    const qrCodeBuffer = await QRCode.toBuffer(qrCodeData);

    // Create PDF
    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=receipt_${payment.id}.pdf`);
    doc.pipe(res);

    doc.fontSize(20).text('SUVIDHA Payment Receipt', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12);
    doc.text(`Payment ID: ${payment.id}`);
    doc.text(`Transaction ID: ${payment.transaction_id || 'N/A'}`);
    doc.text(`Amount: ₹${payment.amount}`);
    doc.text(`Status: ${payment.status}`);
    doc.text(`Date: ${new Date(payment.created_at).toLocaleString()}`);
    doc.moveDown();
    
    // Add QR code image
    const qrStream = Readable.from(qrCodeBuffer);
    doc.image(qrStream, { width: 150, align: 'center' });

    doc.end();
  } catch (error) {
    console.error('[Payment] Generate receipt error:', error);
    res.status(500).json({ message: 'Failed to generate receipt' });
  }
};
