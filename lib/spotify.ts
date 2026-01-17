import type { Song } from "./types"

export async function searchSpotify(query: string): Promise<Song[]> {
  if (!query.trim()) return []

  try {
    const response = await fetch(`/api/spotify/search?q=${encodeURIComponent(query)}`)

    if (!response.ok) {
      throw new Error("Search failed")
    }

    const data = await response.json()
    return data.songs
  } catch (error) {
    console.error("Spotify search error:", error)
    return []
  }
}
