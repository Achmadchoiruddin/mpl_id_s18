import { whatsappBot } from './whatsappBot.js';
import { logWaNotif, ensureWaNotifTable } from './waNotifLogger.js';
import { getFonnteToken, sendViaFonnte } from './fonnteApi.js';

// Buat tabel wa_notifications jika belum ada
ensureWaNotifTable().catch((err) =>
  console.warn('[WhatsApp Notifications] Gagal inisialisasi tabel DB:', err.message)
);

const writeJson = (response, statusCode, payload) => {
  response.statusCode = statusCode;
  response.end(JSON.stringify(payload));
};

export function createWhatsAppNotificationMiddleware(env) {
  const recentRecipients = new Map();

  return async (request, response, next) => {
    if (request.url?.split('?')[0] !== '/api/whatsapp-notifications') {
      next();
      return;
    }

    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Content-Type', 'application/json');

    if (request.method !== 'POST') {
      writeJson(response, 405, { error: 'Method not allowed.' });
      return;
    }

    try {
      const origin = request.headers.origin;
      if (!origin || new URL(origin).host !== request.headers.host) {
        writeJson(response, 403, { error: 'Permintaan lintas situs tidak diizinkan.' });
        return;
      }
    } catch {
      writeJson(response, 403, { error: 'Origin permintaan tidak valid.' });
      return;
    }

    try {
      const chunks = [];
      let requestBytes = 0;
      for await (const chunk of request) {
        const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        requestBytes += buffer.length;
        if (requestBytes > 16 * 1024) {
          writeJson(response, 413, { error: 'Data pemesanan terlalu besar.' });
          return;
        }
        chunks.push(buffer);
      }

      let parsedPayload;
      try {
        parsedPayload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      } catch {
        writeJson(response, 400, { error: 'Data permintaan tidak valid.' });
        return;
      }
      if (typeof parsedPayload !== 'object' || parsedPayload === null || Array.isArray(parsedPayload)) {
        writeJson(response, 400, { error: 'Data pemesanan tidak valid.' });
        return;
      }

      const payload = parsedPayload;
      const buyerName = typeof payload.buyerName === 'string' ? payload.buyerName.trim() : '';
      const matchTitle = typeof payload.matchTitle === 'string' ? payload.matchTitle.trim() : '';
      const bookingCode = typeof payload.bookingCode === 'string' ? payload.bookingCode.trim() : '';
      const seats = Array.isArray(payload.seats) &&
        payload.seats.length > 0 &&
        payload.seats.length <= 4 &&
        payload.seats.every((seat) => typeof seat === 'string' && /^[A-D]-\d{2}$/.test(seat))
        ? payload.seats.join(', ')
        : '';
      const totalPrice = typeof payload.totalPrice === 'number' &&
        Number.isSafeInteger(payload.totalPrice) &&
        payload.totalPrice > 0
        ? `Rp ${payload.totalPrice.toLocaleString('id-ID')}`
        : '';
      const rawPhone = typeof payload.whatsapp === 'string'
        ? payload.whatsapp.replace(/\D/g, '')
        : '';
      const recipient = rawPhone.startsWith('0')
        ? `62${rawPhone.slice(1)}`
        : rawPhone.startsWith('62')
          ? rawPhone
          : '';

      if (
        !buyerName || buyerName.length > 100 ||
        !matchTitle || matchTitle.length > 160 ||
        !/^[A-Z0-9-]{4,40}$/.test(bookingCode) ||
        !seats || !totalPrice ||
        payload.whatsappConsent !== true ||
        !recipient.startsWith('62') || recipient.length < 11 || recipient.length > 15
      ) {
        writeJson(response, 400, { error: 'Data pemesanan atau nomor WhatsApp tidak valid.' });
        return;
      }

      const now = Date.now();
      for (const [phone, timestamps] of recentRecipients) {
        const recentAttempts = timestamps.filter((timestamp) => now - timestamp < 60 * 60 * 1000);
        if (recentAttempts.length === 0) recentRecipients.delete(phone);
        else recentRecipients.set(phone, recentAttempts);
      }
      const recipientAttempts = recentRecipients.get(recipient) ?? [];
      if (recipientAttempts.length >= 5) {
        writeJson(response, 429, {
          error: 'Batas pengiriman konfirmasi ke nomor ini tercapai. Coba lagi nanti.'
        });
        return;
      }
      recentRecipients.set(recipient, [...recipientAttempts, now]);

      const botMessage = `🎟️ *TIKET RESMI MPL ID SEASON 18*
Halo *${buyerName}*, terima kasih telah memesan tiket di MPL ID Season 18!

📌 *Detail Laga:* ${matchTitle}
🎫 *Kode Booking:* *${bookingCode}*
💺 *Kursi:* ${seats}
💰 *Total Pembayaran:* ${totalPrice}

Tunjukkan kode booking ini kepada petugas di Gate Masuk MPL Arena XO Hall Jakarta Barat.
Sampai jumpa di arena, dukung tim favoritmu! 🔥`;

      // 1. Prioritaskan Fonnte API jika FONNTE_TOKEN dikonfigurasi
      if (getFonnteToken(env)) {
        try {
          const sendResult = await sendViaFonnte({ to: recipient, message: botMessage, env });
          await logWaNotif({
            recipientPhone: recipient,
            recipientName:  buyerName,
            message:        botMessage,
            channel:        'WHATSAPP',
            status:         'SENT',
            via:            'fonnte',
            messageId:      sendResult.messageId || null,
            bookingCode:    bookingCode || null
          }).catch(() => {});

          writeJson(response, 200, {
            sent: true,
            via: 'fonnte',
            messageId: sendResult.messageId
          });
          return;
        } catch (fonnteError) {
          console.error('[Fonnte] Pengiriman pesan gagal:', fonnteError);
        }
      }

      // 2. Pengiriman via WhatsApp Bot (whatsapp-web.js) jika terhubung
      const botStatus = whatsappBot.getStatus();
      if (botStatus.localStatus === 'CONNECTED' || (botStatus.isConnected && !botStatus.fonnteConfigured)) {
        try {
          const sendResult = await whatsappBot.sendMessage(recipient, botMessage);

          // ✅ Simpan ke database wa_notifications
          await logWaNotif({
            recipientPhone: recipient,
            recipientName:  buyerName,
            message:        botMessage,
            channel:        'WHATSAPP',
            status:         'SENT',
            via:            'whatsapp-bot',
            messageId:      sendResult.messageId || null,
            bookingCode:    bookingCode || null
          });

          writeJson(response, 200, {
            sent: true,
            via: 'whatsapp-bot',
            sender: botStatus.userNumber,
            messageId: sendResult.messageId
          });
          return;
        } catch (botError) {
          console.error('[WhatsApp Bot] Pengiriman pesan gagal:', botError);

          // Log kegagalan ke DB
          await logWaNotif({
            recipientPhone: recipient,
            recipientName:  buyerName,
            message:        botMessage,
            channel:        'WHATSAPP',
            status:         'FAILED',
            via:            'whatsapp-bot',
            bookingCode:    bookingCode || null
          }).catch(() => {});

          // Lanjutkan ke fallback Cloud API jika gagal
        }
      }

      // 2. Fallback WhatsApp Cloud Graph API jika token tersedia di .env
      const accessToken = env.WHATSAPP_ACCESS_TOKEN;
      const phoneNumberId = env.WHATSAPP_PHONE_NUMBER_ID;
      const apiVersion = env.WHATSAPP_GRAPH_API_VERSION;
      if (accessToken && phoneNumberId && apiVersion && /^v\d+\.\d+$/.test(apiVersion)) {
        const parameters = [buyerName, matchTitle, bookingCode, seats, totalPrice].map((text) => ({
          type: 'text',
          text
        }));
        const apiResponse = await fetch(
          `https://graph.facebook.com/${apiVersion}/${encodeURIComponent(phoneNumberId)}/messages`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              messaging_product: 'whatsapp',
              to: recipient,
              type: 'template',
              template: {
                name: env.WHATSAPP_TEMPLATE_NAME || 'mpl_ticket_confirmation',
                language: { code: env.WHATSAPP_TEMPLATE_LANGUAGE || 'id' },
                components: [{ type: 'body', parameters }]
              }
            }),
            signal: AbortSignal.timeout(10000)
          }
        );

        if (apiResponse.ok) {
          // ✅ Simpan ke database (via cloud-api)
          await logWaNotif({
            recipientPhone: recipient,
            recipientName:  buyerName,
            message:        `[Template: ${env.WHATSAPP_TEMPLATE_NAME || 'mpl_ticket_confirmation'}] ${matchTitle} | ${bookingCode}`,
            channel:        'WHATSAPP',
            status:         'SENT',
            via:            'cloud-api',
            bookingCode:    bookingCode || null
          }).catch(() => {});

          writeJson(response, 200, { sent: true, via: 'cloud-api' });
          return;
        }
      }

      // 3. Fallback direct web link / informasi bot belum di-scan
      writeJson(response, 200, {
        sent: false,
        via: 'direct_web',
        info: 'Bot WhatsApp belum di-scan QR atau Cloud API belum diset. Pengunjung dapat menggunakan tombol WhatsApp langsung.'
      });
    } catch (error) {
      console.error('Unhandled error processing WhatsApp ticket notification:', error);
      writeJson(response, 500, { error: 'Terjadi kesalahan internal server saat memproses notifikasi WhatsApp.' });
    }
  };
}
