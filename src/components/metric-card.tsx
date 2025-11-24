import { cn } from "@/lib/utils"

interface MetricCardProps {
  label: string
  value: string
  unit: string
  trend?: "down" | "neutral" | "up"
  status?: "ok" | "warning" | "error"
}

export function MetricCard({ label, value, unit, trend, status }: MetricCardProps) {
  return (
    <div className="glass-panel rounded-xl p-5 flex flex-col justify-between relative overflow-hidden">
      <div className="flex justify-between items-start">
        <span className="text-muted-foreground text-xs uppercase tracking-wider font-mono">{label}</span>
        {status === "ok" && (
          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
        )}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-3xl font-bold tracking-tighter text-foreground">{value}</span>
        <span className="text-sm text-muted-foreground font-mono">{unit}</span>
      </div>
      {trend && (
        <div className={cn("text-xs font-mono", trend === "down" ? "text-emerald-400" : "text-muted-foreground")}>
          {trend === "down" ? "↓ 12% vs last trip" : "• Stable"}
        </div>
      )}
    </div>
  )
}
