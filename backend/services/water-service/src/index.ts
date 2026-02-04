import express from 'express';
import dotenv from 'dotenv';
import { getBills, getBillById, createServiceRequest } from './controllers/billController';
import { connectDB } from './config/database';

dotenv.config();

const app = express();
const PORT = process.env.WATER_SERVICE_PORT || 3004;

app.use(express.json());

connectDB();

app.get('/bills', getBills);
app.get('/bills/:id', getBillById);
app.post('/requests', createServiceRequest);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'water-service' });
});

app.listen(PORT, () => {
  console.log(`💧 Water Service running on port ${PORT}`);
});





