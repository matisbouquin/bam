"use client"

import { useEffect, useState, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { getRoomSongs, getPlayers, submitVote, getSongVotes, calculateScores, nextSong } from "@/lib/game-store"
import type { Room, Player, Song, Vote } from "@/lib/types"
import { Music2, Clock, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

interface GamePlayProps {
  room: Room
  playerId: string
}

type GameState = "listening" | "results"

const LISTEN_DURATION = 30
const RESULTS_DURATION = 5

export default function GamePlay({ room, playerId }: GamePlayProps) {
  const [songs, setSongs] = useState<Song[]>([])
  const [players, setPlayers] = useState<Player[]>([])
  const [currentSong, setCurrentSong] = useState<Song | null>(null)
  const [gameState, setGameState] = useState<GameState>("listening")
  const [timeLeft, setTimeLeft] = useState(LISTEN_DURATION)
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null)
  const [hasVoted, setHasVoted] = useState(false)
  const [votes, setVotes] = useState<Vote[]>([])
  const [isMyTurn, setIsMyTurn] = useState(false)

  const fetchData = useCallback(async () => {
    const [roomSongs, roomPlayers] = await Promise.all([getRoomSongs(room.id), getPlayers(room.id)])

    setSongs(roomSongs)
    setPlayers(roomPlayers)

    const song = roomSongs.find((s) => s.play_order === room.current_song_index)
    setCurrentSong(song || null)

    if (song) {
      setIsMyTurn(song.player_id === playerId)
    }
  }, [room.id, room.current_song_index, playerId])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Reset state when song changes
  useEffect(() => {
    setGameState("listening")
    setTimeLeft(LISTEN_DURATION)
    setSelectedPlayerId(null)
    setHasVoted(false)
    setVotes([])
  }, [room.current_song_index])

  // Subscribe to player updates for real-time score changes
  useEffect(() => {
    const supabase = createClient()

    const channel = supabase
      .channel(`game-players-${room.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "players",
          filter: `room_id=eq.${room.id}`,
        },
        () => {
          fetchData()
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [room.id, fetchData])

  // Timer logic
  useEffect(() => {
    if (gameState === "listening" && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1)
      }, 1000)
      return () => clearInterval(timer)
    }

    if (gameState === "listening" && timeLeft === 0) {
      handleShowResults()
    }
  }, [gameState, timeLeft])

  // Results timer
  useEffect(() => {
    if (gameState === "results") {
      const timer = setTimeout(async () => {
        await nextSong(room.id, room.current_song_index, songs.length)
      }, RESULTS_DURATION * 1000)
      return () => clearTimeout(timer)
    }
  }, [gameState, room.id, room.current_song_index, songs.length])

  const handleShowResults = async () => {
    if (!currentSong) return

    const songVotes = await getSongVotes(currentSong.id)
    setVotes(songVotes)
    await calculateScores(currentSong.id, currentSong.player_id)
    setGameState("results")
  }

  const handleVote = async (votedForId: string) => {
    if (hasVoted || isMyTurn || !currentSong) return

    setSelectedPlayerId(votedForId)
    await submitVote(room.id, currentSong.id, playerId, votedForId)
    setHasVoted(true)
  }

  const getSongOwner = () => {
    if (!currentSong) return null
    return players.find((p) => p.id === currentSong.player_id)
  }

  const getVotesForPlayer = (targetPlayerId: string) => {
    return votes.filter((v) => v.voted_for_id === targetPlayerId)
  }

  const getVoterNames = (targetPlayerId: string) => {
    const playerVotes = getVotesForPlayer(targetPlayerId)
    return playerVotes.map((v) => players.find((p) => p.id === v.voter_id)?.nickname).filter(Boolean)
  }

  if (!currentSong) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const songOwner = getSongOwner()
  const progress = gameState === "listening" ? (timeLeft / LISTEN_DURATION) * 100 : 0

  return (
    <div className="flex-1 flex flex-col">
      {/* Progress bar */}
      <div className="px-4 pt-4">
        <Progress value={progress} className="h-1" />
      </div>

      {currentSong && (
        <iframe
          src={`https://open.spotify.com/embed/track/${currentSong.trackId}`}
          width="300"
          height="80"
          allow="encrypted-media"
        />
      )}


      {/* Song info */}
      <div className="flex flex-col items-center gap-4 p-6">
        <div className="w-48 h-48 rounded-2xl overflow-hidden shadow-2xl shadow-primary/20">
          <img
            src={currentSong.cover_url || "/placeholder.svg?height=192&width=192&query=album cover"}
            alt={currentSong.title}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-bold">{currentSong.title}</h2>
          <p className="text-lg text-muted-foreground">{currentSong.artist}</p>
        </div>

        {/* Timer */}
        {gameState === "listening" && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>{timeLeft}s</span>
          </div>
        )}
      </div>

      {/* Game content */}
      <div className="flex-1 p-4">
        {gameState === "listening" ? (
          isMyTurn ? (
            <div className="h-full flex flex-col items-center justify-center gap-4 text-center">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
                <Music2 className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">This is your song!</h3>
              <p className="text-muted-foreground">Sit back and watch the others guess</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <h3 className="text-center font-semibold text-lg">Who picked this song?</h3>
              <div className="grid grid-cols-2 gap-3">
                {players.map((player) => (
                  <Button
                    key={player.id}
                    variant={selectedPlayerId === player.id ? "default" : "outline"}
                    className="h-16 rounded-xl flex items-center gap-3 justify-start px-4"
                    onClick={() => handleVote(player.id)}
                    disabled={hasVoted || player.id === playerId}
                  >
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
                      style={{ backgroundColor: player.avatar_color, color: "#000" }}
                    >
                      {player.nickname[0].toUpperCase()}
                    </div>
                    <span className="truncate">{player.nickname}</span>
                    {hasVoted && selectedPlayerId === player.id && <Check className="w-5 h-5 ml-auto text-primary" />}
                  </Button>
                ))}
              </div>
            </div>
          )
        ) : (
          <div className="flex flex-col items-center gap-6">
            {/* Reveal */}
            <div className="text-center">
              <p className="text-muted-foreground mb-2">This song was picked by</p>
              <div className="flex items-center justify-center gap-3">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold"
                  style={{ backgroundColor: songOwner?.avatar_color, color: "#000" }}
                >
                  {songOwner?.nickname[0].toUpperCase()}
                </div>
                <span className="text-2xl font-bold">{songOwner?.nickname}</span>
              </div>
            </div>

            {/* Vote breakdown */}
            <div className="w-full flex flex-col gap-3">
              <h4 className="text-sm font-medium text-muted-foreground text-center">Vote Breakdown</h4>
              <div className="grid grid-cols-2 gap-3">
                {players.map((player) => {
                  const voterNames = getVoterNames(player.id)
                  const isCorrect = player.id === currentSong.player_id

                  return (
                    <div
                      key={player.id}
                      className={`p-3 rounded-xl ${
                        isCorrect ? "bg-primary/20 ring-2 ring-primary" : "bg-secondary/50"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                          style={{ backgroundColor: player.avatar_color, color: "#000" }}
                        >
                          {player.nickname[0].toUpperCase()}
                        </div>
                        <span className="font-medium truncate">{player.nickname}</span>
                      </div>
                      {voterNames.length > 0 ? (
                        <p className="text-xs text-muted-foreground">Voted by: {voterNames.join(", ")}</p>
                      ) : (
                        <p className="text-xs text-muted-foreground">No votes</p>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Song counter */}
            <p className="text-sm text-muted-foreground">
              Song {room.current_song_index + 1} of {songs.length}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
