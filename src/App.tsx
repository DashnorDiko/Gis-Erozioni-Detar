import { useState } from 'react'
import { Navbar } from './components/layout/Navbar'
import { Sidebar } from './components/layout/Sidebar'
import { MapView } from './components/map/MapView'
import { createFocusRequest } from './lib/mapFocus'
import type { FocusRequest, FocusTarget } from './types/gis'

function App() {
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null)

  const handleFocus = (target: FocusTarget) => {
    setFocusRequest((current) => createFocusRequest(target, current?.id ?? 0))
  }

  return (
    <main className="flex h-screen flex-col bg-slate-950 text-slate-100">
      <Navbar />
      <div className="flex min-h-0 flex-1">
        <Sidebar onRegionSelect={handleFocus} onSubZoneSelect={handleFocus} />
        <MapView focusRequest={focusRequest} />
      </div>
    </main>
  )
}

export default App
