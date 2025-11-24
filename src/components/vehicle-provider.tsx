"use client"

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import { useMutation } from '@tanstack/react-query'
import { client } from "@/lib/client"
import type { DoorId, DoorStatus, DoorUpdate, Obd2Snapshot, Obd2Update } from "@/lib/api"

interface VehicleContextType {
  doors: Record<string, DoorStatus> | undefined
  obd2: Obd2Snapshot | undefined
  updateDoor: (id: string, update: DoorUpdate) => void
  updateObd2: (update: Obd2Update) => void
  lockAllDoors: () => void
  unlockAllDoors: () => void
}

const VehicleContext = createContext<VehicleContextType | undefined>(undefined)

export function VehicleProvider({ children }: { children: React.ReactNode }) {
  const [doors, setDoors] = useState<Record<string, DoorStatus>>()
  const [obd2, setObd2] = useState<Obd2Snapshot>()
  
  // Track if we need to sync
  const needsDoorsSync = useRef(false)
  const needsObd2Sync = useRef(false)

  // Initial Sync
  useEffect(() => {
    const fetchInitial = async () => {
      try {
        const [doorsRes, obd2Res] = await Promise.all([
            client.GET("/doors"),
            client.GET("/obd2")
        ])
        if (doorsRes.data) setDoors(doorsRes.data)
        if (obd2Res.data) setObd2(obd2Res.data)
      } catch (e) {
        console.error("Initial sync failed", e)
      }
    }
    fetchInitial()
  }, [])

  // Mutation to sync doors with retry
  const syncDoorsMutation = useMutation({
    mutationFn: async (doorsState: Record<string, DoorStatus>) => {
      await Promise.all(
        Object.entries(doorsState).map(([id, status]) =>
          client.PATCH("/doors/{door_id}", {
            params: { path: { door_id: id as DoorId } },
            body: {
              is_open: status.is_open,
              is_locked: status.is_locked,
            }
          })
        )
      )
    },
    retry: true,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  })

  // Mutation to sync OBD2 with retry
  const syncObd2Mutation = useMutation({
    mutationFn: async (obd2State: Obd2Snapshot) => {
      await client.POST("/obd2", { 
        body: {
          vehicle_speed: obd2State.vehicle_speed,
          engine_rpm: obd2State.engine_rpm,
          coolant_temp: obd2State.coolant_temp,
          oil_temp: obd2State.oil_temp,
          fuel_level: obd2State.fuel_level,
          fuel_rate: obd2State.fuel_rate,
          maf: obd2State.maf,
          odometer: obd2State.odometer,
          vin: obd2State.vin,
        }
      })
    },
    retry: true,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  })

  // Sync on change - cancel pending and send latest
  useEffect(() => {
    if (needsDoorsSync.current && doors) {
      needsDoorsSync.current = false
      // Reset the mutation to cancel any pending request
      if (syncDoorsMutation.isPending) {
        syncDoorsMutation.reset()
      }
      syncDoorsMutation.mutate(doors)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doors])

  useEffect(() => {
    if (needsObd2Sync.current && obd2) {
      needsObd2Sync.current = false
      // Reset the mutation to cancel any pending request
      if (syncObd2Mutation.isPending) {
        syncObd2Mutation.reset()
      }
      syncObd2Mutation.mutate(obd2)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [obd2])

  const updateDoor = useCallback((id: string, update: DoorUpdate) => {
    setDoors(prev => {
        if (!prev) return prev
        const currentDoor = prev[id]
        if (!currentDoor) return prev
        needsDoorsSync.current = true
        return {
            ...prev,
            [id]: { ...currentDoor, ...update } as DoorStatus
        }
    })
  }, [])

  const updateObd2 = useCallback((update: Obd2Update) => {
      setObd2(prev => {
          if (!prev) return prev
          const cleanUpdate = Object.fromEntries(Object.entries(update).filter(([_, v]) => v != null))
          needsObd2Sync.current = true
          return { ...prev, ...cleanUpdate } as Obd2Snapshot
      })
  }, [])

  const lockAllDoors = useCallback(() => {
      setDoors(prev => {
          if (!prev) return prev
          const newDoors = { ...prev }
          Object.keys(newDoors).forEach(key => {
              newDoors[key] = { ...newDoors[key], is_locked: true }
          })
          needsDoorsSync.current = true
          return newDoors
      })
  }, [])

  const unlockAllDoors = useCallback(() => {
      setDoors(prev => {
          if (!prev) return prev
          const newDoors = { ...prev }
          Object.keys(newDoors).forEach(key => {
              newDoors[key] = { ...newDoors[key], is_locked: false }
          })
          needsDoorsSync.current = true
          return newDoors
      })
  }, [])

  return (
    <VehicleContext.Provider value={{ doors, obd2, updateDoor, updateObd2, lockAllDoors, unlockAllDoors }}>
      {children}
    </VehicleContext.Provider>
  )
}

export function useVehicle() {
  const context = useContext(VehicleContext)
  if (context === undefined) {
    throw new Error("useVehicle must be used within a VehicleProvider")
  }
  return context
}
