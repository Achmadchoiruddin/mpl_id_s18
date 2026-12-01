/**
 * Fonnte WhatsApp Gateway API helper (https://api.fonnte.com/send)
 * Digunakan untuk mengirim notifikasi WhatsApp secara langsung dan otomatis
 * tanpa harus membuka browser / scan QR ulang di server.
 */

export function normalizeWaNumber(rawTo) {
  const digitsOnly = String(rawTo || '').replace(/\D/g, '');
  let cleanNumber = digitsOnly;
  if (cleanNumber.startsWith('0')) {
    cleanNumber = '62' + cleanNumber.slice(1);
  } else if (cleanNumber && !cleanNumber.startsWith('62')) {
    cleanNumber = '62' + cleanNumber;
  }
  return cleanNumber;
}

export function getFonnteToken(env = process.env) {
  return String(env?.FONNTE_TOKEN || process.env.FONNTE_TOKEN || '').trim();
}

export async function sendViaFonnte({ to, message, env = process.env }) {
  const token = getFonnteToken(env);
  if (!token) {
    throw new Error('FONNTE_TOKEN belum dikonfigurasi.');
  }

  const cleanNumber = normalizeWaNumber(to);
  if (!/^62\d{8,13}$/.test(cleanNumber)) {
    throw new Error('Nomor WhatsApp tidak valid.');
  }

  const text = String(message || '').trim();
  if (!text) {
    throw new Error('Pesan WhatsApp tidak boleh kosong.');
  }

  const response = await fetch('https://api.fonnte.com/send', {
    method: 'POST',
    headers: {
      Authorization: token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      target: cleanNumber,
      message: text,
      countryCode: '62'
    }),
    signal: AbortSignal.timeout(15000)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data?.status !== true) {
    const reason = data?.reason || data?.detail || `Fonnte API error (HTTP ${response.status})`;
    if (/invalid token/i.test(String(reason))) {
      throw new Error('Token Fonnte ditolak. Buat token baru di dashboard Fonnte, perbarui FONNTE_TOKEN di .env.local, lalu restart server.');
    }
    throw new Error(String(reason));
  }

  const messageId = Array.isArray(data?.id) ? String(data.id[0] || '') : (data?.id ? String(data.id) : null);
  return {
    success: true,
    via: 'fonnte',
    chatId: `${cleanNumber}@c.us`,
    messageId,
    detail: data?.detail || 'sent'
  };
}
