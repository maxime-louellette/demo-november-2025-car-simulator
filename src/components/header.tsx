import { Activity, Wifi } from "lucide-react"

export function Header() {
  return (
    <header className="flex items-center justify-between py-2 px-1">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
          <Activity className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            V-DIAG <span className="text-primary">PRO</span>
          </h1>
          <p className="text-xs text-muted-foreground font-mono">OBD-II DIAGNOSTIC INTERFACE</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-mono text-emerald-400">SYSTEM ONLINE</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Wifi className="w-4 h-4" />
          <span className="text-xs font-mono">5G CONNECTED</span>
        </div>
        <div className="text-right">
          <div className="text-sm font-bold text-white">14:02</div>
          <div className="text-xs text-muted-foreground font-mono">OCT 24</div>
        </div>
      </div>
    </header>
  )
}
