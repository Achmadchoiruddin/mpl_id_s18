import { getFonnteToken } from '../../server/fonnteApi.js';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const fonnteConfigured = Boolean(getFonnteToken(process.env));
  return res.status(200).json({
    status: fonnteConfigured ? 'CONNECTED' : 'UNAVAILABLE',
    isConnected: fonnteConfigured,
    localStatus: 'UNAVAILABLE',
    fonnteConfigured,
    qrCodeDataUrl: null,
    userNumber: null,
    pushname: fonnteConfigured ? 'Fonnte API' : null,
    lastConnectedAt: null,
    errorMessage: fonnteConfigured ? null : 'FONNTE_TOKEN belum dikonfigurasi di server.'
  });
}
