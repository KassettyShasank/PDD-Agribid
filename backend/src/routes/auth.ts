import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../db';
import { requireAuth, signToken } from '../middleware/auth';

const router = Router();

interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  mobile: string;
  password_hash: string | null;
  role: 'farmer' | 'dealer' | 'admin';
  profile_photo_url: string | null;
  farm_location: string | null;
  aadhaar_doc_url: string | null;
  verified: number;
  rating: string;
  language: 'en' | 'ta' | 'hi';
}

async function formatUser(row: UserRow) {
  const [cropRows] = await pool.query<RowDataPacket[]>(
    'SELECT crop_name FROM user_main_crops WHERE user_id = ?',
    [row.id]
  );
  const [[reviewCountRow]] = await pool.query<RowDataPacket[]>(
    'SELECT COUNT(*) AS cnt FROM reviews WHERE target_user_id = ?',
    [row.id]
  );
  return {
    id: String(row.id),
    name: row.name,
    mobile: row.mobile,
    role: row.role,
    profilePhoto: row.profile_photo_url || undefined,
    farmLocation: row.farm_location || undefined,
    mainCrops: cropRows.map((c) => String(c.crop_name)),
    verified: Boolean(row.verified),
    rating: Number(row.rating),
    reviewCount: Number(reviewCountRow?.cnt || 0),
    language: row.language,
  };
}

// GET /api/auth/me
router.get('/me', requireAuth, async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.query<UserRow[]>(
      'SELECT * FROM users WHERE id = ? LIMIT 1',
      [Number(req.auth!.userId)]
    );
    if (rows.length === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({ user: await formatUser(rows[0]) });
  } catch (err) {
    console.error('Auth me error:', err);
    res.status(500).json({ error: 'Failed to load profile' });
  }
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { mobile, password, role, language } = req.body as {
      mobile?: string;
      password?: string;
      role?: 'farmer' | 'dealer' | 'admin';
      language?: 'en' | 'ta' | 'hi';
    };

    const cleanMobile = (mobile || '').trim();
    if (!cleanMobile) {
      res.status(400).json({ error: 'Mobile number is required' });
      return;
    }
    if (!password) {
      res.status(400).json({ error: 'Password is required' });
      return;
    }

    const [rows] = await pool.query<UserRow[]>(
      'SELECT * FROM users WHERE mobile = ? LIMIT 1',
      [cleanMobile]
    );

    if (rows.length === 0) {
      if (role === 'admin') {
        res.status(403).json({
          error: 'Admin account not found. Admin accounts cannot be auto-created.',
        });
        return;
      }

      const hash = await bcrypt.hash(password, 10);
      const targetRole = role || 'farmer';
      const targetLang = language || 'en';
      const defaultName = targetRole === 'dealer' ? 'Dealer' : 'Farmer';

      const [result] = await pool.query<ResultSetHeader>(
        'INSERT INTO users (name, mobile, password_hash, role, verified, rating, language) VALUES (?, ?, ?, ?, 0, 0, ?)',
        [defaultName, cleanMobile, hash, targetRole, targetLang]
      );
      const [created] = await pool.query<UserRow[]>(
        'SELECT * FROM users WHERE id = ?',
        [result.insertId]
      );
      const user = await formatUser(created[0]);
      const token = signToken({ userId: user.id, role: created[0].role });
      res.json({ user, token });
      return;
    }

    const userRow = rows[0];
    if (role && userRow.role !== role) {
      res.status(403).json({
        error: `This mobile is registered as ${userRow.role}. Please select the ${userRow.role} role.`,
      });
      return;
    }

    if (userRow.password_hash) {
      const isBcrypt = userRow.password_hash.startsWith('$2');
      const valid = isBcrypt
        ? await bcrypt.compare(password, userRow.password_hash)
        : password === userRow.password_hash;
      if (!valid) {
        res.status(401).json({ error: 'Invalid mobile number or password' });
        return;
      }
    } else {
      const hash = await bcrypt.hash(password, 10);
      await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [
        hash,
        userRow.id,
      ]);
    }

    if (language && language !== userRow.language) {
      await pool.query('UPDATE users SET language = ? WHERE id = ?', [
        language,
        userRow.id,
      ]);
      userRow.language = language;
    }

    const user = await formatUser(userRow);
    const token = signToken({ userId: user.id, role: userRow.role });
    res.json({ user, token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Failed to login' });
  }
});

// POST /api/auth/signup
router.post('/signup', async (req: Request, res: Response) => {
  try {
    const { name, mobile, password, address, role, language } = req.body as {
      name?: string;
      mobile?: string;
      password?: string;
      address?: string;
      role?: 'farmer' | 'dealer' | 'admin';
      language?: 'en' | 'ta' | 'hi';
    };

    if (role === 'admin') {
      res.status(403).json({
        error: 'Admin accounts cannot be self-registered.',
      });
      return;
    }

    const cleanName = (name || '').trim();
    const cleanMobile = (mobile || '').trim();
    if (!cleanName || !cleanMobile) {
      res.status(400).json({ error: 'Full name and mobile number are required' });
      return;
    }
    if (!password || password.length < 6) {
      res.status(400).json({
        error: 'Password must be at least 6 characters',
      });
      return;
    }

    const [existing] = await pool.query<UserRow[]>(
      'SELECT * FROM users WHERE mobile = ? LIMIT 1',
      [cleanMobile]
    );

    if (existing.length > 0) {
      res.status(409).json({ error: 'Mobile number is already registered. Please login.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const targetRole = role === 'dealer' ? 'dealer' : 'farmer';

    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO users (name, mobile, password_hash, role, farm_location, verified, rating, language) VALUES (?, ?, ?, ?, ?, 0, 0, ?)',
      [
        cleanName,
        cleanMobile,
        passwordHash,
        targetRole,
        address?.trim() || null,
        language || 'en',
      ]
    );

    const [created] = await pool.query<UserRow[]>(
      'SELECT * FROM users WHERE id = ?',
      [result.insertId]
    );
    const user = await formatUser(created[0]);
    const token = signToken({ userId: user.id, role: created[0].role });
    res.status(201).json({ user, token });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Failed to register user' });
  }
});

// POST /api/auth/send-otp
router.post('/send-otp', async (req: Request, res: Response) => {
  try {
    const cleanMobile = (req.body?.mobile || '').trim();
    if (!cleanMobile) {
      res.status(400).json({ error: 'Mobile number is required' });
      return;
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    await pool.query(
      'INSERT INTO otp_codes (mobile, code, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE))',
      [cleanMobile, code]
    );

    res.json({ sent: true, demoOtp: code });
  } catch (err) {
    console.error('Send OTP error:', err);
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req: Request, res: Response) => {
  try {
    const { mobile, code, role, language } = req.body as {
      mobile?: string;
      code?: string;
      role?: 'farmer' | 'dealer' | 'admin';
      language?: 'en' | 'ta' | 'hi';
    };

    const cleanMobile = (mobile || '').trim();
    const cleanCode = (code || '').trim();
    if (!cleanMobile || !cleanCode) {
      res.status(400).json({ error: 'Mobile number and 6-digit OTP are required' });
      return;
    }

    const [otpRows] = await pool.query<RowDataPacket[]>(
      `SELECT id FROM otp_codes
       WHERE mobile = ? AND code = ? AND verified_at IS NULL AND expires_at > NOW()
       ORDER BY id DESC LIMIT 1`,
      [cleanMobile, cleanCode]
    );

    if (otpRows.length === 0) {
      res.status(400).json({ error: 'Invalid or expired OTP code' });
      return;
    }

    await pool.query('UPDATE otp_codes SET verified_at = NOW() WHERE id = ?', [
      otpRows[0].id,
    ]);

    const [users] = await pool.query<UserRow[]>(
      'SELECT * FROM users WHERE mobile = ? LIMIT 1',
      [cleanMobile]
    );

    if (users.length === 0) {
      if (role === 'admin') {
        res.status(403).json({
          error: 'Admin account not found. Admin accounts cannot be auto-created.',
        });
        return;
      }

      const targetRole = role === 'dealer' ? 'dealer' : 'farmer';
      const defaultName = targetRole === 'dealer' ? 'Dealer' : 'Farmer';
      const [result] = await pool.query<ResultSetHeader>(
        'INSERT INTO users (name, mobile, role, verified, rating, language) VALUES (?, ?, ?, 0, 0, ?)',
        [defaultName, cleanMobile, targetRole, language || 'en']
      );
      const [created] = await pool.query<UserRow[]>(
        'SELECT * FROM users WHERE id = ?',
        [result.insertId]
      );
      const user = await formatUser(created[0]);
      const token = signToken({ userId: user.id, role: created[0].role });
      res.json({ verified: true, user, token });
      return;
    }

    const userRow = users[0];
    if (role && userRow.role !== role) {
      res.status(403).json({
        error: `This mobile is registered as ${userRow.role}. Please select the ${userRow.role} role.`,
      });
      return;
    }

    const user = await formatUser(userRow);
    const token = signToken({ userId: user.id, role: userRow.role });
    res.json({ verified: true, user, token });
  } catch (err) {
    console.error('Verify OTP error:', err);
    res.status(500).json({ error: 'Failed to verify OTP' });
  }
});

// PUT /api/auth/profile
router.put('/profile', requireAuth, async (req: Request, res: Response) => {
  const conn = await pool.getConnection();
  try {
    const authUserId = Number(req.auth!.userId);
    const {
      name,
      farmLocation,
      profilePhoto,
      mainCrops,
      aadhaarUploaded,
      aadhaarDocUrl,
      language,
    } = req.body as {
      name?: string;
      farmLocation?: string;
      profilePhoto?: string;
      mainCrops?: string[];
      aadhaarUploaded?: boolean;
      aadhaarDocUrl?: string;
      language?: 'en' | 'ta' | 'hi';
    };

    await conn.beginTransaction();

    await conn.query(
      `UPDATE users
       SET name = COALESCE(?, name),
           farm_location = COALESCE(?, farm_location),
           profile_photo_url = COALESCE(?, profile_photo_url),
           aadhaar_doc_url = COALESCE(?, aadhaar_doc_url),
           verified = COALESCE(?, verified),
           language = COALESCE(?, language)
       WHERE id = ?`,
      [
        name?.trim() || null,
        farmLocation?.trim() || null,
        profilePhoto || null,
        aadhaarDocUrl || null,
        aadhaarUploaded ? 1 : null,
        language || null,
        authUserId,
      ]
    );

    if (Array.isArray(mainCrops)) {
      await conn.query('DELETE FROM user_main_crops WHERE user_id = ?', [
        authUserId,
      ]);
      for (const crop of mainCrops) {
        await conn.query(
          'INSERT IGNORE INTO user_main_crops (user_id, crop_name) VALUES (?, ?)',
          [authUserId, crop]
        );
      }
    }

    await conn.commit();

    const [rows] = await pool.query<UserRow[]>(
      'SELECT * FROM users WHERE id = ? LIMIT 1',
      [authUserId]
    );
    res.json({ user: rows.length > 0 ? await formatUser(rows[0]) : null });
  } catch (err) {
    await conn.rollback();
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  } finally {
    conn.release();
  }
});

export default router;
