<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/e362bdbe-74e5-42be-81ba-af38c6013a71

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

Uploaded team logos are saved by the development server in `.mpl-data/team-logos.json`, so they persist across restarts and port changes as long as the same project folder is used. If a logo was uploaded before this server-side storage was added, upload it once more to save it to the project database.

The development server uses port `3000` and will stop with an error if that port is already in use instead of switching to another port.

## Ticket payment status

New ticket orders start as `Menunggu Pembayaran` and cannot pass the gate scanner. The admin ticket dashboard shows a pending-payment count and lets an operator mark an order paid only after checking the payment in the external channel, or cancel the order. The displayed app does not yet create payment links or verify transactions automatically; configure a payment gateway before accepting online payments.

The ticket form also collects the buyer's contact/phone number separately from WhatsApp, and supports up to 19 additional contact numbers (20 total). All numbers are saved with the order, shown in the ticket dashboard, and included in the Telegram admin notification.

## WhatsApp ticket confirmations

Ticket confirmation messages are sent using the WhatsApp Business Cloud API. Configure these server-side environment variables (for local development, use `.env.local`):

- `WHATSAPP_ACCESS_TOKEN`: a server-side access token with WhatsApp messaging permission.
- `WHATSAPP_PHONE_NUMBER_ID`: the sending WhatsApp Business phone number ID.
- `WHATSAPP_GRAPH_API_VERSION`: a supported Graph API version, such as `v22.0`.
- `WHATSAPP_TEMPLATE_NAME`: an approved template name; defaults to `mpl_ticket_confirmation`.
- `WHATSAPP_TEMPLATE_LANGUAGE`: the approved template language code; defaults to `id`.

Create and get approval for a utility template whose body has these five placeholders in order:

1. Recipient name
2. Match title
3. Booking code
4. Seat numbers
5. Total price

For example: `Halo {{1}}, pemesanan tiket MPL berhasil! Pertandingan: {{2}}. Kode booking: {{3}}. Kursi: {{4}}. Total: {{5}}.`

The booking form asks the buyer to consent before sending. The WhatsApp token stays on the server and must never be exposed in a `VITE_` variable. For production, build the frontend and run the included API server with `npm run build` followed by `npm start`; set the `PORT` environment variable if the hosting platform requires a specific port.

The QR notification modal supports an auto-reply flow using the regular WhatsApp account linked to `whatsapp-web.js`; it does not require a WhatsApp Business account, Cloud API credentials, or a public webhook. Optional server-side settings in `.env.local`:

```dotenv
AUTO_WA_REPLY_TRIGGER="INFO MPL"
WHATSAPP_AUTO_REPLY_TEXT="Terima kasih telah menghubungi MPL ID. Pesan Anda sudah kami terima."
```

The QR opens a chat to the linked regular WhatsApp number with the trigger prefilled. The user must press **Send** once; the bot replies only when it receives that exact trigger (case-insensitive). Scan the bot's linked-device QR first and wait for status **CONNECTED**. This uses the unofficial `whatsapp-web.js` client and may be less reliable than Meta's official Cloud API.

## Telegram admin notifications

The admin can receive a Telegram message when a new ticket order is created. The message includes the booking code, buyer contact, match, seats, and total; the order is explicitly marked as awaiting payment.

1. Create a Telegram bot with `@BotFather` and copy its bot token.
2. Put the token in `.env.local` (never use a `VITE_` prefix):

   ```dotenv
   TELEGRAM_BOT_TOKEN="YOUR_TELEGRAM_BOT_TOKEN"
   ```

3. Open the bot in Telegram and press **Start**. The server detects and saves the private chat ID automatically. For a group destination, add the bot to the group and set `TELEGRAM_CHAT_ID` manually.
4. Restart the development server (`npm run dev`) or production server (`npm start`) after changing the bot token.

The token remains server-side. The booking screen reports delivery status and allows a retry if Telegram is unavailable. The admin ticket dashboard also has a **Kirim Notifikasi** action for each order awaiting payment; it sends the order and all saved contact numbers to the configured admin chat. New-order alerts do not confirm payment; the admin must still verify payment manually in the ticket dashboard.

Telegram delivery attempts (automatic sends and admin retries) are recorded in the admin dashboard's **Notifikasi** tab. History is stored in the current browser's local storage and capped at the latest 500 entries.

If automatic Telegram delivery is not configured, use **Bagikan Manual** in the ticket dashboard or copy the order message from the booking screen and send it in Telegram yourself. Automatic bot delivery requires `TELEGRAM_BOT_TOKEN` and a destination chat; for private chats, the chat ID is saved after the bot receives `/start`.

## Direct WhatsApp and Telegram notifications

The notification forms can send to WhatsApp, Telegram, or both. To send WhatsApp messages from the server in the background without scanning a WhatsApp Web QR code, configure the Fonnte token in `.env.local`:

```dotenv
FONNTE_TOKEN="YOUR_NEW_FONNTE_TOKEN"
```

Keep this token server-side; never put it in frontend code or a `VITE_` variable. Restart the server after changing it. When configured, a single click on **Kirim** sends the entered message to the selected recipient through Fonnte and records the result. If Fonnte is not configured, the server uses the linked WhatsApp bot and may wait up to 45 seconds for it to become ready; scan its QR code and wait for status **CONNECTED**. If neither server delivery route is available, the form can fall back to a prefilled WhatsApp Web link, where the sender must press **Send**. Telegram messages are delivered to the configured Telegram chat, not to the phone number entered in the form. For a private Telegram chat, open the bot and press **Start** once; the server saves its chat ID automatically. Failed direct deliveries are recorded as failed.

Only send messages to recipients who have agreed to receive them, and use the send button for each intended message.

## Telegram status check

The notification form checks `GET /api/telegram-notifications/status` periodically. It verifies both the bot token with Telegram's `getMe` method and the chat ID with `getChat`. It reports not configured, invalid bot token, or inaccessible chat ID directly in the form. Start the private chat with the bot and send `/start` before testing it.
