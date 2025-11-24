"use client"

import type React from "react"

import { cn } from "@/lib/utils"
import { useState, useRef, useEffect, useCallback } from "react"

interface DashboardGaugesProps {
  speed: number
  rpm: number
  fuel: number
  temp: number
  odometer: number
  onFuelChange?: (value: number) => void
  onOdometerChange?: (value: number) => void
  onSpeedChange?: (value: number) => void
}

export function DashboardGauges({
  speed,
  rpm,
  fuel,
  temp,
  odometer,
  onFuelChange,
  onOdometerChange,
  onSpeedChange,
}: DashboardGaugesProps) {
  const [isEditingOdometer, setIsEditingOdometer] = useState(false)
  const [localOdometer, setLocalOdometer] = useState(odometer.toString())
  const inputRef = useRef<HTMLInputElement>(null)

  const gaugeRef = useRef<HTMLDivElement>(null)
  const [isDraggingSpeed, setIsDraggingSpeed] = useState(false)

  useEffect(() => {
    if (isEditingOdometer && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isEditingOdometer])

  useEffect(() => {
    if (!isEditingOdometer) {
      setLocalOdometer(odometer.toFixed(1))
    }
  }, [odometer, isEditingOdometer])

  const handleSpeedInteraction = useCallback(
    (e: MouseEvent | TouchEvent | React.MouseEvent | React.TouchEvent) => {
      if (!onSpeedChange || !gaugeRef.current) return

      const rect = gaugeRef.current.getBoundingClientRect()
      const clientX = "touches" in e ? e.touches[0].clientX : (e as MouseEvent).clientX
      const clientY = "touches" in e ? e.touches[0].clientY : (e as MouseEvent).clientY

      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2

      // Calculate angle from center
      const dx = clientX - centerX
      const dy = clientY - centerY
      let angle = Math.atan2(dy, dx) * (180 / Math.PI)

      // Adjust angle to match gauge orientation (0 at bottom)
      // Our gauge goes from 135deg (0kmh) to 405deg (240kmh) visually
      // atan2 returns -180 to 180.
      // 90 is bottom, 180 is left, 0 is right, -90 is top.

      // Map to 0-360 starting from 9 o'clock (180 deg)
      // const chartAngle = angle + 180 // 0 at left, 90 at top, 180 at right, 270 at bottom

      // We want 0 speed at roughly 135 degrees (bottom left)
      // and max speed at 45 degrees (bottom right)
      // Let's simplify: map angle to 0-1 range based on start/end angles

      // Standardize angle to positive 0-360
      if (angle < 0) angle += 360

      // 135 degrees is start (bottom left)
      // 45 degrees is end (bottom right)
      // This is a 270 degree arc starting at 135

      // Convert to gauge relative angle (0 at start)
      let gaugeAngle = angle - 135
      if (gaugeAngle < 0) gaugeAngle += 360

      // Clamp to valid range (0 to 270)
      // If user drags in the bottom gap (270-360), snap to nearest
      if (gaugeAngle > 270) {
        gaugeAngle = gaugeAngle > 315 ? 0 : 270
      }

      const newSpeed = (gaugeAngle / 270) * 240
      onSpeedChange(Math.max(0, Math.min(240, newSpeed)))
    },
    [onSpeedChange],
  )

  useEffect(() => {
    const handleGlobalMove = (e: MouseEvent | TouchEvent) => {
      if (isDraggingSpeed) {
        e.preventDefault()
        handleSpeedInteraction(e)
      }
    }

    const handleGlobalUp = () => {
      setIsDraggingSpeed(false)
    }

    if (isDraggingSpeed) {
      window.addEventListener("mousemove", handleGlobalMove, { passive: false })
      window.addEventListener("mouseup", handleGlobalUp)
      window.addEventListener("touchmove", handleGlobalMove, { passive: false })
      window.addEventListener("touchend", handleGlobalUp)
    }

    return () => {
      window.removeEventListener("mousemove", handleGlobalMove)
      window.removeEventListener("mouseup", handleGlobalUp)
      window.removeEventListener("touchmove", handleGlobalMove)
      window.removeEventListener("touchend", handleGlobalUp)
    }
  }, [isDraggingSpeed, handleSpeedInteraction])

  const handleOdometerSubmit = () => {
    setIsEditingOdometer(false)
    if (onOdometerChange) {
      const val = Number.parseFloat(localOdometer)
      if (!isNaN(val)) {
        onOdometerChange(val)
      }
    }
  }

  const renderTicks = () => {
    const ticks = []
    for (let i = 0; i <= 240; i += 20) {
      const rotation = 135 + (i / 240) * 270
      const isMajor = i % 40 === 0
      ticks.push(
        <div
          key={i}
          className="absolute top-0 left-1/2 -translate-x-1/2 h-full w-0.5 pointer-events-none"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          <div className={cn("absolute top-2 w-full bg-white/20", isMajor ? "h-4 bg-white/40" : "h-2")} />
          {isMajor && (
            <span
              className="absolute top-8 left-1/2 -translate-x-1/2 -rotate-[var(--rotation)] text-xs font-mono text-muted-foreground"
              style={{ "--rotation": `${rotation}deg` } as any}
            >
              {i}
            </span>
          )}
        </div>,
      )
    }
    return ticks
  }

  return (
    <div className="flex flex-col h-full justify-between">
      <div className="flex items-start justify-between mb-4">
        <div className="relative w-64 h-64 mx-auto md:mx-0">
          {/* Interactive Area */}
          <div
            ref={gaugeRef}
            className={cn(
              "absolute inset-0 rounded-full z-20 cursor-grab active:cursor-grabbing",
              isDraggingSpeed && "cursor-grabbing",
            )}
            onMouseDown={(e) => {
              setIsDraggingSpeed(true)
              handleSpeedInteraction(e)
            }}
            onTouchStart={(e) => {
              setIsDraggingSpeed(true)
              handleSpeedInteraction(e)
            }}
          />

          {/* Gauge Background */}
          <div className="absolute inset-0 rounded-full border-4 border-white/5 bg-black/20 backdrop-blur-sm shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]" />

          {/* Ticks */}
          <div className="absolute inset-0 rounded-full">{renderTicks()}</div>

          {/* Progress Arc (SVG) */}
          <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
            <circle
              cx="50%"
              cy="50%"
              r="44%"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              className="text-primary transition-all duration-100 ease-out opacity-80"
              strokeDasharray={`${2 * Math.PI * 44 * 0.75}% 1000%`} // 75% of circle (270deg)
              strokeDashoffset={`${2 * Math.PI * 44 * 0.75 * (1 - speed / 240)}%`}
              strokeLinecap="round"
              style={{ transform: "rotate(135deg)", transformOrigin: "center" }}
            />
          </svg>

          {/* Needle */}
          <div
            className="absolute inset-0 pointer-events-none transition-transform duration-300 ease-out will-change-transform"
            style={{ transform: `rotate(${135 + (speed / 240) * 270}deg)` }}
          >
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-1 h-1/2 origin-bottom">
              <div className="w-full h-2/3 bg-gradient-to-b from-primary to-transparent shadow-[0_0_10px_var(--primary)]" />
            </div>
          </div>

          {/* Center Display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <div className="text-5xl font-bold text-white tracking-tighter tabular-nums">{speed.toFixed(0)}</div>
            <div className="text-sm text-muted-foreground font-mono mt-1">KM/H</div>
          </div>
        </div>

        <div className="flex flex-col items-end pt-4">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-mono font-bold text-white">{(rpm / 1000).toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">x1000 RPM</span>
          </div>
          <div className="flex gap-0.5 mt-2">
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "w-1.5 h-4 rounded-sm transition-all duration-100",
                  i < (rpm / 8000) * 20
                    ? i > 16
                      ? "bg-red-500 shadow-[0_0_8px_red]"
                      : "bg-primary shadow-[0_0_5px_var(--primary)]"
                    : "bg-white/5",
                )}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-12">
        {/* Fuel Gauge */}
        <div className="relative group">
          <div className="flex justify-between text-xs text-muted-foreground font-mono mb-2">
            <span>E</span>
            <span>FUEL</span>
            <span>F</span>
          </div>
          <div className="relative h-4 flex items-center">
            <div className="absolute inset-0 h-2 bg-white/10 rounded-full overflow-hidden my-auto pointer-events-none">
              <div
                className={cn(
                  "h-full transition-all duration-500 ease-out relative",
                  fuel < 20 ? "bg-red-500" : "bg-white",
                )}
                style={{ width: `${fuel}%` }}
              >
                <div className="absolute right-0 top-0 bottom-0 w-2 bg-white shadow-[0_0_10px_white]" />
              </div>
            </div>
            {onFuelChange && (
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={fuel}
                onChange={(e) => onFuelChange(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                title="Adjust Fuel Level"
              />
            )}
          </div>
          <div className="mt-2 text-right text-sm font-mono text-white group-hover:text-primary transition-colors">
            {fuel.toFixed(0)}%
          </div>
        </div>

        {/* Temp Gauge */}
        <div className="relative">
          <div className="flex justify-between text-xs text-muted-foreground font-mono mb-2">
            <span>C</span>
            <span>TEMP</span>
            <span>H</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full transition-all duration-500 ease-out relative",
                temp > 110 ? "bg-red-500" : "bg-white",
              )}
              style={{ width: `${(temp / 130) * 100}%` }}
            >
              <div className="absolute right-0 top-0 bottom-0 w-2 bg-white shadow-[0_0_10px_white]" />
            </div>
          </div>
          <div className="mt-2 text-right text-sm font-mono text-white">{temp}°C</div>
        </div>
      </div>

      <div className="mt-auto pt-8 flex justify-center">
        <div
          className={cn(
            "bg-black/40 border border-white/10 px-4 py-2 rounded-lg transition-colors",
            onOdometerChange && "cursor-pointer hover:border-primary/50",
          )}
          onClick={() => onOdometerChange && setIsEditingOdometer(true)}
        >
          {isEditingOdometer ? (
            <input
              ref={inputRef}
              type="number"
              value={localOdometer}
              onChange={(e) => setLocalOdometer(e.target.value)}
              onBlur={handleOdometerSubmit}
              onKeyDown={(e) => e.key === "Enter" && handleOdometerSubmit()}
              className="bg-transparent font-mono text-xl tracking-[0.2em] text-primary/80 shadow-primary outline-none w-[180px] text-center"
            />
          ) : (
            <>
              <span className="font-mono text-xl tracking-[0.2em] text-primary/80 shadow-primary">
                {odometer
                  .toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
                  .padStart(8, "0")}
              </span>
              <span className="text-xs text-muted-foreground ml-2">KM</span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
