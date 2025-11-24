"use client"

import { useVehicle } from "@/components/vehicle-provider"
import type { DoorUpdate, Obd2Update } from "@/lib/api"

// Fetch Doors
export function useDoors() {
  const { doors } = useVehicle()
  return { data: doors, isLoading: !doors }
}

// Fetch OBD2 Data
export function useObd2() {
  const { obd2 } = useVehicle()
  return { data: obd2, isLoading: !obd2 }
}

// Update Door
export function useUpdateDoor() {
  const { updateDoor } = useVehicle()
  return { 
    mutate: ({ id, update }: { id: string; update: DoorUpdate }) => updateDoor(id, update) 
  }
}

// Lock All Doors
export function useLockAllDoors() {
  const { lockAllDoors } = useVehicle()
  return { mutate: () => lockAllDoors() }
}

// Unlock All Doors
export function useUnlockAllDoors() {
  const { unlockAllDoors } = useVehicle()
  return { mutate: () => unlockAllDoors() }
}

// Update OBD2 Data
export function useUpdateObd2() {
  const { updateObd2 } = useVehicle()
  return { mutate: (update: Obd2Update) => updateObd2(update) }
}

