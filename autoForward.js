// autoForward.js – Forward a Telegram notification to WhatsApp automatically
import { whatsappBot } from './server/whatsappBot.js';

/**
 * Send the same notification text to a WhatsApp number.
 * @param {object} payload - Original request payload (contains recipientPhone).
 * @param {string} text - Message body that was sent to Telegram.
 */
export async function forwardToWhatsApp(payload, text) {
  try {
    // Ensure WA client is ready
    await whatsappBot.waitUntilConnected();
    const rawTo = payload.recipientPhone || payload.buyerPhone || '';
    if (!rawTo) {
      console.warn('[AutoForward] No phone number in payload to forward to WhatsApp');
      return;
    }
    const result = await whatsappBot.sendMessage(rawTo, text);
    console.log('[AutoForward] Sent WA message:', result);
  } catch (err) {
    console.error('[AutoForward] Failed to forward to WhatsApp:', err);
  }
}
