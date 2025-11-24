"use client"

import { cn } from "@/lib/utils"
import { Lock, Unlock } from "lucide-react"

interface CarVisualizerProps {
  doors: {
    fl: boolean
    fr: boolean
    rl: boolean
    rr: boolean
    trunk: boolean
    hood: boolean
  }
  locks: {
    fl: boolean
    fr: boolean
    rl: boolean
    rr: boolean
  }
  onToggleDoor: (door: string) => void
  onToggleLock: (door: string) => void
}

export function CarVisualizer({ doors, locks, onToggleDoor, onToggleLock }: CarVisualizerProps) {
  const allLocked = Object.values(locks).every(Boolean)

  return (
    <div className="relative w-64 h-96 flex items-center justify-center">
      {/* Radar/Scan Effect */}
      <div className="absolute inset-0 rounded-full border border-primary/20 animate-[spin_4s_linear_infinite] opacity-20" />
      <div className="absolute inset-4 rounded-full border border-primary/10 animate-[spin_6s_linear_infinite_reverse] opacity-20" />

      {/* Car Body Container */}
      <div className="relative w-32 h-64 bg-card rounded-3xl border-2 border-white/10 shadow-2xl flex flex-col items-center transition-all duration-500">
        {/* Windshield */}
        <div className="absolute top-12 w-24 h-16 bg-gradient-to-b from-white/10 to-transparent rounded-t-2xl border-x border-t border-white/5" />

        {/* Roof */}
        <div className="absolute top-28 w-24 h-20 bg-white/5 rounded-lg border border-white/5" />

        {/* Rear Window */}
        <div className="absolute bottom-12 w-24 h-12 bg-gradient-to-t from-white/10 to-transparent rounded-b-2xl border-x border-b border-white/5" />

        {/* Headlights */}
        <div
          className={cn(
            "absolute top-2 left-2 w-6 h-3 rounded-full transition-all duration-300",
            allLocked ? "bg-orange-500/50 shadow-[0_0_10px_rgba(249,115,22,0.5)]" : "bg-white/20",
          )}
        />
        <div
          className={cn(
            "absolute top-2 right-2 w-6 h-3 rounded-full transition-all duration-300",
            allLocked ? "bg-orange-500/50 shadow-[0_0_10px_rgba(249,115,22,0.5)]" : "bg-white/20",
          )}
        />

        {/* Taillights */}
        <div className="absolute bottom-2 left-2 w-6 h-3 bg-red-500/50 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
        <div className="absolute bottom-2 right-2 w-6 h-3 bg-red-500/50 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.5)]" />

        {/* Lock Status Indicator (Center) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
          <div
            className={cn(
              "w-2 h-2 rounded-full transition-colors duration-300",
              allLocked ? "bg-red-500 shadow-[0_0_10px_red]" : "bg-emerald-500 shadow-[0_0_10px_emerald]",
            )}
          />
        </div>

        {/* Doors */}
        {/* Front Left */}
        <Door
          isOpen={doors.fl}
          isLocked={locks.fl}
          onClick={() => onToggleDoor("fl")}
          onLockToggle={() => onToggleLock("fl")}
          className="top-16 -left-1.5 origin-[top_right]"
          label="FL"
          side="left"
        />

        {/* Front Right */}
        <Door
          isOpen={doors.fr}
          isLocked={locks.fr}
          onClick={() => onToggleDoor("fr")}
          onLockToggle={() => onToggleLock("fr")}
          className="top-16 -right-1.5 origin-[top_left]"
          label="FR"
          side="right"
        />

        {/* Rear Left */}
        <Door
          isOpen={doors.rl}
          isLocked={locks.rl}
          onClick={() => onToggleDoor("rl")}
          onLockToggle={() => onToggleLock("rl")}
          className="bottom-20 -left-1.5 origin-[top_right] h-16"
          label="RL"
          side="left"
        />

        {/* Rear Right */}
        <Door
          isOpen={doors.rr}
          isLocked={locks.rr}
          onClick={() => onToggleDoor("rr")}
          onLockToggle={() => onToggleLock("rr")}
          className="bottom-20 -right-1.5 origin-[top_left] h-16"
          label="RR"
          side="right"
        />

        {/* Hood */}
        <div
          onClick={() => onToggleDoor("hood")}
          className={cn(
            "absolute -top-1 w-24 h-12 bg-card border border-white/20 rounded-t-3xl cursor-pointer transition-all duration-500 origin-bottom hover:bg-white/5",
            doors.hood && "rotate-x-180 -translate-y-8 opacity-80 border-primary/50",
          )}
        />

        {/* Trunk */}
        <div
          onClick={() => onToggleDoor("trunk")}
          className={cn(
            "absolute -bottom-1 w-24 h-10 bg-card border border-white/20 rounded-b-3xl cursor-pointer transition-all duration-500 origin-top hover:bg-white/5",
            doors.trunk && "rotate-x-180 translate-y-8 opacity-80 border-primary/50",
          )}
        />
      </div>
    </div>
  )
}

function Door({
  isOpen,
  isLocked,
  onClick,
  onLockToggle,
  className,
  label,
  side,
}: {
  isOpen: boolean
  isLocked: boolean
  onClick: () => void
  onLockToggle: () => void
  className?: string
  label: string
  side: "left" | "right"
}) {
  return (
    <div
      className={cn(
        "absolute w-2 h-20 bg-card border border-white/30 transition-all duration-500 z-30 flex items-center justify-center group",
        isOpen ? "bg-primary/10 border-primary shadow-[0_0_15px_rgba(var(--primary),0.3)]" : "hover:bg-white/10",
        // Specific rotation based on side (inferred from className or passed explicitly would be better, but using group classes for now)
        side === "left" && isOpen && "rotate-45 translate-x-1",
        side === "right" && isOpen && "-rotate-45 -translate-x-1",
        className,
      )}
    >
      {/* Door Handle / Click Area */}
      <div onClick={onClick} className="absolute inset-0 cursor-pointer" />

      {/* Lock Icon - Clickable independently */}
      <div
        onClick={(e) => {
          e.stopPropagation()
          onLockToggle()
        }}
        className={cn(
          "absolute z-40 w-4 h-4 flex items-center justify-center rounded-full transition-all duration-200 cursor-pointer hover:scale-110",
          // Position lock icon based on door side
          className?.includes("left") ? "-right-2" : "-left-2",
          isLocked ? "bg-red-500 text-white" : "bg-emerald-500 text-white",
        )}
      >
        {isLocked ? <Lock className="w-2.5 h-2.5" /> : <Unlock className="w-2.5 h-2.5" />}
      </div>

      <span
        className={cn(
          "absolute text-[8px] font-mono text-primary opacity-0 transition-opacity pointer-events-none",
          isOpen ? "opacity-100" : "group-hover:opacity-100",
          // Adjust label position based on side
          className?.includes("left") ? "-left-4" : "-right-4",
        )}
      >
        {label}
      </span>
    </div>
  )
}
