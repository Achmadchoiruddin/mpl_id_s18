import dotenv from 'dotenv';
import express from 'express';
import { createWhatsAppNotificationMiddleware } from './server/whatsappNotifications.js';
import { createWhatsAppBotRouter, whatsappBot } from './server/whatsappBot.js';
import { createTelegramNotificationMiddleware } from './server/telegramNotifications.js';
import { createOtpOrderRouter } from './server/otpOrderRouter.js';


dotenv.config({ path: ['.env.local', '.env'] });

const app = express();
const port = Number(process.env.PORT || 3001);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid TCP port.');
}

app.use((request, response, next) => {
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  response.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  if (request.method === 'OPTIONS') {
    response.status(204).end();
    return;
  }
  next();
});
app.use(createWhatsAppBotRouter(process.env));
app.use(createWhatsAppNotificationMiddleware(process.env));
app.use(createTelegramNotificationMiddleware(process.env));
app.use(createOtpOrderRouter());

if (process.env.MPL_DEV_API_PORT) {
  app.get('/', (_request, response) => {
    const webPort = Number(process.env.MPL_DEV_WEB_PORT || 3000);
    response.redirect(`http://localhost:${webPort}/`);
  });
}
// Dashboard API key endpoint – returns the configured API key (protected by simple token)
app.get('/api/dashboard/key', (req, res) => {
  // Simple protection: require header X-Admin-Token matching env.DASHBOARD_ADMIN_TOKEN
  const adminToken = req.headers['x-admin-token'];
  const expected = process.env.DASHBOARD_ADMIN_TOKEN;
  if (!expected || adminToken !== expected) {
    return res.status(403).json({ error: 'Unauthorized' });
  }
  const apiKey = process.env.DASHBOARD_API_KEY || '';
  res.setHeader('Cache-Control', 'no-store');
  res.json({ apiKey });
});



const server = app.listen(port, '0.0.0.0', () => {
  console.log(`[WhatsApp API] Listening on port ${port}.`);
  whatsappBot.init().catch((error) => {
    console.error('[WhatsApp Bot] Auto-init error:', error);
  });
  if (process.env.AUTO_WA_TO && process.env.AUTO_WA_TEXT) {
    import('./autoMessage.js').catch((error) => {
      console.error('[AutoMessage] Gagal memuat pengirim pesan otomatis:', error);
    });
  }
});

let isShuttingDown = false;
const shutdown = async (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`${signal} received. Closing WhatsApp bot and API server...`);
  try {
    await whatsappBot.stop();
  } catch (error) {
    console.error('[WhatsApp Bot] Failed to stop cleanly:', error);
  }
  server.close(() => process.exit(0));
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('message', (message) => {
  if (message === 'shutdown') shutdown('shutdown');
});
