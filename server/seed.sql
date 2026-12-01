-- ====================================================================
-- SEED DATA CONTOH MPL INDONESIA SEASON 18
-- Jalankan: psql -U postgres -d mpl_id_s18 -f server/seed.sql
-- ====================================================================

-- 1. Season
INSERT INTO seasons (id, name, start_date, end_date, is_active) VALUES
('mpl-id-s18', 'MPL Indonesia Season 18', '2026-08-01', '2026-10-30', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Teams
INSERT INTO teams (id, name, short_name, logo_url, coach, founded) VALUES
('onid', 'Fnatic ONIC', 'FNOC', '/logos/onid.png', 'Yeb', 2018),
('rrq', 'RRQ Hoshi', 'RRQ', '/logos/rrq.png', 'Khezcute', 2016),
('evos', 'EVOS Glory', 'EVOS', '/logos/evos.png', 'Strate (Theo)', 2018),
('btr', 'Bigetron Alpha', 'BTR', '/logos/btr.png', 'Wurah', 2019),
('geek', 'Geek Fam ID', 'GEEK', '/logos/geek.png', 'Bluffzy', 2019),
('ae', 'Alter Ego', 'AE', '/logos/alt.png', 'Nafari', 2020),
('tl', 'Team Liquid ID', 'TLID', '/logos/tl.png', 'SaintDeLucaz', 2023),
('dewa', 'Dewa United Esports', 'DEWA', '/logos/dewa.png', 'Raizan', 2022),
('rbl', 'Rebellion Esports', 'RBL', '/logos/rbl.png', 'Farr', 2021)
ON CONFLICT (id) DO UPDATE SET 
  name = EXCLUDED.name, 
  short_name = EXCLUDED.short_name,
  coach = EXCLUDED.coach;

-- 3. Heroes
INSERT INTO heroes (name, role, avatar_url) VALUES
('Fanny', 'Assassin', '/heroes/fanny.png'),
('Ling', 'Assassin', '/heroes/ling.png'),
('Lancelot', 'Assassin', '/heroes/lancelot.png'),
('Nolan', 'Assassin', '/heroes/nolan.png'),
('Valentina', 'Mage', '/heroes/valentina.png'),
('Pharsa', 'Mage', '/heroes/pharsa.png'),
('Novaria', 'Mage', '/heroes/novaria.png'),
('Mathilda', 'Support/Assassin', '/heroes/mathilda.png'),
('Tigreal', 'Tank', '/heroes/tigreal.png'),
('Chou', 'Fighter/Tank', '/heroes/chou.png'),
('Terizla', 'Fighter', '/heroes/terizla.png'),
('Yu Zhong', 'Fighter', '/heroes/yuzhong.png'),
('Claude', 'Marksman', '/heroes/claude.png'),
('Harith', 'Mage/Marksman', '/heroes/harith.png'),
('Moskov', 'Marksman', '/heroes/moskov.png'),
('Beatrix', 'Marksman', '/heroes/beatrix.png')
ON CONFLICT (name) DO NOTHING;

-- 4. Players
-- Roster ONIC
INSERT INTO players (team_id, ign, real_name, role, jersey_number, nationality) VALUES
('onid', 'Kairi', 'Kairi Rayosdelsol', 'JUNGLE', 24, 'Philippines'),
('onid', 'Sanz', 'Gilang', 'MID', 8, 'Indonesia'),
('onid', 'CW', 'Calvin Winata', 'GOLD', 7, 'Indonesia'),
('onid', 'Lutpiii', 'Lutfi Ardiansyah', 'EXP', 99, 'Indonesia'),
('onid', 'Kiboy', 'Nicky Fernando Pontonuwu', 'ROAM', 21, 'Indonesia'),

-- Roster RRQ
('rrq', 'Sutsujin', 'Arthur', 'JUNGLE', 19, 'Indonesia'),
('rrq', 'Rinz', 'Hajime', 'MID', 14, 'Indonesia'),
('rrq', 'Skylar', 'Schevenko David Tendean', 'GOLD', 11, 'Indonesia'),
('rrq', 'Dyrennn', 'Rendy Syahputra', 'EXP', 27, 'Indonesia'),
('rrq', 'Idok', 'Said Ridho', 'ROAM', 6, 'Indonesia'),

-- Roster EVOS
('evos', 'Anavel', 'Junisen', 'JUNGLE', 17, 'Indonesia'),
('evos', 'Claw Kun', 'Adriansyah', 'MID', 10, 'Indonesia'),
('evos', 'Branz', 'Jabran Bagus Wiloko', 'GOLD', 5, 'Indonesia'),
('evos', 'Fluffy', 'Regi Marviola', 'EXP', 3, 'Indonesia'),
('evos', 'DreamS', 'Rachmad Wahyudi', 'ROAM', 2, 'Indonesia'),

-- Roster BTR
('btr', 'Kenn', 'Kenneth Marcello', 'JUNGLE', 1, 'Indonesia'),
('btr', 'Moreno', 'Moreno Wahyudi', 'MID', 13, 'Indonesia'),
('btr', 'Eman', 'Jhon Marl', 'GOLD', 9, 'Philippines'),
('btr', 'Luke', 'Luke Febrian Valentinus', 'EXP', 22, 'Indonesia'),
('btr', 'Kyy', 'Hengky Gunawan', 'ROAM', 23, 'Indonesia')
ON CONFLICT DO NOTHING;

-- 5. Matches (Series Bo3)
INSERT INTO matches (season_id, match_code, stage, week, day, team1_id, team2_id, team1_score, team2_score, best_of, status, match_date, venue) VALUES
('mpl-id-s18', 'MPL-S18-W01-D1-M1', 'Regular Season', 1, 1, 'onid', 'evos', 2, 0, 3, 'finished', '2026-08-07 15:15:00+07', 'MPL Arena Jakarta'),
('mpl-id-s18', 'MPL-S18-W01-D1-M2', 'Regular Season', 1, 1, 'rrq', 'btr', 2, 1, 3, 'finished', '2026-08-07 18:00:00+07', 'MPL Arena Jakarta'),
('mpl-id-s18', 'MPL-S18-W01-D2-M1', 'Regular Season', 1, 2, 'geek', 'ae', 1, 2, 3, 'finished', '2026-08-08 15:15:00+07', 'MPL Arena Jakarta'),
('mpl-id-s18', 'MPL-S18-W01-D2-M2', 'Regular Season', 1, 2, 'tl', 'dewa', 2, 0, 3, 'finished', '2026-08-08 18:00:00+07', 'MPL Arena Jakarta'),
('mpl-id-s18', 'MPL-S18-W01-D3-M1', 'Regular Season', 1, 3, 'onid', 'rrq', 0, 0, 3, 'scheduled', '2026-08-09 18:00:00+07', 'MPL Arena Jakarta')
ON CONFLICT (match_code) DO NOTHING;

-- 6. Games (Contoh game untuk Match ONIC vs EVOS)
DO $$
DECLARE
  v_match_id INTEGER;
  v_game1_id INTEGER;
  v_game2_id INTEGER;
  v_kairi_id INTEGER;
  v_sanz_id INTEGER;
  v_fanny_id INTEGER;
  v_valentina_id INTEGER;
BEGIN
  SELECT id INTO v_match_id FROM matches WHERE match_code = 'MPL-S18-W01-D1-M1';
  SELECT id INTO v_kairi_id FROM players WHERE ign = 'Kairi' LIMIT 1;
  SELECT id INTO v_sanz_id FROM players WHERE ign = 'Sanz' LIMIT 1;
  SELECT id INTO v_fanny_id FROM heroes WHERE name = 'Fanny' LIMIT 1;
  SELECT id INTO v_valentina_id FROM heroes WHERE name = 'Valentina' LIMIT 1;

  IF v_match_id IS NOT NULL THEN
    -- Game 1
    INSERT INTO games (match_id, game_number, duration_seconds, winner_team_id, blue_team_id, red_team_id, mvp_player_id)
    VALUES (v_match_id, 1, 980, 'onid', 'onid', 'evos', v_kairi_id)
    ON CONFLICT (match_id, game_number) DO NOTHING
    RETURNING id INTO v_game1_id;

    -- Game 2
    INSERT INTO games (match_id, game_number, duration_seconds, winner_team_id, blue_team_id, red_team_id, mvp_player_id)
    VALUES (v_match_id, 2, 1140, 'onid', 'evos', 'onid', v_sanz_id)
    ON CONFLICT (match_id, game_number) DO NOTHING
    RETURNING id INTO v_game2_id;

    -- Stats Game 1 Kairi
    IF v_game1_id IS NOT NULL AND v_kairi_id IS NOT NULL THEN
      INSERT INTO game_player_stats (game_id, player_id, team_id, hero_id, kills, deaths, assists, gold, damage_dealt, damage_taken, is_mvp)
      VALUES (v_game1_id, v_kairi_id, 'onid', v_fanny_id, 8, 1, 6, 12500, 78400, 24100, true);
    END IF;

    -- Stats Game 2 Sanz
    IF v_game2_id IS NOT NULL AND v_sanz_id IS NOT NULL THEN
      INSERT INTO game_player_stats (game_id, player_id, team_id, hero_id, kills, deaths, assists, gold, damage_dealt, damage_taken, is_mvp)
      VALUES (v_game2_id, v_sanz_id, 'onid', v_valentina_id, 5, 0, 11, 11200, 92000, 31000, true);
    END IF;
  END IF;
END $$;


-- 6. Games (Contoh game untuk Match ONIC vs EVOS)
DO $$
DECLARE
  v_match_id INTEGER;
  v_game1_id INTEGER;
  v_game2_id INTEGER;
  v_kairi_id INTEGER;
  v_sanz_id INTEGER;
  v_fanny_id INTEGER;
  v_valentina_id INTEGER;
BEGIN
  SELECT id INTO v_match_id FROM matches WHERE match_code = 'MPL-S18-W01-D1-M1';
  SELECT id INTO v_kairi_id FROM players WHERE ign = 'Kairi' LIMIT 1;
  SELECT id INTO v_sanz_id FROM players WHERE ign = 'Sanz' LIMIT 1;
  SELECT id INTO v_fanny_id FROM heroes WHERE name = 'Fanny' LIMIT 1;
  SELECT id INTO v_valentina_id FROM heroes WHERE name = 'Valentina' LIMIT 1;

  IF v_match_id IS NOT NULL THEN
    -- Game 1
    INSERT INTO games (match_id, game_number, duration_seconds, winner_team_id, blue_team_id, red_team_id, mvp_player_id)
    VALUES (v_match_id, 1, 980, 'onid', 'onid', 'evos', v_kairi_id)
    ON CONFLICT (match_id, game_number) DO NOTHING
    RETURNING id INTO v_game1_id;

    -- Game 2
    INSERT INTO games (match_id, game_number, duration_seconds, winner_team_id, blue_team_id, red_team_id, mvp_player_id)
    VALUES (v_match_id, 2, 1140, 'onid', 'evos', 'onid', v_sanz_id)
    ON CONFLICT (match_id, game_number) DO NOTHING
    RETURNING id INTO v_game2_id;

    -- Stats Game 1 Kairi
    IF v_game1_id IS NOT NULL AND v_kairi_id IS NOT NULL THEN
      INSERT INTO game_player_stats (game_id, player_id, team_id, hero_id, kills, deaths, assists, gold, damage_dealt, damage_taken, is_mvp)
      VALUES (v_game1_id, v_kairi_id, 'onid', v_fanny_id, 8, 1, 6, 12500, 78400, 24100, true);
    END IF;

    -- Stats Game 2 Sanz
    IF v_game2_id IS NOT NULL AND v_sanz_id IS NOT NULL THEN
      INSERT INTO game_player_stats (game_id, player_id, team_id, hero_id, kills, deaths, assists, gold, damage_dealt, damage_taken, is_mvp)
      VALUES (v_game2_id, v_sanz_id, 'onid', v_valentina_id, 5, 0, 11, 11200, 92000, 31000, true);
    END IF;
  END IF;
END $$;