import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import qrcode from 'qrcode';
import pkg from 'whatsapp-web.js';
import { logWaNotif, getWaNotifHistory, getWaNotifStats, ensureWaNotifTable } from './waNotifLogger.js';
import { getFonnteToken, sendViaFonnte } from './fonnteApi.js';

// Inisialisasi tabel DB saat modul dimuat
ensureWaNotifTable().catch((err) =>
  console.warn('[WhatsApp Bot] Gagal inisialisasi tabel wa_notifications:', err.message)
);

const { Client, LocalAuth } = pkg;
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const authDir = path.resolve(currentDir, '..', '.wwebjs_auth');
const getAutoReplyTrigger = () =>
  String(process.env.AUTO_WA_REPLY_TRIGGER || '').trim() || 'INFO MPL';

const detectChromePath = () => [
  process.env.CHROME_BIN,
  process.env.PUPPETEER_EXECUTABLE_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
].find((candidate) => candidate && fs.existsSync(candidate));

class WhatsAppBotService {
  constructor() {
    this.client = null;
    this.status = 'STOPPED'; // STOPPED | INITIALIZING | SCAN_QR | AUTHENTICATED | CONNECTED | DISCONNECTED
    this.qrCodeDataUrl = null;
    this.qrRaw = null;
    this.userNumber = null;
    this.pushname = null;
    this.lastConnectedAt = null;
    this.errorMessage = null;
    this.isStarting = false;
    this.autoReplyMessageIds = new Set();
  }

  async init() {
    if (this.isStarting || this.status === 'CONNECTED' || this.status === 'SCAN_QR') return;
    this.isStarting = true;
    this.status = 'INITIALIZING';
    this.errorMessage = null;

    try {
      if (this.client) {
        try {
          await this.client.destroy();
        } catch {}
      }

      console.log('[WhatsApp Bot] Inisialisasi WhatsApp Web client...');
      const client = new Client({
        authStrategy: new LocalAuth({
          dataPath: authDir
        }),
        puppeteer: {
          headless: true,
          executablePath: detectChromePath(),
          args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--disable-gpu'
          ]
        }
      });
      this.client = client;

      client.on('qr', async (qr) => {
        if (this.client !== client) return;
        this.status = 'SCAN_QR';
        this.errorMessage = null;
        this.qrRaw = qr;
        try {
          this.qrCodeDataUrl = await qrcode.toDataURL(qr, {
            margin: 2,
            width: 320,
            color: {
              dark: '#000000',
              light: '#ffffff'
            }
          });
          console.log('[WhatsApp Bot] QR Code baru siap dipindai dari WhatsApp di HP Anda.');
        } catch (err) {
          console.error('[WhatsApp Bot] Gagal generate QR code image:', err);
        }
      });

      client.on('ready', async () => {
        if (this.client !== client) return;
        this.status = 'CONNECTED';
        this.qrCodeDataUrl = null;
        this.qrRaw = null;
        this.isStarting = false;
        this.lastConnectedAt = new Date().toISOString();
        this.userNumber = client.info?.wid?.user || null;
        this.pushname = client.info?.pushname || null;
        console.log(`[WhatsApp Bot] Terhubung sukses sebagai: +${this.userNumber} (${this.pushname || 'User'})`);
      // Auto‑send a welcome message to the connected account after QR scan
      try {
        await this.sendMessage(this.userNumber, '🤖 Bot WhatsApp telah terhubung dan siap!');
        console.log('[WhatsApp Bot] Welcome message sent to', this.userNumber);
      } catch (e) {
        console.warn('[WhatsApp Bot] Gagal mengirim welcome message:', e);
      }
      });

      client.on('authenticated', () => {
        if (this.client !== client) return;
        this.status = 'AUTHENTICATED';
        this.qrCodeDataUrl = null;
        console.log('[WhatsApp Bot] Sesi WhatsApp berhasil diautentikasi.');
      });

      client.on('auth_failure', (msg) => {
        if (this.client !== client) return;
        this.status = 'DISCONNECTED';
        this.errorMessage = `Autentikasi gagal: ${msg}`;
        this.qrCodeDataUrl = null;
        this.qrRaw = null;
        this.isStarting = false;
        console.error('[WhatsApp Bot] Autentikasi gagal:', msg);
      });

      client.on('disconnected', (reason) => {
        if (this.client !== client) return;
        this.status = 'DISCONNECTED';
        this.qrCodeDataUrl = null;
        this.qrRaw = null;
        this.userNumber = null;
        this.errorMessage = `Sesi WhatsApp terputus: ${reason}`;
        this.isStarting = false;
        console.log('[WhatsApp Bot] Terputus:', reason);
      });

      client.on('message', async (incomingMessage) => {
        if (
          this.client !== client ||
          incomingMessage.fromMe ||
          incomingMessage.isStatus ||
          incomingMessage.from === 'status@broadcast' ||
          incomingMessage.from?.endsWith('@g.us')
        ) return;

        const trigger = getAutoReplyTrigger();
        if (!trigger || String(incomingMessage.body || '').trim().toLocaleLowerCase() !== trigger.toLocaleLowerCase()) {
          return;
        }

        const messageId = incomingMessage.id?._serialized;
        if (messageId && this.autoReplyMessageIds.has(messageId)) return;
        if (messageId) {
          this.autoReplyMessageIds.add(messageId);
          if (this.autoReplyMessageIds.size > 1000) {
            const oldestMessageId = this.autoReplyMessageIds.values().next().value;
            if (oldestMessageId) this.autoReplyMessageIds.delete(oldestMessageId);
          }
        }

        const replyText = String(process.env.WHATSAPP_AUTO_REPLY_TEXT || '').trim() ||
          'Terima kasih telah menghubungi MPL ID. Pesan Anda sudah kami terima.';
        const recipientPhone = String(incomingMessage.from || '').split('@')[0];
        try {
          const reply = await incomingMessage.reply(replyText);
          await logWaNotif({
            recipientPhone,
            message: replyText,
            senderName: 'MPL S18 Auto Reply',
            channel: 'WHATSAPP',
            status: 'SENT',
            via: 'whatsapp-bot',
            messageId: reply?.id?._serialized || null
          });
          console.log(`[WhatsApp Bot] Balasan otomatis terkirim ke ${recipientPhone}.`);
        } catch (error) {
          if (messageId) this.autoReplyMessageIds.delete(messageId);
          await logWaNotif({
            recipientPhone,
            message: replyText,
            senderName: 'MPL S18 Auto Reply',
            channel: 'WHATSAPP',
            status: 'FAILED',
            via: 'whatsapp-bot'
          });
          console.error('[WhatsApp Bot] Gagal mengirim balasan otomatis:', error);
        }
      });

      await client.initialize();
    } catch (error) {
      this.status = 'DISCONNECTED';
      this.isStarting = false;
      this.qrCodeDataUrl = null;
      this.qrRaw = null;
      const errorMessage = error instanceof Error ? error.message : String(error);
      this.errorMessage = /browser is already running/i.test(errorMessage)
        ? 'Sesi WhatsApp sedang dipakai proses lain. Tutup server/bot WhatsApp lain, lalu mulai ulang aplikasi.'
        : errorMessage === 'auth timeout'
          ? 'WhatsApp Web gagal dimuat. Periksa koneksi internet server, lalu mulai ulang bot.'
          : errorMessage;
      console.error('[WhatsApp Bot] Gagal menjalankan client:', error);
    }
  }

  async stop() {
    const client = this.client;
    this.client = null;
    this.status = 'STOPPED';
    this.isStarting = false;
    this.qrCodeDataUrl = null;
    this.qrRaw = null;
    this.userNumber = null;
    this.errorMessage = null;
    if (client) await client.destroy();
  }

  getStatus() {
    const fonnteConfigured = Boolean(getFonnteToken());
    const localConnected = this.status === 'CONNECTED';
    return {
      status: localConnected ? 'CONNECTED' : (fonnteConfigured ? 'CONNECTED' : this.status),
      isConnected: localConnected || fonnteConfigured,
      fonnteConfigured,
      localStatus: this.status,
      qrCodeDataUrl: this.qrCodeDataUrl,
      userNumber: this.userNumber,
      pushname: this.pushname || (fonnteConfigured ? 'Fonnte API' : null),
      lastConnectedAt: this.lastConnectedAt,
      errorMessage: (localConnected || fonnteConfigured) ? null : this.errorMessage
    };
  }

  async waitUntilConnected(timeoutMs = 45000) {
    if (this.status === 'CONNECTED' && this.client) return;

    if (!this.client || this.status === 'DISCONNECTED' || this.status === 'STOPPED') {
      await this.init();
    }

    if (!this.client || !['INITIALIZING', 'AUTHENTICATED', 'SCAN_QR'].includes(this.status)) {
      throw new Error(this.errorMessage || 'Bot WhatsApp belum siap. Hubungkan akun WhatsApp terlebih dahulu.');
    }

    const client = this.client;
    await new Promise((resolve, reject) => {
      let settled = false;
      const cleanup = () => {
        clearTimeout(timeout);
        client.removeListener('ready', onReady);
        client.removeListener('auth_failure', onAuthFailure);
        client.removeListener('disconnected', onDisconnected);
      };
      const finish = (callback, value) => {
        if (settled) return;
        settled = true;
        cleanup();
        callback(value);
      };
      const onReady = () => finish(resolve);
      const onAuthFailure = (message) =>
        finish(reject, new Error(`Autentikasi WhatsApp gagal: ${message}`));
      const onDisconnected = (reason) =>
        finish(reject, new Error(`WhatsApp terputus sebelum siap: ${reason}`));
      const timeout = setTimeout(
        () => finish(reject, new Error('WhatsApp belum siap setelah menunggu 45 detik. Periksa koneksi bot.')),
        timeoutMs
      );

      client.once('ready', onReady);
      client.once('auth_failure', onAuthFailure);
      client.once('disconnected', onDisconnected);
    });

    if (this.client !== client || this.status !== 'CONNECTED') {
      throw new Error('Sesi WhatsApp berubah sebelum pesan dapat dikirim.');
    }
  }

  async sendMessage(rawTo, text) {
    if (getFonnteToken()) {
      try {
        return await sendViaFonnte({ to: rawTo, message: text });
      } catch (fonnteError) {
        if (this.status !== 'CONNECTED' || !this.client) {
          throw fonnteError;
        }
        console.warn('[WhatsApp Bot] Fonnte gagal, fallback ke whatsapp-web.js:', fonnteError.message);
      }
    }

    await this.waitUntilConnected();

    const digitsOnly = String(rawTo).replace(/\D/g, '');
    let cleanNumber = digitsOnly;
    if (cleanNumber.startsWith('0')) {
      cleanNumber = '62' + cleanNumber.slice(1);
    } else if (!cleanNumber.startsWith('62')) {
      cleanNumber = '62' + cleanNumber;
    }

    if (!/^62\d{8,13}$/.test(cleanNumber)) {
      throw new Error('Nomor WhatsApp tidak valid.');
    }

    const client = this.client;
    const numberId = await client.getNumberId(cleanNumber);
    if (!numberId?._serialized) {
      throw new Error('Nomor tujuan tidak terdaftar di WhatsApp.');
    }

    const result = await client.sendMessage(numberId._serialized, text);
    return {
      success: true,
      chatId: numberId._serialized,
      messageId: result?.id?._serialized
    };
  }

  /**
   * Kirim pesan WA + catat ke database wa_notifications secara otomatis.
   * @param {Object} opts
   */
  async sendAndLog({ to, message, senderName, senderClass, recipientName, bookingCode, matchId } = {}) {
    const sendResult = await this.sendMessage(to, message);

    // Log ke DB (non-blocking, error tidak crash server)
    logWaNotif({
      recipientPhone: to,
      recipientName:  recipientName  || null,
      message,
      senderName:     senderName     || null,
      senderClass:    senderClass    || null,
      channel:        'WHATSAPP',
      status:         'SENT',
      via:            sendResult.via || 'whatsapp-bot',
      messageId:      sendResult.messageId || null,
      bookingCode:    bookingCode    || null,
      matchId:        matchId        || null
    }).catch((err) => console.warn('[WhatsApp Bot] Gagal log ke DB:', err.message));

    return sendResult;
  }

  async logout() {
    try {
      if (this.client) {
        await this.client.logout();
        await this.client.destroy();
      }
    } catch (err) {
      console.warn('[WhatsApp Bot] Logout warning:', err);
    } finally {
      this.status = 'DISCONNECTED';
      this.userNumber = null;
      this.qrCodeDataUrl = null;
      this.client = null;
      this.isStarting = false;
      // Restart otomatis agar memunculkan QR baru
      setTimeout(() => this.init(), 1000);
    }
  }

  async restart() {
    try {
      if (this.client) {
        await this.client.destroy();
      }
    } catch (err) {
      console.warn('[WhatsApp Bot] Warning destroying client on restart:', err);
    }
    this.status = 'STOPPED';
    this.client = null;
    this.isStarting = false;
    this.qrCodeDataUrl = null;
    this.qrRaw = null;
    this.errorMessage = null;

    // Inisialisasi ulang secara asynchronous agar endpoint tidak timeout
    this.init().catch((err) => {
      console.error('[WhatsApp Bot] Error on restart init:', err);
    });
  }
}

export const whatsappBot = globalThis.__mpl_whatsapp_bot__ || new WhatsAppBotService();
globalThis.__mpl_whatsapp_bot__ = whatsappBot;

export function createWhatsAppBotRouter(env = process.env) {
  const router = express.Router();
  const recentCloudRecipients = new Map();
  router.use(express.json());

  // QR code endpoint – returns the data URL of the QR (if in SCAN_QR state)
router.get('/api/whatsapp-bot/qr', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const { status, qrCodeDataUrl } = whatsappBot.getStatus();
  if (status === 'SCAN_QR' && qrCodeDataUrl) {
    res.json({ qr: qrCodeDataUrl });
  } else {
    res.status(404).json({ error: 'QR code not available – bot already authenticated.' });
  }
});

// Connected number endpoint – returns the WhatsApp number currently linked (if any)
router.get('/api/whatsapp-bot/connected-number', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const { status, userNumber } = whatsappBot.getStatus();
  if (status === 'CONNECTED' && userNumber) {
    res.json({ number: `+${userNumber}` });
  } else {
    res.status(404).json({ error: 'Bot not connected to any number yet.' });
  }
});

router.get('/api/whatsapp-bot/status', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    ...whatsappBot.getStatus(),
    autoReplyTrigger: String(env.AUTO_WA_REPLY_TRIGGER || '').trim() || 'INFO MPL'
  });
});

  router.post('/api/whatsapp-bot/send', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const { to, message, senderName, senderClass, recipientName } = req.body || {};
      if (!to || !message) {
        return res.status(400).json({ error: 'Nomor tujuan (to) dan pesan (message) wajib diisi.' });
      }
      const result = await whatsappBot.sendAndLog({
        to,
        message,
        senderName,
        senderClass,
        recipientName
      });
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Gagal mengirim pesan WhatsApp' });
    }
  });

  router.post('/api/whatsapp-cloud/send', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const origin = req.get('origin');
      if (!origin || new URL(origin).hostname !== req.hostname) {
        return res.status(403).json({ error: 'Permintaan lintas situs tidak diizinkan.' });
      }
    } catch {
      return res.status(403).json({ error: 'Origin permintaan tidak valid.' });
    }

    const { to, message, recipientName, recipientConsent } = req.body || {};
    const digits = typeof to === 'string' ? to.replace(/\D/g, '') : '';
    const recipient = digits.startsWith('0')
      ? `62${digits.slice(1)}`
      : digits.startsWith('62')
        ? digits
        : '';
    const name = typeof recipientName === 'string' ? recipientName.trim() : '';
    const text = typeof message === 'string' ? message.trim() : '';

    if (!/^62\d{8,13}$/.test(recipient)) {
      return res.status(400).json({ error: 'Nomor WhatsApp tidak valid.' });
    }
    if (!name || name.length > 100 || !text || text.length > 1024) {
      return res.status(400).json({ error: 'Nama penerima atau pesan tidak valid.' });
    }
    if (recipientConsent !== true) {
      return res.status(400).json({ error: 'Persetujuan penerima wajib dikonfirmasi sebelum mengirim.' });
    }

    const accessToken = env.WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = env.WHATSAPP_PHONE_NUMBER_ID;
    const apiVersion = env.WHATSAPP_GRAPH_API_VERSION;
    const templateName = env.WHATSAPP_DIRECT_TEMPLATE_NAME || 'mpl_direct_notification';
    const templateLanguage = env.WHATSAPP_DIRECT_TEMPLATE_LANGUAGE || 'id';
    if (!accessToken || !phoneNumberId || !/^v\d+\.\d+$/.test(apiVersion || '')) {
      return res.status(503).json({
        error: 'WhatsApp Cloud API belum dikonfigurasi di server.'
      });
    }
    if (!/^[a-z0-9_]+$/.test(templateName) || !/^[a-z]{2}(?:_[A-Z]{2})?$/.test(templateLanguage)) {
      return res.status(500).json({ error: 'Konfigurasi template WhatsApp Cloud API tidak valid.' });
    }

    const now = Date.now();
    for (const [phone, timestamps] of recentCloudRecipients) {
      const recentAttempts = timestamps.filter((timestamp) => now - timestamp < 60 * 60 * 1000);
      if (recentAttempts.length === 0) recentCloudRecipients.delete(phone);
      else recentCloudRecipients.set(phone, recentAttempts);
    }
    const attempts = recentCloudRecipients.get(recipient) || [];
    if (attempts.length >= 5) {
      return res.status(429).json({
        error: 'Batas pengiriman Cloud API ke nomor ini tercapai. Coba lagi nanti.'
      });
    }
    recentCloudRecipients.set(recipient, [...attempts, now]);

    const templateMessage = `Halo ${name}, ${text}`;
    try {
      const graphResponse = await fetch(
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
              name: templateName,
              language: { code: templateLanguage },
              components: [{
                type: 'body',
                parameters: [
                  { type: 'text', text: name },
                  { type: 'text', text }
                ]
              }]
            }
          }),
          signal: AbortSignal.timeout(10000)
        }
      );
      const graphData = await graphResponse.json().catch(() => ({}));
      if (!graphResponse.ok) {
        const providerError = graphData?.error?.message;
        const errorMessage = typeof providerError === 'string'
          ? providerError.slice(0, 300)
          : 'Meta menolak pesan. Periksa template dan konfigurasi Cloud API.';
        await logWaNotif({
          recipientPhone: recipient,
          recipientName: name,
          message: templateMessage,
          senderName: 'MPL S18',
          channel: 'WHATSAPP',
          status: 'FAILED',
          via: 'cloud-api'
        });
        return res.status(502).json({ error: errorMessage });
      }

      const messageId = graphData?.messages?.[0]?.id || null;
      await logWaNotif({
        recipientPhone: recipient,
        recipientName: name,
        message: templateMessage,
        senderName: 'MPL S18',
        channel: 'WHATSAPP',
        status: 'SENT',
        via: 'cloud-api',
        messageId
      });
      return res.json({ success: true, via: 'cloud-api', messageId });
    } catch (error) {
      console.error('[WhatsApp Cloud API] Gagal mengirim pesan:', error);
      return res.status(502).json({
        error: error instanceof Error ? error.message : 'Gagal mengirim pesan melalui WhatsApp Cloud API.'
      });
    }
  });

  router.post('/api/whatsapp-bot/restart', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      await whatsappBot.restart();
      res.json({ message: 'WhatsApp Bot dimulai ulang.', ...whatsappBot.getStatus() });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Gagal memulai ulang WhatsApp Bot' });
    }
  });

  router.post('/api/whatsapp-bot/logout', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      await whatsappBot.logout();
      res.json({ message: 'Sesi WhatsApp berhasil diputuskan.' });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Gagal memutuskan sesi' });
    }
  });

  // ─────────────────────────────────────────────────────────────
  // ENDPOINT: Riwayat notifikasi WA dari database
  // GET /api/whatsapp-bot/notif-history?phone=628xx&status=SENT&limit=50&offset=0
  // ─────────────────────────────────────────────────────────────
  router.get('/api/whatsapp-bot/notif-history', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const phone  = typeof req.query.phone  === 'string' ? req.query.phone  : undefined;
      const status = typeof req.query.status === 'string' ? req.query.status : undefined;
      const limit  = Math.min(Number(req.query.limit  || 50), 200);
      const offset = Number(req.query.offset || 0);

      const rows = await getWaNotifHistory({ phone, status, limit, offset });
      res.json({ success: true, data: rows, count: rows.length });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Gagal mengambil riwayat notifikasi' });
    }
  });

  // ENDPOINT: Statistik notifikasi WA
  // GET /api/whatsapp-bot/notif-stats
  router.get('/api/whatsapp-bot/notif-stats', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const stats = await getWaNotifStats();
      res.json({ success: true, data: stats });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Gagal mengambil statistik' });
    }
  });

  // ENDPOINT: Kirim WA manual + catat ke DB sekaligus
  // POST /api/whatsapp-bot/send-and-log
  router.post('/api/whatsapp-bot/send-and-log', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const { to, message, senderName, senderClass, recipientName, bookingCode, matchId } = req.body || {};
      if (!to || !message) {
        return res.status(400).json({ error: 'Nomor tujuan (to) dan pesan (message) wajib diisi.' });
      }
      const result = await whatsappBot.sendAndLog({ to, message, senderName, senderClass, recipientName, bookingCode, matchId });
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Gagal mengirim dan mencatat pesan' });
    }
  });

  return router;
}
