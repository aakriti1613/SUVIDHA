import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import { sendEmail, sendSMS } from './services/notificationService';
import { connectRedis } from './config/redis';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

const PORT = process.env.NOTIFICATION_SERVICE_PORT || 3006;

app.use(express.json());

connectRedis();

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Email notification endpoint
app.post('/email', async (req, res) => {
  try {
    const { to, subject, text, html } = req.body;
    await sendEmail(to, subject, text, html);
    res.json({ message: 'Email sent successfully' });
  } catch (error) {
    console.error('Send email error:', error);
    res.status(500).json({ message: 'Failed to send email' });
  }
});

// SMS notification endpoint
app.post('/sms', async (req, res) => {
  try {
    const { to, message } = req.body;
    await sendSMS(to, message);
    res.json({ message: 'SMS sent successfully' });
  } catch (error) {
    console.error('Send SMS error:', error);
    res.status(500).json({ message: 'Failed to send SMS' });
  }
});

// Real-time notification
app.post('/notify', (req, res) => {
  try {
    const { userId, message, type } = req.body;
    io.emit(`notification:${userId}`, { message, type, timestamp: new Date() });
    res.json({ message: 'Notification sent' });
  } catch (error) {
    console.error('Send notification error:', error);
    res.status(500).json({ message: 'Failed to send notification' });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'notification-service' });
});

httpServer.listen(PORT, () => {
  console.log(`🔔 Notification Service running on port ${PORT}`);
});





