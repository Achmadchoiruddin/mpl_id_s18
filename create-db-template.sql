-- ====================================================================
-- SCRIPT LENGKAP TEMPLATE DATABASE MPL INDONESIA SEASON 18
-- Bisa langsung dijalankan di DB Client (Run All / Execute Selection)
-- ====================================================================

-- 1. TABEL SEASONS
CREATE TABLE IF NOT EXISTS seasons (
  id VARCHAR(30) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  start_date DATE,
  end_date DATE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABEL TEAMS
CREATE TABLE IF NOT EXISTS teams (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  short_name VARCHAR(20),
  logo_url TEXT,
  coach VARCHAR(100),
  founded INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABEL PLAYERS
CREATE TABLE IF NOT EXISTS players (
  id SERIAL PRIMARY KEY,
  team_id VARCHAR(50) REFERENCES teams(id) ON DELETE SET NULL,
  ign VARCHAR(50) NOT NULL,
  real_name VARCHAR(100),
  role VARCHAR(20) NOT NULL,
  jersey_number INTEGER,
  nationality VARCHAR(50) DEFAULT 'Indonesia',
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TABEL HEROES
CREATE TABLE IF NOT EXISTS heroes (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,
  role VARCHAR(50) NOT NULL,
  avatar_url TEXT
);

-- 5. TABEL MATCHES
CREATE TABLE IF NOT EXISTS matches (
  id SERIAL PRIMARY KEY,
  season_id VARCHAR(30) REFERENCES seasons(id) ON DELETE SET NULL,
  match_code VARCHAR(50) UNIQUE NOT NULL,
  stage VARCHAR(50) DEFAULT 'Regular Season',
  week INTEGER DEFAULT 1,
  day INTEGER DEFAULT 1,
  team1_id VARCHAR(50) REFERENCES teams(id),
  team2_id VARCHAR(50) REFERENCES teams(id),
  team1_score INTEGER DEFAULT 0,
  team2_score INTEGER DEFAULT 0,
  best_of INTEGER DEFAULT 3,
  status VARCHAR(20) DEFAULT 'scheduled',
  match_date TIMESTAMPTZ NOT NULL,
  venue VARCHAR(100) DEFAULT 'MPL Arena Jakarta',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. TABEL GAMES (Per Ronde Game)
CREATE TABLE IF NOT EXISTS games (
  id SERIAL PRIMARY KEY,
  match_id INTEGER REFERENCES matches(id) ON DELETE CASCADE,
  game_number INTEGER NOT NULL,
  duration_seconds INTEGER DEFAULT 0,
  winner_team_id VARCHAR(50) REFERENCES teams(id),
  blue_team_id VARCHAR(50) REFERENCES teams(id),
  red_team_id VARCHAR(50) REFERENCES teams(id),
  mvp_player_id INTEGER REFERENCES players(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(match_id, game_number)
);

-- 7. TABEL DRAFT (Pick & Ban)
CREATE TABLE IF NOT EXISTS game_drafts (
  id SERIAL PRIMARY KEY,
  game_id INTEGER REFERENCES games(id) ON DELETE CASCADE,
  team_id VARCHAR(50) REFERENCES teams(id),
  hero_id INTEGER REFERENCES heroes(id) ON DELETE CASCADE,
  draft_type VARCHAR(10) NOT NULL,
  phase_order INTEGER NOT NULL
);

-- 8. TABEL STATISTIK PEMAIN PER GAME
CREATE TABLE IF NOT EXISTS game_player_stats (
  id SERIAL PRIMARY KEY,
  game_id INTEGER REFERENCES games(id) ON DELETE CASCADE,
  player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
  team_id VARCHAR(50) REFERENCES teams(id),
  hero_id INTEGER REFERENCES heroes(id) ON DELETE SET NULL,
  kills INTEGER DEFAULT 0,
  deaths INTEGER DEFAULT 0,
  assists INTEGER DEFAULT 0,
  gold INTEGER DEFAULT 0,
  damage_dealt INTEGER DEFAULT 0,
  damage_taken INTEGER DEFAULT 0,
  turret_damage INTEGER DEFAULT 0,
  is_mvp BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. TABEL LOGO
CREATE TABLE IF NOT EXISTS team_logos (
  team_id VARCHAR(50) PRIMARY KEY REFERENCES teams(id) ON DELETE CASCADE,
  logo_url TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. INDEX PERFORMA
CREATE INDEX IF NOT EXISTS idx_matches_season ON matches(season_id);
CREATE INDEX IF NOT EXISTS idx_matches_date ON matches(match_date);
CREATE INDEX IF NOT EXISTS idx_matches_status ON matches(status);
CREATE INDEX IF NOT EXISTS idx_games_match ON games(match_id);
CREATE INDEX IF NOT EXISTS idx_player_stats_game ON game_player_stats(game_id);

-- 11. VIEW KLASEMEN (STANDINGS)
CREATE OR REPLACE VIEW v_mpl_standings AS
WITH team_matches AS (
  SELECT 
    team1_id AS team_id,
    season_id,
    CASE WHEN team1_score > team2_score THEN 1 ELSE 0 END AS match_win,
    CASE WHEN team1_score < team2_score THEN 1 ELSE 0 END AS match_loss,
    team1_score AS game_win,
    team2_score AS game_loss
  FROM matches WHERE status = 'finished'
  
  UNION ALL
  
  SELECT 
    team2_id AS team_id,
    season_id,
    CASE WHEN team2_score > team1_score THEN 1 ELSE 0 END AS match_win,
    CASE WHEN team2_score < team1_score THEN 1 ELSE 0 END AS match_loss,
    team2_score AS game_win,
    team1_score AS game_loss
  FROM matches WHERE status = 'finished'
)
SELECT 
  t.id AS team_id,
  t.name AS team_name,
  t.short_name,
  t.logo_url,
  COALESCE(COUNT(tm.team_id), 0) AS match_played,
  COALESCE(SUM(tm.match_win), 0) AS match_won,
  COALESCE(SUM(tm.match_loss), 0) AS match_lost,
  COALESCE(SUM(tm.game_win), 0) AS game_won,
  COALESCE(SUM(tm.game_loss), 0) AS game_lost,
  COALESCE(SUM(tm.game_win) - SUM(tm.game_loss), 0) AS net_game_score,
  COALESCE(SUM(tm.match_win), 0) AS points
FROM teams t
LEFT JOIN team_matches tm ON t.id = tm.team_id
GROUP BY t.id, t.name, t.short_name, t.logo_url
ORDER BY points DESC, net_game_score DESC, match_won DESC;

-- ====================================================================
-- 12. TABEL NOTIFIKASI WHATSAPP (Bot Notifikasi WA menggunakan WhatsApp.JS)
-- Menyimpan riwayat pengiriman notifikasi via WhatsApp Bot
-- ====================================================================
CREATE TABLE IF NOT EXISTS wa_notifications (
  id SERIAL PRIMARY KEY,

  -- Pengirim
  sender_name   VARCHAR(100),
  sender_class  VARCHAR(50),

  -- Penerima
  recipient_name  VARCHAR(100),
  recipient_phone VARCHAR(20) NOT NULL,       -- format: 628xxxx

  -- Pesan
  message TEXT NOT NULL,
  channel VARCHAR(20) DEFAULT 'WHATSAPP',    -- WHATSAPP | TELEGRAM | BOTH

  -- Status & Hasil
  status    VARCHAR(20) DEFAULT 'SENT',       -- SENT | FAILED | PENDING
  via       VARCHAR(30) DEFAULT 'whatsapp-bot', -- whatsapp-bot | cloud-api | direct_web | wa-link
  message_id VARCHAR(100),                   -- ID pesan dari WhatsApp Web.js / Cloud API

  -- Referensi opsional (tiket / pertandingan)
  booking_code VARCHAR(50),
  match_id     INTEGER REFERENCES matches(id) ON DELETE SET NULL,

  -- Waktu
  sent_at     TIMESTAMPTZ DEFAULT NOW(),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk query riwayat notifikasi
CREATE INDEX IF NOT EXISTS idx_wa_notif_phone   ON wa_notifications(recipient_phone);
CREATE INDEX IF NOT EXISTS idx_wa_notif_status  ON wa_notifications(status);
CREATE INDEX IF NOT EXISTS idx_wa_notif_sent_at ON wa_notifications(sent_at DESC);
CREATE INDEX IF NOT EXISTS idx_wa_notif_match   ON wa_notifications(match_id);

-- ====================================================================
-- 13. TABEL KONFIGURASI BOT WHATSAPP
-- Menyimpan konfigurasi dan state bot WA
-- ====================================================================
CREATE TABLE IF NOT EXISTS wa_bot_config (
  id          SERIAL PRIMARY KEY,
  key         VARCHAR(100) UNIQUE NOT NULL,  -- nama konfigurasi
  value       TEXT,                           -- nilai konfigurasi
  description VARCHAR(255),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Data default konfigurasi bot
INSERT INTO wa_bot_config (key, value, description)
VALUES
  ('bot_status',          'STOPPED',  'Status bot: STOPPED | INITIALIZING | SCAN_QR | AUTHENTICATED | CONNECTED | DISCONNECTED'),
  ('auto_send_ticket',    'true',     'Kirim notifikasi tiket otomatis saat pemesanan berhasil'),
  ('rate_limit_per_hour', '5',        'Batas maksimal pesan ke 1 nomor per jam'),
  ('message_prefix',      '🎟️ *NOTIFIKASI MPL ID S18*', 'Prefix default untuk semua pesan bot')
ON CONFLICT (key) DO NOTHING;
