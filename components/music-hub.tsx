"use client"

import { useEffect, useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Plus, X, Check, Loader2 } from "lucide-react"
import { supabaseClient } from "@/lib/supabase/client"
import { addSong, removeSong, getPlayerSongs, setPlayerReady, getPlayers, startGame } from "@/lib/game-store"
import { searchDeezer } from "@/lib/deezer"
import type { Room, Player, Song } from "@/lib/types"

interface SpotifySong {
  id: string
  title: string
  artist: string
  album: string
  cover: string
  previewUrl: string | null
  duration: number
}

interface MusicHubProps {
  room: Room
  playerId: string
  isHost: boolean
}

const MAX_SONGS = 3

export default function MusicHub({ room, playerId, isHost }: MusicHubProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<SpotifySong[]>([])
  const [mySongs, setMySongs] = useState<Song[]>([])
  const [players, setPlayers] = useState<Player[]>([])
  const [isReady, setIsReady] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [isStarting, setIsStarting] = useState(false)

  const fetchMySongs = useCallback(async () => {
    const songs = await getPlayerSongs(playerId)
    setMySongs(songs)
  }, [playerId])

  const fetchPlayers = useCallback(async () => {
    const roomPlayers = await getPlayers(room.id)
    setPlayers(roomPlayers)

    const currentPlayer = roomPlayers.find((p) => p.id === playerId)
    if (currentPlayer) {
      setIsReady(currentPlayer.is_ready)
    }
  }, [room.id, playerId])

  useEffect(() => {
    fetchMySongs()
    fetchPlayers()
  }, [fetchMySongs, fetchPlayers])

  useEffect(() => {
    const supabase = supabaseClient

    const playersChannel = supabase
      .channel(`players-${room.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "players",
          filter: `room_id=eq.${room.id}`,
        },
        () => {
          fetchPlayers()
        },
      )
      .subscribe()

    const songsChannel = supabase
      .channel(`songs-${room.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "songs",
          filter: `player_id=eq.${playerId}`,
        },
        () => {
          fetchMySongs()
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(playersChannel)
      supabase.removeChannel(songsChannel)
    }
  }, [room.id, playerId, fetchPlayers, fetchMySongs])

  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([])
      return
    }

    const timeoutId = setTimeout(async () => {
      setIsSearching(true)
      const results = await searchDeezer(searchQuery)
      setSearchResults(results)
      setIsSearching(false)
    }, 400)

    return () => clearTimeout(timeoutId)
  }, [searchQuery])

  const handleSearch = (query: string) => {
    setSearchQuery(query)
  }

  const handleAddSong = async (song: SpotifySong) => {
    if (mySongs.length >= MAX_SONGS) return

    console.log("adding song :", song)

    await addSong(room.id, playerId, song.title, song.artist, song.cover, song.previewUrl)
    setSearchQuery("")
    setSearchResults([])
    await fetchMySongs()
  }

  const handleRemoveSong = async (songId: string) => {
    await removeSong(songId)
    await fetchMySongs()
  }

  const handleToggleReady = async () => {
    const newReadyState = !isReady
    await setPlayerReady(playerId, newReadyState)
    setIsReady(newReadyState)
  }

  const handleStartGame = async () => {
    setIsStarting(true)
    await startGame(room.id)
  }

  const allPlayersReady = players.length > 0 && players.every((p) => p.is_ready)
  const canStart = allPlayersReady && players.length >= 2

  return (
    <div className="flex-1 flex flex-col p-4 gap-6 pb-32">
      {/* Search section */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Rechercher des chansons..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          className="h-12 pl-12 rounded-full bg-secondary border-none"
          disabled={isReady}
        />
        {isSearching && (
          <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 animate-spin text-muted-foreground" />
        )}
      </div>

      {/* Search results */}
      {searchResults.length > 0 && !isReady && (
        <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
          {searchResults.map((song) => (
            <button
              key={song.id}
              className="flex items-center gap-3 p-3 bg-secondary/50 rounded-xl hover:bg-secondary transition-colors"
              onClick={() => handleAddSong(song)}
              disabled={mySongs.length >= MAX_SONGS}
            >
              <img
                src={song.cover || "/placeholder.svg"}
                alt={song.title}
                className="w-12 h-12 rounded-lg object-cover"
              />
              <div className="flex-1 text-left">
                <p className="font-medium truncate">{song.title}</p>
                <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
              </div>
              <Plus className="w-5 h-5 text-primary" />
            </button>
          ))}
        </div>
      )}

      {/* My songs */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Mes chansons</h3>
          <span className="text-sm text-muted-foreground">
            {mySongs.length}/{MAX_SONGS}
          </span>
        </div>

        {mySongs.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            Recherchez et ajoutez {MAX_SONGS} chansons à votre liste de lecture
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {mySongs.map((song) => (
              <div key={song.id} className="flex items-center gap-3 p-3 bg-card rounded-xl">
                <img
                  src={song.cover_url || "/placeholder.svg?height=48&width=48&query=album cover"}
                  alt={song.title}
                  className="w-12 h-12 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <p className="font-medium truncate">{song.title}</p>
                  <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
                </div>
                {!isReady && (
                  <button
                    className="p-2 hover:bg-secondary rounded-full transition-colors"
                    onClick={() => handleRemoveSong(song.id)}
                  >
                    <X className="w-5 h-5 text-muted-foreground" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Players list */}
      <div className="flex flex-col gap-3">
        <h3 className="font-semibold">Players ({players.length})</h3>
        <div className="flex flex-wrap gap-2">
          {players.map((player) => (
            <div key={player.id} className="flex items-center gap-2 px-3 py-2 bg-card rounded-full">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                style={{ backgroundColor: player.avatar_color, color: "#000" }}
              >
                {player.nickname[0].toUpperCase()}
              </div>
              <span className="text-sm">{player.nickname}</span>
              {player.is_ready && <Check className="w-4 h-4 text-primary" />}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom action bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background via-background to-transparent">
        <div className="max-w-md mx-auto flex gap-3">
          <Button
            size="lg"
            variant={isReady ? "secondary" : "outline"}
            className="flex-1 h-14 rounded-full"
            onClick={handleToggleReady}
            disabled={mySongs.length < MAX_SONGS}
          >
            {isReady ? (
              <>
                <Check className="w-5 h-5 mr-2" />
                Prêt !
              </>
            ) : (
              "Je suis prêt"
            )}
          </Button>

          {isHost && (
            <Button
              size="lg"
              className="flex-1 h-14 rounded-full"
              onClick={handleStartGame}
              disabled={!canStart || isStarting}
            >
              {isStarting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Commencer le jeu"}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
