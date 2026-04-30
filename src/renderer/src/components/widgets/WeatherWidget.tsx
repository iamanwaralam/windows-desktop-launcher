// Weather Widget
// filepath: src/renderer/src/components/widgets/WeatherWidget.tsx
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useThemeStore } from '../../stores/themeStore'

interface WidgetProps {
  id: string
  onRemove?: () => void
}

interface WeatherData {
  current_condition: Array<{
    temp_C: string
    weatherDesc: Array<{ value: string }>
    weatherIconUrl: Array<{ value: string }>
    windspeedKmph: string
    humidity: string
  }>
}

export function WeatherWidget({ id, onRemove }: WidgetProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const accent = useThemeStore((s) => s.customAccent)
  
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const res = await fetch('https://wttr.in/Dubai?format=j1')
        if (!res.ok) throw new Error('Failed')
        const data = await res.json()
        setWeather(data)
      } catch {
        setError(true)
      } finally {
        setLoading(false)
      }
    }
    fetchWeather()
  }, [])
  
  const temp = weather?.current_condition?.[0]?.temp_C ?? '--'
  const condition = weather?.current_condition?.[0]?.weatherDesc?.[0]?.value ?? 'Loading...'
  const humidity = weather?.current_condition?.[0]?.humidity ?? '--'
  const wind = weather?.current_condition?.[0]?.windspeedKmph ?? '--'
  
  return (
    <motion.div
      drag
      dragMomentum={false}
      className="w-48 h-44 rounded-3xl overflow-hidden cursor-grab active:cursor-grabbing"
      style={{
        background: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'var(--theme-blur, 20px)',
        border: '1px solid rgba(255, 255, 255, 0.1)'
      }}
    >
      {/* Widget Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/5">
        <span className="text-white/40 text-xs">🌤️ Weather</span>
        <button onClick={onRemove} className="text-white/20 hover:text-white">✕</button>
      </div>
      
      {/* Weather Content */}
      <div className="flex flex-col items-center justify-center h-full py-3">
        {loading ? (
          <div className="text-white/50">Loading...</div>
        ) : error ? (
          <div className="text-white/50">Unavailable</div>
        ) : (
          <>
            <div className="text-6xl font-light text-white">{temp}°</div>
            <div className="text-white/70 text-sm mt-1">{condition}</div>
            <div className="flex gap-4 mt-3 text-xs text-white/50">
              <span>💧 {humidity}%</span>
              <span>💨 {wind} km/h</span>
            </div>
            <div 
              className="w-8 h-0.5 rounded-full mt-3"
              style={{ background: accent }}
            />
          </>
        )}
      </div>
    </motion.div>
  )
}