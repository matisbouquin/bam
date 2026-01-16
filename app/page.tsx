"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Music2, Users, Sparkles } from "lucide-react"
import { createRoom, joinRoom } from "@/lib/game-store"

export default function HomePage() {
  const router = useRouter()
  const [showJoin, setShowJoin] = useState(false)
  const [roomCode, setRoomCode] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleCreateRoom = async () => {
    setIsLoading(true)
    setError("")

    const result = await createRoom()
    if (result) {
      sessionStorage.setItem("isHost", "true")
      sessionStorage.setItem("pendingRoomId", result.room.id)
      // Remove any existing playerId so host goes to profile setup
      sessionStorage.removeItem("playerId")
      router.push(`/room/${result.room.code}`)
    } else {
      setError("Failed to create room. Please try again.")
    }
    setIsLoading(false)
  }

  const handleJoinRoom = async () => {
    if (roomCode.length < 4) {
      setError("Please enter a valid room code")
      return
    }

    setIsLoading(true)
    setError("")

    const room = await joinRoom(roomCode)
    if (room) {
      sessionStorage.setItem("isHost", "false")
      router.push(`/room/${room.code}`)
    } else {
      setError("Room not found. Check the code and try again.")
    }
    setIsLoading(false)
  }

  return (
    <main className="min-h-svh flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />

      <div className="w-full max-w-sm flex flex-col items-center gap-12 relative z-10">
        {/* Logo and title */}
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center animate-pulse-glow">
            <Music2 className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-balance">Who Picked This?</h1>
          <p className="text-muted-foreground text-lg">Le jeu collaboratif de devinettes musicalesThe collaborative music guessing game</p>
        </div>

        {/* Features */}
        <div className="flex gap-8 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            <span>Multiplayer</span>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <span>Real-time</span>
          </div>
        </div>

        {/* Action buttons */}
        {!showJoin ? (
          <div className="w-full flex flex-col gap-4">
            <Button
              size="lg"
              className="w-full h-14 text-lg font-semibold rounded-full"
              onClick={handleCreateRoom}
              disabled={isLoading}
            >
              {isLoading ? "Création en cours..." : "Créer une partie"}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-full h-14 text-lg font-semibold rounded-full bg-transparent"
              onClick={() => setShowJoin(true)}
            >
              Rejoindre une partie
            </Button>
          </div>
        ) : (
          <div className="w-full flex flex-col gap-4">
            <Input
              type="text"
              placeholder="Entrez le code de la partie"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              maxLength={4}
              className="h-14 text-center text-2xl font-bold tracking-[0.5em] uppercase rounded-full bg-secondary border-none"
              autoFocus
            />
            <Button
              size="lg"
              className="w-full h-14 text-lg font-semibold rounded-full"
              onClick={handleJoinRoom}
              disabled={isLoading || roomCode.length < 4}
            >
              {isLoading ? "Rejoindre..." : "Rejoindre la partie"}
            </Button>
            <Button
              size="lg"
              variant="ghost"
              className="w-full"
              onClick={() => {
                setShowJoin(false)
                setRoomCode("")
                setError("")
              }}
            >
              Retour
            </Button>
          </div>
        )}

        {error && <p className="text-destructive text-sm text-center">{error}</p>}
      </div>
    </main>
  )
}
