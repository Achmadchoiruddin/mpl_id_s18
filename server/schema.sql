-- ====================================================================
-- SCHEMA DATABASE MPL INDONESIA SEASON 18 (PostgreSQL)
-- Eksekusi di DB Client (misal: psql -U postgres -d mpl_id_s18 -f server/schema.sql)
-- ====================================================================

-- 1. Seasons (Musim Kompetisi)
CREATE TABLE IF NOT EXISTS seasons (
  id VARCHAR(30) PRIMARY KEY, -- 'mpl-id-s18'
  name VARCHAR(100) NOT NULL, -- 'MPL Indonesia Season 18'
  start_date DATE,
  end_date DATE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Teams (Klub Esport MPL)
CREATE TABLE IF NOT EXISTS teams (
  id VARCHAR(50) PRIMARY KEY, -- 'onid', 'evos', 'rrq', 'btr', dll.
  name VARCHAR(100) NOT NULL,
  short_name VARCHAR(20),
  logo_url TEXT,
  coach VARCHAR(100),
  founded INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Players (Roster Pemain)
CREATE TABLE IF NOT EXISTS players (
  id SERIAL PRIMARY KEY,
  team_id VARCHAR(50) REFERENCES teams(id) ON DELETE SET NULL,
  ign VARCHAR(50) NOT NULL,            -- In-Game Name: 'Kairi', 'Sanz', dll.
  real_name VARCHAR(100),
  role VARCHAR(20) NOT NULL,           -- EXP, JUNGLE, MID, GOLD, ROAM, COACH, SUB
  jersey_number INTEGER,
  nationality VARCHAR(50) DEFAULT 'Indonesia',
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Heroes (Master Hero MLBB)
CREATE TABLE IF NOT EXISTS heroes (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,    -- 'Fanny', 'Ling', 'Valentina', dll.
  role VARCHAR(50) NOT NULL,           -- 'Assassin', 'Mage', 'Tank', dll.
  avatar_url TEXT
);

-- 5. Matches (Series Level: Bo3 / Bo5 / Bo7)
CREATE TABLE IF NOT EXISTS matches (
  id SERIAL PRIMARY KEY,
  season_id VARCHAR(30) REFERENCES seasons(id) ON DELETE SET NULL,
  match_code VARCHAR(50) UNIQUE NOT NULL, -- 'MPL-ID-S18-W01-D01-M1'
  stage VARCHAR(50) DEFAULT 'Regular Season', -- 'Regular Season', 'Playoffs Upper', 'Grand Finals'
  week INTEGER DEFAULT 1,
  day INTEGER DEFAULT 1,
  team1_id VARCHAR(50) REFERENCES teams(id),
  team2_id VARCHAR(50) REFERENCES teams(id),
  team1_score INTEGER DEFAULT 0,
  team2_score INTEGER DEFAULT 0,
  best_of INTEGER DEFAULT 3,           -- 3 (Bo3), 5 (Bo5), 7 (Bo7)
  status VARCHAR(20) DEFAULT 'scheduled', -- 'scheduled', 'live', 'finished', 'postponed'
  match_date TIMESTAMPTZ NOT NULL,
  venue VARCHAR(100) DEFAULT 'MPL Arena Jakarta',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Games (Ronde Game dalam 1 Match: Game 1, Game 2, dst.)
CREATE TABLE IF NOT EXISTS games (
  id SERIAL PRIMARY KEY,
  match_id INTEGER REFERENCES matches(id) ON DELETE CASCADE,
  game_number INTEGER NOT NULL,        -- 1, 2, atau 3
  duration_seconds INTEGER DEFAULT 0,  -- Contoh: 1080 detik (18 menit)
  winner_team_id VARCHAR(50) REFERENCES teams(id),
  blue_team_id VARCHAR(50) REFERENCES teams(id),
  red_team_id VARCHAR(50) REFERENCES teams(id),
  mvp_player_id INTEGER REFERENCES players(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(match_id, game_number)
);

-- 7. Game Drafts (Fase Ban & Pick Hero)
CREATE TABLE IF NOT EXISTS game_drafts (
  id SERIAL PRIMARY KEY,
  game_id INTEGER REFERENCES games(id) ON DELETE CASCADE,
  team_id VARCHAR(50) REFERENCES teams(id),
  hero_id INTEGER REFERENCES heroes(id) ON DELETE CASCADE,
  draft_type VARCHAR(10) NOT NULL,     -- 'BAN' atau 'PICK'
  phase_order INTEGER NOT NULL         -- urutan draft (1-10)
);

-- 8. Game Player Stats (Statistik Individu Pemain per Game)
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

-- 9. Team Logos (Tabel Pembantu Cache Logo)
CREATE TABLE IF NOT EXISTS team_logos (
  team_id VARCHAR(50) PRIMARY KEY REFERENCES teams(id) ON DELETE CASCADE,
  logo_url TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Indeks untuk optimasi query
CREATE INDEX IF NOT EXISTS idx_matches_season ON matches(season_id);
CREATE INDEX IF NOT EXISTS idx_matches_date ON matches(match_date);
CREATE INDEX IF NOT EXISTS idx_matches_status ON matches(status);
CREATE INDEX IF NOT EXISTS idx_games_match ON games(match_id);
CREATE INDEX IF NOT EXISTS idx_game_player_stats_game ON game_player_stats(game_id);
CREATE INDEX IF NOT EXISTS idx_game_player_stats_player ON game_player_stats(player_id);
CREATE INDEX IF NOT EXISTS idx_game_drafts_game ON game_drafts(game_id);

-- 11. View Klasemen Otomatis (Standings)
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
