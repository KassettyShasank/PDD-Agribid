import { Router, Request, Response } from 'express';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../db';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

// POST /api/crops/:cropId/bids
router.post(
  '/crops/:cropId/bids',
  requireAuth,
  requireRole('dealer'),
  async (req: Request, res: Response) => {
    const conn = await pool.getConnection();
    try {
      const cropId = Number(req.params.cropId);
      const dealerId = Number(req.auth!.userId);
      const { amount, pickupDate } = req.body as {
        amount: number;
        pickupDate: string;
      };

      const [cropRows] = await conn.query<RowDataPacket[]>(
        'SELECT id, name, farmer_id, min_price, status FROM crops WHERE id = ? LIMIT 1',
        [cropId]
      );

      if (cropRows.length === 0) {
        res.status(404).json({ error: 'Crop not found' });
        return;
      }

      const crop = cropRows[0];
      if (crop.status !== 'live') {
        res.status(400).json({ error: 'Bidding is closed for this crop' });
        return;
      }
      if (Number(amount) < Number(crop.min_price)) {
        res.status(400).json({
          error: `Bid amount must be at least ₹${Number(crop.min_price).toLocaleString()}`,
        });
        return;
      }

      const [dealerRows] = await conn.query<RowDataPacket[]>(
        'SELECT id, name, mobile, rating, trust_score FROM users WHERE id = ? LIMIT 1',
        [dealerId]
      );
      if (dealerRows.length === 0) {
        res.status(404).json({ error: 'Dealer account not found' });
        return;
      }
      const dealer = dealerRows[0];

      await conn.beginTransaction();

      // If dealer already has a pending bid on this crop, update it instead of creating a duplicate
      const [existingBids] = await conn.query<RowDataPacket[]>(
        "SELECT id FROM bids WHERE crop_id = ? AND dealer_id = ? AND status = 'pending' LIMIT 1",
        [cropId, dealerId]
      );

      let bidId: number;
      if (existingBids.length > 0) {
        bidId = Number(existingBids[0].id);
        await conn.query(
          'UPDATE bids SET amount = ?, pickup_date = ? WHERE id = ?',
          [Number(amount), pickupDate, bidId]
        );
      } else {
        const [result] = await conn.query<ResultSetHeader>(
          'INSERT INTO bids (crop_id, dealer_id, amount, pickup_date, status) VALUES (?, ?, ?, ?, ?)',
          [cropId, dealer.id, Number(amount), pickupDate, 'pending']
        );
        bidId = result.insertId;
      }

      await conn.query(
        'INSERT INTO notifications (user_id, type, title, message, is_read) VALUES (?, ?, ?, ?, 0)',
        [
          crop.farmer_id,
          'bid',
          existingBids.length > 0 ? 'Bid Updated' : 'New Bid Received',
          `${dealer.name} ${existingBids.length > 0 ? 'updated their' : 'placed a'} bid of ₹${Number(amount).toLocaleString()} on your ${crop.name}`,
        ]
      );

      await conn.commit();

      res.status(201).json({
        bid: {
          id: String(bidId),
          dealerId: String(dealer.id),
          dealerName: dealer.name,
          dealerMobile: dealer.mobile || undefined,
          dealerRating: Number(dealer.rating),
          amount: Number(amount),
          pickupDate,
          timestamp: new Date(),
          trustScore: Number(dealer.trust_score),
        },
      });
    } catch (err) {
      await conn.rollback();
      console.error('Place bid error:', err);
      res.status(500).json({ error: 'Failed to place bid' });
    } finally {
      conn.release();
    }
  }
);

// PUT /api/crops/:cropId/bids/:bidId
router.put(
  '/crops/:cropId/bids/:bidId',
  requireAuth,
  requireRole('dealer'),
  async (req: Request, res: Response) => {
    try {
      const cropId = Number(req.params.cropId);
      const bidId = Number(req.params.bidId);
      const dealerId = Number(req.auth!.userId);
      const { amount, pickupDate } = req.body as {
        amount: number;
        pickupDate: string;
      };

      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT b.id, b.dealer_id, b.status, c.min_price, c.status AS crop_status, c.farmer_id, c.name AS crop_name
         FROM bids b
         JOIN crops c ON c.id = b.crop_id
         WHERE b.id = ? AND b.crop_id = ? LIMIT 1`,
        [bidId, cropId]
      );
      if (rows.length === 0) {
        res.status(404).json({ error: 'Bid not found' });
        return;
      }

      const bid = rows[0];
      if (Number(bid.dealer_id) !== dealerId) {
        res.status(403).json({ error: 'You can only update your own bid' });
        return;
      }
      if (bid.status !== 'pending' || bid.crop_status !== 'live') {
        res.status(400).json({ error: 'This bid can no longer be edited' });
        return;
      }
      if (Number(amount) < Number(bid.min_price)) {
        res.status(400).json({
          error: `Bid amount must be at least ₹${Number(bid.min_price).toLocaleString()}`,
        });
        return;
      }

      await pool.query(
        'UPDATE bids SET amount = ?, pickup_date = ? WHERE id = ?',
        [Number(amount), pickupDate, bidId]
      );

      res.json({
        bid: {
          id: String(bidId),
          amount: Number(amount),
          pickupDate,
        },
      });
    } catch (err) {
      console.error('Update bid error:', err);
      res.status(500).json({ error: 'Failed to update bid' });
    }
  }
);

// DELETE /api/crops/:cropId/bids/:bidId (withdraw pending bid)
router.delete(
  '/crops/:cropId/bids/:bidId',
  requireAuth,
  requireRole('dealer'),
  async (req: Request, res: Response) => {
    try {
      const cropId = Number(req.params.cropId);
      const bidId = Number(req.params.bidId);
      const dealerId = Number(req.auth!.userId);

      const [rows] = await pool.query<RowDataPacket[]>(
        'SELECT id, dealer_id, status FROM bids WHERE id = ? AND crop_id = ? LIMIT 1',
        [bidId, cropId]
      );
      if (rows.length === 0) {
        res.status(404).json({ error: 'Bid not found' });
        return;
      }
      if (Number(rows[0].dealer_id) !== dealerId) {
        res.status(403).json({ error: 'You can only withdraw your own bid' });
        return;
      }
      if (rows[0].status !== 'pending') {
        res.status(400).json({ error: 'Only pending bids can be withdrawn' });
        return;
      }

      await pool.query("UPDATE bids SET status = 'withdrawn' WHERE id = ?", [
        bidId,
      ]);
      res.json({ withdrawn: true, bidId: String(bidId) });
    } catch (err) {
      console.error('Withdraw bid error:', err);
      res.status(500).json({ error: 'Failed to withdraw bid' });
    }
  }
);

// POST /api/crops/:cropId/bids/:bidId/accept
router.post(
  '/crops/:cropId/bids/:bidId/accept',
  requireAuth,
  requireRole('farmer'),
  async (req: Request, res: Response) => {
    const conn = await pool.getConnection();
    try {
      const cropId = Number(req.params.cropId);
      const bidId = Number(req.params.bidId);
      const farmerId = Number(req.auth!.userId);

      const [bidRows] = await conn.query<RowDataPacket[]>(
        `SELECT b.*, c.farmer_id, c.name AS crop_name
         FROM bids b
         JOIN crops c ON c.id = b.crop_id
         WHERE b.id = ? AND b.crop_id = ? LIMIT 1`,
        [bidId, cropId]
      );

      if (bidRows.length === 0) {
        res.status(404).json({ error: 'Bid not found' });
        return;
      }

      const bid = bidRows[0];
      if (Number(bid.farmer_id) !== farmerId) {
        res.status(403).json({ error: 'You can only accept bids on your own crops' });
        return;
      }

      await conn.beginTransaction();

      await conn.query('UPDATE crops SET status = ? WHERE id = ?', [
        'sold',
        cropId,
      ]);
      await conn.query('UPDATE bids SET status = ? WHERE id = ?', [
        'accepted',
        bidId,
      ]);
      await conn.query(
        'UPDATE bids SET status = ? WHERE crop_id = ? AND id <> ?',
        ['rejected', cropId, bidId]
      );

      await conn.query(
        `INSERT INTO transactions (crop_id, bid_id, farmer_id, dealer_id, final_amount, pickup_date, status)
         VALUES (?, ?, ?, ?, ?, ?, 'scheduled')
         ON DUPLICATE KEY UPDATE final_amount = VALUES(final_amount), status = 'scheduled'`,
        [
          cropId,
          bidId,
          bid.farmer_id,
          bid.dealer_id,
          bid.amount,
          bid.pickup_date,
        ]
      );

      await conn.query(
        'UPDATE users SET total_purchases = total_purchases + 1 WHERE id = ?',
        [bid.dealer_id]
      );

      await conn.query(
        'INSERT INTO notifications (user_id, type, title, message, is_read) VALUES (?, ?, ?, ?, 0)',
        [
          bid.dealer_id,
          'accepted',
          'Deal Accepted',
          `Farmer accepted your bid of ₹${Number(bid.amount).toLocaleString()} for ${bid.crop_name}`,
        ]
      );

      await conn.commit();
      res.json({ accepted: true, cropId: String(cropId), bidId: String(bidId) });
    } catch (err) {
      await conn.rollback();
      console.error('Accept bid error:', err);
      res.status(500).json({ error: 'Failed to accept bid' });
    } finally {
      conn.release();
    }
  }
);

export default router;
