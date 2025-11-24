"use client"

import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react'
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
  
  const pendingDoorUpdates = useRef<Record<string, DoorUpdate>>({})
  const pendingObd2Updates = useRef<Obd2Update>({})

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

  // Sync Loop
  useEffect(() => {
    const interval = setInterval(async () => {
        // Process Door Updates
        const doorUpdates = { ...pendingDoorUpdates.current }
        pendingDoorUpdates.current = {} // Clear immediately
        
        const doorPromises = Object.entries(doorUpdates).map(async ([id, update]) => {
             await client.PATCH("/doors/{door_id}", {
                params: { path: { door_id: id as DoorId } },
                body: update,
              })
        })

        // Process OBD2 Updates
        const obd2Update = { ...pendingObd2Updates.current }
        let obd2Promise = Promise.resolve()
        if (Object.keys(obd2Update).length > 0) {
            pendingObd2Updates.current = {} 
            // @ts-ignore
            obd2Promise = client.POST("/obd2", { body: obd2Update }).then(() => {})
        }

        await Promise.all([...doorPromises, obd2Promise])
        
    }, 2000) // 2 seconds

    return () => clearInterval(interval)
  }, [])

  const updateDoor = useCallback((id: string, update: DoorUpdate) => {
    setDoors(prev => {
        if (!prev) return prev
        const currentDoor = prev[id]
        if (!currentDoor) return prev
        return {
            ...prev,
            [id]: { ...currentDoor, ...update } as DoorStatus
        }
    })
    pendingDoorUpdates.current[id] = { ...pendingDoorUpdates.current[id], ...update }
  }, [])

  const updateObd2 = useCallback((update: Obd2Update) => {
      setObd2(prev => {
          if (!prev) return prev
          const cleanUpdate = Object.fromEntries(Object.entries(update).filter(([_, v]) => v != null))
          return { ...prev, ...cleanUpdate } as Obd2Snapshot
      })
      pendingObd2Updates.current = { ...pendingObd2Updates.current, ...update }
  }, [])

  const lockAllDoors = useCallback(() => {
      setDoors(prev => {
          if (!prev) return prev
          const newDoors = { ...prev }
          Object.keys(newDoors).forEach(key => {
              newDoors[key] = { ...newDoors[key], is_locked: true }
              pendingDoorUpdates.current[key] = { ...pendingDoorUpdates.current[key], is_locked: true }
          })
          return newDoors
      })
  }, [])

  const unlockAllDoors = useCallback(() => {
      setDoors(prev => {
          if (!prev) return prev
          const newDoors = { ...prev }
          Object.keys(newDoors).forEach(key => {
              newDoors[key] = { ...newDoors[key], is_locked: false }
              pendingDoorUpdates.current[key] = { ...pendingDoorUpdates.current[key], is_locked: false }
          })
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
