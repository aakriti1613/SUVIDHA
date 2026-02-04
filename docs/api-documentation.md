# API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Endpoints

### Authentication

#### POST /auth/send-otp
Send OTP to phone number

**Request:**
```json
{
  "phoneNumber": "+918826001640"
}
```

**Response:**
```json
{
  "message": "OTP sent successfully"
}
```

#### POST /auth/verify-otp
Verify OTP and get JWT token

**Request:**
```json
{
  "phoneNumber": "+918826001640",
  "otp": "123456"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "phoneNumber": "+919876543210"
  }
}
```

### Bills

#### GET /electricity/bills
Get all electricity bills for authenticated user

**Response:**
```json
[
  {
    "id": "uuid",
    "bill_number": "ELC-2024-001",
    "amount": 2500.00,
    "due_date": "2024-02-15",
    "status": "pending",
    "period": "January 2024"
  }
]
```

#### GET /gas/bills
Get all gas bills for authenticated user

#### GET /water/bills
Get all water bills for authenticated user

### Payments

#### POST /payment/create
Create a payment order

**Request:**
```json
{
  "billId": "uuid",
  "amount": 2500.00,
  "serviceType": "electricity",
  "firstName": "John",
  "email": "john@example.com",
  "phone": "+919876543210"
}
```

**Response:**
```json
{
  "txnId": "TXN1234567890",
  "amount": 2500.00,
  "productInfo": "Bill Payment - electricity",
  "firstName": "John",
  "email": "john@example.com",
  "phone": "+919876543210",
  "hash": "payment_hash",
  "merchantKey": "merchant_key",
  "paymentId": "uuid",
  "payuUrl": "https://test.payu.in/_payment"
}
```

#### POST /payment/verify
Verify payment

**Request:**
```json
{
  "paymentId": "uuid",
  "txnId": "TXN1234567890",
  "status": "success",
  "hash": "payment_hash",
  "amount": 2500.00
}
```

### Documents

#### POST /documents/upload
Upload a document

**Request:** multipart/form-data
- file: File

**Response:**
```json
{
  "id": "uuid",
  "filename": "document.pdf",
  "file_url": "https://...",
  "created_at": "2024-01-15T10:00:00Z"
}
```

### Notifications

#### POST /notifications/email
Send email notification

**Request:**
```json
{
  "to": "user@example.com",
  "subject": "Payment Confirmation",
  "text": "Your payment was successful",
  "html": "<p>Your payment was successful</p>"
}
```

#### POST /notifications/sms
Send SMS notification

**Request:**
```json
{
  "to": "+919876543210",
  "message": "Your payment was successful"
}
```

