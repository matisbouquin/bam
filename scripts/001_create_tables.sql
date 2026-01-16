-- Create rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(6) UNIQUE NOT NULL,
  host_id UUID NOT NULL,
  status VARCHAR(20) DEFAULT 'waiting' CHECK (status IN ('waiting', 'playing', 'finished')),
  current_song_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create players table
CREATE TABLE IF NOT EXISTS players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  nickname VARCHAR(50) NOT NULL,
  avatar_color VARCHAR(20) DEFAULT '#1ED760',
  is_ready BOOLEAN DEFAULT FALSE,
  score INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create songs table
CREATE TABLE IF NOT EXISTS songs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  artist VARCHAR(200) NOT NULL,
  cover_url TEXT,
  preview_url TEXT,
  played BOOLEAN DEFAULT FALSE,
  play_order INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create votes table
CREATE TABLE IF NOT EXISTS votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  song_id UUID NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  voter_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  voted_for_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(song_id, voter_id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_players_room_id ON players(room_id);
CREATE INDEX IF NOT EXISTS idx_songs_room_id ON songs(room_id);
CREATE INDEX IF NOT EXISTS idx_songs_player_id ON songs(player_id);
CREATE INDEX IF NOT EXISTS idx_votes_song_id ON votes(song_id);
CREATE INDEX IF NOT EXISTS idx_rooms_code ON rooms(code);

-- Enable Row Level Security
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for rooms - allow all operations (no auth required for this game)
CREATE POLICY "Allow all to read rooms" ON rooms FOR SELECT USING (true);
CREATE POLICY "Allow all to insert rooms" ON rooms FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all to update rooms" ON rooms FOR UPDATE USING (true);
CREATE POLICY "Allow all to delete rooms" ON rooms FOR DELETE USING (true);

-- RLS Policies for players
CREATE POLICY "Allow all to read players" ON players FOR SELECT USING (true);
CREATE POLICY "Allow all to insert players" ON players FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all to update players" ON players FOR UPDATE USING (true);
CREATE POLICY "Allow all to delete players" ON players FOR DELETE USING (true);

-- RLS Policies for songs
CREATE POLICY "Allow all to read songs" ON songs FOR SELECT USING (true);
CREATE POLICY "Allow all to insert songs" ON songs FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all to update songs" ON songs FOR UPDATE USING (true);
CREATE POLICY "Allow all to delete songs" ON songs FOR DELETE USING (true);

-- RLS Policies for votes
CREATE POLICY "Allow all to read votes" ON votes FOR SELECT USING (true);
CREATE POLICY "Allow all to insert votes" ON votes FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all to update votes" ON votes FOR UPDATE USING (true);
CREATE POLICY "Allow all to delete votes" ON votes FOR DELETE USING (true);

-- Enable realtime for all tables
ALTER PUBLICATION supabase_realtime ADD TABLE rooms;
ALTER PUBLICATION supabase_realtime ADD TABLE players;
ALTER PUBLICATION supabase_realtime ADD TABLE songs;
ALTER PUBLICATION supabase_realtime ADD TABLE votes;
