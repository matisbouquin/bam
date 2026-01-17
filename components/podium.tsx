"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Crown, Trophy, Medal, RotateCcw, Home } from "lucide-react"
import { getPlayers, resetRoom } from "@/lib/game-store"
import type { Room, Player } from "@/lib/types"
import Confetti from "@/components/confetti"

interface PodiumProps {
  room: Room
  playerId: string
  isHost: boolean
}

export default function Podium({ room, playerId, isHost }: PodiumProps) {
  const router = useRouter()
  const [players, setPlayers] = useState<Player[]>([])
  const [showConfetti, setShowConfetti] = useState(true)

  const fetchPlayers = useCallback(async () => {
    const roomPlayers = await getPlayers(room.id)
    // Sort by score descending
    const sorted = [...roomPlayers].sort((a, b) => b.score - a.score)
    setPlayers(sorted)
  }, [room.id])

  useEffect(() => {
    fetchPlayers()

    // Stop confetti after 5 seconds
    const timer = setTimeout(() => setShowConfetti(false), 5000)
    return () => clearTimeout(timer)
  }, [fetchPlayers])

  const handlePlayAgain = async () => {
    await resetRoom(room.id)
  }

  const handleGoHome = () => {
    sessionStorage.clear()
    router.push("/")
  }

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Crown className="w-6 h-6 text-yellow-400" />
      case 1:
        return <Trophy className="w-5 h-5 text-gray-400" />
      case 2:
        return <Medal className="w-5 h-5 text-amber-600" />
      default:
        return null
    }
  }

  const currentPlayer = players.find((p) => p.id === playerId)
  const myRank = players.findIndex((p) => p.id === playerId) + 1

  return (
    <div className="flex-1 flex flex-col items-center p-6 relative">
      {showConfetti && <Confetti />}

      <div className="flex-1 flex flex-col items-center justify-center gap-8 w-full max-w-md">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">Fin de partie !</h1>
          {currentPlayer && (
            <p className="text-muted-foreground">
              Vous avez terminé en {myRank}
              {myRank === 1 ? "st" : myRank === 2 ? "nd" : myRank === 3 ? "rd" : "th"} place avec {currentPlayer.score}{" "}
              point{currentPlayer.score !== 1 ? "s" : ""}
            </p>
          )}
        </div>

        {/* Podium */}
        <div className="w-full">
          {/* Top 3 */}
          {players.length >= 3 && (
            <div className="flex items-end justify-center gap-4 mb-8">
              {/* 2nd place */}
              <div className="flex flex-col items-center">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center text-lg font-bold mb-2"
                  style={{ backgroundColor: players[1]?.avatar_color, color: "#000" }}
                >
                  {players[1]?.nickname[0].toUpperCase()}
                </div>
                <span className="text-sm font-medium truncate max-w-20">{players[1]?.nickname}</span>
                <div className="w-20 h-16 bg-gray-600 rounded-t-lg mt-2 flex items-center justify-center">
                  <span className="text-2xl font-bold">2</span>
                </div>
              </div>

              {/* 1st place */}
              <div className="flex flex-col items-center">
                <Crown className="w-8 h-8 text-yellow-400 mb-1" />
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center text-xl font-bold mb-2 ring-4 ring-yellow-400"
                  style={{ backgroundColor: players[0]?.avatar_color, color: "#000" }}
                >
                  {players[0]?.nickname[0].toUpperCase()}
                </div>
                <span className="text-sm font-medium truncate max-w-24">{players[0]?.nickname}</span>
                <div className="w-24 h-24 bg-yellow-600 rounded-t-lg mt-2 flex items-center justify-center">
                  <span className="text-3xl font-bold">1</span>
                </div>
              </div>

              {/* 3rd place */}
              <div className="flex flex-col items-center">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center text-md font-bold mb-2"
                  style={{ backgroundColor: players[2]?.avatar_color, color: "#000" }}
                >
                  {players[2]?.nickname[0].toUpperCase()}
                </div>
                <span className="text-sm font-medium truncate max-w-16">{players[2]?.nickname}</span>
                <div className="w-16 h-12 bg-amber-700 rounded-t-lg mt-2 flex items-center justify-center">
                  <span className="text-xl font-bold">3</span>
                </div>
              </div>
            </div>
          )}

          {/* Full leaderboard */}
          <div className="flex flex-col gap-2">
            {players.map((player, index) => (
              <div
                key={player.id}
                className={`flex items-center gap-3 p-3 rounded-xl ${
                  player.id === playerId ? "bg-primary/20 ring-1 ring-primary" : "bg-card"
                }`}
              >
                <span className="w-8 text-center font-bold text-muted-foreground">{index + 1}</span>
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
                  style={{ backgroundColor: player.avatar_color, color: "#000" }}
                >
                  {player.nickname[0].toUpperCase()}
                </div>
                <span className="flex-1 font-medium truncate">{player.nickname}</span>
                {getRankIcon(index)}
                <span className="font-bold text-lg">{player.score}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="w-full max-w-md flex gap-3 mt-8">
        <Button variant="outline" size="lg" className="flex-1 h-14 rounded-full bg-transparent" onClick={handleGoHome}>
          <Home className="w-5 h-5 mr-2" />
          Accueil
        </Button>
        {isHost && (
          <Button size="lg" className="flex-1 h-14 rounded-full" onClick={handlePlayAgain}>
            <RotateCcw className="w-5 h-5 mr-2" />
            Jouer à nouveau
          </Button>
        )}
      </div>
    </div>
  )
}
