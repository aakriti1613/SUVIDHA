import express from 'express';
import dotenv from 'dotenv';
import { uploadDocument, getDocument, deleteDocument } from './controllers/documentController';
import { connectDB } from './config/database';

dotenv.config();

const app = express();
const PORT = process.env.DOCUMENT_SERVICE_PORT || 3007;

app.use(express.json());

connectDB();

app.post('/upload', uploadDocument);
app.get('/:id', getDocument);
app.delete('/:id', deleteDocument);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'document-service' });
});

app.listen(PORT, () => {
  console.log(`📄 Document Service running on port ${PORT}`);
});





