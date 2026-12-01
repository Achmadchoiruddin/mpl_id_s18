import { Client, LocalAuth } from 'whatsapp-web.js';
import * as path from 'path';
import * as os from 'os';

let client: Client | null = null;
/**
 * Create a fresh WhatsApp client.
 * Uses a unique temporary userDataDir so that multiple restarts don't clash with an already‑running Chrome instance.
 */
export async function initWaClient(): Promise<Client> {
  // If a client already exists, just return it – callers can decide to close first.
  if (client) return client;

  // Generate a unique folder for the Chrome profile.
  const uniqueDir = path.join(os.tmpdir(), `wa-session-${Date.now()}`);

  client = new Client({
    authStrategy: new LocalAuth({
      // Store session data inside the unique folder; keep it separate from the project .wwebjs_auth.
      dataPath: uniqueDir,
    }),
    puppeteer: {
      headless: true,
      // Prevent Chrome from trying to reuse an existing profile that might be locked.
      userDataDir: uniqueDir,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    },
  });

  client.on('ready', () => console.log('✅ WhatsApp bot ready'));
  
  client.on('auth_failure', (msg) => console.error('⚠️ Auth failure:', msg));
  client.on('disconnected', () => console.warn('❌ WhatsApp bot disconnected'));

  client.initialize();
  return client;
}

/** Return the current client (might be null if not started). */
export function getWaClient(): Client | null {
  return client;
}

/** Gracefully close the existing client, freeing the Chrome process and the userDataDir. */
export async function closeWaClient(): Promise<void> {
  if (client) {
    try {
      await client.destroy(); // stops the puppeteer browser
    } catch (e) {
      console.error('Error destroying WhatsApp client:', e);
    }
    client = null;
  }
}
