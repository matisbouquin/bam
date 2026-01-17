import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get("q")

  if (!query) {
    return NextResponse.json({ error: "Query parameter required" }, { status: 400 })
  }

  try {
    // Search Deezer
    const searchResponse = await fetch(
    `https://api.deezer.com/search/track?q=${encodeURIComponent(query)}&limit=20`,
    {
      cache: "no-store",
      next: { revalidate: 0 },
    })

    if (!searchResponse.ok) {
      throw new Error("Deezer search failed")
    }

    const searchData = await searchResponse.json()

    // Transform to our Song format
    const songs = searchData.data.map((track: any) => ({
      id: track.id,
      title: track.title,
      artist: track.artist.name,
      album: track.album.title,
      cover: track.album.cover_medium || "/abstract-music-album.png",
      previewUrl: track.preview,
      duration: track.duration,
    }))

    return NextResponse.json({ songs })
  } catch (error) {
    console.error("Deezer search error:", error)
    return NextResponse.json({ error: "Failed to search Deezer" }, { status: 500 })
  }
}

