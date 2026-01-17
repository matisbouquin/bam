"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { createClient, supabaseClient } from "@/lib/supabase/client"
import { joinRoom } from "@/lib/game-store"
import type { Room } from "@/lib/types"
import ProfileSetup from "@/components/profile-setup"
import MusicHub from "@/components/music-hub"
import GamePlay from "@/components/game-play"
import Podium from "@/components/podium"
import RoomCode from "@/components/room-code"

export default function RoomPage() {
  const params = useParams()
  const router = useRouter()
  const code = params.code as string

  const [room, setRoom] = useState<Room | null>(null)
  const [playerId, setPlayerId] = useState<string | null>(null)
  const [isHost, setIsHost] = useState(false)
  const [hasProfile, setHasProfile] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const initRoom = async () => {
      const foundRoom = await joinRoom(code)
      if (!foundRoom) {
        router.push("/")
        return
      }
      setRoom(foundRoom)

      // Check if player ID exists in session storage
      const storedPlayerId = sessionStorage.getItem("playerId")
      const storedIsHost = sessionStorage.getItem("isHost") === "true"

      if (storedPlayerId) {
        setPlayerId(storedPlayerId)
        setHasProfile(true)
      } else {
        // No playerId means profile setup is needed (even for host)
        setHasProfile(false)
      }
      setIsHost(storedIsHost)
      setIsLoading(false)
    }

    initRoom()
  }, [code, router])

  // Subscribe to room changes
  useEffect(() => {
    if (!room) return

    const supabase = supabaseClient;
    const channel = supabase
      .channel(`room-${room.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "rooms",
          filter: `id=eq.${room.id}`,
        },
        (payload) => {
          if (payload.new) {
            setRoom(payload.new as Room)
          }
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [room])

  const handleProfileComplete = (newPlayerId: string) => {
    setPlayerId(newPlayerId)
    sessionStorage.setItem("playerId", newPlayerId)
    setHasProfile(true)
  }

  if (isLoading) {
    return (
      <main className="min-h-svh flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </main>
    )
  }

  if (!room) {
    return null
  }

  // Show profile setup if player hasn't set up their profile yet
  if (!hasProfile) {
    return (
      <main className="min-h-svh flex flex-col">
        <RoomCode code={room.code} />
        <ProfileSetup roomId={room.id} isHost={isHost} onComplete={handleProfileComplete} />
      </main>
    )
  }

  // Show different screens based on room status
  if (room.status === "waiting") {
    return (
      <main className="min-h-svh flex flex-col">
        <RoomCode code={room.code} />
        <MusicHub room={room} playerId={playerId!} isHost={isHost} />
      </main>
    )
  }

  if (room.status === "playing") {
    return (
      <main className="min-h-svh flex flex-col">
        <GamePlay room={room} playerId={playerId!} />
      </main>
    )
  }

  if (room.status === "finished") {
    return (
      <main className="min-h-svh flex flex-col">
        <Podium room={room} playerId={playerId!} isHost={isHost} />
      </main>
    )
  }

  return null
}
