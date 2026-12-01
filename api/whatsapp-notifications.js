import { getFonnteToken, normalizeWaNumber, sendViaFonnte } from '../server/fonnteApi.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { buyerName, phoneNumber, matchTitle, seats, totalPrice, bookingCode } = req.body || {};
    const recipient = normalizeWaNumber(phoneNumber);
    if (!/^62\d{8,13}$/.test(recipient) || !buyerName || !bookingCode) {
      return res.status(400).json({ error: 'Data pemesanan atau nomor WhatsApp tidak valid.' });
    }

    if (!getFonnteToken(process.env)) {
      return res.status(503).json({
        sent: false,
        error: 'FONNTE_TOKEN belum dikonfigurasi di server.'
      });
    }

    const botMessage = `🎟️ *TIKET RESMI MPL ID SEASON 18*
Halo *${String(buyerName).trim()}*, terima kasih telah memesan tiket di MPL ID Season 18!

📌 *Detail Laga:* ${String(matchTitle || '-').trim()}
🎫 *Kode Booking:* *${String(bookingCode).trim()}*
💺 *Kursi:* ${String(seats || '-').trim()}
💰 *Total Pembayaran:* ${String(totalPrice || '-').trim()}

Tunjukkan kode booking ini kepada petugas di Gate Masuk MPL Arena XO Hall Jakarta Barat.
Sampai jumpa di arena, dukung tim favoritmu! 🔥`;

    const sendResult = await sendViaFonnte({ to: recipient, message: botMessage, env: process.env });
    return res.status(200).json({
      sent: true,
      via: 'fonnte',
      messageId: sendResult.messageId
    });
  } catch (error) {
    return res.status(500).json({
      sent: false,
      error: error instanceof Error ? error.message : 'Gagal mengirim notifikasi tiket WhatsApp.'
    });
  }
}
