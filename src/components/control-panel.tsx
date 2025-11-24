"use client"

import { Lock, Unlock, Power } from "lucide-react"
import { cn } from "@/lib/utils"

interface ControlPanelProps {
  isLocked: boolean
  toggleLock: () => void
  isEngineOn: boolean
  toggleEngine: () => void
}

export function ControlPanel({ isLocked, toggleLock, isEngineOn, toggleEngine }: ControlPanelProps) {
  return (
    <div className="flex gap-4 w-full justify-center">
      <button
        onClick={toggleLock}
        className={cn(
          "flex flex-col items-center justify-center w-20 h-20 rounded-xl border transition-all duration-200 active:scale-95",
          isLocked
            ? "bg-primary/10 border-primary text-primary shadow-[0_0_15px_rgba(var(--primary),0.2)]"
            : "bg-card border-white/10 text-muted-foreground hover:bg-white/5",
        )}
      >
        {isLocked ? <Lock className="w-6 h-6 mb-2" /> : <Unlock className="w-6 h-6 mb-2" />}
        <span className="text-[10px] font-mono uppercase">{isLocked ? "Locked" : "Unlocked"}</span>
      </button>

      <button
        onClick={toggleEngine}
        className={cn(
          "flex flex-col items-center justify-center w-20 h-20 rounded-xl border transition-all duration-200 active:scale-95",
          isEngineOn
            ? "bg-orange-500/10 border-orange-500 text-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.2)]"
            : "bg-card border-white/10 text-muted-foreground hover:bg-white/5",
        )}
      >
        <Power className="w-6 h-6 mb-2" />
        <span className="text-[10px] font-mono uppercase">{isEngineOn ? "Stop" : "Start"}</span>
      </button>
    </div>
  )
}
