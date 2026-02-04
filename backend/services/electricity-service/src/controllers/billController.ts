import { Request, Response } from 'express';
import { pool } from '../config/database';

interface AuthRequest extends Request {
  user?: {
    id: string;
    phoneNumber: string;
  };
}

export const getBills = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const result = await pool.query(
      'SELECT * FROM electricity_bills WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );

    // If no bills, return mock data for demo
    if (result.rows.length === 0) {
      const mockBills = [
        {
          id: '1',
          bill_number: 'ELC-2024-001',
          amount: 2500.00,
          due_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          status: 'pending',
          period: 'January 2024',
        },
        {
          id: '2',
          bill_number: 'ELC-2023-012',
          amount: 1800.00,
          due_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          status: 'overdue',
          period: 'December 2023',
        },
      ];
      return res.json(mockBills);
    }

    res.json(result.rows);
  } catch (error) {
    console.error('Get bills error:', error);
    res.status(500).json({ message: 'Failed to fetch bills' });
  }
};

export const getBillById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const result = await pool.query(
      'SELECT * FROM electricity_bills WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get bill error:', error);
    res.status(500).json({ message: 'Failed to fetch bill' });
  }
};

export const createServiceRequest = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { requestType, description, documents } = req.body;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const result = await pool.query(
      'INSERT INTO electricity_requests (user_id, request_type, description, documents) VALUES ($1, $2, $3, $4) RETURNING *',
      [userId, requestType, description, documents || []]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create request error:', error);
    res.status(500).json({ message: 'Failed to create service request' });
  }
};





