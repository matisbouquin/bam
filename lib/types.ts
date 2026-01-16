export interface Room {
  id: string
  code: string
  host_id: string
  status: "waiting" | "playing" | "finished"
  current_song_index: number
  created_at: string
}

export interface Player {
  id: string
  room_id: string
  nickname: string
  avatar_color: string
  is_ready: boolean
  score: number
  created_at: string
}

export interface Song {
  id: string
  room_id: string
  player_id: string
  title: string
  artist: string
  cover_url: string | null
  preview_url: string | null
  played: boolean
  play_order: number | null
  created_at: string
  trackId: string | null
}

export interface DeezerSong {
  id: string
  title: string
  artist: string
  album: string
  cover: string
  previewUrl: string | null
  duration: number
}

export interface Vote {
  id: string
  room_id: string
  song_id: string
  voter_id: string
  voted_for_id: string
  created_at: string
}

export interface MockSong {
  id: string
  title: string
  artist: string
  cover_url: string
  preview_url: string
}
