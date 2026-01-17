"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { User } from "lucide-react"
import { createPlayer, generateAvatarColor } from "@/lib/game-store"

interface ProfileSetupProps {
  roomId: string
  isHost: boolean
  onComplete: (playerId: string) => void
}

export default function ProfileSetup({ roomId, isHost, onComplete }: ProfileSetupProps) {
  const [nickname, setNickname] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [avatarColor] = useState(generateAvatarColor())

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (nickname.trim().length < 2) {
      setError("Le pseudonyme doit comporter au moins 2 caractères.")
      return
    }

    setIsLoading(true)
    setError("")

    // If host, use the stored player ID
    const hostPlayerId = isHost ? sessionStorage.getItem("playerId") : undefined

    const player = await createPlayer(roomId, nickname.trim(), hostPlayerId || undefined)

    if (player) {
      onComplete(player.id)
    } else {
      setError("Échec de la création du profil. Veuillez réessayer.")
    }

    setIsLoading(false)
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm flex flex-col items-center gap-8">
        {/* Avatar preview */}
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold"
          style={{ backgroundColor: avatarColor, color: "#000" }}
        >
          {nickname ? nickname[0].toUpperCase() : <User className="w-10 h-10" />}
        </div>

        <div className="text-center">
          <h2 className="text-2xl font-bold">Créez votre profil</h2>
          <p className="text-muted-foreground mt-2">Choisissez un pseudonyme pour ce jeu</p>
        </div>

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          <Input
            type="text"
            placeholder="Entrez votre pseudonyme"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={20}
            className="h-14 text-center text-lg rounded-full bg-secondary border-none"
            autoFocus
          />

          {error && <p className="text-destructive text-sm text-center">{error}</p>}

          <Button
            type="submit"
            size="lg"
            className="w-full h-14 text-lg font-semibold rounded-full"
            disabled={isLoading || nickname.trim().length < 2}
          >
            {isLoading ? "Création en cours..." : "Continuer"}
          </Button>
        </form>
      </div>
    </div>
  )
}
