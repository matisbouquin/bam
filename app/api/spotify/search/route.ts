import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get("q")

  if (!query) {
    return NextResponse.json({ error: "Query parameter required" }, { status: 400 })
  }

  try {
    // Get access token from our token endpoint
    const tokenResponse = await fetch(new URL("/api/spotify/token", request.url))
    const tokenData = await tokenResponse.json()

    if (!tokenData.access_token) {
      throw new Error("Failed to get access token")
    }

    // Search Spotify
    const searchResponse = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=20`,
      {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      },
    )

    if (!searchResponse.ok) {
      throw new Error("Spotify search failed")
    }

    const searchData = await searchResponse.json()

    // Transform to our Song format
    const songs = searchData.tracks.items.map((track: any) => ({
      id: track.id,
      title: track.name,
      artist: track.artists.map((a: any) => a.name).join(", "),
      album: track.album.name,
      cover: track.album.images[0]?.url || "/abstract-music-album.png",
      previewUrl: track.preview_url,
      duration: track.duration_ms,
    }))

    return NextResponse.json({ songs })
  } catch (error) {
    console.error("Spotify search error:", error)
    return NextResponse.json({ error: "Failed to search Spotify" }, { status: 500 })
  }
}
