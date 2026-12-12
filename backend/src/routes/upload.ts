import { Router, Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { requireAuth } from '../middleware/auth';

const router = Router();
const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

// POST /api/upload
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const { base64, mimeType } = req.body as {
      base64?: string;
      mimeType?: string;
    };

    if (!base64 || typeof base64 !== 'string') {
      res.status(400).json({ error: 'base64 image data is required' });
      return;
    }

    const cleanedBase64 = base64.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(cleanedBase64, 'base64');

    if (buffer.length === 0 || buffer.length > 10 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be between 1 byte and 10MB' });
      return;
    }

    const ext = MIME_TO_EXT[(mimeType || '').toLowerCase()] || 'jpg';
    const fileName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;

    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOADS_DIR, fileName), buffer);

    const host = req.get('host');
    const url = `${req.protocol}://${host}/uploads/${fileName}`;
    res.status(201).json({ url, fileName });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

export default router;
