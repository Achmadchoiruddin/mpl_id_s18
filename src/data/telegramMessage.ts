import { TicketOrder } from './adminTypes';

export const formatTicketTelegramMessage = (order: TicketOrder): string => {
  const contacts = order.contactPhones?.length
    ? order.contactPhones
    : [order.buyerPhone || order.whatsapp];

  return [
    'Pesanan tiket baru - menunggu pembayaran',
    `Kode booking: ${order.bookingCode}`,
    'Pengirim: Yaudin',
    'Identitas kelas: 7A-SEN',
    'No. HP: 081213986335',
    `Nama: ${order.buyerName}`,
    'Kontak pembeli:',
    ...contacts.map((phone, index) => `${index + 1}. ${phone}`),
    `WhatsApp: ${order.whatsapp}`,
    `Pertandingan: ${order.matchTitle}`,
    `Kursi: ${order.seats.join(', ')}`,
    `Total: Rp ${order.totalPrice.toLocaleString('id-ID')}`,
    '',
    'Mohon verifikasi pembayaran secara manual.'
  ].join('\n');
};

export const createTelegramShareUrl = (message: string): string => {
  const shareUrl = new URL('https://t.me/share/url');
  shareUrl.searchParams.set('url', window.location.origin);
  shareUrl.searchParams.set('text', message);
  return shareUrl.toString();
};

export const copyTextToClipboard = async (text: string): Promise<void> => {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Try the selection-based fallback for browsers that restrict clipboard access.
    }
  }

  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.setAttribute('readonly', '');
  textArea.style.position = 'fixed';
  textArea.style.opacity = '0';
  document.body.appendChild(textArea);
  textArea.select();

  try {
    if (!document.execCommand('copy')) {
      throw new Error('Clipboard tidak tersedia. Salin pesan secara manual.');
    }
  } finally {
    textArea.remove();
  }
};
