import type { MockSong } from "./types"

export const mockSongs: MockSong[] = [
  {
    id: "1",
    title: "Blinding Lights",
    artist: "The Weeknd",
    cover_url: "/album-cover-neon-synthwave.jpg",
    preview_url: "/audio/preview1.mp3",
  },
  {
    id: "2",
    title: "Anti-Hero",
    artist: "Taylor Swift",
    cover_url: "/album-cover-purple-aesthetic.jpg",
    preview_url: "/audio/preview2.mp3",
  },
  {
    id: "3",
    title: "As It Was",
    artist: "Harry Styles",
    cover_url: "/album-cover-retro-yellow.jpg",
    preview_url: "/audio/preview3.mp3",
  },
  {
    id: "4",
    title: "Bad Habit",
    artist: "Steve Lacy",
    cover_url: "/album-cover-colorful-abstract.jpg",
    preview_url: "/audio/preview4.mp3",
  },
  {
    id: "5",
    title: "Heat Waves",
    artist: "Glass Animals",
    cover_url: "/album-cover-dreamlike-blue.jpg",
    preview_url: "/audio/preview5.mp3",
  },
  {
    id: "6",
    title: "Levitating",
    artist: "Dua Lipa",
    cover_url: "/album-cover-disco-sparkle.jpg",
    preview_url: "/audio/preview6.mp3",
  },
  {
    id: "7",
    title: "Peaches",
    artist: "Justin Bieber",
    cover_url: "/album-cover-peach-pink.jpg",
    preview_url: "/audio/preview7.mp3",
  },
  {
    id: "8",
    title: "Stay",
    artist: "The Kid LAROI & Justin Bieber",
    cover_url: "/album-cover-minimal-white.jpg",
    preview_url: "/audio/preview8.mp3",
  },
  {
    id: "9",
    title: "Montero",
    artist: "Lil Nas X",
    cover_url: "/album-cover-red-flames.jpg",
    preview_url: "/audio/preview9.mp3",
  },
  {
    id: "10",
    title: "Good 4 U",
    artist: "Olivia Rodrigo",
    cover_url: "/album-cover-punk-rock.jpg",
    preview_url: "/audio/preview10.mp3",
  },
  {
    id: "11",
    title: "Drivers License",
    artist: "Olivia Rodrigo",
    cover_url: "/album-cover-sad-blue-car.jpg",
    preview_url: "/audio/preview11.mp3",
  },
  {
    id: "12",
    title: "Kiss Me More",
    artist: "Doja Cat ft. SZA",
    cover_url: "/album-cover-pink-clouds.jpg",
    preview_url: "/audio/preview12.mp3",
  },
  {
    id: "13",
    title: "Save Your Tears",
    artist: "The Weeknd",
    cover_url: "/album-cover-dark-moody.jpg",
    preview_url: "/audio/preview13.mp3",
  },
  {
    id: "14",
    title: "Industry Baby",
    artist: "Lil Nas X & Jack Harlow",
    cover_url: "/album-cover-bold-orange.jpg",
    preview_url: "/audio/preview14.mp3",
  },
  {
    id: "15",
    title: "Shivers",
    artist: "Ed Sheeran",
    cover_url: "/album-cover-equals-sign.jpg",
    preview_url: "/audio/preview15.mp3",
  },
  {
    id: "16",
    title: "Woman",
    artist: "Doja Cat",
    cover_url: "/placeholder.svg?height=60&width=60",
    preview_url: "/audio/preview16.mp3",
  },
  {
    id: "17",
    title: "Happier Than Ever",
    artist: "Billie Eilish",
    cover_url: "/placeholder.svg?height=60&width=60",
    preview_url: "/audio/preview17.mp3",
  },
  {
    id: "18",
    title: "Butter",
    artist: "BTS",
    cover_url: "/placeholder.svg?height=60&width=60",
    preview_url: "/audio/preview18.mp3",
  },
  {
    id: "19",
    title: "Easy On Me",
    artist: "Adele",
    cover_url: "/placeholder.svg?height=60&width=60",
    preview_url: "/audio/preview19.mp3",
  },
  {
    id: "20",
    title: "Essence",
    artist: "Wizkid ft. Tems",
    cover_url: "/placeholder.svg?height=60&width=60",
    preview_url: "/audio/preview20.mp3",
  },
]

export function searchSongs(query: string): MockSong[] {
  const lowerQuery = query.toLowerCase()
  return mockSongs.filter(
    (song) => song.title.toLowerCase().includes(lowerQuery) || song.artist.toLowerCase().includes(lowerQuery),
  )
}
