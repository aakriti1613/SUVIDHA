export interface User {
  id: string;
  phoneNumber: string;
  name?: string;
  email?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Bill {
  id: string;
  userId: string;
  serviceType: 'electricity' | 'gas' | 'water';
  amount: number;
  dueDate: Date;
  status: 'pending' | 'paid' | 'overdue';
  billNumber: string;
  period: string;
  createdAt: Date;
}

export interface ServiceRequest {
  id: string;
  userId: string;
  serviceType: 'electricity' | 'gas' | 'water';
  requestType: 'new_connection' | 'meter_reading' | 'modification';
  status: 'pending' | 'in_progress' | 'completed' | 'rejected';
  description: string;
  documents?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Complaint {
  id: string;
  userId: string;
  serviceType: 'electricity' | 'gas' | 'water';
  type: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  ticketNumber: string;
  documents?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Payment {
  id: string;
  userId: string;
  billId: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  paymentMethod: string;
  transactionId?: string;
  createdAt: Date;
}





