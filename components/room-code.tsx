"use client"

import { useState } from "react"
import { Copy, Check } from "lucide-react"
import { Button } from "@/components/ui/button"

interface RoomCodeProps {
  code: string
}

export default function RoomCode({ code }: RoomCodeProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex items-center justify-center gap-3 py-4 px-6 bg-secondary/50 backdrop-blur-sm">
      <span className="text-sm text-muted-foreground">Code de la partie:</span>
      <span className="text-xl font-bold tracking-[0.3em] text-primary">{code}</span>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleCopy}>
        {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
      </Button>
    </div>
  )
}
