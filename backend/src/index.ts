import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { pingDatabase } from './db';
import { requireAuth, requireRole } from './middleware/auth';
import authRoutes from './routes/auth';
import cropRoutes from './routes/crops';
import bidRoutes from './routes/bids';
import socialRoutes from './routes/social';
import adminRoutes from './routes/admin';
import uploadRoutes from './routes/upload';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 4000);
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

app.get('/health', async (_req, res) => {
  try {
    await pingDatabase();
    res.json({ ok: true, database: 'mysql' });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Database connection failed',
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/crops', cropRoutes);
app.use('/api', bidRoutes);
app.use('/api', socialRoutes);
app.use('/api/admin', requireAuth, requireRole('admin'), adminRoutes);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`AgriBid MySQL API listening on http://0.0.0.0:${PORT}`);
});
