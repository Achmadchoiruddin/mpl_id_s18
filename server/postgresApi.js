import crypto from 'node:crypto';
import { Pool } from 'pg';
import express from 'express';

const SESSION_COOKIE = 'mpl_admin_session';
const SESSION_DURATION_MS = 12 * 60 * 60 * 1000;
const APP_DATA_KEYS = new Set(['matches', 'teams', 'news', 'ticketOrders', 'notificationHistory']);
const LOGO_DATA_URL = /^data:image\/(?:jpeg|png|webp|svg\+xml|gif);base64,[A-Za-z0-9+/= \r\n]+$/i;
const MAX_LOGO_BYTES = 1.5 * 1024 * 1024;

const safeEqual = (left, right) => {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
};

const requestHasSameOrigin = (request) => {
  const origin = request.headers.origin;
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.host;
  } catch {
    return false;
  }
};

const readSessionToken = (request) => {
  const cookie = request.headers.cookie || '';
  const match = cookie.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`));
  return match ? decodeURIComponent(match.slice(SESSION_COOKIE.length + 1)) : '';
};

export function createPostgresApi(env) {
  const router = express.Router();
  const pool = env.DATABASE_URL
    ? new Pool({ connectionString: env.DATABASE_URL })
    : null;
  const sessions = new Map();
  let schemaReady;
  const parseJsonBody = express.json({ limit: '20mb' });

  const ensureSchema = () => {
    if (!pool) return Promise.reject(new Error('DATABASE_URL is not configured.'));
    if (!schemaReady) {
      schemaReady = pool.query(`
        CREATE TABLE IF NOT EXISTS mpl_app_data (
          key text PRIMARY KEY,
          value jsonb NOT NULL,
          updated_at timestamptz NOT NULL DEFAULT now()
        )
      `).catch((error) => {
        schemaReady = undefined;
        throw error;
      });
    }
    return schemaReady;
  };

  const isAuthenticated = (request) => {
    const token = readSessionToken(request);
    const expiresAt = sessions.get(token);
    if (!token || !expiresAt) return false;
    if (expiresAt <= Date.now()) {
      sessions.delete(token);
      return false;
    }
    return true;
  };

  const requireAdmin = (request, response, next) => {
    if (!isAuthenticated(request)) {
      response.status(401).json({ error: 'Sesi admin tidak valid atau sudah berakhir.' });
      return;
    }
    next();
  };

  router.get('/api/database/status', (_request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    response.json({ configured: Boolean(pool) });
  });

  router.get('/api/admin/session', (request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    response.json({ authenticated: isAuthenticated(request) });
  });

  router.post('/api/admin/login', parseJsonBody, (request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    if (!requestHasSameOrigin(request)) {
      response.status(403).json({ error: 'Permintaan lintas situs tidak diizinkan.' });
      return;
    }

    const configuredEmail = env.ADMIN_EMAIL;
    const configuredPassword = env.ADMIN_PASSWORD;
    const { email, password } = request.body || {};
    if (!configuredEmail || !configuredPassword) {
      response.status(503).json({ error: 'ADMIN_EMAIL dan ADMIN_PASSWORD belum dikonfigurasi di server.' });
      return;
    }
    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !safeEqual(email.trim().toLowerCase(), configuredEmail.trim().toLowerCase()) ||
      !safeEqual(password, configuredPassword)
    ) {
      response.status(401).json({ error: 'Email atau kata sandi tidak valid.' });
      return;
    }

    const token = crypto.randomBytes(32).toString('base64url');
    sessions.set(token, Date.now() + SESSION_DURATION_MS);
    const secure = request.secure || request.headers['x-forwarded-proto'] === 'https';
    response.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_DURATION_MS / 1000}${secure ? '; Secure' : ''}`
    );
    response.json({ authenticated: true });
  });

  router.post('/api/admin/logout', (request, response) => {
    const token = readSessionToken(request);
    if (token) sessions.delete(token);
    response.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`
    );
    response.json({ authenticated: false });
  });

  router.get('/api/app-data', async (_request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    if (!pool) {
      response.json({ configured: false, data: {} });
      return;
    }
    try {
      await ensureSchema();
      const { rows } = await pool.query('SELECT key, value FROM mpl_app_data');
      response.json({
        configured: true,
        data: Object.fromEntries(rows.map(({ key, value }) => [key, value]))
      });
    } catch (error) {
      console.error('Failed to load app data from PostgreSQL:', error);
      response.status(500).json({ error: 'Tidak dapat memuat data dari PostgreSQL.' });
    }
  });

  router.put('/api/app-data/:key', parseJsonBody, requireAdmin, async (request, response) => {
    const { key } = request.params;
    if (!APP_DATA_KEYS.has(key) || !Array.isArray(request.body)) {
      response.status(400).json({ error: 'Jenis atau format data tidak valid.' });
      return;
    }
    if (!pool) {
      response.status(503).json({ error: 'DATABASE_URL belum dikonfigurasi.' });
      return;
    }
    try {
      await ensureSchema();
      await pool.query(
        `INSERT INTO mpl_app_data (key, value, updated_at)
         VALUES ($1, $2::jsonb, now())
         ON CONFLICT (key) DO UPDATE
         SET value = EXCLUDED.value, updated_at = now()`,
        [key, JSON.stringify(request.body)]
      );
      response.json({ saved: true });
    } catch (error) {
      console.error(`Failed to save ${key} to PostgreSQL:`, error);
      response.status(500).json({ error: 'Tidak dapat menyimpan data ke PostgreSQL.' });
    }
  });

  router.post('/api/ticket-orders', parseJsonBody, async (request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    const order = request.body;
    if (
      !pool ||
      !order ||
      typeof order !== 'object' ||
      typeof order.id !== 'string' ||
      !/^[a-zA-Z0-9-]{1,100}$/.test(order.id) ||
      typeof order.bookingCode !== 'string' ||
      !/^[A-Z0-9-]{4,40}$/.test(order.bookingCode) ||
      typeof order.buyerName !== 'string' ||
      !order.buyerName.trim() ||
      order.buyerName.length > 100 ||
      !Array.isArray(order.seats) ||
      order.seats.length < 1 ||
      order.seats.length > 4 ||
      !order.seats.every((seat) => typeof seat === 'string' && /^[A-D]-\d{2}$/.test(seat)) ||
      !Number.isSafeInteger(order.totalPrice) ||
      order.totalPrice <= 0
    ) {
      response.status(pool ? 400 : 503).json({
        error: pool ? 'Data pesanan tidak valid.' : 'DATABASE_URL belum dikonfigurasi.'
      });
      return;
    }
    try {
      await ensureSchema();
      const savedOrder = {
        ...order,
        status: 'PENDING_PAYMENT',
        createdAt: new Date().toISOString()
      };
      await pool.query(
        `INSERT INTO mpl_app_data (key, value, updated_at)
         VALUES ('ticketOrders', jsonb_build_array($1::jsonb), now())
         ON CONFLICT (key) DO UPDATE
         SET value = mpl_app_data.value || jsonb_build_array($1::jsonb), updated_at = now()`,
        [JSON.stringify(savedOrder)]
      );
      response.status(201).json(savedOrder);
    } catch (error) {
      console.error('Failed to save ticket order to PostgreSQL:', error);
      response.status(500).json({ error: 'Tidak dapat menyimpan pesanan ke PostgreSQL.' });
    }
  });

  router.get('/api/team-logos', async (_request, response, next) => {
    if (!pool) return next();
    response.setHeader('Cache-Control', 'no-store');
    try {
      await ensureSchema();
      const { rows } = await pool.query("SELECT value FROM mpl_app_data WHERE key = 'team-logos'");
      response.json(rows[0]?.value || {});
    } catch (error) {
      console.error('Failed to load team logos from PostgreSQL:', error);
      response.status(500).json({ error: 'Tidak dapat memuat logo tim dari PostgreSQL.' });
    }
  });

  router.put('/api/team-logos', parseJsonBody, requireAdmin, async (request, response, next) => {
    if (!pool) return next();
    response.setHeader('Cache-Control', 'no-store');
    const { teamId, logo } = request.body || {};
    if (
      typeof teamId !== 'string' ||
      !/^[a-z0-9][a-z0-9-]{0,99}$/i.test(teamId) ||
      (logo !== null &&
        (typeof logo !== 'string' ||
          logo.length > Math.ceil(MAX_LOGO_BYTES * 4 / 3) + 64 ||
          !LOGO_DATA_URL.test(logo)))
    ) {
      response.status(400).json({ error: 'ID tim atau logo tidak valid.' });
      return;
    }
    try {
      await ensureSchema();
      const { rows } = await pool.query("SELECT value FROM mpl_app_data WHERE key = 'team-logos'");
      const logos = rows[0]?.value || {};
      if (logo === null) delete logos[teamId];
      else logos[teamId] = logo;
      await pool.query(
        `INSERT INTO mpl_app_data (key, value, updated_at)
         VALUES ('team-logos', $1::jsonb, now())
         ON CONFLICT (key) DO UPDATE
         SET value = EXCLUDED.value, updated_at = now()`,
        [JSON.stringify(logos)]
      );
      response.json(logos);
    } catch (error) {
      console.error('Failed to save team logos to PostgreSQL:', error);
      response.status(500).json({ error: 'Tidak dapat menyimpan logo tim ke PostgreSQL.' });
    }
  });

  router.delete('/api/team-logos', requireAdmin, async (_request, response, next) => {
    if (!pool) return next();
    try {
      await ensureSchema();
      await pool.query(
        `INSERT INTO mpl_app_data (key, value, updated_at)
         VALUES ('team-logos', '{}'::jsonb, now())
         ON CONFLICT (key) DO UPDATE
         SET value = '{}'::jsonb, updated_at = now()`
      );
      response.json({});
    } catch (error) {
      console.error('Failed to clear team logos in PostgreSQL:', error);
      response.status(500).json({ error: 'Tidak dapat menghapus logo tim dari PostgreSQL.' });
    }
  });

  return router;
}
