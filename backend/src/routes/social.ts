import { Router, Request, Response } from 'express';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../db';
import { requireAuth } from '../middleware/auth';

const router = Router();

// GET /api/notifications
router.get('/notifications', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = Number(req.auth!.userId);
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
      [userId]
    );
    res.json({
      notifications: rows.map((r) => ({
        id: String(r.id),
        type: r.type,
        title: r.title,
        message: r.message,
        timestamp: r.created_at,
        read: Boolean(r.is_read),
      })),
    });
  } catch (err) {
    console.error('Notifications error:', err);
    res.status(500).json({ error: 'Failed to load notifications' });
  }
});

// POST /api/notifications/read-all
router.post('/notifications/read-all', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = Number(req.auth!.userId);
    await pool.query('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [
      userId,
    ]);
    res.json({ ok: true });
  } catch (err) {
    console.error('Read all notifications error:', err);
    res.status(500).json({ error: 'Failed to update notifications' });
  }
});

// GET /api/chat?userA=1&userB=5
router.get('/chat', async (req: Request, res: Response) => {
  try {
    const userA = Number(req.query.userA || 1);
    const userB = Number(req.query.userB || 5);
    const [partnerRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, name, mobile FROM users WHERE id = ? LIMIT 1',
      [userB]
    );
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM chat_messages
       WHERE (sender_id = ? AND receiver_id = ?)
          OR (sender_id = ? AND receiver_id = ?)
       ORDER BY created_at ASC`,
      [userA, userB, userB, userA]
    );
    res.json({
      partnerName: partnerRows[0]?.name || 'User',
      partnerMobile: partnerRows[0]?.mobile || undefined,
      messages: rows.map((r) => ({
        id: String(r.id),
        senderId: String(r.sender_id),
        receiverId: String(r.receiver_id),
        text: r.body,
        timestamp: r.created_at,
      })),
    });
  } catch (err) {
    console.error('Chat get error:', err);
    res.status(500).json({ error: 'Failed to load messages' });
  }
});

// POST /api/chat
router.post('/chat', async (req: Request, res: Response) => {
  try {
    const { senderId, receiverId, cropId, text } = req.body as {
      senderId?: string;
      receiverId?: string;
      cropId?: string;
      text: string;
    };
    if (!text?.trim()) {
      res.status(400).json({ error: 'text is required' });
      return;
    }
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO chat_messages (crop_id, sender_id, receiver_id, body) VALUES (?, ?, ?, ?)',
      [
        cropId ? Number(cropId) : null,
        Number(senderId || 1),
        Number(receiverId || 5),
        text.trim(),
      ]
    );
    res.status(201).json({
      message: {
        id: String(result.insertId),
        senderId: String(senderId || 1),
        receiverId: String(receiverId || 5),
        text: text.trim(),
        timestamp: new Date(),
      },
    });
  } catch (err) {
    console.error('Chat send error:', err);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// GET /api/dealers/:id/ratings
router.get('/dealers/:id/ratings', async (req: Request, res: Response) => {
  try {
    const dealerId = Number(req.params.id);
    const [dealerRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, name, farm_location AS location, rating, total_purchases, trust_score, verified FROM users WHERE id = ? LIMIT 1',
      [dealerId]
    );
    const [reviewRows] = await pool.query<RowDataPacket[]>(
      `SELECT r.*, u.name AS farmer_name
       FROM reviews r
       JOIN users u ON u.id = r.reviewer_id
       WHERE r.target_user_id = ?
       ORDER BY r.created_at DESC`,
      [dealerId]
    );

    const [txRows] = await pool.query<RowDataPacket[]>(
      `SELECT t.id, c.name AS crop_name, c.quantity, c.unit, t.final_amount, t.pickup_date, t.created_at
       FROM transactions t
       JOIN crops c ON c.id = t.crop_id
       WHERE t.dealer_id = ?
       ORDER BY t.created_at DESC
       LIMIT 10`,
      [dealerId]
    );

    const totalReviews = reviewRows.length;
    const ratingDistribution = [5, 4, 3, 2, 1].map((stars) => {
      const count = reviewRows.filter((r) => Number(r.rating) === stars).length;
      return {
        stars,
        count,
        percentage: totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0,
      };
    });

    const d = dealerRows[0];
    res.json({
      dealer: d
        ? {
            id: String(d.id),
            name: d.name,
            location: d.location || 'Tamil Nadu',
            rating: Number(d.rating),
            totalPurchases: Number(d.total_purchases || 0),
            trustScore: Number(d.trust_score || 80),
            verified: Boolean(d.verified),
          }
        : null,
      ratingDistribution,
      reviews: reviewRows.map((r) => ({
        id: String(r.id),
        farmerName: r.farmer_name,
        rating: Number(r.rating),
        comment: r.comment || '',
        helpfulCount: Number(r.helpful_count || 0),
        verified: Boolean(r.verified),
        createdAt: r.created_at,
      })),
      previousTransactions: txRows.map((t) => ({
        id: String(t.id),
        cropName: t.crop_name,
        quantity: Number(t.quantity),
        unit: t.unit,
        finalAmount: Number(t.final_amount),
        pickupDate:
          t.pickup_date instanceof Date
            ? t.pickup_date.toISOString().split('T')[0]
            : String(t.pickup_date),
        createdAt: t.created_at,
      })),
    });
  } catch (err) {
    console.error('Dealer ratings error:', err);
    res.status(500).json({ error: 'Failed to fetch ratings' });
  }
});

// POST /api/reviews
router.post('/reviews', requireAuth, async (req: Request, res: Response) => {
  const conn = await pool.getConnection();
  try {
    const reviewerId = Number(req.auth!.userId);
    const { targetUserId, rating, comment } = req.body as {
      targetUserId?: string;
      rating: number;
      comment?: string;
    };
    const resolvedTarget = Number(targetUserId || 5);
    await conn.beginTransaction();

    const [result] = await conn.query<ResultSetHeader>(
      'INSERT INTO reviews (reviewer_id, target_user_id, rating, comment) VALUES (?, ?, ?, ?)',
      [reviewerId, resolvedTarget, Number(rating), comment || null]
    );

    const [[avgRow]] = await conn.query<RowDataPacket[]>(
      'SELECT AVG(rating) AS avgRating FROM reviews WHERE target_user_id = ?',
      [resolvedTarget]
    );
    if (avgRow?.avgRating !== null && avgRow?.avgRating !== undefined) {
      await conn.query('UPDATE users SET rating = ? WHERE id = ?', [
        Number(avgRow.avgRating).toFixed(2),
        resolvedTarget,
      ]);
    }

    await conn.commit();
    res.status(201).json({ id: String(result.insertId) });
  } catch (err) {
    await conn.rollback();
    console.error('Create review error:', err);
    res.status(500).json({ error: 'Failed to submit review' });
  } finally {
    conn.release();
  }
});

// POST /api/reviews/:id/helpful
router.post('/reviews/:id/helpful', requireAuth, async (req: Request, res: Response) => {
  try {
    const reviewId = Number(req.params.id);
    await pool.query(
      'UPDATE reviews SET helpful_count = helpful_count + 1 WHERE id = ?',
      [reviewId]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error('Helpful review error:', err);
    res.status(500).json({ error: 'Failed to update helpful count' });
  }
});

// GET /api/analytics
router.get('/analytics', requireAuth, async (req: Request, res: Response) => {
  try {
    const role = req.auth!.role === 'admin' ? String(req.query.role || 'admin') : req.auth!.role;
    const userId = Number(req.auth!.userId);

    const [[userRow]] = userId
      ? await pool.query<RowDataPacket[]>(
          'SELECT id, rating, total_purchases FROM users WHERE id = ? LIMIT 1',
          [userId]
        )
      : ([[]] as unknown as [RowDataPacket[]]);

    const isAdmin = role === 'admin';
    const whereClause = isAdmin
      ? '1 = 1'
      : role === 'dealer'
      ? 't.dealer_id = ?'
      : 't.farmer_id = ?';
    const params = isAdmin ? [] : [userId];

    const [[totals]] = await pool.query<RowDataPacket[]>(
      `SELECT COALESCE(SUM(t.final_amount), 0) AS totalAmount,
              COUNT(*) AS totalCount
       FROM transactions t
       WHERE ${whereClause}`,
      params
    );

    const [monthlyRows] = await pool.query<RowDataPacket[]>(
      `SELECT DATE_FORMAT(t.created_at, '%b') AS monthLabel,
              DATE_FORMAT(t.created_at, '%Y-%m') AS sortKey,
              COALESCE(SUM(t.final_amount), 0) AS amount,
              COUNT(*) AS sales
       FROM transactions t
       WHERE ${whereClause}
       GROUP BY sortKey, monthLabel
       ORDER BY sortKey ASC
       LIMIT 6`,
      params
    );

    const [topCropRows] = await pool.query<RowDataPacket[]>(
      `SELECT c.name,
              COUNT(*) AS sales,
              COALESCE(SUM(t.final_amount), 0) AS earnings
       FROM transactions t
       JOIN crops c ON c.id = t.crop_id
       WHERE ${whereClause}
       GROUP BY c.name
       ORDER BY earnings DESC
       LIMIT 5`,
      params
    );

    const [recentTxRows] = await pool.query<RowDataPacket[]>(
      `SELECT t.id,
              c.name AS cropName,
              c.quantity,
              c.unit,
              t.final_amount AS finalAmount,
              t.pickup_date AS pickupDate,
              t.status,
              t.created_at AS createdAt,
              buyer.name AS buyerName
       FROM transactions t
       JOIN crops c ON c.id = t.crop_id
       JOIN users buyer ON buyer.id = t.dealer_id
       WHERE ${whereClause}
       ORDER BY t.created_at DESC
       LIMIT 5`,
      params
    );

    const [marketRecRows] = await pool.query<RowDataPacket[]>(
      `SELECT crop_name AS cropName,
              MAX(price_per_kg) AS currentPrice,
              MAX(demand_change_pct) AS demandPct
       FROM market_prices
       GROUP BY crop_name
       ORDER BY demandPct DESC
       LIMIT 2`
    );

    const totalEarnings = Number(totals?.totalAmount || 0);
    const totalSales = Number(totals?.totalCount || 0);

    res.json({
      summary: {
        totalAmount: totalEarnings,
        totalCount:
          role === 'dealer'
            ? Math.max(totalSales, Number(userRow?.total_purchases || 0))
            : totalSales,
        avgRating: Number(userRow?.rating || 0),
        bestSellingCrop: topCropRows[0]?.name || '—',
      },
      monthlyEarnings: monthlyRows.map((m) => ({
        label: String(m.monthLabel),
        value: Number(m.amount),
      })),
      salesTrend: monthlyRows.map((m) => ({
        label: String(m.monthLabel),
        value: Number(m.sales),
      })),
      bestSellingCrops: topCropRows.map((c) => ({
        name: String(c.name),
        sales: Number(c.sales),
        earnings: Number(c.earnings),
      })),
      recentSales: recentTxRows.map((r) => ({
        id: String(r.id),
        cropName: String(r.cropName),
        quantity: Number(r.quantity),
        unit: String(r.unit),
        finalAmount: Number(r.finalAmount),
        buyerName: String(r.buyerName),
        createdAt: r.createdAt,
      })),
      recommendations: marketRecRows.map((rec) => ({
        cropName: String(rec.cropName),
        currentPrice: Number(rec.currentPrice),
        demandPct: Number(rec.demandPct),
      })),
    });
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ error: 'Failed to load analytics' });
  }
});

// GET /api/market-insights
router.get('/market-insights', async (_req: Request, res: Response) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT crop_name, day_label, price_per_kg, demand_change_pct, recorded_order FROM market_prices ORDER BY recorded_order ASC'
    );

    const [highDemandRows] = await pool.query<RowDataPacket[]>(
      `SELECT c.name, COUNT(b.id) AS bidCount
       FROM crops c
       LEFT JOIN bids b ON b.crop_id = c.id
       WHERE c.status = 'live'
       GROUP BY c.name
       ORDER BY bidCount DESC, c.name ASC
       LIMIT 3`
    );

    const days = Array.from(new Set(rows.map((r) => String(r.day_label))));
    const cropNames = Array.from(new Set(rows.map((r) => String(r.crop_name))));

    const palette: Record<string, string> = {
      Wheat: '#16A34A',
      Rice: '#2563EB',
      Cotton: '#9333EA',
    };

    const series = cropNames.map((crop) => {
      const cropRows = rows.filter((r) => String(r.crop_name) === crop);
      return {
        key: crop.toLowerCase(),
        label: crop,
        color: palette[crop] || '#059669',
        values: days.map((day) => {
          const match = cropRows.find((r) => String(r.day_label) === day);
          return match ? Number(match.price_per_kg) : 0;
        }),
      };
    });

    const trending = cropNames.map((crop) => {
      const cropRows = rows.filter((r) => String(r.crop_name) === crop);
      const firstPrice = Number(cropRows[0]?.price_per_kg || 0);
      const latestPrice = Number(
        cropRows[cropRows.length - 1]?.price_per_kg || 0
      );
      const demandPct = Number(cropRows[0]?.demand_change_pct || 0);
      const forecastPrice = Math.round(latestPrice * (1 + demandPct / 100));
      return {
        cropName: crop,
        firstPrice,
        latestPrice,
        forecastPrice,
        demandPct,
      };
    });

    res.json({
      days,
      series,
      trending,
      highDemand: highDemandRows.map((h) => ({
        name: String(h.name),
        bidCount: Number(h.bidCount),
      })),
    });
  } catch (err) {
    console.error('Market insights error:', err);
    res.status(500).json({ error: 'Failed to load market insights' });
  }
});

export default router;
