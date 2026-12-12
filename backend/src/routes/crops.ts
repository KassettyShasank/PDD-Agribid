import { Router, Request, Response } from 'express';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../db';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

interface CropRow extends RowDataPacket {
  id: number;
  farmer_id: number;
  farmer_name: string;
  farmer_mobile: string | null;
  name: string;
  category: string;
  quantity: number;
  unit: 'kg' | 'quintal' | 'ton';
  quality_grade: string;
  quality_score: number;
  freshness: string;
  color_quality: string;
  defects_note: string;
  estimated_price: string;
  min_price: string;
  location: string;
  status: 'draft' | 'live' | 'sold' | 'completed';
  bidding_ends_at: Date | null;
  posted_at: Date;
}

interface BidRow extends RowDataPacket {
  id: number;
  crop_id: number;
  dealer_id: number;
  dealer_name: string;
  dealer_mobile: string | null;
  dealer_rating: string;
  dealer_location: string | null;
  dealer_purchases: number;
  trust_score: number;
  amount: string;
  pickup_date: Date;
  created_at: Date;
}

export async function getHydratedCrops() {
  const [cropRows] = await pool.query<CropRow[]>(
    `SELECT c.*, u.name AS farmer_name, u.mobile AS farmer_mobile
     FROM crops c
     JOIN users u ON u.id = c.farmer_id
     ORDER BY c.posted_at DESC`
  );

  const [imageRows] = await pool.query<RowDataPacket[]>(
    'SELECT crop_id, image_url FROM crop_images ORDER BY display_order ASC'
  );

  const [bidRows] = await pool.query<BidRow[]>(
    `SELECT b.*,
            u.name AS dealer_name,
            u.mobile AS dealer_mobile,
            u.rating AS dealer_rating,
            u.farm_location AS dealer_location,
            u.total_purchases AS dealer_purchases,
            u.trust_score
     FROM bids b
     JOIN users u ON u.id = b.dealer_id
     WHERE b.status <> 'withdrawn'
     ORDER BY b.amount DESC`
  );

  const imagesByCrop = new Map<number, string[]>();
  for (const img of imageRows) {
    const cid = Number(img.crop_id);
    const list = imagesByCrop.get(cid) || [];
    list.push(String(img.image_url));
    imagesByCrop.set(cid, list);
  }

  const bidsByCrop = new Map<number, unknown[]>();
  for (const b of bidRows) {
    const cid = Number(b.crop_id);
    const list = bidsByCrop.get(cid) || [];
    list.push({
      id: String(b.id),
      dealerId: String(b.dealer_id),
      dealerName: b.dealer_name,
      dealerMobile: b.dealer_mobile || undefined,
      dealerRating: Number(b.dealer_rating),
      dealerLocation: b.dealer_location || 'Tamil Nadu',
      dealerPurchases: Number(b.dealer_purchases || 0),
      amount: Number(b.amount),
      pickupDate:
        b.pickup_date instanceof Date
          ? b.pickup_date.toISOString().split('T')[0]
          : String(b.pickup_date),
      timestamp: b.created_at,
      trustScore: Number(b.trust_score),
    });
    bidsByCrop.set(cid, list);
  }

  return cropRows.map((c) => ({
    id: String(c.id),
    name: c.name,
    category: c.category,
    quantity: c.quantity,
    unit: c.unit,
    images: imagesByCrop.get(c.id) || [],
    qualityGrade: c.quality_grade,
    qualityScore: c.quality_score,
    freshness: c.freshness,
    colorQuality: c.color_quality,
    defectsNote: c.defects_note,
    estimatedPrice: Number(c.estimated_price),
    minPrice: Number(c.min_price),
    farmerId: String(c.farmer_id),
    farmerName: c.farmer_name,
    farmerMobile: c.farmer_mobile || undefined,
    location: c.location,
    status: c.status,
    biddingEndsAt: c.bidding_ends_at,
    postedAt: c.posted_at,
    bids: bidsByCrop.get(c.id) || [],
  }));
}

// GET /api/crops
router.get('/', async (_req: Request, res: Response) => {
  try {
    const crops = await getHydratedCrops();
    res.json({ crops });
  } catch (err) {
    console.error('Get crops error:', err);
    res.status(500).json({ error: 'Failed to load crops' });
  }
});

// POST /api/crops
router.post(
  '/',
  requireAuth,
  requireRole('farmer'),
  async (req: Request, res: Response) => {
    const conn = await pool.getConnection();
    try {
      const farmerId = Number(req.auth!.userId);
      const {
        name,
        category,
        quantity,
        unit,
        images,
        qualityGrade,
        qualityScore,
        estimatedPrice,
        minPrice,
        location,
      } = req.body as {
        name: string;
        category: string;
        quantity: number;
        unit: 'kg' | 'quintal' | 'ton';
        images?: string[];
        qualityGrade?: string;
        qualityScore?: number;
        estimatedPrice: number;
        minPrice: number;
        location?: string;
      };

      if (!name || !category || !quantity) {
        res.status(400).json({ error: 'name, category, and quantity are required' });
        return;
      }

      await conn.beginTransaction();

      const [result] = await conn.query<ResultSetHeader>(
        `INSERT INTO crops
          (farmer_id, name, category, quantity, unit, quality_grade, quality_score, estimated_price, min_price, location, status, bidding_ends_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'live', DATE_ADD(NOW(), INTERVAL 2 DAY))`,
        [
          farmerId,
          name,
          category,
          Number(quantity),
          unit || 'kg',
          qualityGrade || 'A',
          Number(qualityScore || 92),
          Number(estimatedPrice || 0),
          Number(minPrice || 0),
          location || 'Not specified',
        ]
      );

      const cropId = result.insertId;
      if (Array.isArray(images)) {
        for (let i = 0; i < images.length; i++) {
          await conn.query(
            'INSERT INTO crop_images (crop_id, image_url, display_order) VALUES (?, ?, ?)',
            [cropId, images[i], i]
          );
        }
      }

      await conn.commit();

      const crops = await getHydratedCrops();
      const created = crops.find((c) => c.id === String(cropId));
      res.status(201).json({ crop: created });
    } catch (err) {
      await conn.rollback();
      console.error('Create crop error:', err);
      res.status(500).json({ error: 'Failed to create crop' });
    } finally {
      conn.release();
    }
  }
);

// PATCH /api/crops/:id
router.patch(
  '/:id',
  requireAuth,
  requireRole('farmer'),
  async (req: Request, res: Response) => {
    try {
      const cropId = Number(req.params.id);
      const farmerId = Number(req.auth!.userId);
      const { status, minPrice } = req.body as {
        status?: 'draft' | 'live' | 'sold' | 'completed';
        minPrice?: number;
      };

      const [rows] = await pool.query<RowDataPacket[]>(
        'SELECT id, farmer_id FROM crops WHERE id = ? LIMIT 1',
        [cropId]
      );
      if (rows.length === 0) {
        res.status(404).json({ error: 'Crop not found' });
        return;
      }
      if (Number(rows[0].farmer_id) !== farmerId) {
        res.status(403).json({ error: 'You can only edit your own crops' });
        return;
      }

      await pool.query(
        `UPDATE crops
         SET status = COALESCE(?, status),
             min_price = COALESCE(?, min_price)
         WHERE id = ?`,
        [status || null, minPrice ?? null, cropId]
      );

      const crops = await getHydratedCrops();
      const updated = crops.find((c) => c.id === String(cropId));
      res.json({ crop: updated });
    } catch (err) {
      console.error('Update crop error:', err);
      res.status(500).json({ error: 'Failed to update crop' });
    }
  }
);

export default router;
