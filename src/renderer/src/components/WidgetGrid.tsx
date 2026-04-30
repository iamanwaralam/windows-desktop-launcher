// Widget Grid Component
// filepath: src/renderer/src/components/WidgetGrid.tsx
import { useState } from 'react'
import { motion } from 'framer-motion'
import { DigitalClockWidget } from './widgets/DigitalClockWidget'
import { WeatherWidget } from './widgets/WeatherWidget'
import { BatteryWidget } from './widgets/BatteryWidget'
import { SpotifyWidget } from './widgets/SpotifyWidget'
import { SystemStatsWidget } from './widgets/SystemStatsWidget'

interface Widget {
  id: string
  type: 'clock' | 'weather' | 'battery' | 'spotify' | 'systemStats'
  x: number
  y: number
}

const defaultWidgets: Widget[] = [
  { id: 'clock-1', type: 'clock', x: 50, y: 150 },
  { id: 'weather-1', type: 'weather', x: 220, y: 150 },
  { id: 'battery-1', type: 'battery', x: 390, y: 150 },
  { id: 'spotify-1', type: 'spotify', x: 50, y: 320 },
  { id: 'systemStats-1', type: 'systemStats', x: 220, y: 320 },
]

export function WidgetGrid() {
  const [widgets, setWidgets] = useState<Widget[]>(defaultWidgets)
  
  const removeWidget = (id: string) => {
    setWidgets(widgets.filter(w => w.id !== id))
  }
  
  const renderWidget = (widget: Widget) => {
    const commonProps = { id: widget.id, onRemove: () => removeWidget(widget.id) }
    
    switch (widget.type) {
      case 'clock':
        return <DigitalClockWidget key={widget.id} {...commonProps} />
      case 'weather':
        return <WeatherWidget key={widget.id} {...commonProps} />
      case 'battery':
        return <BatteryWidget key={widget.id} {...commonProps} />
      case 'spotify':
        return <SpotifyWidget key={widget.id} {...commonProps} />
      case 'systemStats':
        return <SystemStatsWidget key={widget.id} {...commonProps} />
      default:
        return null
    }
  }
  
  return (
    <div className="absolute inset-0 pointer-events-none">
      {widgets.map((widget) => (
        <div
          key={widget.id}
          className="pointer-events-auto"
          style={{
            position: 'absolute',
            left: widget.x,
            top: widget.y
          }}
        >
          {renderWidget(widget)}
        </div>
      ))}
    </div>
  )
}