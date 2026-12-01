// autoMessage.js – Sends a predefined WhatsApp message when the server starts
import { whatsappBot } from './server/whatsappBot.js';

// Aktifkan hanya melalui .env dengan AUTO_WA_TO dan AUTO_WA_TEXT.
const AUTO_SEND_TO = process.env.AUTO_WA_TO;
const AUTO_SEND_TEXT = process.env.AUTO_WA_TEXT;

export async function sendAutoMessage() {
  if (!AUTO_SEND_TO || !AUTO_SEND_TEXT) {
    console.warn('[AutoMessage] AUTO_WA_TO atau AUTO_WA_TEXT belum dikonfigurasi.');
    return;
  }
  try {
    // Wait until the bot client is connected
    await whatsappBot.waitUntilConnected();
    const result = await whatsappBot.sendMessage(AUTO_SEND_TO, AUTO_SEND_TEXT);
    console.log('[AutoMessage] Sent:', result);
  } catch (err) {
    console.error('[AutoMessage] Failed to send message:', err);
  }
}

// Fire on module load (after bot init runs)
sendAutoMessage();
