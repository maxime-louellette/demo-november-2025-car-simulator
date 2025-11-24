import { CarVisualizer } from "@/components/car-visualizer"
import { DashboardGauges } from "@/components/dashboard-gauges"
import { ControlPanel } from "@/components/control-panel"
import { DataLog } from "@/components/data-log"
import { Header } from "@/components/header"
import { MetricCard } from "@/components/metric-card"
import {
  useDoors,
  useObd2,
  useUpdateDoor,
  useUpdateObd2,
  useLockAllDoors,
  useUnlockAllDoors,
} from "@/hooks/use-vehicle"

export default function App() {
  // API Hooks
  const { data: doorsData, isLoading: doorsLoading } = useDoors()
  const { data: obd2Data, isLoading: obd2Loading } = useObd2()

  const updateDoor = useUpdateDoor()
  const updateObd2 = useUpdateObd2()
  const lockAll = useLockAllDoors()
  const unlockAll = useUnlockAllDoors()

  // Map UI door IDs to API door IDs
  const doorIdMap: Record<string, string> = {
    fl: "row1_driver",
    fr: "row1_passenger",
    rl: "row2_driver",
    rr: "row2_passenger",
  }

  // Transform API door data to component format
  const doorsMap = doorsData || {}

  const doorsUi = {
    fl: doorsMap[doorIdMap.fl]?.is_open ?? false,
    fr: doorsMap[doorIdMap.fr]?.is_open ?? false,
    rl: doorsMap[doorIdMap.rl]?.is_open ?? false,
    rr: doorsMap[doorIdMap.rr]?.is_open ?? false,
    trunk: doorsMap["trunk"]?.is_open ?? false,
    hood: doorsMap["hood"]?.is_open ?? false,
  }

  const locksUi = {
    fl: doorsMap[doorIdMap.fl]?.is_locked ?? false,
    fr: doorsMap[doorIdMap.fr]?.is_locked ?? false,
    rl: doorsMap[doorIdMap.rl]?.is_locked ?? false,
    rr: doorsMap[doorIdMap.rr]?.is_locked ?? false,
  }

  const isEngineOn = (obd2Data?.engine_rpm ?? 0) > 0
  const speed = obd2Data?.vehicle_speed ?? 0
  const rpm = obd2Data?.engine_rpm ?? 0
  const fuel = obd2Data?.fuel_level ?? 0
  const odometer = obd2Data?.odometer ?? 0
  const temp = 90

  const toggleDoor = (doorId: string) => {
    // Map UI door ID to API door ID
    const apiDoorId = doorIdMap[doorId] || doorId
    const door = doorsMap[apiDoorId]
    if (!door) return

    updateDoor.mutate({
      id: apiDoorId,
      update: { is_open: !door.is_open },
    })
  }

  const toggleLock = (doorId: string) => {
    // Map UI door ID to API door ID
    const apiDoorId = doorIdMap[doorId] || doorId
    const door = doorsMap[apiDoorId]
    if (!door) return

    updateDoor.mutate({
      id: apiDoorId,
      update: { is_locked: !door.is_locked },
    })
  }

  const toggleMasterLock = () => {
    const allLocked = Object.values(locksUi).every(Boolean)
    if (allLocked) {
      unlockAll.mutate()
    } else {
      lockAll.mutate()
    }
  }

  const toggleEngine = () => {
    if (!obd2Data) return
    const newRpm = isEngineOn ? 0 : 800
    updateObd2.mutate({ engine_rpm: newRpm })
  }

  const handleSpeedChange = (newSpeed: number) => {
    if (!obd2Data) return
    updateObd2.mutate({ vehicle_speed: Math.round(newSpeed) })
  }

  const handleFuelChange = (newFuel: number) => {
    if (!obd2Data) return
    updateObd2.mutate({ fuel_level: newFuel })
  }

  const handleOdometerChange = (newOdometer: number) => {
    if (!obd2Data) return
    updateObd2.mutate({ odometer: newOdometer })
  }

  // Demo controls - use callback to get current speed
  const accelerate = () => {
    const currentSpeed = obd2Data?.vehicle_speed ?? 0
    handleSpeedChange(Math.min(220, currentSpeed + 5))
  }
  const brake = () => {
    const currentSpeed = obd2Data?.vehicle_speed ?? 0
    handleSpeedChange(Math.max(0, currentSpeed - 10))
  }

  if (doorsLoading || obd2Loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-cyan-500">
        <div className="animate-pulse text-xl font-mono">CONNECTING TO ECU...</div>
      </div>
    )
  }

  return (
    <main className="min-h-screen p-4 md:p-8 flex flex-col gap-6 max-w-7xl mx-auto">
      <Header />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
        {/* Left Column: Car Status & Controls */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="glass-panel rounded-2xl p-6 flex-1 flex flex-col items-center justify-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-50" />
            <div className="relative z-10 w-full h-full flex flex-col items-center">
              <h2 className="text-muted-foreground text-xs uppercase tracking-widest mb-8 font-mono">
                Vehicle Status System
              </h2>
              <CarVisualizer
                doors={doorsUi}
                locks={locksUi}
                onToggleDoor={(d) => toggleDoor(d as string)}
                onToggleLock={(d) => toggleLock(d as string)}
              />
              <div className="mt-8 flex gap-4">
                <ControlPanel
                  isLocked={Object.values(locksUi).every(Boolean)}
                  toggleLock={toggleMasterLock}
                  isEngineOn={isEngineOn}
                  toggleEngine={toggleEngine}
                />
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-6 h-64">
            <DataLog
              doors={doorsUi}
              isLocked={Object.values(locksUi).every(Boolean)}
              isEngineOn={isEngineOn}
              speed={speed}
            />
          </div>
        </div>

        {/* Right Column: Gauges & Metrics */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="glass-panel rounded-2xl p-8 flex-1 flex flex-col justify-between relative overflow-hidden">
            {/* Background Grid Effect */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_100%)]" />

            <div className="relative z-10">
              <DashboardGauges
                speed={speed}
                rpm={rpm}
                fuel={fuel}
                temp={temp}
                odometer={odometer}
                onFuelChange={handleFuelChange}
                onOdometerChange={handleOdometerChange}
                onSpeedChange={handleSpeedChange}
              />
            </div>

            {/* Simulation Controls (Hidden in "real" app, visible for demo) */}
            <div className="relative z-10 mt-8 border-t border-white/10 pt-6">
              <div className="flex items-center justify-between">
                <div className="text-xs text-muted-foreground font-mono">SIMULATION CONTROLS</div>
                <div className="flex gap-2">
                  <button
                    onMouseDown={brake}
                    className="px-6 py-2 bg-destructive/20 hover:bg-destructive/30 text-destructive border border-destructive/50 rounded-lg font-mono text-sm transition-all active:scale-95"
                  >
                    BRAKE
                  </button>
                  <button
                    onMouseDown={accelerate}
                    className="px-6 py-2 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/50 rounded-lg font-mono text-sm transition-all active:scale-95"
                  >
                    ACCELERATE
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-40">
            <MetricCard label="Avg. Consumption" value="8.4" unit="L/100km" trend="down" />
            <MetricCard label="Range" value={`${Math.floor(fuel * 6.5)}`} unit="km" trend="neutral" />
            <MetricCard label="Tire Pressure" value="2.4" unit="bar" status="ok" />
          </div>
        </div>
      </div>
    </main>
  )
}
