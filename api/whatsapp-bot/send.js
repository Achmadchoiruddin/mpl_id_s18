import { sendViaFonnte } from '../../server/fonnteApi.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { to, message } = req.body || {};
    if (!to || !message) {
      return res.status(400).json({ error: 'Nomor tujuan (to) dan pesan (message) wajib diisi.' });
    }
    const result = await sendViaFonnte({ to, message, env: process.env });
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Gagal mengirim pesan WhatsApp via Fonnte.'
    });
  }
}
