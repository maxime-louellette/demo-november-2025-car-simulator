import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/globals.css'
import { QueryProvider } from "@/components/query-provider"
import { VehicleProvider } from "@/components/vehicle-provider"

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryProvider>
      <VehicleProvider>
        <App />
      </VehicleProvider>
    </QueryProvider>
  </React.StrictMode>,
)
