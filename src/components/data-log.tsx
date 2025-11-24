"use client"

import { useEffect, useRef, useState } from "react"

export function DataLog({ doors, isLocked, isEngineOn }: any) {
  const [logs, setLogs] = useState<string[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)

  const addLog = (msg: string) => {
    const time = new Date().toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
    setLogs((prev) => [`[${time}] ${msg}`, ...prev].slice(0, 50))
  }

  // Monitor changes and log them
  useEffect(() => {
    addLog(`System initialized. Battery: 12.4V`)
  }, [])

  useEffect(() => {
    addLog(`Central locking: ${isLocked ? "ENGAGED" : "DISENGAGED"}`)
  }, [isLocked])

  useEffect(() => {
    addLog(`Engine status: ${isEngineOn ? "RUNNING" : "STOPPED"}`)
  }, [isEngineOn])

  useEffect(() => {
    const openDoors = Object.entries(doors)
      .filter(([_, isOpen]) => isOpen)
      .map(([name]) => name.toUpperCase())
    if (openDoors.length > 0) {
      addLog(`Door sensor alert: ${openDoors.join(", ")} OPEN`)
    }
  }, [doors])

  return (
    <div className="h-full flex flex-col font-mono text-xs">
      <div className="flex items-center justify-between mb-2 border-b border-white/10 pb-2">
        <span className="text-muted-foreground">SYSTEM LOGS</span>
        <div className="flex gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          <span className="text-primary">LIVE</span>
        </div>
      </div>
      <div className="flex-1 overflow-hidden relative">
        <div
          className="absolute inset-0 overflow-y-auto space-y-1 pr-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent"
          ref={scrollRef}
        >
          {logs.map((log, i) => (
            <div key={i} className="text-muted-foreground hover:text-white transition-colors truncate">
              <span className="text-primary/50 mr-2">{">"}</span>
              {log}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
