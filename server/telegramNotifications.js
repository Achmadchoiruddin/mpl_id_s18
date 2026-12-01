import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const writeJson = (response, statusCode, payload) => {
  response.statusCode = statusCode;
  response.end(JSON.stringify(payload));
};

const readJsonRequestBody = async (request, maxBytes) => {
  if (request.body !== undefined) {
    const serializedBody = JSON.stringify(request.body);
    if (typeof serializedBody !== 'string') return { statusCode: 400 };
    if (Buffer.byteLength(serializedBody, 'utf8') > maxBytes) return { statusCode: 413 };
    return { payload: request.body };
  }

  const chunks = [];
  let requestBytes = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    requestBytes += buffer.length;
    if (requestBytes > maxBytes) return { statusCode: 413 };
    chunks.push(buffer);
  }

  try {
    return { payload: JSON.parse(Buffer.concat(chunks).toString('utf8')) };
  } catch {
    return { statusCode: 400 };
  }
};

const escapeHtml = (value) => value
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');

const saveTelegramChatId = async (env, chatId) => {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const envPath = path.resolve(currentDir, '..', '.env.local');
  let envText = '';
  try {
    envText = await fs.readFile(envPath, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  if (/^TELEGRAM_CHAT_ID\s*=.*$/m.test(envText)) {
    envText = envText.replace(/^TELEGRAM_CHAT_ID\s*=.*$/m, `TELEGRAM_CHAT_ID="${chatId}"`);
  } else {
    envText = `${envText.trimEnd()}${envText.trim() ? '\n' : ''}TELEGRAM_CHAT_ID="${chatId}"\n`;
  }
  await fs.writeFile(envPath, envText, 'utf8');
  env.TELEGRAM_CHAT_ID = chatId;
  process.env.TELEGRAM_CHAT_ID = chatId;
};

const resolveTelegramChatId = async (botToken, configuredChatId) => {
  if (configuredChatId) return configuredChatId;

  const updatesResponse = await fetch(`https://api.telegram.org/bot${botToken}/getUpdates`, {
    signal: AbortSignal.timeout(8000)
  });
  const updatesResult = await updatesResponse.json().catch(() => null);
  if (!updatesResponse.ok || updatesResult?.ok !== true) {
    throw new Error(updatesResult?.description || 'Gagal membaca update Telegram.');
  }

  const updates = Array.isArray(updatesResult.result) ? updatesResult.result : [];
  for (let index = updates.length - 1; index >= 0; index -= 1) {
    const message = updates[index]?.message;
    const chatId = message?.chat?.id;
    if (
      message?.chat?.type === 'private' &&
      typeof message?.text === 'string' &&
      /^\/start(?:@\w+)?(?:\s|$)/i.test(message.text) &&
      chatId !== undefined &&
      chatId !== null
    ) {
      return String(chatId);
    }
  }

  return '';
};

export function createTelegramNotificationMiddleware(env) {
  const recentAttempts = new Map();
  const sentOrders = new Map();

  return async (request, response, next) => {
    const requestPath = request.url?.split('?')[0];

    if (requestPath === '/api/telegram-notifications/config') {
      response.setHeader('Cache-Control', 'no-store');
      response.setHeader('Content-Type', 'application/json');

      if (request.method !== 'POST') {
        writeJson(response, 405, { error: 'Method not allowed.' });
        return;
      }

      try {
        const { payload, statusCode } = await readJsonRequestBody(request, 8 * 1024);
        if (statusCode === 413) {
          writeJson(response, 413, { error: 'Konfigurasi terlalu besar.' });
          return;
        }
        if (statusCode || typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
          writeJson(response, 400, { error: 'Konfigurasi tidak valid.' });
          return;
        }

        const chatId = typeof payload.chatId === 'string' ? payload.chatId.trim() : '';
        const botToken = typeof env.TELEGRAM_BOT_TOKEN === 'string' ? env.TELEGRAM_BOT_TOKEN.trim() : '';
        if (!/^-?\d{6,}$/.test(chatId)) {
          writeJson(response, 400, { error: 'Telegram Chat ID harus berupa angka, misalnya 123456789.' });
          return;
        }
        if (!botToken) {
          writeJson(response, 503, { error: 'TELEGRAM_BOT_TOKEN belum dikonfigurasi.' });
          return;
        }

        const botResponse = await fetch(`https://api.telegram.org/bot${botToken}/getMe`, {
          signal: AbortSignal.timeout(8000)
        });
        const botResult = await botResponse.json().catch(() => null);
        if (!botResponse.ok || botResult?.ok !== true) {
          writeJson(response, 400, { error: botResult?.description || 'Token bot Telegram tidak valid.' });
          return;
        }
        if (String(chatId) === String(botResult.result?.id || '')) {
          writeJson(response, 400, {
            error: '9111778789 adalah ID bot, bukan Chat ID Anda. Gunakan ID numerik dari @userinfobot.'
          });
          return;
        }

        const chatResponse = await fetch(`https://api.telegram.org/bot${botToken}/getChat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chatId }),
          signal: AbortSignal.timeout(8000)
        });
        const chatResult = await chatResponse.json().catch(() => null);
        if (!chatResponse.ok || chatResult?.ok !== true) {
          writeJson(response, 400, {
            error: chatResult?.description || 'Chat Telegram tidak dapat dihubungi.'
          });
          return;
        }

        await saveTelegramChatId(env, chatId);

        writeJson(response, 200, {
          success: true,
          chatId,
          chatTitle: chatResult.result?.title ||
            chatResult.result?.username ||
            chatResult.result?.first_name ||
            null
        });
      } catch (error) {
        console.error('Telegram chat configuration failed:', error instanceof Error ? error.message : error);
        writeJson(response, 500, { error: 'Gagal menyimpan konfigurasi chat Telegram.' });
      }
      return;
    }

    if (requestPath === '/api/telegram-notifications/status') {
      response.setHeader('Cache-Control', 'no-store');
      response.setHeader('Content-Type', 'application/json');

      if (request.method !== 'GET') {
        writeJson(response, 405, { error: 'Method not allowed.' });
        return;
      }

      const botToken = typeof env.TELEGRAM_BOT_TOKEN === 'string' ? env.TELEGRAM_BOT_TOKEN.trim() : '';
      const chatId = typeof env.TELEGRAM_CHAT_ID === 'string' ? env.TELEGRAM_CHAT_ID.trim() : '';
      if (!botToken) {
        writeJson(response, 200, {
          configured: false,
          botReady: false,
          chatReady: false,
          error: 'TELEGRAM_BOT_TOKEN belum dikonfigurasi.'
        });
        return;
      }

      try {
        let resolvedChatId = chatId;
        if (!resolvedChatId) {
          try {
            resolvedChatId = await resolveTelegramChatId(botToken, '');
          } catch {
            resolvedChatId = '';
          }
        }
        const [botResponse, chatResponse] = await Promise.all([
          fetch(`https://api.telegram.org/bot${botToken}/getMe`, {
            signal: AbortSignal.timeout(8000)
          }),
          resolvedChatId ? fetch(`https://api.telegram.org/bot${botToken}/getChat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: resolvedChatId }),
            signal: AbortSignal.timeout(8000)
          }) : Promise.resolve(null)
        ]);
        const botResult = await botResponse.json().catch(() => null);
        const chatResult = chatResponse ? await chatResponse.json().catch(() => null) : null;
        const botReady = botResponse.ok && botResult?.ok === true;
        const chatReady = Boolean(chatResponse && chatResponse.ok && chatResult?.ok === true);
        if (!chatId && botReady && chatReady) {
          await saveTelegramChatId(env, resolvedChatId);
        }

        writeJson(response, 200, {
          configured: true,
          botReady,
          chatReady,
          botUsername: botReady ? botResult.result?.username || null : null,
          chatTitle: chatReady
            ? chatResult.result?.title || chatResult.result?.username || chatResult.result?.first_name || null
            : null,
          chatIdConfigured: Boolean(resolvedChatId),
          error: !botReady
            ? botResult?.description || 'Token bot Telegram tidak valid.'
            : !resolvedChatId
              ? `Chat Telegram belum ditemukan. Buka @${botResult.result?.username || 'bot Telegram'}, tekan Start, lalu tunggu tersambung otomatis.`
              : !chatReady
              ? chatResult?.description || 'Chat ID Telegram tidak dapat dihubungi atau bot belum dibuka.'
              : null
        });
      } catch (error) {
        writeJson(response, 200, {
          configured: true,
          botReady: false,
          chatReady: false,
          error: error instanceof Error ? error.message : 'Gagal menghubungi Telegram.'
        });
      }
      return;
    }

    if (requestPath !== '/api/telegram-notifications') {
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

    const botToken = typeof env.TELEGRAM_BOT_TOKEN === 'string'
      ? env.TELEGRAM_BOT_TOKEN.trim()
      : '';
    let chatId = typeof env.TELEGRAM_CHAT_ID === 'string'
      ? env.TELEGRAM_CHAT_ID.trim()
      : '';
    if (!botToken) {
      writeJson(response, 503, { error: 'TELEGRAM_BOT_TOKEN belum dikonfigurasi di server.' });
      return;
    }

    if (!chatId) {
      try {
        chatId = await resolveTelegramChatId(botToken, '');
      } catch (error) {
        writeJson(response, 503, {
          error: error instanceof Error ? error.message : 'Gagal menemukan chat Telegram.'
        });
        return;
      }
      if (!chatId) {
        writeJson(response, 503, {
          error: 'Chat Telegram belum tersambung. Buka bot Telegram, tekan Start, lalu coba kirim lagi setelah status tersambung.'
        });
        return;
      }
      await saveTelegramChatId(env, chatId);
    }

    try {
      const { payload, statusCode } = await readJsonRequestBody(request, 16 * 1024);
      if (statusCode === 413) {
        writeJson(response, 413, { error: 'Data pemesanan terlalu besar.' });
        return;
      }
      if (statusCode) {
        writeJson(response, 400, { error: 'Data permintaan tidak valid.' });
        return;
      }
      if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
        writeJson(response, 400, { error: 'Data permintaan tidak valid.' });
        return;
      }

      // Accept the current payload and the legacy boolean flag so Telegram
      // notifications keep working while an older frontend bundle is open.
      const isDirectMessage = payload.type === 'DIRECT_MESSAGE' ||
        payload.directMessage === true ||
        (typeof payload.message === 'string' &&
          typeof payload.senderName === 'string' &&
          typeof payload.senderClass === 'string');

      if (isDirectMessage) {
        const senderName = typeof payload.senderName === 'string' ? payload.senderName.trim() : 'Operator MPL';
        const senderClass = typeof payload.senderClass === 'string' ? payload.senderClass.trim() : '-';
        const recipientPhone = typeof payload.recipientPhone === 'string' ? payload.recipientPhone.trim() : '';
        const recipientName = typeof payload.recipientName === 'string' ? payload.recipientName.trim() : '';
        const message = typeof payload.message === 'string' ? payload.message.trim() : '';

        if (!message) {
          writeJson(response, 400, { error: 'Pesan notifikasi tidak boleh kosong.' });
          return;
        }

        const text = [
          '📢 <b>NOTIFIKASI RESMI MPL ID S18</b>',
          `👤 <b>Nama Pengirim:</b> ${escapeHtml(senderName)}`,
          `🏫 <b>Kelas:</b> ${escapeHtml(senderClass)}`,
          recipientPhone ? `📱 <b>No. HP Penerima:</b> ${escapeHtml(recipientPhone)}${recipientName ? ` (${escapeHtml(recipientName)})` : ''}` : '',
          '─────────────────────',
          `💬 <b>Pesan:</b>`,
          escapeHtml(message)
        ].filter(Boolean).join('\n');

        const telegramResponse = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text,
            parse_mode: 'HTML',
            disable_web_page_preview: true
          }),
          signal: AbortSignal.timeout(10000)
        });

        let telegramResult;
        try {
          telegramResult = await telegramResponse.json();
        } catch {
          telegramResult = null;
        }

        if (!telegramResponse.ok || telegramResult?.ok !== true) {
          writeJson(response, 502, {
            error: telegramResult?.description || 'Telegram gagal mengirim pesan notifikasi.'
          });
          return;
        }

        writeJson(response, 200, { success: true });
        return;
      }

      const orderId = typeof payload.orderId === 'string' ? payload.orderId.trim() : '';
      const bookingCode = typeof payload.bookingCode === 'string' ? payload.bookingCode.trim() : '';
      const buyerName = typeof payload.buyerName === 'string' ? payload.buyerName.trim() : '';
      const buyerPhone = typeof payload.buyerPhone === 'string' ? payload.buyerPhone.trim() : '';
      const contactPhones = Array.isArray(payload.contactPhones)
        ? payload.contactPhones.map((phone) => typeof phone === 'string' ? phone.trim() : '')
        : [buyerPhone];
      const whatsapp = typeof payload.whatsapp === 'string' ? payload.whatsapp.trim() : '';
      const matchTitle = typeof payload.matchTitle === 'string' ? payload.matchTitle.trim() : '';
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

      if (
        !/^[a-zA-Z0-9-]{1,100}$/.test(orderId) ||
        !/^[A-Z0-9-]{4,40}$/.test(bookingCode) ||
        !buyerName || buyerName.length > 100 ||
        !/^[+\d][\d\s()-]{7,20}$/.test(buyerPhone) ||
        contactPhones.length === 0 || contactPhones.length > 20 ||
        contactPhones.some((phone) => !/^[+\d][\d\s()-]{7,20}$/.test(phone)) ||
        !/^\+?[\d\s()-]{8,24}$/.test(whatsapp) ||
        !matchTitle || matchTitle.length > 160 ||
        !seats || !totalPrice
      ) {
        writeJson(response, 400, { error: 'Data pesanan tidak valid.' });
        return;
      }

      const now = Date.now();
      for (const [key, timestamp] of sentOrders) {
        if (now - timestamp > 24 * 60 * 60 * 1000) sentOrders.delete(key);
      }
      if (sentOrders.has(orderId) && payload.forceResend !== true) {
        writeJson(response, 200, { success: true, duplicate: true });
        return;
      }

      const requester = request.socket.remoteAddress || 'unknown';
      const attempts = (recentAttempts.get(requester) || []).filter(
        (timestamp) => now - timestamp < 60 * 60 * 1000
      );
      if (attempts.length >= 10) {
        writeJson(response, 429, { error: 'Batas notifikasi Telegram tercapai. Coba lagi nanti.' });
        return;
      }
      recentAttempts.set(requester, [...attempts, now]);

      const text = [
        '<b>Pesanan Tiket Baru — Menunggu Pembayaran</b>',
        `Kode booking: <code>${escapeHtml(bookingCode)}</code>`,
        'Pengirim: Yaudin',
        'Identitas kelas: 7A-SEN',
        'No. HP: 081213986335',
        `Nama: ${escapeHtml(buyerName)}`,
        'Daftar kontak pembeli:',
        ...contactPhones.map((phone, index) => `${index + 1}. ${escapeHtml(phone)}`),
        `WhatsApp: ${escapeHtml(whatsapp)}`,
        `Pertandingan: ${escapeHtml(matchTitle)}`,
        `Kursi: ${escapeHtml(seats)}`,
        `Total: ${escapeHtml(totalPrice)}`,
        '',
        'Periksa pembayaran secara manual sebelum menandai lunas.'
      ].join('\n');

      const telegramResponse = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'HTML',
          disable_web_page_preview: true
        }),
        signal: AbortSignal.timeout(10000)
      });

      let telegramResult;
      try {
        telegramResult = await telegramResponse.json();
      } catch {
        telegramResult = null;
      }
      if (!telegramResponse.ok || telegramResult?.ok !== true) {
        console.error(`Telegram rejected a ticket notification (HTTP ${telegramResponse.status}).`);
        writeJson(response, 502, {
          error: 'Telegram gagal mengirim notifikasi. Periksa konfigurasi bot dan chat ID di server.'
        });
        return;
      }

      sentOrders.set(orderId, now);
      writeJson(response, 200, { success: true });
    } catch (error) {
      console.error(
        'Telegram ticket notification request failed.',
        error instanceof Error ? error.message : String(error)
      );
      if (!response.headersSent) {
        writeJson(response, 502, { error: 'Tidak dapat mengirim notifikasi Telegram saat ini.' });
      }
    }
  };
}
