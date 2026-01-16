"use client"

import { createClient } from "@/lib/supabase/client"
import type { Room, Player, Song, Vote } from "./types"
import { v4 as uuidv4 } from "uuid"

// Generate a random 4-character room code
export function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let code = ""
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

// Generate a random avatar color
export function generateAvatarColor(): string {
  const colors = [
    "#1ED760", // Green
    "#FF6B6B", // Red
    "#4ECDC4", // Teal
    "#FFE66D", // Yellow
    "#95E1D3", // Mint
    "#F38181", // Coral
    "#AA96DA", // Lavender
    "#FCBAD3", // Pink
  ]
  return colors[Math.floor(Math.random() * colors.length)]
}

// Create a new room
export async function createRoom(): Promise<{ room: Room; hostPlayer: Player } | null> {
  const supabase = createClient()
  const code = generateRoomCode()
  const hostId = uuidv4()

  const { data: room, error: roomError } = await supabase
    .from("rooms")
    .insert({ code, host_id: hostId })
    .select()
    .single()

  if (roomError || !room) {
    console.error("Error creating room:", roomError)
    return null
  }

  return { room: room as Room, hostPlayer: { id: hostId } as Player }
}

// Join an existing room
export async function joinRoom(code: string): Promise<Room | null> {
  const supabase = createClient()

  const { data: room, error } = await supabase.from("rooms").select().eq("code", code.toUpperCase()).single()

  if (error || !room) {
    console.error("Error joining room:", error)
    return null
  }

  return room as Room
}

// Create a player
export async function createPlayer(roomId: string, nickname: string, playerId?: string): Promise<Player | null> {
  const supabase = createClient()

  const { data: player, error } = await supabase
    .from("players")
    .insert({
      id: playerId || uuidv4(),
      room_id: roomId,
      nickname,
      avatar_color: generateAvatarColor(),
    })
    .select()
    .single()

  if (error || !player) {
    console.error("Error creating player:", error)
    return null
  }

  return player as Player
}

// Get all players in a room
export async function getPlayers(roomId: string): Promise<Player[]> {
  const supabase = createClient()

  const { data: players, error } = await supabase
    .from("players")
    .select()
    .eq("room_id", roomId)
    .order("created_at", { ascending: true })

  if (error) {
    console.error("Error fetching players:", error)
    return []
  }

  return players as Player[]
}

// Update player ready status
export async function setPlayerReady(playerId: string, isReady: boolean): Promise<void> {
  const supabase = createClient()

  await supabase.from("players").update({ is_ready: isReady }).eq("id", playerId)
}

// Add a song to the playlist
export async function addSong(
  roomId: string,
  playerId: string,
  title: string,
  artist: string,
  coverUrl?: string,
  id?: string,
  previewUrl?: string | null,
): Promise<Song | null> {
  const supabase = createClient()

  const { data: song, error } = await supabase
    .from("songs")
    .insert({
      room_id: roomId,
      player_id: playerId,
      title,
      artist,
      cover_url: coverUrl,
      trackId: id,
      preview_url: previewUrl,
    })
    .select()
    .single()

  if (error || !song) {
    console.error("Error adding song:", error)
    return null
  }

  return song as Song
}

// Remove a song
export async function removeSong(songId: string): Promise<void> {
  const supabase = createClient()
  await supabase.from("songs").delete().eq("id", songId)
}

// Get songs for a player
export async function getPlayerSongs(playerId: string): Promise<Song[]> {
  const supabase = createClient()

  const { data: songs, error } = await supabase
    .from("songs")
    .select()
    .eq("player_id", playerId)
    .order("created_at", { ascending: true })

  if (error) {
    console.error("Error fetching songs:", error)
    return []
  }

  return songs as Song[]
}

// Get all songs in a room
export async function getRoomSongs(roomId: string): Promise<Song[]> {
  const supabase = createClient()

  const { data: songs, error } = await supabase
    .from("songs")
    .select()
    .eq("room_id", roomId)
    .order("play_order", { ascending: true })

  if (error) {
    console.error("Error fetching room songs:", error)
    return []
  }

  return songs as Song[]
}

// Shuffle and assign play order to songs
export async function shuffleSongs(roomId: string): Promise<void> {
  const supabase = createClient()

  const { data: songs } = await supabase.from("songs").select().eq("room_id", roomId)

  if (!songs) return

  // Fisher-Yates shuffle
  const shuffled = [...songs]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  // Update play order
  for (let i = 0; i < shuffled.length; i++) {
    await supabase.from("songs").update({ play_order: i }).eq("id", shuffled[i].id)
  }
}

// Start the game
export async function startGame(roomId: string): Promise<void> {
  const supabase = createClient()

  await shuffleSongs(roomId)
  await supabase.from("rooms").update({ status: "playing", current_song_index: 0 }).eq("id", roomId)
}

// Submit a vote
export async function submitVote(
  roomId: string,
  songId: string,
  voterId: string,
  votedForId: string,
): Promise<Vote | null> {
  const supabase = createClient()

  const { data: vote, error } = await supabase
    .from("votes")
    .insert({
      room_id: roomId,
      song_id: songId,
      voter_id: voterId,
      voted_for_id: votedForId,
    })
    .select()
    .single()

  if (error) {
    console.error("Error submitting vote:", error)
    return null
  }

  return vote as Vote
}

// Get votes for a song
export async function getSongVotes(songId: string): Promise<Vote[]> {
  const supabase = createClient()

  const { data: votes, error } = await supabase.from("votes").select().eq("song_id", songId)

  if (error) {
    console.error("Error fetching votes:", error)
    return []
  }

  return votes as Vote[]
}

// Calculate and update scores
export async function calculateScores(songId: string, correctPlayerId: string): Promise<void> {
  const supabase = createClient()

  const votes = await getSongVotes(songId)

  for (const vote of votes) {
    if (vote.voted_for_id === correctPlayerId) {
      const { data: player } = await supabase.from("players").select("score").eq("id", vote.voter_id).single()

      if (player) {
        await supabase
          .from("players")
          .update({ score: player.score + 1 })
          .eq("id", vote.voter_id)
      }
    }
  }
}

// Move to next song
export async function nextSong(roomId: string, currentIndex: number, totalSongs: number): Promise<void> {
  const supabase = createClient()

  if (currentIndex + 1 >= totalSongs) {
    await supabase.from("rooms").update({ status: "finished" }).eq("id", roomId)
  } else {
    await supabase
      .from("rooms")
      .update({ current_song_index: currentIndex + 1 })
      .eq("id", roomId)
  }
}

// Get room by ID
export async function getRoom(roomId: string): Promise<Room | null> {
  const supabase = createClient()

  const { data: room, error } = await supabase.from("rooms").select().eq("id", roomId).single()

  if (error || !room) {
    return null
  }

  return room as Room
}

// Reset room for replay
export async function resetRoom(roomId: string): Promise<void> {
  const supabase = createClient()

  // Delete all songs and votes
  await supabase.from("votes").delete().eq("room_id", roomId)
  await supabase.from("songs").delete().eq("room_id", roomId)

  // Reset player scores and ready status
  await supabase.from("players").update({ score: 0, is_ready: false }).eq("room_id", roomId)

  // Reset room status
  await supabase.from("rooms").update({ status: "waiting", current_song_index: 0 }).eq("id", roomId)
}
