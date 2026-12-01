import React, { useState } from 'react';
import { Match, Team, TICKET_TIERS } from '../data/mplData';
import { NotificationHistoryEntry, TicketOrder } from '../data/adminTypes';
import { copyTextToClipboard, createTelegramShareUrl, formatTicketTelegramMessage } from '../data/telegramMessage';
import { X, Ticket, MapPin, Calendar, Clock, CreditCard, Sparkles, Download, QrCode, MessageCircle, Loader2, Send, Plus, Trash2 } from 'lucide-react';
import { TeamLogoAsset } from './TeamLogo';

interface TicketBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  matches: Match[];
  teams: Record<string, Team>;
  initialMatchId?: string;
  onTicketBooked?: (order: TicketOrder) => void;
  onNotificationLogged?: (entry: Omit<NotificationHistoryEntry, 'id' | 'createdAt'>) => void;
}

export const TicketBookingModal: React.FC<TicketBookingModalProps> = ({
  isOpen,
  onClose,
  matches,
  teams,
  initialMatchId,
  onTicketBooked,
  onNotificationLogged
}) => {
  // Available matches for booking
  const bookableMatches = matches.filter((m) => m.status === 'UPCOMING' || m.status === 'LIVE');

  const [selectedMatchId, setSelectedMatchId] = useState<string>(
    initialMatchId || (bookableMatches[0]?.id || matches[0]?.id || '')
  );
  const [selectedTier, setSelectedTier] = useState<string>('regular');
  const [selectedSeats, setSelectedSeats] = useState<string[]>(['C-04']);
  const [name, setName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [additionalContactPhones, setAdditionalContactPhones] = useState<string[]>([]);
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [favoriteTeam, setFavoriteTeam] = useState('rrq');
  const [step, setStep] = useState<'SELECT' | 'SEATS' | 'CHECKOUT' | 'SUCCESS'>('SELECT');
  const [bookingCode, setBookingCode] = useState('');
  const [whatsappConsent, setWhatsappConsent] = useState(false);
  const [whatsappStatus, setWhatsappStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const [whatsappError, setWhatsappError] = useState('');
  const [telegramStatus, setTelegramStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const [telegramError, setTelegramError] = useState('');
  const [telegramCopyStatus, setTelegramCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [currentOrder, setCurrentOrder] = useState<TicketOrder | null>(null);

  if (!isOpen) return null;

  const currentMatch = matches.find((m) => m.id === selectedMatchId) || matches[0];
  const teamA = currentMatch ? teams[currentMatch.teamAId] : null;
  const teamB = currentMatch ? teams[currentMatch.teamBId] : null;

  const tierInfo = TICKET_TIERS.find((t) => t.id === selectedTier) || TICKET_TIERS[0];
  const totalPrice = tierInfo.price * Math.max(selectedSeats.length, 1);
  const whatsappRecipient = whatsapp.replace(/\D/g, '').replace(/^0/, '62');
  const whatsappMessage = currentOrder
    ? `Halo ${currentOrder.buyerName}, konfirmasi pemesanan tiket MPL Anda:\nPertandingan: ${currentOrder.matchTitle}\nKode booking: ${currentOrder.bookingCode}\nKursi: ${currentOrder.seats.join(', ')}\nTotal: Rp ${currentOrder.totalPrice.toLocaleString('id-ID')}`
    : '';
  const telegramMessage = currentOrder ? formatTicketTelegramMessage(currentOrder) : '';
  const whatsappLink = /^62\d{8,13}$/.test(whatsappRecipient)
    ? `https://wa.me/${whatsappRecipient}?text=${encodeURIComponent(whatsappMessage)}`
    : null;
  const telegramShareLink = currentOrder
    ? createTelegramShareUrl(telegramMessage)
    : null;

  // Seat map generator (Rows A & B = VIP, Rows C & D = Regular)
  const rows = [
    { rowId: 'A', name: 'Baris A (Mythic VIP)', isVip: true, seats: 8 },
    { rowId: 'B', name: 'Baris B (Mythic VIP)', isVip: true, seats: 8 },
    { rowId: 'C', name: 'Baris C (Tribun Regular)', isVip: false, seats: 10 },
    { rowId: 'D', name: 'Baris D (Tribun Regular)', isVip: false, seats: 10 }
  ];

  const occupiedSeats = ['A-02', 'A-03', 'B-01', 'C-02', 'C-03', 'D-05', 'D-06'];

  const toggleSeat = (seatId: string, isVipSeat: boolean) => {
    if (occupiedSeats.includes(seatId)) return;
    if (isVipSeat && selectedTier !== 'vip') {
      setSelectedTier('vip');
    } else if (!isVipSeat && selectedTier === 'vip') {
      setSelectedTier('regular');
    }

    if (selectedSeats.includes(seatId)) {
      if (selectedSeats.length > 1) {
        setSelectedSeats(selectedSeats.filter((s) => s !== seatId));
      }
    } else {
      if (selectedSeats.length >= 4) {
        alert('Maksimal pembelian 4 tiket per transaksi.');
        return;
      }
      setSelectedSeats([...selectedSeats, seatId]);
    }
  };

  const sendWhatsAppNotification = async (order: TicketOrder) => {
    setWhatsappStatus('sending');
    setWhatsappError('');

    try {
      const response = await fetch('/api/whatsapp-notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          whatsapp: order.whatsapp,
          buyerName: order.buyerName,
          matchTitle: order.matchTitle,
          bookingCode: order.bookingCode,
          seats: order.seats,
          totalPrice: order.totalPrice,
          whatsappConsent: true
        })
      });
      const result = await response.json() as { success?: unknown; error?: unknown };
      if (!response.ok || result.success !== true) {
        throw new Error(typeof result.error === 'string'
          ? result.error
          : 'Notifikasi WhatsApp gagal dikirim. Silakan coba lagi.');
      }

      setWhatsappStatus('sent');
    } catch (error) {
      console.error('Failed to send ticket confirmation through WhatsApp:', error);
      setWhatsappStatus('failed');
      setWhatsappError(error instanceof Error
        ? error.message
        : 'Tidak dapat mengirim notifikasi WhatsApp saat ini.');
    }
  };

  const sendTelegramNotification = async (order: TicketOrder) => {
    setTelegramStatus('sending');
    setTelegramError('');

    try {
      const response = await fetch('/api/telegram-notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          bookingCode: order.bookingCode,
          buyerName: order.buyerName,
          buyerPhone: order.buyerPhone || order.whatsapp,
          contactPhones: order.contactPhones || [order.buyerPhone || order.whatsapp],
          whatsapp: order.whatsapp,
          matchTitle: order.matchTitle,
          seats: order.seats,
          totalPrice: order.totalPrice
        })
      });
      const result = await response.json() as { success?: unknown; error?: unknown };
      if (!response.ok || result.success !== true) {
        throw new Error(typeof result.error === 'string'
          ? result.error
          : 'Notifikasi Telegram admin gagal dikirim.');
      }

      setTelegramStatus('sent');
      onNotificationLogged?.({
        channel: 'TELEGRAM',
        orderId: order.id,
        bookingCode: order.bookingCode,
        status: 'SENT',
        message: 'Notifikasi pesanan berhasil dikirim ke Telegram admin.'
      });
    } catch (error) {
      console.error('Failed to send admin ticket notification through Telegram:', error);
      const message = error instanceof Error
        ? error.message
        : 'Tidak dapat mengirim notifikasi Telegram saat ini.';
      setTelegramStatus('failed');
      setTelegramError(message);
      onNotificationLogged?.({
        channel: 'TELEGRAM',
        orderId: order.id,
        bookingCode: order.bookingCode,
        status: 'FAILED',
        message
      });
    }
  };

  const copyTelegramMessage = async () => {
    try {
      await copyTextToClipboard(telegramMessage);
      setTelegramCopyStatus('copied');
    } catch (error) {
      console.error('Failed to copy Telegram notification:', error);
      setTelegramCopyStatus('failed');
    }
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !buyerPhone || !email || !whatsapp) {
      alert('Mohon lengkapi nama, nomor HP, email, dan nomor WhatsApp.');
      return;
    }
    if (!/^[+\d][\d\s()-]{7,20}$/.test(buyerPhone.trim())) {
      alert('Mohon masukkan nomor HP pembeli yang valid.');
      return;
    }
    const additionalPhones = additionalContactPhones.map((phone) => phone.trim());
    if (additionalPhones.some((phone) => !/^[+\d][\d\s()-]{7,20}$/.test(phone))) {
      alert('Periksa kembali nomor HP tambahan. Setiap kolom yang ditambahkan harus berisi nomor yang valid.');
      return;
    }
    if (!whatsappConsent) {
      alert('Mohon setujui pengiriman konfirmasi melalui WhatsApp.');
      return;
    }
    const randomCode = 'MPL18-' + Math.floor(100000 + Math.random() * 900000);
    setBookingCode(randomCode);

    if (currentMatch && teamA && teamB) {
      const newOrder: TicketOrder = {
        id: 'ord-' + Date.now(),
        bookingCode: randomCode,
        matchId: currentMatch.id,
        matchTitle: `${teamA.shortName} vs ${teamB.shortName} (Week ${currentMatch.week})`,
        buyerName: name,
        buyerPhone: buyerPhone.trim(),
        contactPhones: [buyerPhone.trim(), ...additionalPhones],
        email,
        whatsapp,
        seats: [...selectedSeats],
        tierName: tierInfo.name,
        totalPrice,
        status: 'PENDING_PAYMENT',
        createdAt: 'Baru Saja'
      };
      onTicketBooked?.(newOrder);
      setCurrentOrder(newOrder);
      setWhatsappStatus('sending');
      setTelegramStatus('sending');
      setStep('SUCCESS');
      void sendWhatsAppNotification(newOrder);
      void sendTelegramNotification(newOrder);
      return;
    }

    setStep('SUCCESS');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#101624] border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col justify-between">
        
        {/* Modal Header */}
        <div className="sticky top-0 bg-[#101624]/95 backdrop-blur-md p-5 border-b border-slate-800 flex items-center justify-between z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Ticket className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display font-extrabold text-lg text-white">
                Beli Tiket MPL Arena XO Hall
              </h3>
              <p className="text-xs text-slate-400">
                Tiket resmi pertandingan langsung MPL Indonesia Season 18
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          
          {step !== 'SUCCESS' && (
            <>
              {/* Stepper Tabs */}
              <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setStep('SELECT')}
                  className={`flex-1 py-1.5 rounded-lg text-center transition-colors cursor-pointer ${
                    step === 'SELECT' ? 'bg-amber-500 text-black font-bold' : 'text-slate-400'
                  }`}
                >
                  1. Pilih Match & Tier
                </button>
                <button
                  type="button"
                  onClick={() => setStep('SEATS')}
                  className={`flex-1 py-1.5 rounded-lg text-center transition-colors cursor-pointer ${
                    step === 'SEATS' ? 'bg-amber-500 text-black font-bold' : 'text-slate-400'
                  }`}
                >
                  2. Pilih Kursi Arena
                </button>
                <button
                  type="button"
                  onClick={() => setStep('CHECKOUT')}
                  className={`flex-1 py-1.5 rounded-lg text-center transition-colors cursor-pointer ${
                    step === 'CHECKOUT' ? 'bg-amber-500 text-black font-bold' : 'text-slate-400'
                  }`}
                >
                  3. Data Pemesan
                </button>
              </div>

              {/* Match Selected Summary Banner */}
              {currentMatch && teamA && teamB && (
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 inline-flex items-center justify-center text-2xl">
                      <TeamLogoAsset logo={teamA.logo} alt={`Logo ${teamA.name}`} className="w-full h-full" />
                    </span>
                    <span className="font-display font-bold text-white text-sm">{teamA.shortName}</span>
                    <span className="text-xs font-bold text-slate-500 uppercase">VS</span>
                    <span className="font-display font-bold text-white text-sm">{teamB.shortName}</span>
                    <span className="w-8 h-8 inline-flex items-center justify-center text-2xl">
                      <TeamLogoAsset logo={teamB.logo} alt={`Logo ${teamB.name}`} className="w-full h-full" />
                    </span>
                  </div>

                  <div className="text-right text-xs text-slate-400">
                    <p className="font-semibold text-amber-400">Week {currentMatch.week} · Day {currentMatch.day}</p>
                    <p>{currentMatch.date}, {currentMatch.time}</p>
                  </div>
                </div>
              )}
            </>
          )}

          {/* STEP 1: Select Match & Tier */}
          {step === 'SELECT' && (
            <div className="space-y-5">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Pilih Pertandingan:
                </label>
                <select
                  value={selectedMatchId}
                  onChange={(e) => setSelectedMatchId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl p-3 text-sm focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  {matches.map((m) => {
                    const tA = teams[m.teamAId];
                    const tB = teams[m.teamBId];
                    return (
                      <option key={m.id} value={m.id}>
                        Week {m.week} · {tA?.shortName} vs {tB?.shortName} ({m.date} - {m.time})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Pilih Kategori Tiket:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {TICKET_TIERS.map((tier) => {
                    const isSelected = selectedTier === tier.id;
                    return (
                      <div
                        key={tier.id}
                        onClick={() => setSelectedTier(tier.id)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500/10 border-amber-500 ring-1 ring-amber-500/50'
                            : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-display font-bold text-base text-white">{tier.name}</h4>
                          <span className="font-mono-nums font-bold text-amber-400 text-sm">
                            Rp {tier.price.toLocaleString('id-ID')}
                          </span>
                        </div>
                        <ul className="text-xs text-slate-400 space-y-1 mb-3">
                          {tier.benefits.map((b, i) => (
                            <li key={i} className="flex items-center gap-1.5">
                              <span className="text-amber-500">✓</span> {b}
                            </li>
                          ))}
                        </ul>
                        <span className="text-[11px] font-semibold text-slate-500 block">
                          {tier.quotaNotice}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep('SEATS')}
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wide rounded-xl shadow-md transition-colors cursor-pointer"
                >
                  Lanjut: Pilih Kursi →
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Interactive Arena Seat Map */}
          {step === 'SEATS' && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Denah Panggung MPL Arena (Stage Front)
                </p>
                <p className="text-xs text-slate-500">
                  Klik kursi untuk memilih. Maksimal 4 kursi per pemesanan.
                </p>
              </div>

              {/* Stage Visual */}
              <div className="w-full bg-gradient-to-r from-red-950 via-amber-950 to-red-950 border border-amber-500/40 rounded-xl py-2.5 text-center shadow-lg">
                <span className="font-display font-bold text-xs uppercase tracking-widest text-amber-300">
                  ★ PANGGUNG UTAMA / STAGE PLAYERS ★
                </span>
              </div>

              {/* Seat Matrix */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-4">
                {rows.map((row) => (
                  <div key={row.rowId} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{row.name}</span>
                      <span className="text-[10px] uppercase font-bold text-amber-500/80">
                        {row.isVip ? 'Mythic Tier' : 'Regular Tier'}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {Array.from({ length: row.seats }).map((_, seatIdx) => {
                        const seatNum = seatIdx + 1;
                        const seatCode = `${row.rowId}-${seatNum < 10 ? '0' + seatNum : seatNum}`;
                        const isOccupied = occupiedSeats.includes(seatCode);
                        const isSelected = selectedSeats.includes(seatCode);

                        return (
                          <button
                            key={seatCode}
                            type="button"
                            onClick={() => toggleSeat(seatCode, row.isVip)}
                            disabled={isOccupied}
                            className={`w-9 h-9 rounded-lg font-mono-nums text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center ${
                              isOccupied
                                ? 'bg-slate-800 text-slate-600 border border-slate-800 cursor-not-allowed line-through'
                                : isSelected
                                ? 'bg-amber-500 text-black shadow-md shadow-amber-500/40 ring-2 ring-white scale-105'
                                : row.isVip
                                ? 'bg-amber-950/40 border border-amber-600/40 text-amber-300 hover:border-amber-400'
                                : 'bg-slate-800 border border-slate-700 text-slate-200 hover:border-slate-500'
                            }`}
                            title={`Kursi ${seatCode}`}
                          >
                            {seatCode}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* Seat Map Legend */}
                <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded bg-amber-500" />
                    <span>Terpilih</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded bg-amber-950 border border-amber-500/60" />
                    <span>VIP Available</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded bg-slate-800 border border-slate-700" />
                    <span>Regular Available</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded bg-slate-800 text-slate-600" />
                    <span>Terisi</span>
                  </div>
                </div>
              </div>

              {/* Selected Summary */}
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-400">Kursi Dipilih: </span>
                  <strong className="text-white font-mono-nums">{selectedSeats.join(', ') || '-'}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Subtotal: </span>
                  <strong className="text-amber-400 font-mono-nums text-sm">
                    Rp {totalPrice.toLocaleString('id-ID')}
                  </strong>
                </div>
              </div>

              <div className="pt-2 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setStep('SELECT')}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  ← Kembali
                </button>
                <button
                  type="button"
                  onClick={() => setStep('CHECKOUT')}
                  disabled={selectedSeats.length === 0}
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wide rounded-xl shadow-md transition-colors cursor-pointer disabled:opacity-50"
                >
                  Lanjut: Isi Data Pemesan →
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Form Data Pemesan & Checkout */}
          {step === 'CHECKOUT' && (
            <form onSubmit={handleConfirmBooking} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Nama Lengkap Sesuai KTP / Kartu Identitas: *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Budi Santoso"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Kontak / No. HP Pembeli: *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="081213986335"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/50 p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-slate-200">Daftar Kontak Tambahan</p>
                    <p className="text-[11px] text-slate-400">Opsional · Maksimal 20 nomor termasuk kontak utama. Ikut dikirim ke admin.</p>
                  </div>
                  <button
                    type="button"
                    disabled={additionalContactPhones.length >= 19}
                    onClick={() => setAdditionalContactPhones((phones) => [...phones, ''])}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Nomor
                  </button>
                </div>
                {additionalContactPhones.map((phone, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(event) => setAdditionalContactPhones((phones) =>
                        phones.map((currentPhone, phoneIndex) =>
                          phoneIndex === index ? event.target.value : currentPhone
                        )
                      )}
                      placeholder={`Nomor kontak ${index + 2}`}
                      className="min-w-0 flex-1 bg-slate-900 border border-slate-800 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => setAdditionalContactPhones((phones) =>
                        phones.filter((_, phoneIndex) => phoneIndex !== index)
                      )}
                      aria-label={`Hapus nomor kontak ${index + 2}`}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-950 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    Alamat Email (Pengiriman E-Ticket): *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    No. WhatsApp Aktif: *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="081234567890"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Tim yang Didukung:
                </label>
                <select
                  value={favoriteTeam}
                  onChange={(e) => setFavoriteTeam(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500"
                >
                  {Object.values(teams).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.tagline})
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs text-slate-300">
                <input
                  type="checkbox"
                  required
                  checked={whatsappConsent}
                  onChange={(e) => setWhatsappConsent(e.target.checked)}
                  className="mt-0.5 accent-emerald-500"
                />
                <span>Saya setuju menerima konfirmasi pemesanan tiket ini melalui WhatsApp ke nomor yang saya cantumkan.</span>
              </label>

              {/* Payment preview */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Informasi Pembayaran:
                </span>
                <p className="text-xs leading-relaxed text-amber-200">
                  Pembayaran online belum tersedia. Pesanan akan berstatus menunggu pembayaran. Hubungi admin untuk cara pembayaran dan verifikasi; tiket baru aktif setelah admin memastikan pembayaran diterima.
                </p>
              </div>

              {/* Price Breakdown */}
              <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800 text-xs space-y-1.5">
                <div className="flex justify-between text-slate-400">
                  <span>Kategori ({tierInfo.name}):</span>
                  <span className="font-mono-nums">Rp {tierInfo.price.toLocaleString('id-ID')} x {selectedSeats.length}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Biaya Layanan & Pajak Hiburan:</span>
                  <span className="font-mono-nums text-emerald-400">GRATIS</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-slate-800">
                  <span>Total Pembayaran:</span>
                  <span className="font-mono-nums text-amber-400 text-base">
                    Rp {totalPrice.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setStep('SEATS')}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  ← Ganti Kursi
                </button>
                <button
                  type="submit"
                  disabled={whatsappStatus === 'sending'}
                  className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-amber-500/25 transition-all cursor-pointer"
                >
                  Buat Pesanan & Kode Booking
                </button>
              </div>
            </form>
          )}

          {/* STEP 4: Success & E-Ticket Generator */}
          {step === 'SUCCESS' && (
            <div className="space-y-6 text-center py-2">
              <div className="w-14 h-14 mx-auto rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <Clock className="w-8 h-8" />
              </div>

              <div>
                <h3 className="font-display font-extrabold text-2xl text-white">
                  Pesanan Menunggu Pembayaran
                </h3>
                <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                  Kode booking sudah dibuat. Tiket belum lunas dan belum bisa digunakan untuk masuk. Pembayaran saat ini belum terhubung ke payment gateway; hubungi admin untuk verifikasi pembayaran.
                </p>
              </div>

              <div
                aria-live="polite"
                className={`mx-auto max-w-md rounded-xl border p-3 text-left ${
                  telegramStatus === 'failed'
                    ? 'border-rose-800 bg-rose-950/30'
                    : telegramStatus === 'sent'
                      ? 'border-emerald-800 bg-emerald-950/30'
                      : 'border-slate-700 bg-slate-900/70'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {telegramStatus === 'sending'
                    ? <Loader2 className="mt-0.5 h-4 w-4 animate-spin text-sky-400" />
                    : <Send className="mt-0.5 h-4 w-4 text-sky-400" />}
                  <div className="flex-1 text-xs">
                    <p className="font-bold text-white">
                      {telegramStatus === 'sent'
                        ? 'Admin sudah diberi notifikasi melalui Telegram.'
                        : telegramStatus === 'sending'
                          ? 'Mengirim notifikasi pesanan ke Telegram admin...'
                          : 'Notifikasi Telegram admin belum terkirim.'}
                    </p>
                    {telegramStatus === 'failed' && (
                      <>
                        <p className="mt-1 text-rose-200">{telegramError}</p>
                        {telegramError.includes('belum dikonfigurasi') && telegramShareLink ? (
                          <>
                            <p className="mt-1 text-slate-300">
                              Pengiriman otomatis belum aktif. Buka Telegram untuk memilih chat admin dan kirim pesan pesanan ini secara manual.
                            </p>
                            <a
                              href={telegramShareLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2 inline-flex items-center gap-2 rounded-lg bg-sky-700 px-3 py-2 font-bold text-white hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-300"
                            >
                              <Send className="h-4 w-4" />
                              Bagikan di Telegram
                            </a>
                            <button
                              type="button"
                              onClick={() => void copyTelegramMessage()}
                              className="mt-2 ml-2 inline-flex items-center gap-2 rounded-lg border border-sky-600 px-3 py-2 font-bold text-sky-200 hover:bg-sky-950 focus:outline-none focus:ring-2 focus:ring-sky-300"
                            >
                              {telegramCopyStatus === 'copied' ? 'Pesan Disalin' : 'Salin Pesan'}
                            </button>
                            {telegramCopyStatus === 'failed' && (
                              <p className="mt-1 text-amber-200">
                                Gagal menyalin pesan. Silakan coba tombol Bagikan di Telegram.
                              </p>
                            )}
                          </>
                        ) : currentOrder ? (
                          <button
                            type="button"
                            onClick={() => void sendTelegramNotification(currentOrder)}
                            className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-sky-700 px-3 py-2 font-bold text-white hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-300"
                          >
                            Coba Kirim Ulang Notifikasi Admin
                          </button>
                        ) : null}
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div
                aria-live="polite"
                className={`mx-auto max-w-md rounded-xl border p-3 text-left ${
                  whatsappStatus === 'failed'
                    ? 'border-rose-800 bg-rose-950/30'
                    : whatsappStatus === 'sent'
                      ? 'border-emerald-800 bg-emerald-950/30'
                      : 'border-slate-700 bg-slate-900/70'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {whatsappStatus === 'sending'
                    ? <Loader2 className="mt-0.5 h-4 w-4 animate-spin text-emerald-400" />
                    : <MessageCircle className="mt-0.5 h-4 w-4 text-emerald-400" />}
                  <div className="flex-1 text-xs">
                    <p className="font-bold text-white">
                      {whatsappStatus === 'sent'
                        ? 'Konfirmasi terkirim melalui WhatsApp.'
                        : whatsappStatus === 'sending'
                          ? 'Mengirim konfirmasi melalui WhatsApp...'
                          : 'Konfirmasi WhatsApp belum terkirim.'}
                    </p>
                    {whatsappStatus === 'failed' && (
                      <>
                        <p className="mt-1 text-rose-200">{whatsappError}</p>
                        {whatsappError.includes('belum dikonfigurasi') && (
                          <p className="mt-1 text-slate-300">
                            Pengiriman otomatis belum tersedia. Anda tetap bisa membuka WhatsApp dan mengirim konfirmasi secara manual.
                          </p>
                        )}
                        {whatsappLink ? (
                          <a
                            href={whatsappLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 font-bold text-white hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                          >
                            <MessageCircle className="h-4 w-4" />
                            Buka WhatsApp untuk Kirim
                          </a>
                        ) : (
                          <p className="mt-2 text-amber-200">
                            Nomor WhatsApp tidak valid. Tutup dan pesan ulang dengan nomor berawalan 08 atau 62.
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Generated Official E-Ticket Card */}
              <div className="bg-gradient-to-br from-[#171f2f] to-[#0e1420] border-2 border-amber-500/50 rounded-2xl p-6 text-left relative overflow-hidden shadow-2xl max-w-md mx-auto">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded bg-amber-500 text-black font-black text-xs flex items-center justify-center">M</span>
                    <div>
                      <span className="font-display font-black text-sm text-white tracking-wide block leading-none">MPL ID S18 PASS</span>
                      <span className="text-[9px] uppercase font-bold text-amber-400">Season 18 Official</span>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono-nums font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                    {bookingCode}
                  </span>
                </div>

                <div className="py-4 space-y-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Pertandingan</span>
                    <p className="font-display font-bold text-base text-white">
                      {teamA?.shortName} vs {teamB?.shortName}
                    </p>
                    <p className="text-xs text-amber-400">Week {currentMatch.week} · {currentMatch.time}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] uppercase text-slate-500 block">Atas Nama</span>
                      <strong className="text-slate-200">{name}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-500 block">Nomor Kursi</span>
                      <strong className="text-amber-400 font-mono-nums">{selectedSeats.join(', ')}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-500 block">Kategori</span>
                      <strong className="text-slate-200">{tierInfo.name}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-500 block">Gate Venue</span>
                      <strong className="text-slate-200">Gate A (Buka 14:00)</strong>
                    </div>
                  </div>
                </div>

                {/* Simulated Barcode */}
                <div className="pt-3 border-t border-dashed border-slate-700/80 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-400 text-xs">
                    <QrCode className="w-7 h-7 text-amber-400" />
                  <span className="text-[10px] font-mono-nums">RESERVASI · BELUM DIVERIFIKASI</span>
                  </div>
                <span className="text-xs font-bold text-amber-400">MENUNGGU PEMBAYARAN</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => alert(`Kode booking ${bookingCode} tersimpan. Tiket akan aktif setelah pembayaran diverifikasi admin.`)}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wide flex items-center gap-2 cursor-pointer shadow"
                >
                  <Download className="w-4 h-4" />
                  <span>Simpan Kode Booking</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs cursor-pointer"
                >
                  Selesai & Tutup
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
