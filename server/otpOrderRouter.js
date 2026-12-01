import express from 'express';
import { whatsappBot } from './whatsappBot.js';

export function createOtpOrderRouter() {
  const router = express.Router();
  router.use(express.json());

  // ----- OTP notification -----
  // Expected body: { to: string (E.164 without +), code: string }
  router.post('/api/otp-notify', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const { to, code } = req.body || {};
      if (!to || !code) {
        return res.status(400).json({ error: 'Both "to" and "code" are required.' });
      }
      const message = `🔐 OTP Anda: ${code}`;
      const result = await whatsappBot.sendMessage(to, message);
      return res.json({ success: true, ...result });
    } catch (err) {
      console.error('[OTP] Failed:', err);
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mengirim OTP' });
    }
  });

  // ----- Order notification -----
  // Expected body: { to, orderId, bookingCode, buyerName?, buyerPhone?, totalPrice?, matchTitle?, seats? }
  router.post('/api/order-notify', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const { to, orderId, bookingCode, buyerName, buyerPhone, totalPrice, matchTitle, seats } = req.body || {};
      if (!to || !orderId || !bookingCode) {
        return res.status(400).json({ error: 'Fields "to", "orderId", and "bookingCode" are required.' });
      }
      const textLines = [];
      textLines.push('🧾 *Order Baru*');
      textLines.push(`🔹 Order ID: ${orderId}`);
      textLines.push(`🔹 Booking Code: ${bookingCode}`);
      if (buyerName) textLines.push(`🔹 Nama Pembeli: ${buyerName}`);
      if (buyerPhone) textLines.push(`🔹 HP Pembeli: ${buyerPhone}`);
      if (matchTitle) textLines.push(`🔹 Laga: ${matchTitle}`);
      if (seats) textLines.push(`🔹 Kursi: ${seats}`);
      if (totalPrice) textLines.push(`💰 Total: Rp ${Number(totalPrice).toLocaleString('id-ID')}`);
      const message = textLines.join('\n');
      const result = await whatsappBot.sendMessage(to, message);
      return res.json({ success: true, ...result });
    } catch (err) {
      console.error('[Order] Failed:', err);
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mengirim notifikasi order' });
    }
  });

  return router;
}
