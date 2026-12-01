/**
 * waNotifLogger.js
 * -----------------------------------------------------------
 * Menyimpan & mengambil riwayat notifikasi WhatsApp ke/dari
 * database PostgreSQL (tabel wa_notifications).
 *
 * Cara pakai:
 *   import { logWaNotif, getWaNotifHistory } from './waNotifLogger.js';
 * -----------------------------------------------------------
 */

import { query } from './db.js';

// ─────────────────────────────────────────────────────────────
// PASTIKAN TABEL SUDAH ADA (auto-create jika belum)
// ─────────────────────────────────────────────────────────────
export async function ensureWaNotifTable() {
  await query(`
    CREATE TABLE IF NOT EXISTS wa_notifications (
      id              SERIAL PRIMARY KEY,
      sender_name     VARCHAR(100),
      sender_class    VARCHAR(50),
      recipient_name  VARCHAR(100),
      recipient_phone VARCHAR(20)  NOT NULL,
      message         TEXT         NOT NULL,
      channel         VARCHAR(20)  DEFAULT 'WHATSAPP',
      status          VARCHAR(20)  DEFAULT 'SENT',
      via             VARCHAR(30)  DEFAULT 'whatsapp-bot',
      message_id      VARCHAR(100),
      booking_code    VARCHAR(50),
      match_id        INTEGER,
      sent_at         TIMESTAMPTZ  DEFAULT NOW(),
      created_at      TIMESTAMPTZ  DEFAULT NOW()
    )
  `);

  // Index agar query cepat
  await query(`CREATE INDEX IF NOT EXISTS idx_wa_notif_phone   ON wa_notifications(recipient_phone)`);
  await query(`CREATE INDEX IF NOT EXISTS idx_wa_notif_status  ON wa_notifications(status)`);
  await query(`CREATE INDEX IF NOT EXISTS idx_wa_notif_sent_at ON wa_notifications(sent_at DESC)`);
}

// ─────────────────────────────────────────────────────────────
// SIMPAN 1 ENTRI NOTIFIKASI KE DATABASE
// ─────────────────────────────────────────────────────────────
/**
 * @param {Object} data
 * @param {string}  data.senderName      - Nama pengirim
 * @param {string}  data.senderClass     - Kelas/bagian pengirim
 * @param {string}  data.recipientName   - Nama penerima
 * @param {string}  data.recipientPhone  - Nomor HP penerima (628xxx)
 * @param {string}  data.message         - Isi pesan
 * @param {string}  [data.channel]       - 'WHATSAPP' | 'TELEGRAM' | 'BOTH'
 * @param {string}  [data.status]        - 'SENT' | 'FAILED' | 'PENDING'
 * @param {string}  [data.via]           - 'whatsapp-bot' | 'cloud-api' | 'direct_web' | 'wa-link'
 * @param {string}  [data.messageId]     - ID pesan dari WhatsApp Web.js
 * @param {string}  [data.bookingCode]   - Kode booking tiket (opsional)
 * @param {number}  [data.matchId]       - ID pertandingan (opsional)
 * @returns {Promise<number>}            - ID entri yang baru dibuat
 */
export async function logWaNotif(data) {
  const {
    senderName   = null,
    senderClass  = null,
    recipientName  = null,
    recipientPhone,
    message,
    channel      = 'WHATSAPP',
    status       = 'SENT',
    via          = 'whatsapp-bot',
    messageId    = null,
    bookingCode  = null,
    matchId      = null
  } = data;

  if (!recipientPhone || !message) {
    throw new Error('[waNotifLogger] recipientPhone dan message wajib diisi.');
  }

  try {
    const result = await query(
      `INSERT INTO wa_notifications
         (sender_name, sender_class, recipient_name, recipient_phone,
          message, channel, status, via, message_id, booking_code, match_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING id`,
      [
        senderName, senderClass, recipientName, recipientPhone,
        message, channel, status, via, messageId, bookingCode, matchId
      ]
    );
    const newId = result.rows[0]?.id;
    console.log(`[waNotifLogger] ✅ Notifikasi disimpan ke DB (id=${newId}, to=${recipientPhone})`);
    return newId;
  } catch (err) {
    // Jangan crash server hanya karena logging gagal
    console.error('[waNotifLogger] ❌ Gagal simpan ke DB:', err.message);
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// AMBIL RIWAYAT NOTIFIKASI
// ─────────────────────────────────────────────────────────────
/**
 * @param {Object} [opts]
 * @param {string}  [opts.phone]   - Filter berdasarkan nomor HP penerima
 * @param {string}  [opts.status]  - Filter berdasarkan status ('SENT'|'FAILED')
 * @param {number}  [opts.limit]   - Jumlah baris (default 50)
 * @param {number}  [opts.offset]  - Offset paginasi (default 0)
 * @returns {Promise<Array>}
 */
export async function getWaNotifHistory({ phone, status, limit = 50, offset = 0 } = {}) {
  const conditions = [];
  const params     = [];

  if (phone) {
    params.push(phone);
    conditions.push(`recipient_phone = $${params.length}`);
  }
  if (status) {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  params.push(limit, offset);

  const result = await query(
    `SELECT id, sender_name, sender_class, recipient_name, recipient_phone,
            LEFT(message, 120) AS message_preview,
            channel, status, via, message_id, booking_code, match_id, sent_at
     FROM   wa_notifications
     ${where}
     ORDER  BY sent_at DESC
     LIMIT  $${params.length - 1}
     OFFSET $${params.length}`,
    params
  );

  return result.rows;
}

// ─────────────────────────────────────────────────────────────
// STATISTIK CEPAT
// ─────────────────────────────────────────────────────────────
export async function getWaNotifStats() {
  const result = await query(`
    SELECT
      COUNT(*)                                          AS total,
      COUNT(*) FILTER (WHERE status = 'SENT')           AS sent,
      COUNT(*) FILTER (WHERE status = 'FAILED')         AS failed,
      COUNT(*) FILTER (WHERE via = 'whatsapp-bot')      AS via_bot,
      COUNT(*) FILTER (WHERE via = 'cloud-api')         AS via_cloud,
      COUNT(*) FILTER (WHERE via = 'direct_web')        AS via_web,
      COUNT(DISTINCT recipient_phone)                   AS unique_recipients,
      MAX(sent_at)                                      AS last_sent_at
    FROM wa_notifications
  `);
  return result.rows[0];
}
