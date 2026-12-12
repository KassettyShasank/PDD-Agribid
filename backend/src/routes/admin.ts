import { Router, Request, Response } from 'express';
import { RowDataPacket } from 'mysql2';
import { pool } from '../db';

const router = Router();

// GET /api/admin/overview
router.get('/overview', async (_req: Request, res: Response) => {
  try {
    const [[userCounts]] = await pool.query<RowDataPacket[]>(
      `SELECT
        COUNT(*) AS totalUsers,
        SUM(CASE WHEN role = 'farmer' THEN 1 ELSE 0 END) AS farmers,
        SUM(CASE WHEN role = 'dealer' THEN 1 ELSE 0 END) AS dealers
       FROM users`
    );
    const [[cropCounts]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS activeCrops FROM crops WHERE status = 'live'`
    );
    const [[txTotals]] = await pool.query<RowDataPacket[]>(
      `SELECT COALESCE(SUM(final_amount), 0) AS totalTransactions FROM transactions`
    );
    const [[reportCounts]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS pendingReports FROM reports WHERE status = 'pending'`
    );

    const [recentUsers] = await pool.query<RowDataPacket[]>(
      'SELECT id, name, role, mobile, verified, trust_score, created_at FROM users ORDER BY created_at DESC LIMIT 50'
    );

    const [recentTx] = await pool.query<RowDataPacket[]>(
      `SELECT t.id, t.final_amount, c.name AS crop_name, t.created_at
       FROM transactions t
       JOIN crops c ON c.id = t.crop_id
       ORDER BY t.created_at DESC
       LIMIT 5`
    );

    const [recentReports] = await pool.query<RowDataPacket[]>(
      `SELECT r.id, r.reason, r.status, r.created_at, u.name AS reporter_name
       FROM reports r
       JOIN users u ON u.id = r.reporter_id
       ORDER BY r.created_at DESC
       LIMIT 20`
    );

    const recentActivities = [
      ...recentTx.map((t) => ({
        type: 'deal',
        message: `Deal completed: ₹${Number(t.final_amount).toLocaleString()} - ${t.crop_name}`,
        createdAt: t.created_at,
      })),
      ...recentUsers.slice(0, 5).map((u) => ({
        type: 'user',
        message: `Registered ${u.role}: ${u.name}`,
        createdAt: u.created_at,
      })),
      ...recentReports.slice(0, 3).map((r) => ({
        type: 'report',
        message: `Report by ${r.reporter_name}: ${r.reason}`,
        createdAt: r.created_at,
      })),
    ]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 6);

    res.json({
      stats: {
        totalUsers: Number(userCounts?.totalUsers || 0),
        farmers: Number(userCounts?.farmers || 0),
        dealers: Number(userCounts?.dealers || 0),
        activeCrops: Number(cropCounts?.activeCrops || 0),
        totalTransactions: Number(txTotals?.totalTransactions || 0),
        pendingReports: Number(reportCounts?.pendingReports || 0),
      },
      recentActivities,
      users: recentUsers.map((u) => ({
        id: String(u.id),
        name: String(u.name),
        role: String(u.role),
        mobile: String(u.mobile),
        verified: Boolean(u.verified),
        trustScore: Number(u.trust_score || 0),
      })),
      reports: recentReports.map((r) => ({
        id: String(r.id),
        reason: String(r.reason),
        status: String(r.status),
        reporterName: String(r.reporter_name),
      })),
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    res.status(500).json({ error: 'Failed to fetch admin overview' });
  }
});

// PATCH /api/admin/users/:id/verify
router.patch('/users/:id/verify', async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.id);
    const verified = req.body?.verified ? 1 : 0;
    await pool.query('UPDATE users SET verified = ? WHERE id = ?', [
      verified,
      userId,
    ]);
    res.json({ ok: true, id: String(userId), verified: Boolean(verified) });
  } catch (err) {
    console.error('Admin verify user error:', err);
    res.status(500).json({ error: 'Failed to update user verification' });
  }
});

// PATCH /api/admin/reports/:id
router.patch('/reports/:id', async (req: Request, res: Response) => {
  try {
    const reportId = Number(req.params.id);
    const status = String(req.body?.status || 'resolved');
    await pool.query('UPDATE reports SET status = ? WHERE id = ?', [
      status,
      reportId,
    ]);
    res.json({ ok: true, id: String(reportId), status });
  } catch (err) {
    console.error('Admin update report error:', err);
    res.status(500).json({ error: 'Failed to update report status' });
  }
});

export default router;
